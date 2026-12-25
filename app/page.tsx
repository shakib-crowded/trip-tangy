
import type { Metadata } from "next";
import { Hero } from "./components/Common/Hero";
import WhyChooseTT from "./components/Home/WhyChooseTT";
import PlanningSteps from "./components/Home/PlanningSteps";
import FrequentlyAskedQuestions from "./components/Home/FrequentlyAskedQuestions";

const siteUrl = "https://www.triptangy.com";

const ogImage =
  "https://res.cloudinary.com/qbhq0l88/image/upload/q_auto/f_auto/v1797918620/trip_tangy_og_logo.png";

export const metadata: Metadata = {
  title: "Hotel Booking in India | Book Hotels Online - Trip Tangy",

  description:
    "Book hotels online with Trip Tangy. Discover affordable hotels, budget stays, and premium accommodations across India. Compare hotel options and reserve your perfect stay with ease.",

  alternates: {
    canonical: "/",
  },

  openGraph: {
    title: "Hotel Booking in India | Book Hotels Online - Trip Tangy",

    description:
      "Find and book hotels across India with Trip Tangy. Explore affordable stays, budget-friendly hotels, and premium accommodations with convenient online reservations.",

    url: siteUrl,
    siteName: "Trip Tangy",
    type: "website",
    locale: "en_IN",

    images: [
      {
        url: ogImage,
        width: 1200,
        height: 630,
        alt: "Trip Tangy - Online Hotel Booking Platform in India",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",

    title: "Book Hotels Online in India | Trip Tangy",

    description:
      "Discover affordable hotels and premium stays across India. Compare hotel options and book your next stay online with Trip Tangy.",

    images: [ogImage],
    creator: "@triptangy",
    site: "@triptangy",
  },
};

// Homepage Breadcrumb Structured Data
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
  ],
};

export default function Page() {
  return (
    <>
      <Hero />
      <PlanningSteps />
      <WhyChooseTT />
      <FrequentlyAskedQuestions />

      {/* Homepage Breadcrumb Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbSchema).replace(/</g, "\\u003c"),
        }}
      />
    </>
  );
}
