
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Search,
  ShieldCheck,
  Headset,
  CheckCircle2,
} from "lucide-react";

const aboutImage =
  "https://res.cloudinary.com/qbhq0l88/image/upload/q_auto/f_auto/v1789371344/about_us_page.jpg";

const features = [
  {
    icon: Search,
    number: "01",
    title: "Find the Right Stay",
    description:
      "Explore a wide selection of hotels, from budget-friendly accommodations to premium stays, and find one that suits your needs.",
  },
  {
    icon: ShieldCheck,
    number: "02",
    title: "Book with Confidence",
    description:
      "Compare hotel options, review prices and booking details, and make informed reservation decisions with greater confidence.",
  },
  {
    icon: Headset,
    number: "03",
    title: "We're Here to Help",
    description:
      "Need assistance with a reservation or have questions about your stay? Our team is here to make your booking experience easier.",
  },
];

export default function About() {
  return (
    <main className="min-h-screen bg-[#F7F8FA] text-[#142D4E]">

      {/* Hero Section */}
      <section className="relative min-h-135 overflow-hidden sm:min-h-155">
        <Image
          src={aboutImage}
          alt="Discover comfortable hotel stays with Trip Tangy"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />

        <div className="absolute inset-0 bg-black/55" />
        <div className="absolute inset-0 bg-linear-to-t from-black/65 via-black/15 to-black/25" />

        <div className="relative z-10 mx-auto flex min-h-135 max-w-7xl flex-col items-center justify-center px-5 text-center sm:min-h-155 sm:px-8">

          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.25em] text-[#FFB45C]">
            Welcome to Trip Tangy
          </p>

          <h1 className="max-w-4xl text-4xl font-semibold leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-7xl">
            Find Your Perfect Stay.
            <span className="mt-2 block font-light text-white/85">
              Book with Confidence.
            </span>
          </h1>

          <p className="mt-7 max-w-2xl text-sm leading-7 text-white/80 sm:text-base">
            Discover a better way to book hotels. From comfortable budget
            stays to premium accommodations, Trip Tangy helps you find the
            right place for every occasion.
          </p>

          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Link
              href="/hotels"
              className="inline-flex items-center gap-2 rounded-xl bg-[#F28C28] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#E17B18]"
            >
              Explore Hotels
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              href="/contact"
              className="rounded-xl border border-white/40 bg-white/10 px-7 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>

      {/* Introduction */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28">

        <div className="grid items-start gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-24">

          <div>
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#E88725]">
              About Trip Tangy
            </p>

            <h2 className="text-3xl font-semibold leading-tight tracking-tight text-[#142D4E] sm:text-4xl lg:text-5xl">
              Making Hotel
              <span className="block font-light text-[#64748B]">
                Booking Simpler.
              </span>
            </h2>
          </div>

          <div className="space-y-5">
            <p className="text-lg leading-relaxed text-[#142D4E] sm:text-xl">
              TripTangy.com is a hotel booking platform committed to making
              hotel reservations simple, convenient, and affordable.
            </p>

            <p className="text-sm leading-7 text-[#64748B] sm:text-base">
              We bring together a wide range of hotels, from budget-friendly
              stays to premium accommodations, helping travellers find the
              perfect place to stay for every occasion.
            </p>

            <p className="text-sm leading-7 text-[#64748B] sm:text-base">
              Our goal is to make hotel booking seamless with transparent
              pricing, reliable reservations, and a hassle-free booking
              experience. Whether you&apos;re planning a business trip, a family
              vacation, or a weekend getaway, we&apos;re here to help you find
              the right stay.
            </p>

            <p className="text-sm leading-7 text-[#64748B] sm:text-base">
              We believe every great journey begins with the perfect stay.
              At Trip Tangy, your comfort, convenience, and satisfaction
              always come first.
            </p>
          </div>

        </div>
      </section>

      {/* What Makes Us Different */}
      <section className="border-y border-gray-200/80 bg-white">

        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">

          <div className="mb-12 max-w-2xl sm:mb-16">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#E88725]">
              Why Choose Trip Tangy
            </p>

            <h2 className="text-3xl font-semibold tracking-tight text-[#142D4E] sm:text-4xl lg:text-5xl">
              Everything You Need
              <span className="block font-light text-[#64748B]">
                for a Better Stay.
              </span>
            </h2>

            <p className="mt-5 max-w-xl text-sm leading-7 text-[#64748B] sm:text-base">
              Finding and booking the right hotel shouldn&apos;t be complicated.
              We focus on making every step of your reservation straightforward.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">

            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <article
                  key={feature.number}
                  className="group rounded-2xl border border-gray-200 bg-[#FAFAFA] p-7 transition-all duration-300 hover:-translate-y-1 hover:border-[#F28C28]/40 hover:bg-white hover:shadow-xl hover:shadow-[#142D4E]/5 sm:p-8"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FFF3E5] text-[#F28C28] transition-colors duration-300 group-hover:bg-[#F28C28] group-hover:text-white">
                      <Icon className="h-5 w-5" />
                    </div>

                    <span className="text-sm font-semibold tracking-widest text-gray-300">
                      {feature.number}
                    </span>
                  </div>

                  <h3 className="mt-7 text-xl font-semibold text-[#142D4E]">
                    {feature.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-[#64748B]">
                    {feature.description}
                  </p>
                </article>
              );
            })}

          </div>
        </div>
      </section>

      {/* Hotel Booking Section */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28">

        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">

          {/* Image */}
          <div className="relative min-h-85 overflow-hidden rounded-3xl sm:min-h-120">
            <Image
              src={aboutImage}
              alt="Comfortable hotel accommodation"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover transition-transform duration-700 hover:scale-105"
            />

            <div className="absolute inset-0 bg-linear-to-t from-black/50 via-transparent to-transparent" />

            <div className="absolute bottom-6 left-6 right-6 sm:bottom-8 sm:left-8">
              <p className="text-xs font-semibold uppercase tracking-widest text-white/75">
                Your next stay starts here
              </p>
              <h3 className="mt-2 max-w-sm text-2xl font-semibold leading-tight text-white sm:text-3xl">
                A better stay begins with the right booking.
              </h3>
            </div>
          </div>

          {/* Content */}
          <div>
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#E88725]">
              Your Stay, Our Priority
            </p>

            <h2 className="text-3xl font-semibold leading-tight tracking-tight text-[#142D4E] sm:text-4xl lg:text-5xl">
              More Than Just
              <span className="block font-light text-[#64748B]">
                a Hotel Reservation.
              </span>
            </h2>

            <p className="mt-6 text-sm leading-7 text-[#64748B] sm:text-base">
              We understand that choosing the right hotel is an important
              part of every trip. That&apos;s why we&apos;re focused on bringing
              convenience, choice, and confidence to your hotel booking
              experience.
            </p>

            <p className="mt-4 text-sm leading-7 text-[#64748B] sm:text-base">
              Whether you need an affordable room for a quick getaway or
              a comfortable hotel for an extended stay, Trip Tangy makes
              it easier to explore your options and make your reservation.
            </p>

            <ul className="mt-7 space-y-4">
              {[
                "Hotels for different budgets and preferences",
                "Convenient online hotel reservations",
                "Clear booking details and pricing",
                "Assistance with your hotel enquiries",
              ].map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-sm font-medium text-[#334155]"
                >
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#F28C28]" />
                  {item}
                </li>
              ))}
            </ul>

            <Link
              href="/hotels"
              className="mt-9 inline-flex items-center gap-2 rounded-xl bg-[#142D4E] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#1E416C]"
            >
              Browse Hotels
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

        </div>
      </section>

      {/* Founder Section */}
      <section className="border-y border-gray-200/80 bg-white">

        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">

          <div className="max-w-4xl">

            <p className="mb-6 text-xs font-semibold uppercase tracking-[0.2em] text-[#E88725]">
              Our Beginning
            </p>

            <figure>
              <blockquote className="border-l-[3px] border-[#F28C28] pl-6 text-2xl font-light leading-snug tracking-tight text-[#142D4E] sm:pl-8 sm:text-3xl lg:text-4xl">
                &quot;Finding and booking the right hotel should be simple,
                transparent, and accessible to everyone.&quot;
              </blockquote>

              <figcaption className="sr-only">
                — Shakib Ansari, Founder of Trip Tangy
              </figcaption>
            </figure>

            <div className="mt-10 max-w-2xl space-y-5">
              <p className="text-sm leading-7 text-[#64748B] sm:text-base">
                Trip Tangy was founded by Shakib Ansari with a simple vision:
                to make hotel reservations easier and more accessible for
                travellers.
              </p>

              <p className="text-sm leading-7 text-[#64748B] sm:text-base">
                We believe that booking accommodation should be a smooth
                experience, without unnecessary complications. By bringing
                hotel options together on one platform, we aim to help
                travellers make better choices and book their stays with
                confidence.
              </p>

              <p className="text-sm leading-7 text-[#64748B] sm:text-base">
                As we grow, our commitment remains the same: putting
                travellers first and continuously improving the way people
                discover and book hotels.
              </p>
            </div>

            <div className="mt-9 border-t border-gray-200 pt-6">
              <p className="text-sm font-semibold uppercase tracking-wider text-[#142D4E]">
                Shakib Ansari
              </p>
              <p className="mt-1 text-sm text-[#94A3B8]">
                Founder, Trip Tangy
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-[#142D4E]">

        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">

          <div className="flex flex-col gap-9 lg:flex-row lg:items-center lg:justify-between">

            <div>
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#FFB45C]">
                Find Your Next Stay
              </p>

              <h2 className="max-w-2xl text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
                Your Perfect Stay
                <span className="block font-light text-white/70">
                  Is Just a Booking Away.
                </span>
              </h2>

              <p className="mt-5 max-w-lg text-sm leading-7 text-white/60">
                Explore hotels, compare your options, and find the right
                accommodation for your next trip with Trip Tangy.
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap gap-3">
              <Link
                href="/hotels"
                className="inline-flex items-center gap-2 rounded-xl bg-[#F28C28] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#E17B18]"
              >
                Explore Hotels
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                href="/contact"
                className="rounded-xl border border-white/25 px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Contact Us
              </Link>
            </div>

          </div>
        </div>
      </section>


    </main>
  );
}
