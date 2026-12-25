import { NextRequest, NextResponse } from "next/server";
import { getPartnerPortalSession, isId, isRecord, optionalText } from "@/lib/partner-portal";
import HotelBooking from "@/models/HotelBooking";

type RouteContext = { params: Promise<{ bookingId: string }> };

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  const { bookingId } = await params;
  if (!isId(bookingId)) return NextResponse.json({ message: "Invalid booking" }, { status: 400 });
  const body: unknown = await request.json().catch(() => null);
  if (!isRecord(body) || (body.bookingStatus !== "confirmed" && body.bookingStatus !== "cancelled")) {
    return NextResponse.json({ message: "Choose confirm or cancel for this booking" }, { status: 400 });
  }

  try {
    const session = await getPartnerPortalSession(request);
    if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    if (session.verificationStatus !== "verified") return NextResponse.json({ message: "Your partner profile is awaiting verification" }, { status: 403 });
    const booking = await HotelBooking.findOne({ _id: bookingId, partnerId: session.partnerId }).select(
      "_id bookingStatus paymentStatus",
    );
    if (!booking) return NextResponse.json({ message: "Booking not found" }, { status: 404 });

    if (body.bookingStatus === "confirmed") {
      if (booking.bookingStatus !== "pending") {
        return NextResponse.json({ message: "Only pending bookings can be confirmed" }, { status: 409 });
      }
      if (booking.paymentStatus !== "paid") {
        return NextResponse.json({ message: "This booking cannot be confirmed until payment is marked as paid" }, { status: 409 });
      }
      const updatedBooking = await HotelBooking.findOneAndUpdate(
        {
          _id: bookingId,
          partnerId: session.partnerId,
          bookingStatus: "pending",
          paymentStatus: "paid",
        },
        { $set: { bookingStatus: "confirmed" } },
        { new: true, runValidators: true },
      );
      if (!updatedBooking) {
        return NextResponse.json({ message: "This booking changed before it could be confirmed. Refresh and try again." }, { status: 409 });
      }
      return NextResponse.json({ message: "Booking confirmed.", booking: updatedBooking });
    } else {
      if (booking.bookingStatus !== "pending" && booking.bookingStatus !== "confirmed") {
        return NextResponse.json({ message: "This booking can no longer be cancelled" }, { status: 409 });
      }
      const updatedBooking = await HotelBooking.findOneAndUpdate(
        {
          _id: bookingId,
          partnerId: session.partnerId,
          bookingStatus: { $in: ["pending", "confirmed"] },
        },
        {
          $set: {
            bookingStatus: "cancelled",
            "cancellation.cancelledAt": new Date(),
            "cancellation.reason": optionalText(body.reason, 1000),
          },
        },
        { new: true, runValidators: true },
      );
      if (!updatedBooking) {
        return NextResponse.json({ message: "This booking changed before it could be cancelled. Refresh and try again." }, { status: 409 });
      }
      return NextResponse.json({
        message: "Booking cancelled. Any applicable refund must be handled separately.",
        booking: updatedBooking,
      });
    }
  } catch (error) {
    console.error("Partner booking update error:", error);
    return NextResponse.json({ message: "Unable to update this booking" }, { status: 500 });
  }
}
