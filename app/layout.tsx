import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import Header from "./components/Common/Header";
import Footer from "./components/Common/Footer";
import { AuthProvider } from "@/context/AuthContext";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const siteUrl = "https://www.triptangy.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),

  title: {
    default: "Trip Tangy | Book Hotels Online at Best Prices in India",
    template: "%s | Trip Tangy",
  },

  description:
    "Discover and book hotels online with Trip Tangy. Explore budget hotels, luxury stays, and affordable accommodations across India with transparent pricing and easy hotel reservations.",

  applicationName: "Trip Tangy",

  authors: [{ name: "Trip Tangy" }],
  creator: "Trip Tangy",
  publisher: "Trip Tangy",

  category: "Hotel Booking",

  classification: "Hotel Booking Platform",

  referrer: "origin-when-cross-origin",

  alternates: {
    canonical: "/",
  },

  openGraph: {
    title: "Trip Tangy | Book Hotels Online at Best Prices",
    description:
      "Find your perfect stay with Trip Tangy. Explore budget-friendly hotels, premium accommodations, and convenient hotel bookings across India.",
    url: siteUrl,
    siteName: "Trip Tangy",
    type: "website",
    locale: "en_IN",
    images: [
      {
        url: "https://res.cloudinary.com/qbhq0l88/image/upload/q_auto/f_auto/v1797918620/trip_tangy_og_logo.png",
        width: 1200,
        height: 630,
        alt: "Trip Tangy - Online Hotel Booking Platform",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Trip Tangy | Book Hotels Online",
    description:
      "Discover affordable hotels and premium stays across India with Trip Tangy. Book your next hotel stay with ease.",
    creator: "@triptangy",
    site: "@triptangy",
    images: [
      "https://res.cloudinary.com/qbhq0l88/image/upload/q_auto/f_auto/v1797918620/trip_tangy_og_logo.png",
    ],
  },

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
};

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${siteUrl}/#organization`,
  name: "Trip Tangy",
  alternateName: "TripTangy",
  url: siteUrl,
  description:
    "Trip Tangy is an online hotel booking platform helping customers discover and book affordable hotels and premium accommodations across India.",
  logo: {
    "@type": "ImageObject",
    url: "https://res.cloudinary.com/qbhq0l88/image/upload/q_auto/f_auto/v1797918904/trip_tangy_org_schema.png",
  },
  sameAs: [
    "https://facebook.com/triptangy",
    "https://instagram.com/triptangy",
    "https://twitter.com/triptangy",
    "https://youtube.com/@triptangy",
    "https://linkedin.com/company/triptangy",
    "https://x.com/triptangy",
    "https://pinterest.com/triptangy",
    "https://threads.com/@triptangy",
  ],
};

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${siteUrl}/#website`,
  name: "Trip Tangy",
  alternateName: "TripTangy",
  url: siteUrl,
  description:
    "Book hotels online with Trip Tangy. Discover budget-friendly hotels and premium accommodations across India.",
  publisher: {
    "@id": `${siteUrl}/#organization`,
  },
  inLanguage: "en-IN",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-IN" className="h-full antialiased">
      <body className={`${outfit.className} min-h-full flex flex-col`}>
        <AuthProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </AuthProvider>

        {/* Google reCaptcha */}
        <Script
          src={`https://www.google.com/recaptcha/api.js?render=${process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY}`}
          strategy="afterInteractive"
        />

        {/* Organization Structured Data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationSchema).replace(/</g, "\\u003c"),
          }}
        />

        {/* Website Structured Data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(websiteSchema).replace(/</g, "\\u003c"),
          }}
        />

        {/* Google Analytics */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-H4CZCZLKR2"
          strategy="afterInteractive"
        />

        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-H4CZCZLKR2');
          `}
        </Script>
      </body>
    </html>
  );
}
