"use client";

import { useState } from "react";
import { ArrowRight, ChevronDown, Headphones, Hotel } from "lucide-react";
import Link from "next/link";

export default function FrequentlyAskedQuestions() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const questions = [
    {
      question: "How can I book a hotel on Trip Tangy?",
      answer:
        "Enter your destination, check-in and check-out dates, and number of guests to explore available hotels. Select your preferred hotel and room, review the booking details, and proceed to complete your reservation.",
    },
    {
      question: "How do I know if my hotel booking is confirmed?",
      answer:
        "Once your booking is successfully completed, you will receive a booking confirmation with your reservation details. You can use this confirmation when contacting the hotel or our support team.",
    },
    {
      question: "Can I cancel or modify my hotel reservation?",
      answer:
        "Cancellation and modification options depend on the hotel's booking policy and the room you selected. Please review the cancellation terms before booking and contact our team if you need assistance with an existing reservation.",
    },
    {
      question: "Are the hotel prices shown on Trip Tangy final?",
      answer:
        "The price displayed depends on your selected hotel, room, dates, and occupancy. Please review the final booking summary, including any applicable taxes and charges, before completing your reservation.",
    },
    {
      question: "Can I book a hotel for someone else?",
      answer:
        "Yes, you can make a reservation for another guest. Ensure that the guest details entered during booking are accurate and match the identification documents required by the hotel.",
    },
    {
      question: "What should I do if I need help with my booking?",
      answer:
        "Our team is available to assist you with hotel reservations and booking-related questions. Visit our contact page and share your booking reference, if you already have one, so we can help you more efficiently.",
    },
  ];

  return (
    <section className="relative overflow-hidden bg-[#f8f7f4] px-5 py-20 sm:px-8 lg:py-28">
      {/* Ambient blobs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 -right-32 h-80 w-80 rounded-full bg-primary/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-32 h-80 w-80 rounded-full bg-secondary/10 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl">
        <div className="mx-auto mb-14 max-w-2xl text-center">
         
          <h2 className="mt-5 text-3xl font-bold tracking-tight text-secondary sm:text-4xl lg:text-5xl">
            Everything you{" "}
            <span className="bg-linear-to-r from-primary to-[#FFB347] bg-clip-text text-transparent">
              need to know
            </span>
          </h2>

          <p className="mt-4 text-sm leading-7 text-gray-600 sm:text-base">
            Find answers to common questions about hotel bookings, payments,
            reservations, and your stay with Trip Tangy.
          </p>
        </div>

        {/* FAQ Layout */}
        <div className="grid gap-6 lg:grid-cols-[0.8fr_1.6fr] lg:gap-10">
          {/* Help Panel */}
          <aside className="relative flex flex-col justify-between overflow-hidden rounded-3xl bg-linear-to-br from-secondary via-[#0d327d] to-[#0A2A6B] p-8 text-white shadow-2xl shadow-secondary/20 sm:p-10">
            {/* Accent glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full bg-primary/30 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-16 -left-16 h-48 w-48 rounded-full bg-primary/20 blur-3xl"
            />

            <div className="relative">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/15 ring-1 ring-primary/30 backdrop-blur-sm">
                <Hotel className="h-6 w-6 text-primary" />
              </div>

              <h3 className="mt-6 text-2xl font-bold tracking-tight sm:text-3xl">
                Need help with your stay?
              </h3>

              <p className="mt-3 text-sm leading-7 text-white/70">
                Whether you&apos;re looking for a hotel or need assistance with an
                existing reservation, our team is here to help.
              </p>
            </div>

            <div className="relative mt-10 border-t border-white/10 pt-6">
              <div className="flex items-center gap-3 text-sm text-white/70">
                <Headphones className="h-5 w-5 text-primary" />
                We&apos;re here to help
              </div>

              <Link
                href="/contact"
                className="group mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-primary/30 transition hover:bg-[#ff9a1f] hover:shadow-primary/40"
              >
                Contact our team
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>

              <Link
                href="/hotels"
                className="group mt-4 inline-flex items-center gap-2 text-sm font-medium text-white/70 transition hover:text-white"
              >
                Explore hotels
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </aside>

          {/* FAQ Accordion */}
          <div className="rounded-3xl border border-gray-200/80 bg-white p-2 shadow-[0_4px_24px_-8px_rgba(10,42,107,0.08)] sm:p-3">
            <div className="divide-y divide-gray-100">
              {questions.map(({ question, answer }, index) => {
                const isOpen = openIndex === index;

                return (
                  <div key={question} className="px-4 sm:px-5">
                    <button
                      type="button"
                      onClick={() => setOpenIndex(isOpen ? null : index)}
                      aria-expanded={isOpen}
                      className="group flex w-full items-center justify-between gap-5 py-5 text-left"
                    >
                      <span
                        className={`text-sm font-semibold leading-6 transition-colors sm:text-base ${
                          isOpen
                            ? "text-primary"
                            : "text-secondary group-hover:text-primary"
                        }`}
                      >
                        {question}
                      </span>

                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${
                          isOpen
                            ? "border-primary bg-primary text-white shadow-lg shadow-primary/30"
                            : "border-gray-200 text-secondary group-hover:border-primary/40 group-hover:text-primary"
                        }`}
                      >
                        <ChevronDown
                          className={`h-4 w-4 transition-transform duration-300 ${
                            isOpen ? "rotate-180" : ""
                          }`}
                        />
                      </span>
                    </button>

                    <div
                      className={`grid transition-all duration-300 ease-in-out ${
                        isOpen
                          ? "grid-rows-[1fr] opacity-100"
                          : "grid-rows-[0fr] opacity-0"
                      }`}
                    >
                      <div className="overflow-hidden">
                        <p className="max-w-2xl pb-5 pr-10 text-sm leading-7 text-gray-500">
                          {answer}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}