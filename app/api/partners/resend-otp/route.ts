import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { generateOtp, hashOtp } from "@/lib/otp";
import { sendOtpEmail } from "@/lib/mailer";
import Otp from "@/models/Otp";
import PartnerAccount from "@/models/PartnerAccount";

const OTP_TTL_MINUTES = 10;
const RESEND_COOLDOWN_SECONDS = 60;

export async function POST(request: NextRequest) {
  const body: unknown = await request.json().catch(() => null);
  if (
    typeof body !== "object" ||
    body === null ||
    !("email" in body) ||
    typeof body.email !== "string" ||
    !body.email.trim()
  ) {
    return NextResponse.json({ message: "Email is required" }, { status: 400 });
  }

  try {
    await connectDB();
    const email = body.email.trim().toLowerCase();
    const account = await PartnerAccount.findOne({
      email,
      status: "pending",
    }).select("name");
    if (!account) {
      return NextResponse.json(
        { message: "No pending email verification found" },
        { status: 400 },
      );
    }

    const existing = await Otp.findOne({
      email,
      purpose: "partner-register",
    });
    if (existing) {
      const elapsed = (Date.now() - existing.lastSentAt.getTime()) / 1000;
      if (elapsed < RESEND_COOLDOWN_SECONDS) {
        return NextResponse.json(
          {
            message: `Please wait ${Math.ceil(RESEND_COOLDOWN_SECONDS - elapsed)} seconds before requesting another code`,
          },
          { status: 429 },
        );
      }
    }

    const otp = generateOtp();
    const codeHash = await hashOtp(otp);
    await Otp.findOneAndUpdate(
      { email, purpose: "partner-register" },
      {
        codeHash,
        attempts: 0,
        expiresAt: new Date(Date.now() + OTP_TTL_MINUTES * 60 * 1000),
        lastSentAt: new Date(),
      },
      { upsert: true, setDefaultsOnInsert: true },
    );
    await sendOtpEmail(email, account.name, otp);

    return NextResponse.json({ message: "A new code has been sent" });
  } catch (error) {
    console.error("Partner resend OTP error:", error);
    return NextResponse.json(
      { message: "Unable to resend the verification code right now" },
      { status: 500 },
    );
  }
}
