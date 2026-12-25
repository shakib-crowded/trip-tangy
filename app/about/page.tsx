
import type { Metadata } from "next";
import About from "@/app/components/About/About";


const aboutImage =
  "https://res.cloudinary.com/qbhq0l88/image/upload/q_auto/f_auto/v1789371344/about_us_page.jpg";

export const metadata: Metadata = {
  title: "About Us | Trip Tangy",
  description:
    "Discover Trip Tangy, an Indian hotel booking platform making hotel reservations simple, affordable, and convenient. Find the right stay for every occasion.",
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title: "About Trip Tangy | Your Hotel Booking Platform",
    description:
      "Discover a simpler way to find and book hotels with Trip Tangy. Explore affordable stays, compare options, and book with confidence.",
    url: "/about",
    siteName: "Trip Tangy",
    type: "website",
    locale: "en_IN",
    images: [
      {
        url: aboutImage,
        width: 1200,
        height: 630,
        alt: "Trip Tangy - Hotel Booking Platform",
      },
    ],
  },
};

const aboutSchema = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  name: "About Trip Tangy",
  description:
    "Learn about Trip Tangy, an Indian hotel booking platform committed to making hotel reservations simple, convenient, and affordable.",
  url: "https://www.triptangy.com/about",
  mainEntity: {
    "@type": "Organization",
    name: "Trip Tangy",
    url: "https://www.triptangy.com",
    description:
      "Trip Tangy is a hotel booking platform helping travellers discover and book hotels across destinations.",
    founder: {
      "@type": "Person",
      name: "Shakib Ansari",
    },
  },
};



export default function page() {
  return (
    <>

    <About />
    
      {/* Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(aboutSchema),
        }}
      />

    </>

    
  );
}
