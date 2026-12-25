// lib/jwt.ts
import jwt from "jsonwebtoken";

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET!;
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET!;

export interface TokenPayload {
  userId: string;
  email: string;
  name: string;
}

export interface PartnerTokenPayload {
  accountId: string;
  partnerId: string;
  email: string;
  name: string;
  role: "partner";
}

export async function signAccessToken(payload: TokenPayload): Promise<string> {
  return jwt.sign(payload, ACCESS_SECRET, { expiresIn: "15m" });
}

export async function signPartnerToken(
  payload: PartnerTokenPayload,
): Promise<string> {
  return jwt.sign(payload, ACCESS_SECRET, { expiresIn: "7d" });
}

export async function signRefreshToken(payload: TokenPayload): Promise<string> {
  return jwt.sign(payload, REFRESH_SECRET, { expiresIn: "7d" });
}

export async function verifyAccessToken(token: string): Promise<TokenPayload> {
  return jwt.verify(token, ACCESS_SECRET) as TokenPayload;
}

export async function verifyPartnerToken(
  token: string,
): Promise<PartnerTokenPayload> {
  const payload = jwt.verify(token, ACCESS_SECRET);

  if (
    typeof payload === "string" ||
    payload.role !== "partner" ||
    typeof payload.accountId !== "string" ||
    typeof payload.partnerId !== "string" ||
    typeof payload.email !== "string" ||
    typeof payload.name !== "string"
  ) {
    throw new Error("Invalid partner token");
  }

  return payload as PartnerTokenPayload;
}

export async function verifyRefreshToken(token: string): Promise<TokenPayload> {
  return jwt.verify(token, REFRESH_SECRET) as TokenPayload;
}