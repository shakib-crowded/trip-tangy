import { NextRequest, NextResponse } from "next/server";
import { getPartnerPortalSession, isRecord, optionalText, text } from "@/lib/partner-portal";
import Partner from "@/models/Partner";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^\+?[1-9]\d{7,14}$/;
const gstinPattern = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
const profileFields = [
  "businessName",
  "businessType",
  "ownerName",
  "email",
  "phone",
  "address",
  "city",
  "state",
  "pincode",
  "country",
  "gstNumber",
] as const;

export async function GET(request: NextRequest) {
  try {
    const session = await getPartnerPortalSession(request);
    if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    if (session.verificationStatus !== "verified") return NextResponse.json({ message: "Your partner profile is awaiting verification" }, { status: 403 });
    const partner = await Partner.findById(session.partnerId)
      .select(`${profileFields.join(" ")} verificationStatus onboardingStatus`)
      .lean();
    if (!partner) return NextResponse.json({ message: "Partner profile not found" }, { status: 404 });
    return NextResponse.json({ profile: partner });
  } catch (error) {
    console.error("Partner profile lookup error:", error);
    return NextResponse.json({ message: "Unable to load your business profile" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  const body: unknown = await request.json().catch(() => null);
  if (!isRecord(body)) return NextResponse.json({ message: "Invalid business profile" }, { status: 400 });

  const set: Record<string, string> = {};
  const required = ["businessName", "businessType", "ownerName", "email", "phone", "address", "city", "state", "pincode", "country"] as const;
  for (const field of required) {
    if (!(field in body)) continue;
    const value = text(body[field], field === "address" ? 500 : 160);
    if (!value) return NextResponse.json({ message: `Enter a valid ${field}` }, { status: 400 });
    set[field] = field === "email" ? value.toLowerCase() : value;
  }
  if ("gstNumber" in body) {
    const value = optionalText(body.gstNumber, 15).toUpperCase();
    if (value && !gstinPattern.test(value)) return NextResponse.json({ message: "Enter a valid 15-character GSTIN" }, { status: 400 });
    set.gstNumber = value;
  }
  if (set.email && !emailPattern.test(set.email)) return NextResponse.json({ message: "Enter a valid business email" }, { status: 400 });
  if (set.phone && !phonePattern.test(set.phone)) return NextResponse.json({ message: "Enter a valid business phone number" }, { status: 400 });
  if (Object.keys(set).length === 0) return NextResponse.json({ message: "No business profile changes were provided" }, { status: 400 });

  try {
    const session = await getPartnerPortalSession(request);
    if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    if (session.verificationStatus !== "verified") return NextResponse.json({ message: "Your partner profile is awaiting verification" }, { status: 403 });
    const profile = await Partner.findByIdAndUpdate(
      session.partnerId,
      { $set: { ...set, onboardingStatus: "completed" } },
      { new: true, runValidators: true },
    ).select(`${profileFields.join(" ")} verificationStatus onboardingStatus`);
    if (!profile) return NextResponse.json({ message: "Partner profile not found" }, { status: 404 });
    return NextResponse.json({ profile, message: "Business profile updated" });
  } catch (error) {
    console.error("Partner profile update error:", error);
    return NextResponse.json({ message: "Unable to update your business profile" }, { status: 500 });
  }
}
