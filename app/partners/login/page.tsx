
import { redirect } from "next/navigation";
import LoginForm from "@/app/components/Partners/Login/LoginForm";
import { getPartnerVerificationStatus } from "@/lib/partner-session";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Partner Login | Trip Tangy Partner Portal",
  description:
    "Log in to your Trip Tangy partner account to manage your hotel property, room listings, bookings, and availability.",
  robots: {
    index: false,
    follow: true,
    googleBot: {
      index: false,
      follow: true,
    },
  },
  alternates: {
    canonical: "/partners/login",
  },
  openGraph: {
    title: "Partner Login | Trip Tangy Partner Portal",
    description:
      "Access your Trip Tangy partner dashboard to manage your hotel property, room listings, bookings, and availability.",
    url: "https://www.triptangy.com/partners/login",
    siteName: "Trip Tangy",
    type: "website",
    locale: "en_IN",
  },
  twitter: {
    card: "summary",
    title: "Partner Login | Trip Tangy Partner Portal",
    description:
      "Log in to your Trip Tangy partner account and manage your hotel property and bookings.",
  },
};

export default async function PartnerLoginPage() {
  const verificationStatus = await getPartnerVerificationStatus();

  if (verificationStatus) {
    redirect(
      verificationStatus === "verified"
        ? "/partners/dashboard"
        : "/partners/thank-you",
    );
  }

  return <LoginForm />;
}
