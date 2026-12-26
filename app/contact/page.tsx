
import type { Metadata } from "next";
import Contact from "@/app/components/Contact/Contact";

const siteUrl = "https://www.triptangy.com";

const contactImage =
  "https://res.cloudinary.com/qbhq0l88/image/upload/q_auto/f_auto/v1789371344/about_us_page.jpg";

export const metadata: Metadata = {
  title: "Contact Us | Trip Tangy Hotel Booking Support",

  description:
    "Get in touch with Trip Tangy for assistance with hotel bookings, reservations, property listings, or general enquiries. Our team is here to help.",

  alternates: {
    canonical: "/contact",
  },

  openGraph: {
    title: "Contact Trip Tangy | Hotel Booking Support",

    description:
      "Need help with your hotel booking or have a question about Trip Tangy? Contact our team for assistance with reservations, hotel listings, and general enquiries.",

    url: `${siteUrl}/contact`,
    siteName: "Trip Tangy",
    type: "website",
    locale: "en_IN",

    images: [
      {
        url: contactImage,
        width: 1200,
        height: 630,
        alt: "Contact Trip Tangy - Hotel Booking Support",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Contact Us | Trip Tangy Hotel Booking Support",
    description:
      "Contact Trip Tangy for help with hotel bookings, reservations, property listings, and general enquiries.",
    images: [contactImage],
    creator: "@triptangy",
    site: "@triptangy",
  },
};

const contactSchema = {
  "@context": "https://schema.org",
  "@type": "ContactPage",
  "@id": `${siteUrl}/contact#webpage`,
  name: "Contact Trip Tangy",
  description:
    "Contact Trip Tangy for assistance with hotel bookings, reservations, property listings, and general enquiries.",
  url: `${siteUrl}/contact`,

  isPartOf: {
    "@id": `${siteUrl}/#website`,
  },

  mainEntity: {
    "@id": `${siteUrl}/#organization`,
  },

  primaryImageOfPage: {
    "@type": "ImageObject",
    url: contactImage,
  },
};

export default function page() {
  return (
    <>
      <Contact />

      {/* Contact Page Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(contactSchema).replace(/</g, "\\u003c"),
        }}
      />
    </>
  );
}
