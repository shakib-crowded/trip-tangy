"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CircleAlert,
  Clock3,
  LockKeyhole,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { formatINR } from "@/lib/format";

type Booking = {
  _id: string;
  bookingReference: string;
  hotelSnapshot: { name: string; city: string; address: string };
  checkIn: string;
  checkOut: string;
  nights: number;
  guests: { adults: number; children: number };
  rooms: { roomName: string; quantity: number; nightlyRates: number[] }[];
  priceBreakdown: { subtotal: number; total: number; currency: string };
  bookingStatus: string;
  paymentStatus: string;
  expiresAt: string | null;
};

function stayDate(value: string) {
  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function PaymentClient({ bookingId }: { bookingId: string }) {
  const { user, isLoading: authLoading } = useAuth();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [message, setMessage] = useState("");
  const [messageKind, setMessageKind] = useState<"error" | "notice">("error");
  const demoEnabled = process.env.NODE_ENV !== "production";

  useEffect(() => {
    if (!bookingId || authLoading) return;
    let active = true;
    async function loadBooking() {
      try {
        const response = await fetch(`/api/bookings/${encodeURIComponent(bookingId)}`, {
          cache: "no-store",
        });
        const data = (await response.json()) as {
          booking?: Booking;
          message?: string;
        };
        if (!response.ok || !data.booking) {
          throw new Error(data.message || "Unable to load this booking.");
        }
        if (active) {
          setBooking(data.booking);
          setMessage("");
        }
      } catch (cause) {
        if (active) {
          setBooking(null);
          setMessage(
            cause instanceof Error ? cause.message : "Unable to load this booking.",
          );
          setMessageKind("error");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadBooking();
    return () => {
      active = false;
    };
  }, [authLoading, bookingId, user?.userId]);

  async function simulatePayment(outcome: "success" | "declined") {
    setProcessing(true);
    setMessage("");
    try {
      const response = await fetch("/api/payment/mock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingId, outcome }),
      });
      const data = (await response.json()) as {
        message?: string;
        booking?: Pick<Booking, "bookingReference" | "bookingStatus" | "paymentStatus">;
      };
      if (!response.ok) throw new Error(data.message || "Demo payment could not be completed.");
      setMessage(data.message || "Demo payment processed.");
      setMessageKind(outcome === "success" ? "notice" : "error");
      const updatedBooking = data.booking;
      if (outcome === "success" && updatedBooking) {
        setBooking((current) =>
          current
            ? {
                ...current,
                bookingReference: updatedBooking.bookingReference,
                bookingStatus: updatedBooking.bookingStatus,
                paymentStatus: updatedBooking.paymentStatus,
              }
            : current,
        );
      } else if (outcome === "declined") {
        setBooking((current) =>
          current ? { ...current, paymentStatus: "failed" } : current,
        );
      }
      if (outcome === "declined") {
        setMessage(data.message || "Demo payment declined. No money was charged.");
        setMessageKind("error");
      }
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : "Demo payment could not be completed.");
      setMessageKind("error");
    } finally {
      setProcessing(false);
    }
  }

  const confirmed =
    booking?.bookingStatus === "confirmed" && booking.paymentStatus === "paid";

  return (
    <div className="min-h-screen bg-[#f7f6f1] pb-20">
      <div className="mx-auto max-w-6xl px-5 pt-8 sm:px-8">
        <Link
          href="/hotels/results"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#68736b] transition hover:text-[#203b31]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to stays
        </Link>

        <div className="mt-7 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#92774e]">
            {confirmed ? "All set" : "Review and confirm"}
          </p>
          <h1 className="mt-2 font-(family-name:--font-display) text-3xl font-medium tracking-tight text-[#1d2924] sm:text-4xl">
            {confirmed ? "Your stay is confirmed" : "Complete your booking"}
          </h1>
          <p className="mt-2 text-sm leading-6 text-[#68736b]">
            {confirmed
              ? "Your booking is saved. Keep the reference below for your records."
              : "This is a development demo gateway. No real payment will be taken."}
          </p>
        </div>

        {message && (
          <div
            role={messageKind === "error" ? "alert" : "status"}
            className={`mt-6 flex items-start gap-3 rounded-xl border p-4 text-sm ${
              messageKind === "error"
                ? "border-rose-200 bg-white text-rose-700"
                : "border-[#d5e1d6] bg-[#f3f7f2] text-[#42654a]"
            }`}
          >
            {messageKind === "error" ? (
              <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <Check className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            {message}
          </div>
        )}

        {loading && bookingId ? (
          <div className="mt-8 h-64 animate-pulse rounded-3xl bg-[#e9e7df]" />
        ) : !bookingId || !booking ? (
          <div className="mt-8 rounded-2xl border border-[#e5e2d9] bg-white p-8 text-center">
            <p className="font-semibold text-[#26342c]">Booking unavailable</p>
            <p className="mt-2 text-sm text-[#788179]">
              Sign in with the account used to start this booking, or return to search.
            </p>
            {!user && (
              <button
                type="button"
                onClick={() => window.dispatchEvent(new Event("trip-tangy:open-auth"))}
                className="mt-5 rounded-full bg-[#1f3a30] px-5 py-3 text-sm font-semibold text-white"
              >
                Sign in
              </button>
            )}
          </div>
        ) : confirmed ? (
          <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px]">
            <section className="rounded-3xl border border-[#dce5dc] bg-white p-7 sm:p-10">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#edf4ed] text-[#547c63]">
                <Check className="h-7 w-7" />
              </div>
              <h2 className="mt-5 font-(family-name:--font-display) text-2xl font-medium text-[#26342c]">
                Looking forward to it.
              </h2>
              <p className="mt-2 text-sm leading-6 text-[#68736b]">
                Your booking at {booking.hotelSnapshot.name} is confirmed.
              </p>
              <div className="mt-7 rounded-2xl bg-[#f7f6f1] p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#92774e]">
                  Booking reference
                </p>
                <p className="mt-2 font-mono text-xl font-semibold tracking-wider text-[#26342c]">
                  {booking.bookingReference}
                </p>
              </div>
              <Link
                href="/hotels"
                className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#1f3a30] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#315446]"
              >
                Explore more stays
                <ArrowRight className="h-4 w-4" />
              </Link>
            </section>
            <BookingSummary booking={booking} />
          </div>
        ) : (
          <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px]">
            <section className="rounded-3xl border border-[#e5e2d9] bg-white p-6 sm:p-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#e6dfce] bg-[#faf7ef] px-3 py-1.5 text-xs font-semibold text-[#856d41]">
                <ShieldCheck className="h-3.5 w-3.5" />
                SIMULATED PAYMENT
              </div>
              <h2 className="mt-5 text-xl font-semibold tracking-tight text-[#26342c]">
                Development payment gateway
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-[#68736b]">
                Choose an outcome to test the booking flow. This does not connect to a bank or payment provider, and you should never enter card information here.
              </p>

              <div className="mt-6 flex items-start gap-3 rounded-xl border border-[#e7e4dc] bg-[#faf9f5] p-4 text-sm leading-5 text-[#68736b]">
                <LockKeyhole className="mt-0.5 h-4 w-4 shrink-0 text-[#9a8256]" />
                No card number, CVV, or payment credentials are requested or stored.
              </div>

              {demoEnabled ? (
                <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                  <button
                    type="button"
                    disabled={processing || booking.paymentStatus === "processing"}
                    onClick={() => void simulatePayment("success")}
                    className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-[#1f3a30] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#315446] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {processing ? "Processing demo…" : "Simulate approved payment"}
                    {!processing && <ArrowRight className="h-4 w-4" />}
                  </button>
                  <button
                    type="button"
                    disabled={processing || booking.paymentStatus === "processing"}
                    onClick={() => void simulatePayment("declined")}
                    className="min-h-12 rounded-full border border-[#d8d5cc] px-5 py-3 text-sm font-semibold text-[#536058] transition hover:bg-[#f7f6f1] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Simulate decline
                  </button>
                </div>
              ) : (
                <p className="mt-6 rounded-xl bg-[#f8f3e8] p-4 text-sm leading-6 text-[#856d41]">
                  The demo gateway is disabled in production. Connect your payment provider before enabling customer payments.
                </p>
              )}

              <p className="mt-5 flex items-center gap-2 text-xs text-[#879087]">
                <Clock3 className="h-3.5 w-3.5" />
                This booking checkout expires after 15 minutes.
              </p>
            </section>
            <BookingSummary booking={booking} />
          </div>
        )}
      </div>
    </div>
  );
}

function BookingSummary({ booking }: { booking: Booking }) {
  return (
    <aside className="h-fit rounded-2xl border border-[#e5e2d9] bg-white p-5 sm:p-6 lg:sticky lg:top-24">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#92774e]">
        Stay summary
      </p>
      <h2 className="mt-3 text-lg font-semibold text-[#26342c]">
        {booking.hotelSnapshot.name}
      </h2>
      <p className="mt-1 text-sm text-[#788179]">{booking.hotelSnapshot.city}</p>
      <div className="mt-5 border-y border-[#eeeae2] py-4 text-sm">
        <p className="font-medium text-[#35433a]">
          {stayDate(booking.checkIn)} – {stayDate(booking.checkOut)}
        </p>
        <p className="mt-1 text-xs text-[#879087]">
          {booking.nights} night{booking.nights === 1 ? "" : "s"} ·{" "}
          {booking.guests.adults} adult{booking.guests.adults === 1 ? "" : "s"}
          {booking.guests.children > 0 && ` · ${booking.guests.children} children`}
        </p>
      </div>
      <div className="space-y-3 py-4 text-sm">
        {booking.rooms.map((room, index) => (
          <div key={`${room.roomName}-${index}`} className="flex justify-between gap-4 text-[#68736b]">
            <span>{room.roomName} × {room.quantity}</span>
            <span>
              {formatINR(
                room.nightlyRates.reduce((sum, rate) => sum + rate, 0) *
                  room.quantity,
              )}
            </span>
          </div>
        ))}
      </div>
      <div className="flex justify-between border-t border-[#eeeae2] pt-4 text-base font-semibold text-[#26342c]">
        <span>Total</span>
        <span>{formatINR(booking.priceBreakdown.total)}</span>
      </div>
      <p className="mt-2 text-right text-xs text-[#879087]">INR · no demo charge</p>
    </aside>
  );
}
