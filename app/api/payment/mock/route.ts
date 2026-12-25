import { NextRequest, NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import { getServerUser } from "@/lib/auth-server";
import { connectDB } from "@/lib/mongodb";
import RoomInventory from "@/models/RoomInventory";
import HotelBooking from "@/models/HotelBooking";
import { isRecord } from "@/lib/partner-portal";
import User from "@/models/User";

type InventoryChange = {
  roomTypeId: string;
  hotelId: string;
  partnerId: string;
  date: Date;
  quantity: number;
};

async function restoreInventory(changes: InventoryChange[]) {
  const failures: unknown[] = [];
  for (const change of [...changes]) {
    try {
      const result = await RoomInventory.updateOne(
        {
          roomTypeId: change.roomTypeId,
          hotelId: change.hotelId,
          partnerId: change.partnerId,
          date: change.date,
        },
        { $inc: { availableRooms: change.quantity } },
      );
      if (result.modifiedCount !== 1) {
        throw new Error("Inventory row could not be restored.");
      }
      const index = changes.indexOf(change);
      if (index !== -1) changes.splice(index, 1);
    } catch (error) {
      failures.push(error);
    }
  }
  if (failures.length) {
    throw new AggregateError(failures, "One or more inventory rows could not be restored.");
  }
}

export async function POST(request: NextRequest) {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json(
      { message: "The demo payment gateway is disabled in production." },
      { status: 404 },
    );
  }

  const body: unknown = await request.json().catch(() => null);
  if (
    !isRecord(body) ||
    typeof body.bookingId !== "string" ||
    !isValidObjectId(body.bookingId) ||
    (body.outcome !== "success" && body.outcome !== "declined")
  ) {
    return NextResponse.json({ message: "Invalid demo payment request." }, { status: 400 });
  }

  const session = await getServerUser();
  if (!session) {
    return NextResponse.json({ message: "Sign in to complete this booking." }, { status: 401 });
  }

  const decremented: InventoryChange[] = [];
  let claimedBookingId: string | null = null;
  try {
    await connectDB();
    const user = await User.findById(session.userId)
      .select("status emailVerified")
      .lean();
    if (!user || user.status !== "active" || !user.emailVerified) {
      return NextResponse.json({ message: "Account is not active." }, { status: 403 });
    }
    const bookingQuery = { _id: body.bookingId, userId: session.userId };
    const existing = await HotelBooking.findOne(bookingQuery);
    if (!existing) {
      return NextResponse.json({ message: "Booking not found." }, { status: 404 });
    }
    if (
      existing.bookingStatus === "confirmed" &&
      existing.paymentStatus === "paid"
    ) {
      return NextResponse.json({
        message: "This booking is already confirmed.",
        booking: {
          _id: existing._id.toString(),
          bookingReference: existing.bookingReference,
          bookingStatus: existing.bookingStatus,
          paymentStatus: existing.paymentStatus,
        },
      });
    }
    if (existing.paymentStatus === "processing") {
      return NextResponse.json(
        { message: "A payment attempt is already being processed." },
        { status: 409 },
      );
    }
    if (existing.bookingStatus !== "pending") {
      return NextResponse.json(
        { message: "This booking can no longer be paid." },
        { status: 409 },
      );
    }
    if (existing.expiresAt && existing.expiresAt <= new Date()) {
      await HotelBooking.updateOne(
        { _id: existing._id, bookingStatus: "pending" },
        { $set: { bookingStatus: "expired" } },
      );
      return NextResponse.json(
        { message: "This booking has expired. Please start a new booking." },
        { status: 409 },
      );
    }

    if (body.outcome === "declined") {
      const declined = await HotelBooking.findOneAndUpdate(
        {
          ...bookingQuery,
          bookingStatus: "pending",
          paymentStatus: { $in: ["pending", "failed"] },
        },
        { $set: { paymentStatus: "failed" } },
        { new: true },
      );
      if (!declined) {
        return NextResponse.json(
          { message: "This booking is already being processed or is no longer payable." },
          { status: 409 },
        );
      }
      return NextResponse.json({
        outcome: "declined",
        message: "Demo payment declined. No money was charged.",
      });
    }

    const booking = await HotelBooking.findOneAndUpdate(
      {
        ...bookingQuery,
        bookingStatus: "pending",
        paymentStatus: { $in: ["pending", "failed"] },
      },
      { $set: { paymentStatus: "processing" } },
      { new: true },
    );
    if (!booking) {
      return NextResponse.json(
        { message: "This booking is already being processed or is no longer payable." },
        { status: 409 },
      );
    }
    claimedBookingId = booking._id.toString();

    for (const room of booking.rooms) {
      for (let offset = 0; offset < booking.nights; offset += 1) {
        const date = new Date(booking.checkIn);
        date.setUTCDate(date.getUTCDate() + offset);
        const change: InventoryChange = {
          roomTypeId: room.roomTypeId.toString(),
          hotelId: booking.hotelId.toString(),
          partnerId: booking.partnerId.toString(),
          date,
          quantity: room.quantity,
        };
        const result = await RoomInventory.updateOne(
          {
            roomTypeId: change.roomTypeId,
            hotelId: change.hotelId,
            partnerId: change.partnerId,
            date: change.date,
            isClosed: false,
            availableRooms: { $gte: change.quantity },
          },
          { $inc: { availableRooms: -change.quantity } },
        );
        if (result.modifiedCount !== 1) {
          await restoreInventory(decremented);
          await HotelBooking.updateOne(
            { _id: booking._id, paymentStatus: "processing" },
            { $set: { paymentStatus: "pending" } },
          );
          return NextResponse.json(
            {
              message:
                "The room availability changed before payment. Please review your stay and try again.",
            },
            { status: 409 },
          );
        }
        decremented.push(change);
      }
    }

    const confirmed = await HotelBooking.findOneAndUpdate(
      { _id: booking._id, userId: session.userId, paymentStatus: "processing" },
      {
        $set: {
          paymentStatus: "paid",
          bookingStatus: "confirmed",
          expiresAt: null,
        },
      },
      { new: true },
    );
    if (!confirmed) {
      await restoreInventory(decremented);
      await HotelBooking.updateOne(
        { _id: booking._id, paymentStatus: "processing" },
        { $set: { paymentStatus: "pending" } },
      );
      return NextResponse.json(
        { message: "Unable to confirm this booking. Please try again." },
        { status: 409 },
      );
    }

    return NextResponse.json({
      outcome: "success",
      message: "Demo payment approved.",
      booking: {
        _id: confirmed._id.toString(),
        bookingReference: confirmed.bookingReference,
        bookingStatus: confirmed.bookingStatus,
        paymentStatus: confirmed.paymentStatus,
      },
    });
  } catch (error) {
    console.error("Demo payment processing error:", error);
    if (claimedBookingId) {
      try {
        const current = await HotelBooking.findById(claimedBookingId)
          .select("paymentStatus")
          .lean();
        if (current?.paymentStatus === "processing") {
          await restoreInventory(decremented);
          await HotelBooking.updateOne(
            { _id: claimedBookingId, paymentStatus: "processing" },
            { $set: { paymentStatus: "pending" } },
          );
        }
      } catch (recoveryError) {
        console.error("Demo payment recovery error:", recoveryError);
        try {
          await HotelBooking.updateOne(
            { _id: claimedBookingId, paymentStatus: "processing" },
            { $set: { paymentStatus: "failed" } },
          );
        } catch (statusError) {
          console.error("Unable to finalize failed demo payment:", statusError);
        }
      }
    }
    return NextResponse.json(
      { message: "Unable to process the demo payment. Please try again." },
      { status: 500 },
    );
  }
}
