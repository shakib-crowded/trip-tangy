"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowUpDown, MapPin, Search } from "lucide-react";
import HotelCard, { HotelCardData } from "@/app/components/Hotels/HotelCard";

export default function HotelResultsClient({
  search,
}: {
  search: Record<string, string>;
}) {
  const [hotels, setHotels] = useState<HotelCardData[]>([]);
  const [destination, setDestination] = useState(search.destination || "");
  const [sort, setSort] = useState("recommended");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const apiQuery = new URLSearchParams(); 
  
  for (const key of [
    "destination",
    "destinationId",
    "checkIn",
    "checkOut",
    "rooms",
    "adults",
    "children",
  ]) {
    if (search[key]) apiQuery.set(key, search[key]);
  }
  apiQuery.set("limit", "30");
  const apiQueryString = apiQuery.toString();

  useEffect(() => {
    let active = true;
    fetch(`/api/hotels?${apiQueryString}`, { cache: "no-store" })
      .then(async (response) => {
        const data = (await response.json()) as {
          hotels?: HotelCardData[];
          message?: string;
        };
        if (!response.ok)
          throw new Error(data.message || "Unable to load hotels.");
        if (active) {
          setHotels(data.hotels || []);
          setError("");
        }
      })
      .catch((cause) => {
        if (active) {
          setError(
            cause instanceof Error ? cause.message : "Unable to load hotels.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [apiQueryString]);

  const visibleHotels = useMemo(() => {
    const result = [...hotels];
    if (sort === "price") {
      const lowestPrice = (hotel: HotelCardData) =>
        hotel.rooms.length
          ? Math.min(...hotel.rooms.map((room) => room.basePrice))
          : Infinity;
      result.sort((a, b) => lowestPrice(a) - lowestPrice(b));
    } else if (sort === "rating") {
      result.sort((a, b) => b.starRating - a.starRating);
    }
    return result;
  }, [hotels, sort]);

  const params = new URLSearchParams(search).toString();
  const stayDates =
    search.checkIn && search.checkOut
      ? `${new Date(`${search.checkIn}T00:00:00`).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
        })} – ${new Date(`${search.checkOut}T00:00:00`).toLocaleDateString(
          "en-IN",
          { day: "numeric", month: "short" },
        )}`
      : "Choose your dates at the hotel";

  return (
    <div className="min-h-[70vh] bg-[#f7f6f1] pb-20">
      <div className="border-b border-[#e8e5dc] bg-[#f0eee7]">
        <div className="mx-auto max-w-7xl px-5 pb-10 pt-8 sm:px-8 sm:pb-14">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-secondary transition hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to home
          </Link>
          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <h1 className="mt-3 max-w-2xl font-(family-name:--font-display) text-4xl font-medium tracking-tight text-primary sm:text-5xl">
                {search.destination
                  ? `A good stay in ${search.destination}`
                  : "Find a place to feel at home"}
              </h1>
              <p className="mt-3 text-sm text-secondary">
                {stayDates}
                {search.adults &&
                  ` · ${search.adults} adult${search.adults === "1" ? "" : "s"}`}
                {search.rooms &&
                  ` · ${search.rooms} room${search.rooms === "1" ? "" : "s"}`}
              </p>
            </div>
            <form
              action="/hotels/results"
              className="flex w-full max-w-lg items-center gap-2 rounded-full border border-[#e4e0d5] bg-white p-2 pl-4 shadow-sm"
            >
              <MapPin className="h-4 w-4 shrink-0 text-secondary" />
              <input
                name="destination"
                value={destination}
                onChange={(event) => setDestination(event.target.value)}
                placeholder="City, region or hotel"
                aria-label="Destination"
                className="min-w-0 flex-1 bg-transparent py-2 text-sm text-secondary outline-none placeholder:text-[#0e327a]"
              />
              {Object.entries(search)
                .filter(([key]) => key !== "destination")
                .map(([key, value]) => (
                  <input key={key} type="hidden" name={key} value={value} />
                ))}
              <button
                type="submit"
                aria-label="Search destinations"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-white transition hover:bg-secondary cursor-pointer"
              >
                <Search className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      </div>

      <section className="mx-auto max-w-7xl px-5 py-9 sm:px-8 sm:py-12 bg-light">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm text-[#788179]">
              {loading
                ? "Finding thoughtful stays…"
                : `${visibleHotels.length} stays`}
            </p>
            <h2 className="mt-1 text-xl font-semibold tracking-tight text-secondary">
              {search.destination
                ? `Stays around ${search.destination}`
                : "Places to stay"}
            </h2>
          </div>
          <label className="flex items-center gap-2 rounded-full border border-[#e4e0d5] bg-white px-4 py-2.5 text-sm text-[#536058]">
            <ArrowUpDown className="h-4 w-4 text-secondary" />
            <span className="sr-only">Sort hotels</span>
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              className="bg-transparent outline-none text-secondary"
            >
              <option value="recommended">Recommended</option>
              <option value="price">Price: low to high</option>
              <option value="rating">Guest rating</option>
            </select>
          </label>
        </div>

        {error ? (
          <div
            role="alert"
            className="rounded-2xl border border-rose-200 bg-white p-8 text-center text-sm text-rose-700"
          >
            {error}
          </div>
        ) : loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }, (_, index) => (
              <div
                key={index}
                className="aspect-[1.2/1] animate-pulse rounded-2xl bg-[#e9e7df]"
              />
            ))}
          </div>
        ) : visibleHotels.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visibleHotels.map((hotel) => (
              <HotelCard key={hotel._id} hotel={hotel} searchParams={params} />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-[#d9d5c9] bg-white px-6 py-16 text-center">
            <p className="font-(family-name:--font-display) text-2xl text-secondary">
              {search.checkIn && search.checkOut
                ? "No stays match those dates"
                : "No stays here just yet"}
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-secondary">
              {search.checkIn && search.checkOut
                ? "Try changing your dates or searching a nearby destination."
                : "Try a nearby city, or explore all of our available stays."}
            </p>
            <Link
              href="/hotels/results"
              className="mt-6 inline-flex rounded-full bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-secondary"
            >
              Explore all stays
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
