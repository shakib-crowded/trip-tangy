"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, LockKeyhole, ShieldCheck } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { formatINR } from "@/lib/format";

type RoomOption = {
  _id: string;
  name: string;
  bedType: string;
  maxAdults: number;
  maxChildren: number;
  maxOccupancy: number;
  totalRooms: number;
  basePrice: number;
  images: string[];
  available: boolean;
  availableRooms: number;
  minStay: number;
  nightlyRates: number[];
};

type HotelDetail = {
  name: string;
  slug: string;
  images: { url: string; alt: string }[];
  address: { city: string; state: string };
  checkInTime: string;
  checkOutTime: string;
};

type Booking = {
  _id: string;
};

function localDate(value: string) {
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function Booking({
  slug,
  search,
}: {
  slug: string;
  search: Record<string, string>;
}) {
  const { user, isLoading: authLoading } = useAuth();
  const [hotel, setHotel] = useState<HotelDetail | null>(null);
  const [rooms, setRooms] = useState<RoomOption[]>([]);
  const [roomTypeId, setRoomTypeId] = useState(search.roomTypeId || "");
  const [quantity, setQuantity] = useState(Math.max(1, Number(search.rooms) || 1));
  const [guestName, setGuestName] = useState<string | null>(null);
  const [guestEmail, setGuestEmail] = useState<string | null>(null);
  const [guestPhone, setGuestPhone] = useState("");
  const [saving, setSaving] = useState(false);
  const [loadedKey, setLoadedKey] = useState("");
  const [loadError, setLoadError] = useState<{ key: string; message: string } | null>(null);
  const requestKey = `${slug}:${search.checkIn}:${search.checkOut}`;
  const loading = loadedKey !== requestKey;
  const [submitError, setSubmitError] = useState("");
  const error =
    submitError || (loadError?.key === requestKey ? loadError.message : "");

  useEffect(() => {
    let active = true;
    async function loadHotel() {
      try {
        const query = new URLSearchParams({
          checkIn: search.checkIn,
          checkOut: search.checkOut,
        });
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
          throw new Error(data.message || "Unable to load your stay.");
        }
        if (active) {
          setHotel(data.hotel);
          const availableRooms = (data.rooms || []).filter(
            (room) => room.available,
          );
          setRooms(data.rooms || []);
          const selected =
            availableRooms.find((room) => room._id === search.roomTypeId) ||
            availableRooms[0];
          setRoomTypeId(selected?._id || "");
          setQuantity((current) =>
            Math.min(current, Math.max(1, selected?.availableRooms || 1)),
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
              cause instanceof Error ? cause.message : "Unable to load your stay.",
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
  }, [requestKey, search.checkIn, search.checkOut, search.roomTypeId, slug]);

  const selectedRoom = rooms.find((room) => room._id === roomTypeId);
  const nights = Math.round(
    (new Date(`${search.checkOut}T00:00:00Z`).getTime() -
      new Date(`${search.checkIn}T00:00:00Z`).getTime()) /
      86400000,
  );
  const total = useMemo(
    () =>
      (selectedRoom?.nightlyRates.reduce((sum, rate) => sum + rate, 0) || 0) *
      quantity,
    [quantity, selectedRoom],
  );

  async function submitBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) {
      window.dispatchEvent(new Event("trip-tangy:open-auth"));
      setSubmitError("Sign in to continue. Your details will stay on this page.");
      return;
    }
    if (!selectedRoom || quantity > selectedRoom.availableRooms) {
      setSubmitError("Choose a room and quantity that are still available.");
      return;
    }
    if (nights < selectedRoom.minStay) {
      setSubmitError(`${selectedRoom.name} requires at least ${selectedRoom.minStay} nights.`);
      return;
    }
    if (
      Number(search.adults) + Number(search.children) >
        selectedRoom.maxOccupancy * quantity ||
      Number(search.adults) > selectedRoom.maxAdults * quantity ||
      Number(search.children) > selectedRoom.maxChildren * quantity
    ) {
      setSubmitError("This room cannot accommodate the selected guests.");
      return;
    }

    setSaving(true);
    setSubmitError("");
    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug,
          checkIn: search.checkIn,
          checkOut: search.checkOut,
          adults: Number(search.adults),
          children: Number(search.children),
          rooms: [{ roomTypeId, quantity }],
          guestDetails: {
            fullName: guestName ?? user.name,
            email: guestEmail ?? user.email,
            phone: guestPhone,
          },
        }),
      });
      const data = (await response.json()) as {
        booking?: Booking;
        message?: string;
      };
      if (!response.ok || !data.booking) {
        throw new Error(data.message || "Unable to start your booking.");
      }
      window.location.assign(`/booking/payment?bookingId=${data.booking._id}`);
    } catch (cause) {
      setSubmitError(cause instanceof Error ? cause.message : "Unable to start your booking.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-light pb-20">
      <div className="mx-auto max-w-6xl px-5 pt-8 sm:px-8">
        <Link
          href={`/hotels/${slug}?${new URLSearchParams(search)}`}
          className="inline-flex items-center gap-2 text-sm font-medium text-secondary/70 transition hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to room selection
        </Link>
        <div className="mt-7 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            One last step
          </p>
          <h1 className="mt-2 font-(family-name:--font-display) text-3xl font-medium tracking-tight text-secondary sm:text-4xl">
            Review your stay
          </h1>
          <p className="mt-2 text-sm leading-6 text-secondary/70">
            Add the lead guest details, then review the demo payment before anything is confirmed.
          </p>
        </div>

        {error && (
          <p role="alert" className="mt-6 rounded-xl border border-accent/20 bg-background p-4 text-sm text-accent">
            {error}
          </p>
        )}

        <form onSubmit={(event) => void submitBooking(event)} className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="space-y-6">
            {!authLoading && !user && (
              <section className="flex flex-col gap-4 rounded-2xl border border-secondary/10 bg-background p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                <div>
                  <p className="font-semibold text-secondary">Your account is needed to book</p>
                  <p className="mt-1 text-sm leading-5 text-secondary/60">
                    Sign in or create an account. You can continue without losing these stay details.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new Event("trip-tangy:open-auth"))}
                  className="shrink-0 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:brightness-110"
                >
                  Sign in or join
                </button>
              </section>
            )}

            <section className="rounded-2xl border border-secondary/10 bg-background p-5 sm:p-7">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                    Lead guest
                  </p>
                  <h2 className="mt-2 text-xl font-semibold tracking-tight text-secondary">
                    Who is checking in?
                  </h2>
                </div>
                <ShieldCheck className="h-5 w-5 text-island" />
              </div>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-medium text-secondary/80 sm:col-span-2">
                  Full name
                  <input
                    required
                    maxLength={120}
                    autoComplete="name"
                    value={guestName ?? user?.name ?? ""}
                    onChange={(event) => setGuestName(event.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-secondary/15 px-4 py-3 text-sm text-secondary outline-none focus:border-primary"
                  />
                </label>
                <label className="text-sm font-medium text-secondary/80">
                  Email address
                  <input
                    required
                    type="email"
                    maxLength={254}
                    autoComplete="email"
                    value={guestEmail ?? user?.email ?? ""}
                    onChange={(event) => setGuestEmail(event.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-secondary/15 px-4 py-3 text-sm text-secondary outline-none focus:border-primary"
                  />
                </label>
                <label className="text-sm font-medium text-secondary/80">
                  Phone number
                  <input
                    required
                    type="tel"
                    maxLength={30}
                    autoComplete="tel"
                    value={guestPhone}
                    onChange={(event) => setGuestPhone(event.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-secondary/15 px-4 py-3 text-sm text-secondary outline-none focus:border-primary"
                  />
                </label>
              </div>
            </section>

            <section className="rounded-2xl border border-secondary/10 bg-background p-5 sm:p-7">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                Room selection
              </p>
              <h2 className="mt-2 text-xl font-semibold tracking-tight text-secondary">
                Your room and guests
              </h2>
              {loading ? (
                <p className="mt-4 text-sm text-secondary/60">Checking room availability…</p>
              ) : rooms.filter((room) => room.available).length === 0 ? (
                <p className="mt-4 rounded-xl bg-sun/20 p-4 text-sm text-secondary">
                  No rooms are available for these dates. Go back and choose another stay.
                </p>
              ) : (
                <div className="mt-5 grid gap-4 sm:grid-cols-[1fr_140px]">
                  <label className="text-sm font-medium text-secondary/80">
                    Room type
                    <select
                      required
                      value={roomTypeId}
                      onChange={(event) => {
                        const selected = rooms.find(
                          (room) => room._id === event.target.value,
                        );
                        setRoomTypeId(event.target.value);
                        setQuantity((current) =>
                          Math.min(
                            current,
                            Math.max(1, selected?.availableRooms || 1),
                          ),
                        );
                      }}
                      className="mt-1.5 w-full rounded-xl border border-secondary/15 bg-background px-4 py-3 text-sm text-secondary outline-none focus:border-primary"
                    >
                      {rooms
                        .filter((room) => room.available)
                        .map((room) => (
                          <option key={room._id} value={room._id}>
                            {room.name} · {room.bedType} bed
                          </option>
                        ))}
                    </select>
                  </label>
                  <label className="text-sm font-medium text-secondary/80">
                    Rooms
                    <input
                      required
                      type="number"
                      min="1"
                      max={Math.max(1, selectedRoom?.availableRooms || 1)}
                      value={quantity}
                      onChange={(event) => setQuantity(Math.max(1, Number(event.target.value)))}
                      className="mt-1.5 w-full rounded-xl border border-secondary/15 px-4 py-3 text-sm text-secondary outline-none focus:border-primary"
                    />
                  </label>
                </div>
              )}
              <p className="mt-4 text-sm text-secondary/60">
                {search.adults} adult{search.adults === "1" ? "" : "s"}
                {Number(search.children) > 0 &&
                  ` · ${search.children} child${search.children === "1" ? "" : "ren"}`}
                {` · ${nights} night${nights === 1 ? "" : "s"}`}
              </p>
            </section>
          </div>

          <aside className="h-fit rounded-2xl border border-secondary/10 bg-background p-5 shadow-lg shadow-secondary/10 sm:p-6 lg:sticky lg:top-24">
            {hotel && (
              <div className="flex gap-4">
                <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-secondary/5">
                  <Image
                    src={selectedRoom?.images[0] || hotel.images[0]?.url || "/hotel_room.webp"}
                    alt={hotel.name}
                    fill
                    unoptimized
                    sizes="96px"
                    className="object-cover"
                  />
                </div>
                <div>
                  <h2 className="font-semibold text-secondary">{hotel.name}</h2>
                  <p className="mt-1 text-xs text-secondary/60">
                    {hotel.address.city}, {hotel.address.state}
                  </p>
                  {selectedRoom && (
                    <p className="mt-2 text-xs capitalize text-secondary/80">
                      {selectedRoom.name} · {selectedRoom.bedType} bed
                    </p>
                  )}
                </div>
              </div>
            )}

            <div className="mt-5 border-y border-secondary/10 py-4">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                Stay dates
              </p>
              <p className="mt-2 text-sm font-medium text-secondary">
                {localDate(search.checkIn)} – {localDate(search.checkOut)}
              </p>
              <p className="mt-1 text-xs text-secondary/55">
                Check-in {hotel?.checkInTime || "—"} · Check-out {hotel?.checkOutTime || "—"}
              </p>
            </div>

            <div className="space-y-3 py-4 text-sm">
              {selectedRoom && (
                <div className="flex justify-between gap-4 text-secondary/70">
                  <span>{selectedRoom.name} × {quantity}</span>
                  <span>{formatINR(total)}</span>
                </div>
              )}
              <div className="flex items-end justify-between gap-4 border-t border-secondary/10 pt-4">
                <span className="font-semibold text-secondary">Total for stay</span>
                <span className="text-2xl font-semibold tracking-tight text-secondary">
                  {formatINR(total)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={
                saving ||
                loading ||
                !selectedRoom ||
                !selectedRoom.available ||
                quantity > selectedRoom.availableRooms ||
                nights < selectedRoom.minStay ||
                !user
              }
              className="flex w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-3.5 text-sm font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? "Preparing booking…" : "Continue to demo payment"}
              {!saving && <ArrowRight className="h-4 w-4" />}
            </button>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs leading-5 text-secondary/55">
              <LockKeyhole className="h-3.5 w-3.5 shrink-0" />
              No card details are collected in this demo.
            </p>
          </aside>
        </form>
      </div>
    </div>
  );
}
