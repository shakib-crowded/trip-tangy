import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connectDB } from "@/lib/mongodb";
import { verifyPartnerToken } from "@/lib/jwt";
import Partner from "@/models/Partner";
import PartnerAccount from "@/models/PartnerAccount";
import Dashboard from "@/app/components/Partners/Dashboard/Dashboard";

export const metadata: Metadata = {
  title: "Partner Dashboard | Trip Tangy Partner Portal",
  description:
    "Manage your Trip Tangy hotel property, room listings, bookings, and availability from your partner dashboard.",
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default async function page({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { tab } = await searchParams;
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
  }).select("_id name email partnerId");
  if (!account) redirect("/partners/login");

  const partner = await Partner.findById(account.partnerId).select(
    "verificationStatus",
  );
  if (!partner) redirect("/partners/login");
  if (partner.verificationStatus !== "verified") {
    redirect("/partners/thank-you");
  }

  return (
    <Dashboard
      accountName={account.name}
      accountEmail={account.email}
      initialTab={typeof tab === "string" ? tab : undefined}
    />
  );
}
