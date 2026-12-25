import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Booking from "@/app/components/Hotels/Slug/Book/Booking";
import { connectDB } from "@/lib/mongodb";
import Hotel from "@/models/Hotel";

const getBookableHotel = cache(async (slug: string) => {
  await connectDB();
  const hotel = await Hotel.findOne({ slug, status: "published" })
    .select("name address.city")
    .lean();

  return hotel
    ? { name: hotel.name, city: hotel.address.city }
    : null;
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const hotel = await getBookableHotel(slug);
  const title = hotel
    ? `Complete your booking at ${hotel.name} | Trip Tangy`
    : "Complete your hotel booking | Trip Tangy";
  const description = hotel
    ? `Review your stay at ${hotel.name} in ${hotel.city}, confirm room and guest details, and continue to payment with Trip Tangy.`
    : "Review your hotel stay, room, and guest details before continuing to payment with Trip Tangy.";

  return {
    title,
    description,
    robots: { index: false, follow: false },
  };
}

type SearchValues = Record<string, string | string[] | undefined>;

function isoDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

export default async function BookingPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<SearchValues>;
}) {
  const [{ slug }, rawSearch] = await Promise.all([params, searchParams]);
  const hotel = await getBookableHotel(slug);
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

  return (
    <Booking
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
  );
}
