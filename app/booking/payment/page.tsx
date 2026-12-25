import type { Metadata } from "next";
import PaymentClient from "./PaymentClient";

export const metadata: Metadata = {
  title: "Demo payment",
  description: "Review your Trip Tangy booking and complete the development-only demo payment.",
  robots: { index: false, follow: false },
};

export default async function PaymentPage({
  searchParams,
}: {
  searchParams: Promise<{ bookingId?: string | string[] }>;
}) {
  const { bookingId } = await searchParams;
  const id = Array.isArray(bookingId) ? bookingId[0] || "" : bookingId || "";
  return <PaymentClient bookingId={id} />;
}
