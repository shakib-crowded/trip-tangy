// lib/apiAuth.ts
import { NextRequest, NextResponse } from "next/server";
import { verifyAccessToken } from "@/lib/jwt";

type AdminAuthResult =
  | { userId: string; error?: undefined }
  | { userId?: undefined; error: NextResponse };

// Admin/Partner authentication will be added separately from User auth.
export async function requireAdmin(req: NextRequest): Promise<AdminAuthResult> {
  const accessToken = req.cookies.get("accessToken")?.value;
  if (!accessToken) {
    return { error: NextResponse.json({ message: "Unauthorized" }, { status: 401 }) };
  }

  try {
    await verifyAccessToken(accessToken);
  } catch {
    return { error: NextResponse.json({ message: "Unauthorized" }, { status: 401 }) };
  }

  return {
    error: NextResponse.json(
      { message: "Admin authentication is not configured" },
      { status: 403 },
    ),
  };
}