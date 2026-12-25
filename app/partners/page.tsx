
import type { Metadata } from "next";
import Partners from "@/app/components/Partners/Partners";

export const metadata: Metadata = {
  title: "List Your Hotel on Trip Tangy | Become a Hotel Partner",
  description:
    "List your hotel, resort, or homestay on Trip Tangy. Create your property profile, showcase your rooms and amenities, and connect with travellers searching for stays in India.",
  alternates: {
    canonical: "/partners",
  },
  openGraph: {
    title: "List Your Hotel on Trip Tangy | Become a Hotel Partner",
    description:
      "Bring your hotel, resort, or homestay to Trip Tangy. Create your property profile and connect with travellers looking for their next stay.",
    url: "https://www.triptangy.com/partners",
    siteName: "Trip Tangy",
    type: "website",
    images: [
      {
        url: "https://res.cloudinary.com/qbhq0l88/image/upload/q_auto/f_auto/v1797918620/trip_tangy_og_logo.png",
        width: 1200,
        height: 630,
        alt: "List your hotel or property on Trip Tangy",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "List Your Hotel on Trip Tangy | Become a Hotel Partner",
    description:
      "Join Trip Tangy as a hotel partner. List your hotel, resort, or homestay and showcase your property to travellers.",
    images: ["https://res.cloudinary.com/qbhq0l88/image/upload/q_auto/f_auto/v1797918620/trip_tangy_og_logo.png"],
  },
};

export default function Page() {
  return <Partners />;
}
