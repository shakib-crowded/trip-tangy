"use client";

import Image from "next/image";
import Link from "next/link";
import { socialLinks, contactInfo } from "@/public/data/footer";
import { Headset, ShieldCheck, Hotel, ArrowUpRight } from "lucide-react";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  const hotelLinks = [
    { label: "Explore Hotels", href: "/hotels" },
    { label: "Become Partner", href: "/partner" },
  ];

  const companyLinks = [
    { label: "About Trip Tangy", href: "/about" },
    { label: "Contact Us", href: "/contact" },
    // { label: "Join Our Team", href: "/careers" },
  ];

  const policyLinks = [
    { label: "Privacy Policy", href: "/privacy-policy" },
    { label: "Terms & Conditions", href: "/terms-conditions" },
    { label: "Cancellation Policy", href: "/cancellation-policy" },
    { label: "Payment Policy", href: "/payment-policy" },
    { label: "Refund Policy", href: "/refund-policy" },
  ];

  const highlights = [
    {
      icon: Hotel,
      title: "Hotels for every budget",
      description: "Find the right stay for every journey.",
    },
    {
      icon: ShieldCheck,
      title: "Secure hotel bookings",
      description: "A simple and reliable booking experience.",
    },
    {
      icon: Headset,
      title: "We're here to help",
      description: "Get in touch whenever you need assistance.",
    },
  ];

  return (
    <footer className="relative overflow-hidden bg-secondary text-gray-400">
      {/* Ambient glow layers */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/4 h-96 w-96 rounded-full bg-primary/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 right-1/4 h-96 w-96 rounded-full bg-primary/5 blur-3xl"
      />

      {/* Top accent line */}
      <div
        aria-hidden="true"
        className="h-px w-full bg-linear-to-r from-transparent via-primary/40 to-transparent"
      />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        {/* Service Highlights */}
        <div className="grid grid-cols-1 gap-4 border-b border-white/5 py-10 sm:grid-cols-3 sm:gap-6">
          {highlights.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="group flex items-center gap-4 rounded-2xl border border-white/5 bg-white/2 p-4 transition-all duration-300 hover:border-primary/20 hover:bg-white/4"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-primary to-[#FFB347] text-white shadow-lg shadow-primary/20 transition-transform duration-300 group-hover:scale-105 group-hover:rotate-3">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">{title}</p>
                <p className="mt-1 text-xs leading-5 text-gray-400">
                  {description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Footer Content */}
        <div className="grid grid-cols-1 gap-10 py-14 sm:grid-cols-2 sm:gap-12 lg:grid-cols-12 lg:gap-10 lg:py-16">
          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-4">
            <Link
              href="/"
              className="inline-flex items-center transition-opacity hover:opacity-80"
            >
              <Image
                src="/logo.png"
                alt="Trip Tangy"
                width={666}
                height={375}
                priority
                className="h-auto w-36.25 object-contain"
              />
            </Link>

            <p className="mt-6 max-w-sm text-sm leading-7 text-gray-400">
              Trip Tangy is a dedicated hotel booking platform helping
              travellers discover affordable stays and book their perfect
              accommodation with ease. From budget hotels to premium stays, find
              the right place for every journey.
            </p>

            <div className="mt-7">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.15em] text-gray-500">
                Follow us
              </p>

              <div className="flex items-center gap-3">
                {socialLinks.map((social) => (
                  <a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.name}
                    className={`flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/3 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-primary/10 ${social.color}`}
                  >
                    <social.icon className="h-4.5 w-4.5" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Hotels */}
          <div className="lg:col-span-2">
            <h3 className="mb-5 text-sm font-semibold text-white">Discover</h3>

            <ul className="space-y-3.5">
              {hotelLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    target={link.href === "https://partner.triptangy.com" ? "_blank": "_self"}
                    className="group inline-flex items-center gap-1.5 text-sm text-gray-400 transition-colors hover:text-primary"
                  >
                    <span className="relative">
                      {link.label}
                      <span className="absolute -bottom-0.5 left-0 h-px w-0 bg-primary transition-all duration-300 group-hover:w-full" />
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 -translate-x-1 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div className="lg:col-span-2">
            <h3 className="mb-5 text-sm font-semibold text-white">Company</h3>

            <ul className="space-y-3.5">
              {companyLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    target={link.href === "https://triptangy.com/careers" ? "_blank": "_self"}
                    className="group inline-flex items-center gap-1.5 text-sm text-gray-400 transition-colors hover:text-primary"
                  >
                    <span className="relative">
                      {link.label}
                      <span className="absolute -bottom-0.5 left-0 h-px w-0 bg-primary transition-all duration-300 group-hover:w-full" />
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 -translate-x-1 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="sm:col-span-2 lg:col-span-4">
            <h3 className="mb-5 text-sm font-semibold text-white">
              Get in touch
            </h3>

            <p className="mb-5 max-w-sm text-sm leading-6 text-gray-400">
              Have a question about your hotel booking? Our team is here to
              help.
            </p>

            <div className="space-y-4">
              <a
                href={`tel:${contactInfo.phone}`}
                className="group flex items-start gap-3 text-sm text-gray-300 transition-colors hover:text-primary"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/4 text-primary transition-colors group-hover:bg-primary/10">
                  <Headset className="h-4 w-4" />
                </span>
                <span className="pt-1.5">{contactInfo.phone}</span>
              </a>

              <a
                href={`mailto:${contactInfo.email}`}
                className="group flex items-start gap-3 text-sm text-gray-300 transition-colors hover:text-primary"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/4 text-primary transition-colors group-hover:bg-primary/10">
                  ✉
                </span>
                <span className="break-all pt-1.5">{contactInfo.email}</span>
              </a>

              <div className="flex items-start gap-3 text-sm leading-6 text-gray-400">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/4 text-primary">
                  ⌖
                </span>
                <span className="pt-1.5">{contactInfo.address}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Policy Links */}
        <div className="border-t border-white/5 py-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.15em] text-gray-500">
                Legal & Policies
              </p>

              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-3">
                {policyLinks.map((link) => (
                  <Link
                    key={link.label}
                    href={link.href}
                    className="text-xs text-gray-400 transition-colors hover:text-primary"
                  >
                    {link.label}
                  </Link>
                ))}

                <Link
                  href="/sitemap.xml"
                  className="text-xs text-gray-400 transition-colors hover:text-primary"
                >
                  Sitemap
                </Link>
              </div>
            </div>

            <Link
              href="/hotels"
              className="group inline-flex w-fit items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-primary/25 transition-all duration-300 hover:bg-[#ff9a1f] hover:shadow-primary/40"
            >
              Explore Hotels
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </div>

        {/* Copyright */}
        <div className="flex flex-col gap-3 border-t border-white/5 py-6 text-xs text-gray-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {currentYear} Trip Tangy. All rights reserved.</p>

          <p>Your next stay starts with Trip Tangy.</p>
        </div>
      </div>
    </footer>
  );
}
/*

Developed and Maintained By: 

    * * *     *     *        *         *     *      * * *     * * * *
   *          *     *      *   *       *   *          *       *      *
    * * *     * * * *     * * * *      * *            *       * * * *
         *    *     *    *       *     *   *          *       *      *
    * * *     *     *   *         *    *     *      * * *     * * * *
    
*/
