import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import HotelDetail from "@/app/components/Hotels/Slug/HotelDetail";
import { connectDB } from "@/lib/mongodb";
import Hotel from "@/models/Hotel";

const siteUrl = "https://www.triptangy.com";

type SearchValues = Record<string, string | string[] | undefined>;

type HotelSeoData = {
  name: string;
  slug: string;
  description: string;
  propertyType: string;
  starRating: number | null;
  images: { url: string; alt: string }[];
  amenities: string[];
  address: {
    addressLine1: string;
    addressLine2: string;
    city: string;
    state: string;
    country: string;
    pincode: string;
  };
  location?: {
    latitude?: number;
    longitude?: number;
  };
};

const getPublishedHotel = cache(
  async (slug: string): Promise<HotelSeoData | null> => {
    await connectDB();
    const hotel = await Hotel.findOne({ slug, status: "published" })
      .select(
        "name slug description propertyType starRating images amenities address location",
      )
      .lean();

    if (!hotel) return null;

    return {
      name: hotel.name,
      slug: hotel.slug,
      description: hotel.description,
      propertyType: hotel.propertyType,
      starRating: hotel.starRating,
      images: hotel.images,
      amenities: hotel.amenities,
      address: hotel.address,
      location: hotel.location,
    };
  },
);

function hotelDescription(hotel: HotelSeoData) {
  const description = hotel.description.replace(/\s+/g, " ").trim();
  const conciseDescription =
    description.length > 155
      ? `${description.slice(0, 155).replace(/\s+\S*$/, "")}…`
      : description;
  return (
    conciseDescription ||
    `Explore rooms, amenities, and availability at ${hotel.name} in ${hotel.address.city} with Trip Tangy.`
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const hotel = await getPublishedHotel(slug);

  if (!hotel) {
    return {
      title: "Hotel not found",
      robots: { index: false, follow: true },
    };
  }

  const title = `${hotel.name} in ${hotel.address.city} | Book with Trip Tangy`;
  const description = hotelDescription(hotel);
  const canonical = `/hotels/${encodeURIComponent(hotel.slug)}`;
  const primaryImage =
    hotel.images.find((image) => image.url)?.url;

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: `${siteUrl}${canonical}`,
      siteName: "Trip Tangy",
      type: "website",
      locale: "en_IN",
      ...(primaryImage
        ? {
            images: [
              {
                url: primaryImage,
                alt:
                  hotel.images.find((image) => image.url === primaryImage)?.alt ||
                  `${hotel.name} in ${hotel.address.city}`,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(primaryImage ? { images: [primaryImage] } : {}),
      creator: "@triptangy",
      site: "@triptangy",
    },
  };
}

function isoDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

export default async function HotelPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<SearchValues>;
}) {
  const [{ slug }, rawSearch] = await Promise.all([params, searchParams]);
  const hotel = await getPublishedHotel(slug);
  if (!hotel) notFound();

  const search = Object.fromEntries(
    Object.entries(rawSearch).map(([key, value]) => [
      key,
      Array.isArray(value) ? value[0] || "" : value || "",
    ]),
  ) as Record<string, string>;
  const tomorrow = new Date();
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
  const followingDay = new Date(tomorrow);
  followingDay.setUTCDate(followingDay.getUTCDate() + 1);
  const canonicalUrl = `${siteUrl}/hotels/${encodeURIComponent(hotel.slug)}`;
  const hotelSchema = {
    "@context": "https://schema.org",
    "@type": "Hotel",
    "@id": `${canonicalUrl}#hotel`,
    name: hotel.name,
    description: hotelDescription(hotel),
    url: canonicalUrl,
    image: hotel.images.map((image) => image.url).filter(Boolean),
    address: {
      "@type": "PostalAddress",
      streetAddress: [hotel.address.addressLine1, hotel.address.addressLine2]
        .filter(Boolean)
        .join(", "),
      addressLocality: hotel.address.city,
      addressRegion: hotel.address.state,
      postalCode: hotel.address.pincode,
      addressCountry: hotel.address.country || "IN",
    },
    ...(hotel.starRating
      ? {
          starRating: {
            "@type": "Rating",
            ratingValue: hotel.starRating,
            bestRating: 5,
          },
        }
      : {}),
    ...(hotel.amenities.length
      ? {
          amenityFeature: hotel.amenities.map((amenity) => ({
            "@type": "LocationFeatureSpecification",
            name: amenity,
            value: true,
          })),
        }
      : {}),
    ...(typeof hotel.location?.latitude === "number" &&
    typeof hotel.location.longitude === "number"
      ? {
          geo: {
            "@type": "GeoCoordinates",
            latitude: hotel.location.latitude,
            longitude: hotel.location.longitude,
          },
        }
      : {}),
  };
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
      {
        "@type": "ListItem",
        position: 2,
        name: "Hotels",
        item: `${siteUrl}/hotels`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: hotel.name,
        item: canonicalUrl,
      },
    ],
  };

  return (
    <>
      <HotelDetail
        slug={slug}
        search={{
          ...search,
          checkIn: search.checkIn || isoDate(tomorrow),
          checkOut: search.checkOut || isoDate(followingDay),
          adults: search.adults || "2",
          children: search.children || "0",
          rooms: search.rooms || "1",
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [hotelSchema, breadcrumbSchema],
          }).replace(/</g, "\\u003c"),
        }}
      />
    </>
  );
}
