// app/components/Hotels/HotelCard.tsx

import Link from "next/link";
import { MapPin, Star, ArrowRight } from "lucide-react";
import { formatINR, lowestRoomPrice } from "@/lib/format";
import Image from "next/image";

export interface HotelCardData {
  _id: string;
  slug: string;
  name: string;
  city: string;
  description: string;
  starRating: number;
  images: string[];
  amenities: string[];
  rooms: { basePrice: number }[];
  isActive: boolean;
}

export default function HotelCard({
  hotel,
  searchParams = "",
}: {
  hotel: HotelCardData;
  searchParams?: string;
}) {
  const price = lowestRoomPrice(hotel.rooms);

  return (
    <Link
      href={`/hotels/${hotel.slug}${searchParams ? `?${searchParams}` : ""}`}
      className="group block overflow-hidden rounded-2xl border border-[#e7e4dc] bg-white transition-all duration-300 hover:-translate-y-1 hover:border-[#c9c4b8] hover:shadow-[0_22px_55px_-35px_rgba(27,39,34,0.35)]"
    >
      {/* Hotel Image */}
      <div className="relative aspect-[1.42/1] overflow-hidden bg-[#f0eee8]">
        {hotel.images[0] ? (
          <Image
            src={hotel.images[0]}
            alt={hotel.name}
            fill
            unoptimized
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-gray-400">
            No image available
          </div>
        )}

        {/* Image Overlay */}
        <div className="absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-black/40 to-transparent" />

        {/* Star Rating */}
        <div className="absolute left-4 top-4 flex items-center gap-1 rounded-full bg-white/95 px-3 py-1.5 shadow-sm backdrop-blur">
          <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />

          <span className="text-xs font-bold text-gray-800">
            {hotel.starRating}
          </span>
        </div>

        {/* Hotel Category */}
        <div className="absolute bottom-3 left-3">
          {hotel.starRating > 0 && (
            <span className="rounded-md bg-black/55 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
              {hotel.starRating}-Star Hotel
            </span>
          )}
        </div>
      </div>

      {/* Hotel Information */}
      <div className="flex flex-col p-5 sm:p-6">
        {/* Hotel Name */}
        <h3 className="line-clamp-1 text-lg font-semibold tracking-tight text-[#1d2924] transition-colors group-hover:text-primary">
          {hotel.name}
        </h3>

        {/* Location */}
        <div className="mt-1.5 flex items-center gap-1.5 text-sm text-gray-500">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-gray-400" />
          <span className="line-clamp-1">{hotel.city}</span>
        </div>

        {/* Description */}
        {hotel.description && (
          <p className="mt-3 line-clamp-2 text-sm leading-5 text-gray-500">
            {hotel.description}
          </p>
        )}

        {/* Amenities */}
        {hotel.amenities.length > 0 && (
          <div className="mt-4 flex min-h-6 flex-wrap items-center gap-x-2 gap-y-1">
            {hotel.amenities.slice(0, 3).map((amenity, index) => (
              <span key={amenity} className="text-xs text-gray-500">
                {amenity}
                {index < Math.min(hotel.amenities.length, 3) - 1 && (
                  <span className="ml-2 text-gray-300">•</span>
                )}
              </span>
            ))}

            {hotel.amenities.length > 3 && (
              <span className="text-xs font-medium text-secondary">
                +{hotel.amenities.length - 3} more
              </span>
            )}
          </div>
        )}

        {/* Price / CTA */}
        <div className="mt-5 flex items-end justify-between border-t border-gray-100 pt-4">
          <div>
            <p className="text-xs text-gray-400">Starting from</p>

            <div className="mt-0.5 flex items-baseline gap-1">
              <span className="text-xl font-bold text-gray-900">
                {price !== null ? formatINR(price) : "Price on request"}
              </span>

              {price !== null && (
                <span className="text-xs text-gray-400">/ night</span>
              )}
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-secondary transition-all group-hover:gap-2.5">
            View hotel
            <ArrowRight className="h-4 w-4" />
          </span>
        </div>
      </div>
    </Link>
  );
}
