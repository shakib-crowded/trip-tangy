import { cookies } from "next/headers";
import { connectDB } from "@/lib/mongodb";
import { verifyPartnerToken } from "@/lib/jwt";
import Partner from "@/models/Partner";
import PartnerAccount from "@/models/PartnerAccount";

export async function getPartnerVerificationStatus() {
  const cookieStore = await cookies();
  const token = cookieStore.get("partnerToken")?.value;
  if (!token) return null;

  let payload;
  try {
    payload = await verifyPartnerToken(token);
  } catch {
    return null;
  }

  await connectDB();
  const account = await PartnerAccount.findOne({
    _id: payload.accountId,
    partnerId: payload.partnerId,
    status: "active",
  }).select("partnerId");
  if (!account) return null;

  const partner = await Partner.findById(account.partnerId).select(
    "verificationStatus",
  );
  return partner?.verificationStatus ?? null;
}
