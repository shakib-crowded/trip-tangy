import { redirect } from "next/navigation";
import { getPartnerVerificationStatus } from "@/lib/partner-session";

import type { Metadata } from "next";
import RegisterForm from "@/app/components/Partners/Register/RegisterForm";

// Static metadata for the registration page
export const metadata: Metadata = {
  title: "Become a Partner | List Your Hotel on Trip Tangy",
  description:
    "Create your Trip Tangy partner account to list your hotel, resort, or homestay. Join our network, manage bookings, and grow your hospitality business.",
  keywords: [
    "partner registration",
    "list hotel",
    "Trip Tangy partner",
    "hospitality onboarding",
    "hotel management",
  ],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: {
    canonical: "/partners/register",
  },
  openGraph: {
    title: "Become a Partner | List Your Hotel on Trip Tangy",
    description:
      "Create your Trip Tangy partner account to list your hotel, resort, or homestay. Join our network and start managing your property today.",
    url: "/partners/register",
    siteName: "Trip Tangy",
    type: "website",
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: "Become a Partner | List Your Hotel on Trip Tangy",
    description:
      "Create your Trip Tangy partner account to list your hotel, resort, or homestay.",
  },
};


export default async function PartnerRegisterPage() {
  const verificationStatus = await getPartnerVerificationStatus();
  if (verificationStatus) {
    redirect(
      verificationStatus === "verified"
        ? "/partners/dashboard"
        : "/partners/thank-you",
    );
  }

  return <RegisterForm />;
}
