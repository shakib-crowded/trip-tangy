import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { connectDB } from "@/lib/mongodb";
import { getServerUser } from "@/lib/auth-server";
import { isId, isRecord, parseDate, text } from "@/lib/partner-portal";
import Hotel from "@/models/Hotel";
import HotelBooking from "@/models/HotelBooking";
import RoomInventory from "@/models/RoomInventory";
import RoomType from "@/models/RoomType";
import User from "@/models/User";

type RoomSelection = { roomTypeId: string; quantity: number };

export async function GET() {
  const session = await getServerUser();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectDB();
    const user = await User.findById(session.userId)
      .select("status emailVerified")
      .lean();
    if (!user || user.status !== "active" || !user.emailVerified) {
      return NextResponse.json({ message: "Account is not active." }, { status: 403 });
    }

    const bookings = await HotelBooking.find({
      userId: session.userId,
      bookingStatus: { $in: ["confirmed", "completed", "cancelled"] },
    })
      .select(
        "bookingReference hotelSnapshot checkIn checkOut bookingStatus priceBreakdown",
      )
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    return NextResponse.json({
      bookings: bookings.map((booking) => ({
        _id: booking._id.toString(),
        type: "hotel",
        title: booking.hotelSnapshot.name,
        destination: booking.hotelSnapshot.city,
        startDate: booking.checkIn,
        endDate: booking.checkOut,
        status:
          booking.bookingStatus === "cancelled"
            ? "cancelled"
            : booking.bookingStatus === "completed" ||
                booking.checkOut <= today
              ? "completed"
              : "upcoming",
        amount: booking.priceBreakdown.total,
        bookingRef: booking.bookingReference,
      })),
    });
  } catch (error) {
    console.error("Guest booking list error:", error);
    return NextResponse.json(
      { message: "Unable to load your bookings right now." },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  const body: unknown = await request.json().catch(() => null);
  if (!isRecord(body) || !Array.isArray(body.rooms)) {
    return NextResponse.json({ message: "Invalid booking details." }, { status: 400 });
  }

  const slug = text(body.slug, 120);
  const checkIn = parseDate(body.checkIn);
  const checkOut = parseDate(body.checkOut);
  const adults = body.adults;
  const children = body.children;
  const guestName = isRecord(body.guestDetails)
    ? text(body.guestDetails.fullName, 120)
    : null;
  const guestEmail = isRecord(body.guestDetails)
    ? text(body.guestDetails.email, 254)?.toLowerCase() || null
    : null;
  const guestPhone = isRecord(body.guestDetails)
    ? text(body.guestDetails.phone, 30)
    : null;
  const roomSelections: RoomSelection[] = body.rooms.flatMap((selection) => {
    if (
      !isRecord(selection) ||
      typeof selection.roomTypeId !== "string" ||
      !isId(selection.roomTypeId) ||
      !Number.isInteger(selection.quantity) ||
      (selection.quantity as number) < 1 ||
      (selection.quantity as number) > 8
    ) {
      return [];
    }
    return [
      {
        roomTypeId: selection.roomTypeId,
        quantity: selection.quantity as number,
      },
    ];
  });

  if (
    !slug ||
    !checkIn ||
    !checkOut ||
    checkOut <= checkIn ||
    (checkOut.getTime() - checkIn.getTime()) / 86400000 > 90 ||
    !Number.isInteger(adults) ||
    (adults as number) < 1 ||
    (adults as number) > 16 ||
    !Number.isInteger(children) ||
    (children as number) < 0 ||
    (children as number) > 8 ||
    body.rooms.length !== 1 ||
    roomSelections.length !== body.rooms.length ||
    !guestName ||
    !guestEmail ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail) ||
    !guestPhone ||
    !/^[+0-9][0-9\s().-]{6,28}$/.test(guestPhone)
  ) {
    return NextResponse.json(
      { message: "Check your stay dates, guests, room choice, and contact details." },
      { status: 400 },
    );
  }

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  if (checkIn < today) {
    return NextResponse.json(
      { message: "Check-in must be today or a future date." },
      { status: 400 },
    );
  }

  const session = await getServerUser();
  if (!session) {
    return NextResponse.json({ message: "Sign in to continue booking." }, { status: 401 });
  }

  try {
    await connectDB();
    const user = await User.findById(session.userId)
      .select("status emailVerified")
      .lean();
    if (!user || user.status !== "active" || !user.emailVerified) {
      return NextResponse.json(
        { message: "Verify your account before booking." },
        { status: 403 },
      );
    }

    const hotel = await Hotel.findOne({ slug, status: "published" }).lean();
    if (!hotel) {
      return NextResponse.json({ message: "Hotel not found." }, { status: 404 });
    }

    const roomTypes = await RoomType.find({
      _id: { $in: roomSelections.map((room) => room.roomTypeId) },
      hotelId: hotel._id,
      partnerId: hotel.partnerId,
      status: "active",
    }).lean();
    if (roomTypes.length !== roomSelections.length) {
      return NextResponse.json(
        { message: "One or more selected room types are no longer available." },
        { status: 409 },
      );
    }

    const nights = Math.round((checkOut.getTime() - checkIn.getTime()) / 86400000);
    const inventory = await RoomInventory.find({
      hotelId: hotel._id,
      partnerId: hotel.partnerId,
      roomTypeId: { $in: roomTypes.map((room) => room._id) },
      date: { $gte: checkIn, $lt: checkOut },
    }).lean();
    const inventoryByRoomAndDate = new Map(
      inventory.map((entry) => [
        `${entry.roomTypeId.toString()}:${entry.date.toISOString().slice(0, 10)}`,
        entry,
      ]),
    );
    const rooms: {
      roomTypeId: string;
      roomName: string;
      quantity: number;
      pricePerNight: number;
      nightlyRates: number[];
    }[] = [];

    for (const selection of roomSelections) {
      const room = roomTypes.find(
        (candidate) => candidate._id.toString() === selection.roomTypeId,
      );
      if (!room) {
        return NextResponse.json(
          { message: "One or more selected room types are no longer available." },
          { status: 409 },
        );
      }

      const adultCount = adults as number;
      const childCount = children as number;
      if (
        selection.quantity > room.totalRooms ||
        adultCount > room.maxAdults * selection.quantity ||
        childCount > room.maxChildren * selection.quantity ||
        adultCount + childCount > room.maxOccupancy * selection.quantity
      ) {
        return NextResponse.json(
          { message: `${room.name} cannot accommodate the selected guests and rooms.` },
          { status: 400 },
        );
      }

      const dailyEntries = Array.from({ length: nights }, (_, index) => {
        const date = new Date(checkIn);
        date.setUTCDate(date.getUTCDate() + index);
        return inventoryByRoomAndDate.get(
          `${room._id.toString()}:${date.toISOString().slice(0, 10)}`,
        );
      });
      if (
        dailyEntries.some(
          (entry) =>
            !entry ||
            entry.isClosed ||
            entry.availableRooms < selection.quantity,
        )
      ) {
        return NextResponse.json(
          { message: `${room.name} is not available for every night of this stay.` },
          { status: 409 },
        );
      }

      if (dailyEntries.some((entry) => entry!.minStay > nights)) {
        return NextResponse.json(
          { message: `${room.name} requires a longer minimum stay.` },
          { status: 409 },
        );
      }

      const nightlyRates = dailyEntries.map((entry) => entry!.price);
      rooms.push({
        roomTypeId: room._id.toString(),
        roomName: room.name,
        quantity: selection.quantity,
        pricePerNight: Math.round(
          nightlyRates.reduce((sum, price) => sum + price, 0) / nights,
        ),
        nightlyRates,
      });
    }

    const subtotal = rooms.reduce(
      (sum, room) =>
        sum +
        room.nightlyRates.reduce((roomSum, rate) => roomSum + rate, 0) *
          room.quantity,
      0,
    );
    const bookingReference = `TT${randomUUID()
      .replaceAll("-", "")
      .slice(0, 10)
      .toUpperCase()}`;
    const booking = await HotelBooking.create({
      bookingReference,
      userId: session.userId,
      partnerId: hotel.partnerId,
      hotelId: hotel._id,
      checkIn,
      checkOut,
      nights,
      guests: { adults, children },
      rooms,
      guestDetails: {
        fullName: guestName,
        email: guestEmail,
        phone: guestPhone,
      },
      hotelSnapshot: {
        name: hotel.name,
        city: hotel.address.city,
        address: `${hotel.address.addressLine1}, ${hotel.address.city}`,
        checkInTime: hotel.checkInTime,
        checkOutTime: hotel.checkOutTime,
      },
      priceBreakdown: {
        subtotal,
        taxes: 0,
        discount: 0,
        total: subtotal,
        currency: "INR",
      },
      bookingStatus: "pending",
      paymentStatus: "pending",
      expiresAt: new Date(Date.now() + 15 * 60 * 1000),
    });

    return NextResponse.json(
      {
        booking: {
          _id: booking._id.toString(),
          bookingReference: booking.bookingReference,
          hotelSnapshot: booking.hotelSnapshot,
          checkIn: booking.checkIn,
          checkOut: booking.checkOut,
          nights: booking.nights,
          guests: booking.guests,
          rooms: booking.rooms,
          guestDetails: booking.guestDetails,
          priceBreakdown: booking.priceBreakdown,
          bookingStatus: booking.bookingStatus,
          paymentStatus: booking.paymentStatus,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Guest booking creation error:", error);
    return NextResponse.json(
      { message: "Unable to start this booking right now." },
      { status: 500 },
    );
  }
}
