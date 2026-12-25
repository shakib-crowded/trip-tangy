import { NextRequest, NextResponse } from "next/server";
import { getPartnerPortalSession, isId } from "@/lib/partner-portal";
import Hotel from "@/models/Hotel";

type RouteContext = { params: Promise<{ hotelId: string }> };

export async function POST(request: NextRequest, { params }: RouteContext) {
  const { hotelId } = await params;
  if (!isId(hotelId)) return NextResponse.json({ message: "Invalid property" }, { status: 400 });
  try {
    const session = await getPartnerPortalSession(request);
    if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    if (session.verificationStatus !== "verified") return NextResponse.json({ message: "Your partner profile is awaiting verification" }, { status: 403 });

    const hotel = await Hotel.findOneAndUpdate(
      {
        _id: hotelId,
        partnerId: session.partnerId,
        status: { $in: ["draft", "rejected"] },
      },
      { $set: { status: "pending_review", rejectionReason: "" } },
      { new: true, runValidators: true },
    );
    if (!hotel) {
      return NextResponse.json(
        { message: "Only draft or rejected properties can be submitted for review" },
        { status: 409 },
      );
    }
    return NextResponse.json({ hotel, message: "Property submitted for review" });
  } catch (error) {
    console.error("Partner hotel submission error:", error);
    return NextResponse.json({ message: "Unable to submit this property for review" }, { status: 500 });
  }
}
