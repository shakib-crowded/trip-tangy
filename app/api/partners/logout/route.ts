import { NextResponse } from "next/server";
import { clearPartnerAuthCookie } from "@/lib/cookies";

export async function POST() {
  const response = NextResponse.json({ message: "Logged out" });
  clearPartnerAuthCookie(response);
  return response;
}
