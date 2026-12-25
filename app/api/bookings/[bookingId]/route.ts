import { NextRequest, NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import { getServerUser } from "@/lib/auth-server";
import { connectDB } from "@/lib/mongodb";
import HotelBooking from "@/models/HotelBooking";
import User from "@/models/User";

type RouteContext = { params: Promise<{ bookingId: string }> };

export async function GET(_request: NextRequest, { params }: RouteContext) {
  const { bookingId } = await params;
  if (!isValidObjectId(bookingId)) {
    return NextResponse.json({ message: "Booking not found." }, { status: 404 });
  }
  const session = await getServerUser();
  if (!session) {
    return NextResponse.json({ message: "Sign in to view this booking." }, { status: 401 });
  }

  try {
    await connectDB();
    const user = await User.findById(session.userId)
      .select("status emailVerified")
      .lean();
    if (!user || user.status !== "active" || !user.emailVerified) {
      return NextResponse.json({ message: "Account is not active." }, { status: 403 });
    }
    const booking = await HotelBooking.findOne({
      _id: bookingId,
      userId: session.userId,
    })
      .select(
        "bookingReference hotelSnapshot checkIn checkOut nights guests rooms guestDetails priceBreakdown bookingStatus paymentStatus expiresAt",
      )
      .lean();
    if (!booking) {
      return NextResponse.json({ message: "Booking not found." }, { status: 404 });
    }
    return NextResponse.json({ booking });
  } catch (error) {
    console.error("Guest booking lookup error:", error);
    return NextResponse.json(
      { message: "Unable to load this booking right now." },
      { status: 500 },
    );
  }
}
