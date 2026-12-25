import { NextRequest, NextResponse } from "next/server";
import { getPartnerPortalSession } from "@/lib/partner-portal";
import HotelBooking from "@/models/HotelBooking";

export async function GET(request: NextRequest) {
  try {
    const session = await getPartnerPortalSession(request);
    if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    if (session.verificationStatus !== "verified") return NextResponse.json({ message: "Your partner profile is awaiting verification" }, { status: 403 });

    const status = request.nextUrl.searchParams.get("status");
    const allowedStatuses = ["pending", "confirmed", "cancelled", "completed", "expired"];
    if (status && !allowedStatuses.includes(status)) {
      return NextResponse.json({ message: "Invalid booking status filter" }, { status: 400 });
    }
    const bookings = await HotelBooking.find({
      partnerId: session.partnerId,
      ...(status ? { bookingStatus: status } : {}),
    })
      .sort({ createdAt: -1 })
      .limit(200)
      .lean();
    return NextResponse.json({ bookings });
  } catch (error) {
    console.error("Partner booking list error:", error);
    return NextResponse.json({ message: "Unable to load bookings" }, { status: 500 });
  }
}
