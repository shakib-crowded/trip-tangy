"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  Clock3,
  MapPin,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { formatINR } from "@/lib/format";

type RoomOption = {
  _id: string;
  name: string;
  description: string;
  bedType: string;
  maxAdults: number;
  maxChildren: number;
  maxOccupancy: number;
  roomSize: number | null;
  totalRooms: number;
  basePrice: number;
  amenities: string[];
  images: string[];
  mealPlan: string;
  available: boolean;
  availableRooms: number;
  minStay: number;
  nightlyRates: number[];
};

type HotelDetail = {
  _id: string;
  slug: string;
  name: string;
  description: string;
  propertyType: string;
  starRating: number | null;
  images: { url: string; alt: string }[];
  amenities: string[];
  address: {
    addressLine1: string;
    city: string;
    state: string;
    country: string;
  };
  checkInTime: string;
  checkOutTime: string;
  policies: Record<string, string>;
};

function nightsBetween(from: string, to: string) {
  return Math.round(
    (new Date(`${to}T00:00:00Z`).getTime() -
      new Date(`${from}T00:00:00Z`).getTime()) /
      86400000,
  );
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function ImageGallery({
  images,
  label,
  variant,
}: {
  images: { url: string; alt: string }[];
  label: string;
  variant: "hotel" | "room";
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const restoreFocusRef = useRef<HTMLButtonElement | null>(null);
  const viewerRef = useRef<HTMLDivElement | null>(null);
  const isOpen = openIndex !== null;

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    const returnFocus = restoreFocusRef.current;
    document.body.style.overflow = "hidden";
    viewerRef.current?.querySelector<HTMLButtonElement>("button")?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpenIndex(null);
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        setOpenIndex((current) =>
          current === null ? null : (current + images.length - 1) % images.length,
        );
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        setOpenIndex((current) =>
          current === null ? null : (current + 1) % images.length,
        );
      }
      if (event.key === "Tab") {
        const buttons =
          viewerRef.current?.querySelectorAll<HTMLButtonElement>(
            "button:not([disabled])",
          );
        if (!buttons?.length) return;

        const first = buttons[0];
        const last = buttons[buttons.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      returnFocus?.focus();
    };
  }, [images.length, isOpen]);

  function openAt(index: number, button: HTMLButtonElement) {
    restoreFocusRef.current = button;
    setOpenIndex(index);
  }

  function renderViewer() {
    if (openIndex === null) return null;

    const activeImage = images[openIndex];
    return (
      <div
        ref={viewerRef}
        role="dialog"
        aria-modal="true"
        aria-label={`${label} photo gallery`}
        tabIndex={-1}
        onClick={(event) => {
          if (event.target === event.currentTarget) setOpenIndex(null);
        }}
        className="fixed inset-0 z-100 flex flex-col bg-black/95 p-3 text-white outline-none sm:p-5"
      >
        <div className="flex shrink-0 items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold sm:text-base">{label}</p>
            <p className="mt-0.5 text-xs text-white/65">
              {openIndex + 1} of {images.length}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOpenIndex(null)}
            aria-label="Close photo gallery"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/10 transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="relative flex min-h-0 flex-1 items-center justify-center py-3 sm:py-5">
          <Image
            src={activeImage.url}
            alt={activeImage.alt || label}
            fill
            unoptimized
            sizes="100vw"
            className="object-contain"
            priority
          />
          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  setOpenIndex((openIndex + images.length - 1) % images.length)
                }
                aria-label="Previous photo"
                className="absolute left-1 top-1/2 z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-black/55 transition hover:bg-black/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:left-4 sm:h-12 sm:w-12"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => setOpenIndex((openIndex + 1) % images.length)}
                aria-label="Next photo"
                className="absolute right-1 top-1/2 z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-black/55 transition hover:bg-black/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:right-4 sm:h-12 sm:w-12"
              >
                <ArrowRight className="h-5 w-5" />
              </button>
            </>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-3 overflow-x-auto border-t border-white/15 pt-3">
          {images.map((image, index) => (
            <button
              key={`${image.url}-${index}`}
              type="button"
              onClick={() => setOpenIndex(index)}
              aria-label={`View photo ${index + 1}`}
              aria-current={index === openIndex ? "true" : undefined}
              className={`relative h-12 w-16 shrink-0 overflow-hidden rounded-md ring-2 ring-offset-2 ring-offset-black transition sm:h-14 sm:w-20 ${
                index === openIndex
                  ? "ring-white"
                  : "opacity-60 ring-transparent hover:opacity-100"
              }`}
            >
              <Image
                src={image.url}
                alt=""
                fill
                unoptimized
                sizes="80px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (variant === "room") {
    return (
      <>
        <button
          type="button"
          ref={restoreFocusRef}
          onClick={(event) => openAt(0, event.currentTarget)}
          aria-label={`View ${label} photos`}
          className="group relative block aspect-4/3 w-full overflow-hidden rounded-xl bg-secondary/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <Image
            src={images[0].url}
            alt={images[0].alt || label}
            fill
            unoptimized
            sizes="(max-width: 640px) 100vw, 160px"
            className="object-cover transition duration-500 group-hover:scale-[1.04]"
          />
          <span className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-linear-to-t from-black/75 to-transparent px-3 pb-2.5 pt-8 text-left text-xs font-semibold text-white">
            <span>View photos</span>
            {images.length > 1 && <span>{images.length} photos</span>}
          </span>
        </button>
        {renderViewer()}
      </>
    );
  }

  return (
    <>
      <div className="grid h-[min(68vh,440px)] min-h-60 grid-cols-1 grid-rows-1 gap-2 overflow-hidden rounded-2xl sm:grid-cols-2 sm:grid-rows-2 sm:gap-3 lg:h-115 lg:grid-cols-4">
        {images.slice(0, 5).map((image, index) => (
          <button
            key={`${image.url}-${index}`}
            type="button"
            ref={index === 0 ? restoreFocusRef : undefined}
            onClick={(event) => openAt(index, event.currentTarget)}
            aria-label={`View ${label} photo ${index + 1} of ${images.length}`}
            className={`group relative min-h-0 overflow-hidden bg-secondary/5 focus-visible:z-10 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white ${
              index > 2 ? "hidden lg:block" : index > 0 ? "hidden sm:block" : "sm:col-span-2"
            } ${index > 0 ? "lg:col-span-1 lg:row-span-1" : "lg:col-span-2 lg:row-span-2"}`}
          >
            <Image
              src={image.url}
              alt={image.alt || `${label} view ${index + 1}`}
              fill
              unoptimized
              priority={index === 0}
              sizes={index === 0 ? "(max-width: 640px) 100vw, 55vw" : "25vw"}
              className="object-cover transition duration-500 group-hover:scale-[1.04]"
            />
            {index === 0 && (
              <>
                <span className="absolute inset-0 bg-linear-to-t from-black/45 via-transparent to-transparent" />
                <span className="absolute bottom-3 left-3 inline-flex items-center gap-2 rounded-full bg-white/95 px-3.5 py-2 text-xs font-semibold text-secondary shadow-lg sm:bottom-4 sm:left-4">
                  View all {images.length} photos
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </>
            )}
          </button>
        ))}
      </div>
      {renderViewer()}
    </>
  );
}

export default function HotelDetail({
  slug,
  search,
}: {
  slug: string;
  search: Record<string, string>;
}) {
  const [hotel, setHotel] = useState<HotelDetail | null>(null);
  const [rooms, setRooms] = useState<RoomOption[]>([]);
  const [checkIn, setCheckIn] = useState(search.checkIn);
  const [checkOut, setCheckOut] = useState(search.checkOut);
  const [adults, setAdults] = useState(Number(search.adults) || 2);
  const [children, setChildren] = useState(Number(search.children) || 0);
  const [quantity, setQuantity] = useState(Math.max(1, Number(search.rooms) || 1));
  const [selectedRoomId, setSelectedRoomId] = useState("");
  const [loadedKey, setLoadedKey] = useState("");
  const [loadError, setLoadError] = useState<{ key: string; message: string } | null>(null);
  const requestKey = `${slug}:${checkIn}:${checkOut}`;
  const dateError =
    !checkIn || !checkOut || checkOut <= checkIn
      ? "Choose a check-out date after check-in."
      : "";
  const loading = !dateError && loadedKey !== requestKey;
  const error =
    dateError || (loadError?.key === requestKey ? loadError.message : "");

  useEffect(() => {
    if (dateError) return;
    let active = true;
    async function loadHotel() {
      try {
        const query = new URLSearchParams({ checkIn, checkOut });
        const response = await fetch(
          `/api/hotels/${encodeURIComponent(slug)}?${query}`,
          { cache: "no-store" },
        );
        const data = (await response.json()) as {
          hotel?: HotelDetail;
          rooms?: RoomOption[];
          message?: string;
        };
        if (!response.ok || !data.hotel) {
          throw new Error(data.message || "Unable to load this hotel.");
        }
        if (active) {
          setHotel(data.hotel);
          setRooms(data.rooms || []);
          setSelectedRoomId((current) =>
            data.rooms?.some((room) => room._id === current)
              ? current
              : data.rooms?.find((room) => room.available)?._id || "",
          );
          setLoadError(null);
        }
      } catch (cause) {
        if (active) {
          setHotel(null);
          setRooms([]);
          setLoadError({
            key: requestKey,
            message:
              cause instanceof Error ? cause.message : "Unable to load this hotel.",
          });
        }
      } finally {
        if (active) setLoadedKey(requestKey);
      }
    }
    void loadHotel();
    return () => {
      active = false;
    };
  }, [checkIn, checkOut, dateError, requestKey, slug]);

  const selectedRoom = rooms.find((room) => room._id === selectedRoomId);
  const nights = nightsBetween(checkIn, checkOut);
  const stayTotal = useMemo(
    () =>
      (selectedRoom?.nightlyRates.reduce((sum, rate) => sum + rate, 0) || 0) *
      quantity,
    [quantity, selectedRoom],
  );
  const gallery = hotel?.images.length ? hotel.images : [{ url: "/hotel_room.webp", alt: hotel?.name || "Hotel room" }];
  const params = new URLSearchParams({
    checkIn,
    checkOut,
    adults: String(adults),
    children: String(children),
    rooms: String(quantity),
    ...(selectedRoomId ? { roomTypeId: selectedRoomId } : {}),
  });
  const canBook =
    Boolean(selectedRoom?.available) &&
    quantity <= (selectedRoom?.availableRooms || 0) &&
    adults + children <= (selectedRoom?.maxOccupancy || 0) * quantity &&
    adults <= (selectedRoom?.maxAdults || 0) * quantity &&
    children <= (selectedRoom?.maxChildren || 0) * quantity &&
    nights >= (selectedRoom?.minStay || 1);

  return (
    <div className="min-h-screen bg-light pb-20">
      <div className="mx-auto max-w-7xl px-5 pt-7 sm:px-8">
        <Link
          href={`/hotels/results?${new URLSearchParams(search)}`}
          className="inline-flex items-center gap-2 text-sm font-medium text-secondary transition hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to stays
        </Link>
      </div>

      {loading && !hotel ? (
        <div className="mx-auto mt-8 max-w-7xl animate-pulse px-5 sm:px-8">
          <div className="h-12 w-2/3 rounded-lg bg-secondary/5" />
          <div className="mt-6 aspect-2/1 rounded-3xl bg-secondary/5" />
        </div>
      ) : error && !hotel ? (
        <div role="alert" className="mx-auto max-w-7xl px-5 py-20 text-center sm:px-8">
          <p className="text-lg font-medium text-secondary">{error}</p>
          <Link href="/hotels/results" className="mt-5 inline-block text-sm font-semibold text-primary">
            Browse all stays
          </Link>
        </div>
      ) : hotel ? (
        <>
          <header className="mx-auto max-w-7xl px-5 pb-6 pt-8 sm:px-8 sm:pt-10">
            <div className="flex flex-wrap items-end justify-between gap-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                  {hotel.propertyType.replaceAll("_", " ")}
                  {hotel.starRating ? (
                    <>
                      {" · "}
                      <span
                        className="text-base normal-case tracking-normal"
                        aria-label={`${hotel.starRating} star${hotel.starRating === 1 ? "" : "s"}`}
                      >
                        {"⭐".repeat(Math.min(5, Math.max(0, Math.floor(hotel.starRating))))}
                      </span>
                    </>
                  ) : ""}
                </p>
                <h1 className="mt-2 font-(family-name:--font-display) text-3xl font-medium tracking-tight text-secondary sm:text-5xl">
                  {hotel.name}
                </h1>
                <p className="mt-3 flex items-center gap-1.5 text-sm text-secondary/70">
                  <MapPin className="h-4 w-4 text-primary" />
                  {hotel.address.addressLine1}, {hotel.address.city}, {hotel.address.state}
                </p>
              </div>
              <div className="flex items-center gap-2 rounded-full bg-background px-4 py-2 text-sm text-secondary/80 shadow-sm ring-1 ring-secondary/10">
                <ShieldCheck className="h-4 w-4 text-island" />
                Partner-verified stay
              </div>
            </div>
          </header>

          <section className="mx-auto max-w-7xl px-5 sm:px-8">
            <ImageGallery images={gallery} label={hotel.name} variant="hotel" />
          </section>

          <div className="mx-auto grid max-w-7xl gap-10 px-5 py-10 sm:px-8 lg:grid-cols-[1fr_350px] lg:gap-14">
            <main>
              <section className="border-b border-secondary/10 pb-8">
                <h2 className="font-(family-name:--font-display) text-2xl font-medium text-secondary">
                  A considered place to stay
                </h2>
                <p className="mt-4 max-w-3xl whitespace-pre-line text-[15px] leading-7 text-secondary/70">
                  {hotel.description}
                </p>
                <div className="mt-6 flex flex-wrap gap-2">
                  {hotel.amenities.map((amenity) => (
                    <span key={amenity} className="rounded-full border border-secondary/10 bg-background px-3.5 py-2 text-sm text-secondary/80">
                      {amenity}
                    </span>
                  ))}
                </div>
              </section>

              <section className="pt-8">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                      Make it yours
                    </p>
                    <h2 className="mt-2 font-(family-name:--font-display) text-2xl font-medium text-secondary">
                      Choose your room
                    </h2>
                  </div>
                  <p className="text-sm text-secondary/60">
                    {nights} night{nights === 1 ? "" : "s"}
                  </p>
                </div>

                {loading && (
                  <p className="mt-5 text-sm text-secondary/60">Checking room availability…</p>
                )}
                {error && (
                  <p role="alert" className="mt-5 rounded-xl bg-accent/10 p-4 text-sm text-accent">
                    {error}
                  </p>
                )}
                {!loading && rooms.length === 0 && (
                  <p className="mt-5 rounded-2xl border border-secondary/10 bg-background p-6 text-sm text-secondary/60">
                    This stay has no room types available to book right now.
                  </p>
                )}

                <div className="mt-5 space-y-4">
                  {rooms.map((room) => {
                    const roomSelected = room._id === selectedRoomId;
                    const roomGallery = room.images.length
                      ? room.images.map((url, index) => ({
                          url,
                          alt: `${room.name} photo ${index + 1}`,
                        }))
                      : [{ url: gallery[0].url, alt: room.name }];
                    const nightlyAverage = Math.round(
                      room.nightlyRates.reduce((sum, rate) => sum + rate, 0) /
                        Math.max(1, room.nightlyRates.length),
                    );
                    return (
                      <article
                        key={room._id}
                        className={`grid gap-5 rounded-2xl border bg-background p-4 transition sm:grid-cols-[160px_1fr_auto] sm:p-5 ${
                          roomSelected
                            ? "border-island ring-2 ring-island/10"
                            : "border-secondary/10"
                        }`}
                      >
                        <ImageGallery
                          images={roomGallery}
                          label={room.name}
                          variant="room"
                        />
                        <div className="flex flex-col justify-center">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-lg font-semibold tracking-tight text-secondary">
                              {room.name}
                            </h3>
                            {roomSelected && (
                              <span className="rounded-full bg-island/10 px-2.5 py-1 text-[11px] font-semibold text-island">
                                Selected
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-sm capitalize text-secondary/60">
                            {room.bedType} bed · {room.mealPlan.replaceAll("_", " ")}
                            {room.roomSize ? ` · ${room.roomSize} m²` : ""}
                          </p>
                          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-secondary/70">
                            <span className="inline-flex items-center gap-1.5">
                              <Users className="h-3.5 w-3.5" />
                              Up to {room.maxOccupancy} guests
                            </span>
                            {room.amenities.slice(0, 3).map((amenity) => (
                              <span key={amenity} className="inline-flex items-center gap-1.5">
                                <Check className="h-3.5 w-3.5 text-island" />
                                {amenity}
                              </span>
                            ))}
                          </div>
                          <p className={`mt-3 text-xs font-medium ${room.available ? "text-island" : "text-accent"}`}>
                            {room.available
                              ? `${room.availableRooms} rooms available`
                              : "Unavailable for these dates"}
                            {room.minStay > 1 && ` · ${room.minStay}-night minimum`}
                          </p>
                        </div>
                        <div className="flex items-center justify-between border-t border-secondary/10 pt-3 sm:flex-col sm:items-end sm:justify-center sm:border-0 sm:pt-0">
                          <div className="sm:text-right">
                            <p className="text-xl font-semibold text-secondary">
                              {formatINR(nightlyAverage)}
                            </p>
                            <p className="text-xs text-secondary/55">per room / night</p>
                          </div>
                          <button
                            type="button"
                            disabled={!room.available}
                            onClick={() => setSelectedRoomId(room._id)}
                            className={`mt-3 inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${
                              roomSelected
                                ? "border border-island/20 bg-island/10 text-island"
                                : "bg-primary text-white hover:brightness-110"
                            }`}
                          >
                            {roomSelected ? "Selected" : "Choose room"}
                            {roomSelected ? <Check className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>

              {Object.values(hotel.policies).some(Boolean) && (
                <section className="mt-10 border-t border-secondary/10 pt-8">
                  <h2 className="font-(family-name:--font-display) text-2xl font-medium text-secondary">
                    Good to know
                  </h2>
                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <p className="flex gap-3 text-sm leading-6 text-secondary/70">
                      <Clock3 className="mt-1 h-4 w-4 shrink-0 text-primary" />
                      Check-in {hotel.checkInTime} · Check-out {hotel.checkOutTime}
                    </p>
                    {Object.entries(hotel.policies)
                      .filter(([, value]) => Boolean(value))
                      .map(([label, value]) => (
                        <p key={label} className="text-sm leading-6 text-secondary/70">
                          <span className="font-semibold capitalize text-secondary">
                            {label.replaceAll(/([A-Z])/g, " $1").replaceAll("_", " ")}:{" "}
                          </span>
                          {value}
                        </p>
                      ))}
                  </div>
                </section>
              )}
            </main>

            <aside className="h-fit rounded-2xl border border-secondary/10 bg-background p-5 shadow-lg shadow-secondary/10 sm:p-6 lg:sticky lg:top-24">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                Your stay
              </p>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <label className="text-xs font-semibold text-secondary/70">
                  Check-in
                  <input
                    type="date"
                    value={checkIn}
                    min={todayISO()}
                    max={checkOut}
                    onChange={(event) => setCheckIn(event.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-secondary/15 px-3 py-2.5 text-sm text-secondary outline-none focus:border-primary"
                  />
                </label>
                <label className="text-xs font-semibold text-secondary/70">
                  Check-out
                  <input
                    type="date"
                    value={checkOut}
                    min={checkIn}
                    onChange={(event) => setCheckOut(event.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-secondary/15 px-3 py-2.5 text-sm text-secondary outline-none focus:border-primary"
                  />
                </label>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <label className="text-xs font-semibold text-secondary/70">
                  Adults
                  <input
                    type="number"
                    min="1"
                    max="16"
                    value={adults}
                    onChange={(event) => setAdults(Number(event.target.value))}
                    className="mt-1.5 w-full rounded-xl border border-secondary/15 px-3 py-2.5 text-sm text-secondary outline-none focus:border-primary"
                  />
                </label>
                <label className="text-xs font-semibold text-secondary/70">
                  Children
                  <input
                    type="number"
                    min="0"
                    max="8"
                    value={children}
                    onChange={(event) => setChildren(Number(event.target.value))}
                    className="mt-1.5 w-full rounded-xl border border-secondary/15 px-3 py-2.5 text-sm text-secondary outline-none focus:border-primary"
                  />
                </label>
              </div>
              <label className="mt-3 block text-xs font-semibold text-secondary/70">
                Rooms
                <input
                  type="number"
                  min="1"
                  max={Math.max(1, selectedRoom?.availableRooms || 1)}
                  value={quantity}
                  onChange={(event) => setQuantity(Math.max(1, Number(event.target.value)))}
                  className="mt-1.5 w-full rounded-xl border border-secondary/15 px-3 py-2.5 text-sm text-secondary outline-none focus:border-primary"
                />
              </label>

              {selectedRoom && (
                <div className="mt-5 border-t border-secondary/10 pt-4">
                  <div className="flex items-start justify-between gap-3 text-sm">
                    <span className="text-secondary/70">
                      {selectedRoom.name} · {nights} night{nights === 1 ? "" : "s"} · {quantity} room{quantity === 1 ? "" : "s"}
                    </span>
                    <span className="font-semibold text-secondary">{formatINR(stayTotal)}</span>
                  </div>
                  <p className="mt-2 text-xs leading-5 text-secondary/55">
                    Final room rates are confirmed for each night before payment.
                  </p>
                </div>
              )}

              {!canBook && selectedRoom && (
                <p className="mt-4 rounded-xl bg-sun/20 p-3 text-xs leading-5 text-secondary">
                  {nights < selectedRoom.minStay
                    ? `This room requires at least ${selectedRoom.minStay} nights.`
                    : quantity > selectedRoom.availableRooms
                      ? "There are not enough rooms for this selection."
                      : "This room cannot accommodate the selected guests."}
                </p>
              )}
              <Link
                href={`/hotels/${slug}/book?${params}`}
                aria-disabled={!canBook || loading}
                className={`mt-5 flex w-full items-center justify-center gap-2 rounded-full px-5 py-3.5 text-sm font-semibold transition ${
                  canBook && !loading
                    ? "bg-primary text-white hover:brightness-110"
                    : "pointer-events-none bg-secondary/30 text-white"
                }`}
              >
                Continue to booking
                <ArrowRight className="h-4 w-4" />
              </Link>
              <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-secondary/55">
                <CalendarDays className="h-3.5 w-3.5" />
                No charge until you review the demo payment
              </p>
            </aside>
          </div>
        </>
      ) : null}
    </div>
  );
}
