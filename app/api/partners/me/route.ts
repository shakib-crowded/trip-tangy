import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { verifyPartnerToken, type PartnerTokenPayload } from "@/lib/jwt";
import Partner from "@/models/Partner";
import PartnerAccount from "@/models/PartnerAccount";

export async function GET(request: NextRequest) {
  const token = request.cookies.get("partnerToken")?.value;
  if (!token) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  let payload: PartnerTokenPayload;
  try {
    payload = await verifyPartnerToken(token);
  } catch {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectDB();
    const account = await PartnerAccount.findOne({
      _id: payload.accountId,
      partnerId: payload.partnerId,
      status: "active",
    }).select("_id name email partnerId");
    if (!account) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const partner = await Partner.findById(account.partnerId).select(
      "businessName businessType ownerName email phone address city state pincode country gstNumber onboardingStatus verificationStatus",
    );
    if (!partner) {
      return NextResponse.json({ message: "Partner profile not found" }, { status: 404 });
    }

    return NextResponse.json({
      user: {
        accountId: account._id.toString(),
        partnerId: account.partnerId.toString(),
        email: account.email,
        name: account.name,
        role: "partner",
      },
      partner,
    });
  } catch (error) {
    console.error("Partner session lookup error:", error);
    return NextResponse.json(
      { message: "Unable to verify your partner session" },
      { status: 500 },
    );
  }
}
