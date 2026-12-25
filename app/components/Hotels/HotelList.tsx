// app/components/Hotels/HotelList.tsx
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowUpRight,
  Building2,
  RefreshCw,
  SearchX,
} from "lucide-react";
import HotelCard, { HotelCardData } from "./HotelCard";

export default function HotelList() {
  const [hotels, setHotels] = useState<HotelCardData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadHotels() {
      try {
        const response = await fetch("/api/hotels?limit=12");
        const data = (await response.json()) as {
          hotels?: HotelCardData[];
          message?: string;
        };
        if (!response.ok) {
          throw new Error(data.message || "Unable to load hotels.");
        }
        if (active) {
          setHotels(
            (data.hotels ?? []).filter((hotel) => hotel.isActive === true),
          );
          setError("");
        }
      } catch (requestError) {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Unable to load hotels. Please try again.",
          );
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }

    void loadHotels();
    return () => {
      active = false;
    };
  }, [reloadCount]);

  return (
    <section className="relative overflow-hidden bg-light">
      <div className="relative mx-auto max-w-7xl px-5 py-16 sm:px-6 sm:py-20 lg:px-10">
        <div className="mb-9 flex flex-col items-start justify-between gap-5 sm:mb-11 sm:flex-row sm:items-end">
          <div className="max-w-3xl">
            <h2 className="max-w-2xl font-(family-name:--font-display) text-3xl leading-[1.12] font-bold tracking-tight text-[#18251f] sm:text-4xl lg:text-[48px]">
              Find a stay that feels{" "}
              <span className="text-primary">made for your trip</span>
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-7 text-[#68736e]">
              Thoughtfully selected hotels for every kind of getaway, with
              great locations and memorable comfort.
            </p>
          </div>

          {!isLoading && !error && hotels.length > 0 && (
            <div className="flex shrink-0 items-center gap-3 rounded-full border border-[#dedfd8] bg-white px-4 py-2.5 shadow-[0_8px_30px_-20px_rgba(24,37,31,0.35)]">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                <Building2 className="h-4 w-4 text-primary" />
              </span>
              <div>
                <p className="text-sm font-bold text-[#18251f]">
                  {hotels.length} {hotels.length === 1 ? "stay" : "stays"}
                </p>
                <p className="text-[11px] text-[#87918c]">ready to explore</p>
              </div>
            </div>
          )}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((item) => (
              <div
                key={item}
                className="overflow-hidden rounded-[22px] border border-[#e7e7e0] bg-white"
              >
                <div className="aspect-[1.42/1] animate-pulse bg-[#ebece6]" />
                <div className="space-y-3 p-5">
                  <div className="h-5 w-3/4 animate-pulse rounded-full bg-[#eceee8]" />
                  <div className="h-4 w-1/2 animate-pulse rounded-full bg-[#f0f1ec]" />
                  <div className="h-12 w-full animate-pulse rounded-lg bg-[#f3f4ef]" />
                  <div className="h-px w-full bg-[#ecece7]" />
                  <div className="h-8 w-2/5 animate-pulse rounded-lg bg-[#eceee8]" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div
            role="alert"
            className="flex flex-col items-center rounded-3xl border border-red-100 bg-white px-5 py-14 text-center shadow-[0_20px_60px_-40px_rgba(127,29,29,0.35)]"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50">
              <AlertCircle className="h-5 w-5 text-red-600" />
            </span>
            <h3 className="mt-4 font-semibold text-[#18251f]">
              We couldn&apos;t load the hotels
            </h3>
            <p className="mt-1 max-w-md text-sm leading-6 text-[#6f7773]">
              {error}
            </p>
            <button
              type="button"
              onClick={() => {
                setIsLoading(true);
                setReloadCount((count) => count + 1);
              }}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#18251f] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary"
            >
              <RefreshCw className="h-4 w-4" />
              Try again
            </button>
          </div>
        ) : hotels.length === 0 ? (
          <div className="flex flex-col items-center rounded-3xl border border-dashed border-[#d9ddd5] bg-white/70 px-5 py-16 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#eff1eb]">
              <SearchX className="h-5 w-5 text-[#7c8982]" />
            </span>
            <h3 className="mt-4 font-semibold text-[#18251f]">
              No stays available right now
            </h3>
            <p className="mt-1 text-sm text-[#7c8580]">
              New hotels are added regularly — please check back soon.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {hotels.map((hotel) => (
              <HotelCard key={hotel._id} hotel={hotel} />
            ))}
          </div>
        )}

        {!isLoading && !error && hotels.length > 0 && (
          <div className="mt-9 flex justify-center">
            <Link
              href="/hotels/results"
              className="group inline-flex items-center gap-2 rounded-full border border-[#dcded6] bg-white px-5 py-3 text-sm font-bold text-[#18251f] shadow-[0_10px_30px_-22px_rgba(24,37,31,0.5)] transition hover:border-primary hover:text-primary"
            >
              Explore all stays
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
