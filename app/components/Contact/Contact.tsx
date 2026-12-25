
"use client";

import { ContactForm } from "@/app/components/Contact/ContactForm";
import {
  MapPin,
  Mail,
  Phone,
  Clock,
  ArrowRight,
  LucideIcon,
  Hotel,
  ShieldCheck,
  Headset,
  CalendarCheck,
} from "lucide-react";
import { motion } from "framer-motion";
import { siteConfig } from "../../../lib/site";
import Link from "next/link";

interface ContactMethod {
  label: string;
  value: string;
  href: string;
  external: boolean;
  icon: LucideIcon;
  description: string;
}

const contactMethods: ContactMethod[] = [
  {
    label: "Visit Our Office",
    value: siteConfig.address,
    href: `https://maps.google.com/?q=${encodeURIComponent(siteConfig.address)}`,
    external: true,
    icon: MapPin,
    description: "Find our office location",
  },
  {
    label: "Email Support",
    value: siteConfig.email,
    href: `mailto:${siteConfig.email}?subject=Hotel%20Booking%20Enquiry`,
    external: false,
    icon: Mail,
    description: "Send us your booking enquiry",
  },
  {
    label: "Call or WhatsApp",
    value: siteConfig.phone,
    href: `https://wa.me/${siteConfig.whatsapp}`,
    external: true,
    icon: Phone,
    description: "We're happy to assist you",
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45 },
  },
};

export default function Contact() {
  return (
    <main className="min-h-screen bg-[#F7F8FA]">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-16 lg:px-10 lg:py-20">

        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mx-auto mb-12 max-w-3xl text-center sm:mb-16"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-[#F28C28]/20 bg-[#FFF7ED] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#D97706]">
            <Headset className="h-4 w-4" />
            We&apos;re here to help
          </span>

          <h1 className="mt-6 text-3xl font-bold tracking-tight text-[#142D4E] sm:text-5xl lg:text-[52px]">
            Need Help With Your
            <span className="mt-2 block text-[#F28C28]">
              Hotel Booking?
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-[#64748B] sm:text-base">
            Whether you&apos;re looking for the perfect hotel, have a question
            about your reservation, or need assistance with an upcoming
            stay, the Trip Tangy team is ready to help.
          </p>
        </motion.div>

        {/* Contact Methods */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="mb-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {contactMethods.map((method) => (
            <motion.a
              key={method.label}
              href={method.href}
              target={method.external ? "_blank" : undefined}
              rel={method.external ? "noopener noreferrer" : undefined}
              variants={itemVariants}
              whileHover={{ y: -5 }}
              className="group relative flex items-start gap-4 overflow-hidden rounded-2xl border border-gray-200/80 bg-white p-6 transition-all duration-300 hover:border-[#F28C28]/40 hover:shadow-lg hover:shadow-[#142D4E]/5 sm:p-7"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FFF7ED] text-[#F28C28] transition-colors duration-300 group-hover:bg-[#F28C28] group-hover:text-white">
                <method.icon className="h-5 w-5" />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-semibold text-[#142D4E]">
                  {method.label}
                </h3>

                <p className="mt-1 wrap-break-word text-sm font-medium leading-6 text-[#334155]">
                  {method.value}
                </p>

                <p className="mt-1 text-xs text-[#94A3B8]">
                  {method.description}
                </p>
              </div>

              <ArrowRight className="absolute right-5 top-6 h-4 w-4 text-[#94A3B8] transition-all duration-300 group-hover:translate-x-1 group-hover:text-[#F28C28]" />
            </motion.a>
          ))}
        </motion.div>

        {/* Main Content */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="grid items-start gap-7 lg:grid-cols-12 lg:gap-8"
        >
          {/* Contact Form */}
          <div className="rounded-2xl border border-gray-200/80 bg-white p-6 shadow-sm sm:p-9 lg:col-span-7 lg:p-10">
            <ContactForm />
          </div>

          {/* Sidebar */}
          <div className="space-y-6 lg:col-span-5">

            {/* Working Hours */}
            <div className="rounded-2xl border border-gray-200/80 bg-white p-7 shadow-sm sm:p-8">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFF7ED] text-[#F28C28]">
                  <Clock className="h-5 w-5" />
                </div>

                <div>
                  <h3 className="text-base font-semibold text-[#142D4E]">
                    Customer Support Hours
                  </h3>
                  <p className="mt-0.5 text-xs text-[#94A3B8]">
                    We&apos;re available to assist you
                  </p>
                </div>
              </div>

              <div className="mt-7 space-y-4">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-[#64748B]">
                    Monday - Friday
                  </span>
                  <span className="font-medium text-[#142D4E]">
                    24/7
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-[#64748B]">
                    Saturday
                  </span>
                  <span className="font-medium text-[#142D4E]">
                    24/7
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-[#64748B]">
                    Sunday
                  </span>
                  <span className="font-medium text-[#142D4E]">
                    Also 24/7
                  </span>
                </div>
              </div>

              <div className="mt-6 flex items-center gap-2 border-t border-gray-100 pt-5">
                <span className="h-2 w-2 rounded-full bg-green-500" />
                <p className="text-xs text-[#64748B]">
                  All timings are in Indian Standard Time (IST).
                </p>
              </div>
            </div>

            {/* Hotel Booking Support */}
            <div className="relative overflow-hidden rounded-2xl bg-[#142D4E] p-7 text-white sm:p-8">
              <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full border border-white/6" />
              <div className="absolute -right-5 -top-5 h-28 w-28 rounded-full border border-white/6" />

              <div className="relative">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 text-[#F28C28]">
                  <Hotel className="h-6 w-6" />
                </div>

                <h3 className="mt-6 text-xl font-semibold">
                  Your Stay Matters to Us
                </h3>

                <p className="mt-3 text-sm leading-7 text-gray-300">
                  From finding the right accommodation to getting help with
                  your reservation, we&apos;re committed to making your hotel
                  booking experience smooth and convenient.
                </p>

                <div className="mt-7 space-y-4 border-t border-white/10 pt-6">
                  <div className="flex items-start gap-3">
                    <CalendarCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#F28C28]" />
                    <div>
                      <p className="text-sm font-medium text-white">
                        Booking Assistance
                      </p>
                      <p className="mt-1 text-xs leading-5 text-gray-400">
                        Get help with reservations and booking enquiries.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#F28C28]" />
                    <div>
                      <p className="text-sm font-medium text-white">
                        Reservation Support
                      </p>
                      <p className="mt-1 text-xs leading-5 text-gray-400">
                        Assistance with booking details and hotel stays.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Headset className="mt-0.5 h-5 w-5 shrink-0 text-[#F28C28]" />
                    <div>
                      <p className="text-sm font-medium text-white">
                        Personal Assistance
                      </p>
                      <p className="mt-1 text-xs leading-5 text-gray-400">
                        Reach our team whenever you need help.
                      </p>
                    </div>
                  </div>
                </div>

                <a
                  href={`https://wa.me/${siteConfig.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#F28C28] px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#E17B18]"
                >
                  Contact Us on WhatsApp
                  <ArrowRight className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-14 text-center sm:mt-16"
        >
          <p className="text-sm text-[#64748B]">
            Looking for your next stay?
            <Link
              href="/hotels"
              className="ml-1.5 inline-flex items-center gap-1 font-semibold text-[#F28C28] transition-colors hover:text-[#D97706]"
            >
              Explore Hotels
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </p>
        </motion.div>
      </div>
    </main>
  );
}
