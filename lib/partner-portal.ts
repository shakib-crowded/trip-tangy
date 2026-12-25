import { NextRequest } from "next/server";
import { isValidObjectId } from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { verifyPartnerToken } from "@/lib/jwt";
import Partner from "@/models/Partner";
import PartnerAccount from "@/models/PartnerAccount";

export interface PartnerPortalSession {
  accountId: string;
  partnerId: string;
  verificationStatus: "unverified" | "verified";
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isId(value: string): boolean {
  return isValidObjectId(value);
}

export function text(value: unknown, maxLength = 5000): string | null {
  if (typeof value !== "string") return null;
  const result = value.trim();
  return result.length > 0 && result.length <= maxLength ? result : null;
}

export function optionalText(value: unknown, maxLength = 5000): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLength);
}

export function stringList(value: unknown, maxItems = 30): string[] | null {
  if (!Array.isArray(value) || value.length > maxItems) return null;
  const items = value.map((item) =>
    typeof item === "string" ? item.trim() : "",
  );
  if (items.some((item) => !item || item.length > 300)) return null;
  return [...new Set(items)];
}

export function imageList(
  value: unknown,
): { url: string; alt: string }[] | null {
  if (!Array.isArray(value) || value.length > 20) return null;
  const images: { url: string; alt: string }[] = [];

  for (const item of value) {
    if (!isRecord(item) || typeof item.url !== "string") return null;
    const url = item.url.trim();
    try {
      const parsed = new URL(url);
      if (!["http:", "https:"].includes(parsed.protocol)) return null;
    } catch {
      return null;
    }
    images.push({
      url,
      alt: typeof item.alt === "string" ? item.alt.trim().slice(0, 300) : "",
    });
  }

  return images;
}

export function parseDate(value: unknown): Date | null {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null;
  }
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value
    ? null
    : date;
}

export async function getPartnerPortalSession(
  request: NextRequest,
): Promise<PartnerPortalSession | null> {
  const token = request.cookies.get("partnerToken")?.value;
  if (!token) return null;

  let payload;
  try {
    payload = await verifyPartnerToken(token);
  } catch {
    return null;
  }

  if (!isId(payload.accountId) || !isId(payload.partnerId)) return null;
  await connectDB();
  const account = await PartnerAccount.findOne({
    _id: payload.accountId,
    partnerId: payload.partnerId,
    status: "active",
  }).select("_id partnerId");
  if (!account) return null;

  const partner = await Partner.findById(account.partnerId).select(
    "verificationStatus",
  );
  if (!partner) return null;

  return {
    accountId: account._id.toString(),
    partnerId: account.partnerId.toString(),
    verificationStatus: partner.verificationStatus,
  };
}
