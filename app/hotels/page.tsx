
import type { Metadata } from "next";
import { Hero } from "../components/Common/Hero";
import HotelList from "../components/Hotels/HotelList";
import HotelsWithTT from "../components/Hotels/HotelsWithTT";

const siteUrl = "https://www.triptangy.com";

const ogImage =
  "https://res.cloudinary.com/qbhq0l88/image/upload/q_auto/f_auto/v1797918620/trip_tangy_og_logo.png";

export const metadata: Metadata = {
  title: "Hotels in India | Search & Book Hotels Online",

  description:
    "Explore hotels across India with Trip Tangy. Discover affordable hotels, budget stays, and premium accommodations. Compare hotel options, explore amenities, and book your stay online.",

  alternates: {
    canonical: "/hotels",
  },

  openGraph: {
    title: "Hotels in India | Search & Book Hotels Online - Trip Tangy",

    description:
      "Find your perfect stay with Trip Tangy. Explore budget-friendly hotels and premium accommodations across India and book your hotel online with ease.",

    url: `${siteUrl}/hotels`,
    siteName: "Trip Tangy",
    type: "website",
    locale: "en_IN",

    images: [
      {
        url: ogImage,
        width: 1200,
        height: 630,
        alt: "Search and Book Hotels Online Across India - Trip Tangy",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",

    title: "Hotels in India | Book Hotels Online - Trip Tangy",

    description:
      "Discover affordable hotels, budget stays, and premium accommodations across India. Search and book your next hotel stay with Trip Tangy.",

    images: [ogImage],
    creator: "@triptangy",
    site: "@triptangy",
  },
};

// Breadcrumb Structured Data
const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    {
      "@type": "ListItem",
      position: 1,
      name: "Home",
      item: siteUrl,
    },
    {
      "@type": "ListItem",
      position: 2,
      name: "Hotels",
      item: `${siteUrl}/hotels`,
    },
  ],
};

export default function Page() {
  return (
    <>
      <Hero />
      <HotelList />
      <HotelsWithTT />

      {/* Breadcrumb Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbSchema).replace(/</g, "\\u003c"),
        }}
      />
    </>
  );
}
