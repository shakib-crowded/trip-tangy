import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import { clearAuthCookies, setPartnerAuthCookie } from "@/lib/cookies";
import { signPartnerToken } from "@/lib/jwt";
import PartnerAccount from "@/models/PartnerAccount";
import { verifyRecaptcha } from "@/lib/recaptcha-server";

export async function POST(request: NextRequest) {
  const body: unknown = await request.json().catch(() => null);

  const recaptchaToken =
    typeof body === "object" &&
    body !== null &&
    "recaptchaToken" in body &&
    typeof body.recaptchaToken === "string"
      ? body.recaptchaToken
      : "";

  const isHuman = await verifyRecaptcha(recaptchaToken, {
    expectedAction: "partner_login",
    minimumScore: 0.5,
  });

  if (!isHuman) {
    return NextResponse.json(
      {
        success: false,
        message: "Security verification failed. Please try again.",
      },
      { status: 403 },
    );
  }

  if (
    typeof body !== "object" ||
    body === null ||
    !("email" in body) ||
    !("password" in body) ||
    typeof body.email !== "string" ||
    typeof body.password !== "string" ||
    !body.email.trim() ||
    !body.password
  ) {
    return NextResponse.json(
      { message: "Email and password are required" },
      { status: 400 },
    );
  }

  try {
    await connectDB();
    const email = body.email.trim().toLowerCase();
    const account = await PartnerAccount.findOne({ email }).select("+password");
    if (!account || !(await bcrypt.compare(body.password, account.password))) {
      return NextResponse.json(
        { message: "Invalid email or password" },
        { status: 401 },
      );
    }
    if (account.status === "pending") {
      return NextResponse.json(
        {
          message: "Verify your email address to continue",
          requiresOtp: true,
          email: account.email,
        },
        { status: 403 },
      );
    }
    if (account.status !== "active") {
      return NextResponse.json(
        { message: "This partner account is not active" },
        { status: 403 },
      );
    }

    await PartnerAccount.updateOne(
      { _id: account._id },
      { $set: { lastLoginAt: new Date() } },
    );
    const user = {
      accountId: account._id.toString(),
      partnerId: account.partnerId.toString(),
      email: account.email,
      name: account.name,
      role: "partner" as const,
    };
    const token = await signPartnerToken(user);
    const response = NextResponse.json({ message: "Login successful", user });
    setPartnerAuthCookie(response, token);
    clearAuthCookies(response);
    return response;
  } catch (error) {
    console.error("Partner login error:", error);
    return NextResponse.json(
      { message: "Unable to log in right now" },
      { status: 500 },
    );
  }
}
