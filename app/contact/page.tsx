
import type { Metadata } from "next";
import About from "@/app/components/About/About";

const siteUrl = "https://www.triptangy.com";

const aboutImage =
  "https://res.cloudinary.com/qbhq0l88/image/upload/q_auto/f_auto/v1789371344/about_us_page.jpg";

export const metadata: Metadata = {
  title: "About Us | Trip Tangy - Hotel Booking Platform in India",

  description:
    "Get to know Trip Tangy, an Indian hotel booking platform making it easier to discover and book affordable hotels, budget stays, and premium accommodations across India.",

  alternates: {
    canonical: "/about",
  },

  openGraph: {
    title: "About Trip Tangy | Hotel Booking Platform in India",

    description:
      "Discover Trip Tangy's approach to making hotel bookings simple, convenient, and affordable. Explore our platform and find the right accommodation for your stay.",

    url: `${siteUrl}/about`,
    siteName: "Trip Tangy",
    type: "website",
    locale: "en_IN",

    images: [
      {
        url: aboutImage,
        width: 1200,
        height: 630,
        alt: "About Trip Tangy - Online Hotel Booking Platform",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "About Trip Tangy | Hotel Booking Platform",
    description:
      "Learn about Trip Tangy and our mission to make discovering and booking hotels across India simple and convenient.",
    images: [aboutImage],
    creator: "@triptangy",
    site: "@triptangy",
  },
};

const aboutSchema = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  "@id": `${siteUrl}/about#webpage`,
  name: "About Trip Tangy",
  description:
    "Learn about Trip Tangy, an Indian hotel booking platform helping customers discover and book accommodations across India.",
  url: `${siteUrl}/about`,

  isPartOf: {
    "@id": `${siteUrl}/#website`,
  },

  mainEntity: {
    "@id": `${siteUrl}/#organization`,
  },

  primaryImageOfPage: {
    "@type": "ImageObject",
    url: aboutImage,
  },
};

export default function AboutPage() {
  return (
    <>
      <About />

      {/* About Page Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(aboutSchema).replace(/</g, "\\u003c"),
        }}
      />
    </>
  );
}
