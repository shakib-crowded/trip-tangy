import type { Metadata } from "next";
import HotelResults from "@/app/components/Hotels/Results/HotelResults";

type SearchValues = Record<string, string | string[] | undefined>;
const siteUrl = "https://www.triptangy.com";
const ogImage =
  "https://res.cloudinary.com/qbhq0l88/image/upload/q_auto/f_auto/v1797918620/trip_tangy_og_logo.png";

function firstValue(value: string | string[] | undefined) {
  return (Array.isArray(value) ? value[0] : value)?.trim() || "";
}

function cleanDestination(value: string) {
  return value.replace(/\s+/g, " ").slice(0, 80);
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<SearchValues>;
}): Promise<Metadata> {
  const search = await searchParams;
  const destination = cleanDestination(firstValue(search.destination));
  const locationTitle = destination
    ? `Hotels in ${destination}`
    : "Hotel Search Results";
  const description = destination
    ? `Compare available hotels in ${destination}, explore room options and amenities, and find the right stay for your trip with Trip Tangy.`
    : "Compare welcoming hotels and room options across India, explore amenities, and find the right stay for your next trip.";
  const canonicalPath = destination
    ? `/hotels/results?destination=${encodeURIComponent(destination)}`
    : "/hotels/results";

  return {
    title: locationTitle,
    description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title: `${locationTitle} | Trip Tangy`,
      description,
      url: `${siteUrl}${canonicalPath}`,
      siteName: "Trip Tangy",
      type: "website",
      locale: "en_IN",
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: destination
            ? `Hotels in ${destination} - Trip Tangy`
            : "Search hotels with Trip Tangy",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${locationTitle} | Trip Tangy`,
      description,
      images: [ogImage],
      creator: "@triptangy",
      site: "@triptangy",
    },
  };
}

export default async function ResultsPage({
  searchParams,
}: {
  searchParams: Promise<SearchValues>;
}) {
  const search = await searchParams;
  const values = Object.fromEntries(
    Object.entries(search).map(([key, value]) => [
      key,
      Array.isArray(value) ? value[0] || "" : value || "",
    ]),
  ) as Record<string, string>;
  const destination = cleanDestination(values.destination || "");
  const pageName = destination
    ? `Hotels in ${destination}`
    : "Hotel search results";
  const canonicalUrl = destination
    ? `${siteUrl}/hotels/results?destination=${encodeURIComponent(destination)}`
    : `${siteUrl}/hotels/results`;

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
      {
        "@type": "ListItem",
        position: 3,
        name: pageName,
        item: canonicalUrl,
      },
    ],
  };

  return (
    <>
      <HotelResults search={values} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbSchema).replace(/</g, "\\u003c"),
        }}
      />
    </>
  );
}
