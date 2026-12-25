
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connectDB } from "@/lib/mongodb";
import { verifyPartnerToken } from "@/lib/jwt";
import Partner from "@/models/Partner";
import PartnerAccount from "@/models/PartnerAccount";
import ThankYou from "@/app/components/Partners/ThankYou/ThankYou";

export const metadata: Metadata = {
  title: "Registration Received | Trip Tangy Partner Portal",
  description:
    "Thank you for registering with Trip Tangy. Your hotel partner profile is awaiting verification by our team. Once approved, you can access your partner dashboard and list your property.",
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default async function page() {
  const cookieStore = await cookies();
  const token = cookieStore.get("partnerToken")?.value;

  if (!token) redirect("/partners/login");

  let payload;

  try {
    payload = await verifyPartnerToken(token);
  } catch {
    redirect("/partners/login");
  }

  await connectDB();

  const account = await PartnerAccount.findOne({
    _id: payload.accountId,
    partnerId: payload.partnerId,
    status: "active",
  }).select("_id partnerId");

  if (!account) redirect("/partners/login");

  const partner = await Partner.findById(account.partnerId).select(
    "verificationStatus",
  );

  if (!partner) redirect("/partners/login");

  if (partner.verificationStatus === "verified") {
    redirect("/partners/dashboard");
  }

  return <ThankYou />;
}
