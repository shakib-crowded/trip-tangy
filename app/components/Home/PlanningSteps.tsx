import { Search, Hotel, CheckCircle } from "lucide-react";

export default function PlanningSteps() {
  const steps = [
    {
      number: "01",
      title: "Search your destination",
      description:
        "Enter your destination, check-in and check-out dates, and number of guests to discover available hotels.",
      icon: Search,
    },
    {
      number: "02",
      title: "Compare & choose your hotel",
      description:
        "Explore hotel photos, amenities, guest reviews, and prices to find the perfect stay for your needs.",
      icon: Hotel,
    },
    {
      number: "03",
      title: "Book your stay",
      description:
        "Confirm your booking with a simple and secure process, receive your confirmation, and get ready to enjoy your stay.",
      icon: CheckCircle,
    },
  ];

  return (
    <section className="relative overflow-hidden bg-linear-to-b from-white via-[#fffaf3] to-white px-5 py-20 sm:px-8 lg:py-28">
      {/* Decorative blurred blobs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-primary/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-secondary/10 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl">
        {/* Heading */}
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <h2 className="mt-5 text-3xl font-bold tracking-tight text-secondary sm:text-4xl lg:text-5xl">
            Book your hotel in{" "}
            <span className="bg-linear-to-r from-primary to-[#FFB347] bg-clip-text text-transparent">
              3 simple steps
            </span>
          </h2>
          <p className="mt-4 text-sm leading-7 text-gray-600 sm:text-base">
            Discover great hotels, compare your options, and book your perfect
            stay with ease on Trip Tangy.
          </p>
        </div>

        {/* Steps grid */}
        <div className="grid gap-6 md:grid-cols-3">
          {steps.map(({ number, title, description, icon: Icon }) => (
            <article
              key={number}
              className="group relative overflow-hidden rounded-3xl border border-gray-100 bg-white p-7 shadow-[0_4px_24px_-8px_rgba(10,42,107,0.08)] transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/30 hover:shadow-[0_20px_40px_-16px_rgba(255,138,0,0.25)] sm:p-8"
            >
              {/* Corner number */}
              <span
                aria-hidden="true"
                className="absolute -top-3 -right-1 select-none text-7xl font-black leading-none text-gray-100 transition-colors duration-300 group-hover:text-primary/10"
              >
                {number}
              </span>

              {/* Gradient top accent */}
              <div className="absolute inset-x-0 top-0 h-1 bg-linear-to-r from-primary to-[#FFB347] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

              {/* Icon */}
              <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-linear-to-br from-primary to-[#FFB347] text-white shadow-lg shadow-primary/25 transition-transform duration-300 group-hover:scale-105 group-hover:rotate-3">
                <Icon className="h-6 w-6" aria-hidden="true" />
              </div>

              <h3 className="relative mt-6 text-lg font-semibold text-secondary">
                {title}
              </h3>
              <p className="relative mt-2.5 text-sm leading-6 text-gray-500">
                {description}
              </p>

              {/* Step label */}
              <div className="relative mt-6 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-primary">
                <span className="h-px w-6 bg-primary/40" />
                Step {number}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}