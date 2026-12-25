import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { clearAuthCookies, setPartnerAuthCookie } from "@/lib/cookies";
import { signPartnerToken } from "@/lib/jwt";
import { compareOtp } from "@/lib/otp";
import Otp from "@/models/Otp";
import Partner from "@/models/Partner";
import PartnerAccount from "@/models/PartnerAccount";

const MAX_ATTEMPTS = 5;

export async function POST(request: NextRequest) {
  const body: unknown = await request.json().catch(() => null);
  if (
    typeof body !== "object" ||
    body === null ||
    !("email" in body) ||
    !("otp" in body) ||
    typeof body.email !== "string" ||
    typeof body.otp !== "string"
  ) {
    return NextResponse.json(
      { message: "Email and verification code are required" },
      { status: 400 },
    );
  }

  const email = body.email.trim().toLowerCase();
  const otp = body.otp.trim();
  if (!email || !/^\d{6}$/.test(otp)) {
    return NextResponse.json(
      { message: "Enter a valid email and six-digit verification code" },
      { status: 400 },
    );
  }

  try {
    await connectDB();
    const record = await Otp.findOne({
      email,
      purpose: "partner-register",
    });
    if (!record) {
      return NextResponse.json(
        { message: "No pending verification found. Request a new code." },
        { status: 400 },
      );
    }
    if (record.expiresAt.getTime() < Date.now()) {
      await record.deleteOne();
      return NextResponse.json(
        { message: "This code has expired. Request a new one." },
        { status: 400 },
      );
    }
    if (record.attempts >= MAX_ATTEMPTS) {
      await record.deleteOne();
      return NextResponse.json(
        { message: "Too many incorrect attempts. Request a new code." },
        { status: 429 },
      );
    }

    if (!(await compareOtp(otp, record.codeHash))) {
      record.attempts += 1;
      await record.save();
      return NextResponse.json(
        { message: "Incorrect code. Please try again." },
        { status: 400 },
      );
    }

    const pendingAccount = await PartnerAccount.findOne({
      email,
      status: "pending",
    }).select("_id name email partnerId");
    if (!pendingAccount) {
      await record.deleteOne();
      return NextResponse.json(
        { message: "Pending partner account not found" },
        { status: 404 },
      );
    }

    const partner = await Partner.findById(pendingAccount.partnerId).select(
      "_id",
    );
    if (!partner) {
      return NextResponse.json(
        { message: "Partner profile not found" },
        { status: 404 },
      );
    }

    const account = await PartnerAccount.findOneAndUpdate(
      { _id: pendingAccount._id, status: "pending" },
      { status: "active", lastLoginAt: new Date() },
      { new: true },
    ).select("_id name email partnerId");
    if (!account) {
      await record.deleteOne();
      return NextResponse.json(
        { message: "Pending partner account not found" },
        { status: 404 },
      );
    }

    await record.deleteOne();
    const user = {
      accountId: account._id.toString(),
      partnerId: account.partnerId.toString(),
      email: account.email,
      name: account.name,
      role: "partner" as const,
    };
    const token = await signPartnerToken(user);
    const response = NextResponse.json({
      message: "Email verified",
      user,
    });
    setPartnerAuthCookie(response, token);
    clearAuthCookies(response);
    return response;
  } catch (error) {
    console.error("Partner email verification error:", error);
    return NextResponse.json(
      { message: "Unable to verify your email right now" },
      { status: 500 },
    );
  }
}
