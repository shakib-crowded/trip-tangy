import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import { generateOtp, hashOtp } from "@/lib/otp";
import { sendOtpEmail } from "@/lib/mailer";
import Partner from "@/models/Partner";
import PartnerAccount from "@/models/PartnerAccount";
import Otp from "@/models/Otp";
import { verifyRecaptcha } from "@/lib/recaptcha-server";

const OTP_TTL_MINUTES = 10;

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^\+?[1-9]\d{7,14}$/;
const gstinPattern =
  /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  );
}

export async function POST(request: NextRequest) {
  const body: unknown = await request.json().catch(() => null);
  if (!isRecord(body)) {
    return NextResponse.json({ message: "Invalid request body" }, { status: 400 });
  }

  const recaptchaToken =
    typeof body.recaptchaToken === "string" ? body.recaptchaToken : "";

  const isHuman = await verifyRecaptcha(recaptchaToken, {
    expectedAction: "partner_register", 
    minimumScore: 0.5
  }); 

  if(!isHuman){
    return NextResponse.json({
      success: false, 
      message: "Security verification failed. Please try again."
    }, { status: 403 })
  }

  const fields = [
    "fullName",
    "email",
    "phone",
    "password",
    "confirmPassword",
    "businessName",
    "businessType",
    "ownerName",
    "businessEmail",
    "businessPhone",
    "businessAddress",
    "city",
    "state",
    "pincode",
    "country",
  ] as const;
  if (fields.some((field) => typeof body[field] !== "string")) {
    return NextResponse.json(
      { message: "Please complete all required fields" },
      { status: 400 },
    );
  }

  const fullName = (body.fullName as string).trim();
  const email = (body.email as string).trim().toLowerCase();
  const phone = (body.phone as string).trim();
  const password = body.password as string;
  const confirmPassword = body.confirmPassword as string;
  const businessName = (body.businessName as string).trim();
  const businessType = (body.businessType as string).trim();
  const ownerName = (body.ownerName as string).trim();
  const businessEmail = (body.businessEmail as string).trim().toLowerCase();
  const businessPhone = (body.businessPhone as string).trim();
  const businessAddress = (body.businessAddress as string).trim();
  const city = (body.city as string).trim();
  const state = (body.state as string).trim();
  const pincode = (body.pincode as string).trim();
  const country = (body.country as string).trim();
  const gstin =
    typeof body.gstin === "string" ? body.gstin.trim().toUpperCase() : "";

  if (
    !fullName ||
    !businessName ||
    !businessType ||
    !ownerName ||
    !businessAddress ||
    !city ||
    !state ||
    !pincode ||
    !country
  ) {
    return NextResponse.json(
      { message: "Please complete all required fields" },
      { status: 400 },
    );
  }

  if (!emailPattern.test(email) || !emailPattern.test(businessEmail)) {
    return NextResponse.json(
      { message: "Enter valid email addresses" },
      { status: 400 },
    );
  }
  if (!phonePattern.test(phone) || !phonePattern.test(businessPhone)) {
    return NextResponse.json(
      { message: "Enter valid phone numbers including country code if needed" },
      { status: 400 },
    );
  }
  if (password.length < 8) {
    return NextResponse.json(
      { message: "Password must be at least 8 characters" },
      { status: 400 },
    );
  }
  if (password !== confirmPassword) {
    return NextResponse.json(
      { message: "Passwords do not match" },
      { status: 400 },
    );
  }
  if (gstin && !gstinPattern.test(gstin)) {
    return NextResponse.json(
      { message: "Enter a valid 15-character GSTIN" },
      { status: 400 },
    );
  }

  try {
    await connectDB();

    const existingAccount = await PartnerAccount.findOne({
      $or: [{ email }, { phone }],
    }).select("_id email status");
    if (existingAccount) {
      if (existingAccount.email === email && existingAccount.status === "pending") {
        return NextResponse.json(
          {
            message: "Email verification is still pending",
            requiresOtp: true,
            email,
          },
          { status: 409 },
        );
      }
      return NextResponse.json(
        { message: "An account already exists with this email or phone" },
        { status: 409 },
      );
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const partner = await Partner.create({
      businessName,
      businessType,
      ownerName,
      email: businessEmail,
      phone: businessPhone,
      address: businessAddress,
      city,
      state,
      pincode,
      country,
      ...(gstin ? { gstNumber: gstin } : {}),
      verificationStatus: "unverified",
      onboardingStatus: "incomplete",
    });

    try {
      await PartnerAccount.create({
        name: fullName,
        email,
        phone,
        password: hashedPassword,
        partnerId: partner._id,
        status: "pending",
      });
    } catch (error) {
      await Partner.deleteOne({ _id: partner._id });
      throw error;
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
    await sendOtpEmail(email, fullName, otp);

    return NextResponse.json(
      {
        message: "Verification code sent",
        requiresOtp: true,
        email,
      },
      { status: 201 },
    );
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      return NextResponse.json(
        { message: "An account already exists with this email or phone" },
        { status: 409 },
      );
    }
    console.error("Partner registration error:", error);
    return NextResponse.json(
      { message: "Unable to create your partner account right now" },
      { status: 500 },
    );
  }
}
