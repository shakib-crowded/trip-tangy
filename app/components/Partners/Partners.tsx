import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  ChartNoAxesCombined,
  ClipboardCheck,
  Compass,
  Headset,
  Hotel,
  Sparkles,
} from "lucide-react";


const benefits = [
  {
    icon: Compass,
    title: "Be easier to discover",
    description:
      "Give travellers a welcoming place to find your property while they plan their next trip.",
  },
  {
    icon: Building2,
    title: "Tell your property’s story",
    description:
      "Showcase the rooms, amenities, and thoughtful details that make a stay distinctly yours.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Grow at your own pace",
    description:
      "Build your presence on a platform designed to bring properties and travellers together.",
  },
];

const steps = [
  {
    number: "01",
    title: "Tell us about your property",
    description:
      "Share the essentials about your hotel, resort, or homestay to get started.",
  },
  {
    number: "02",
    title: "Complete your property profile",
    description:
      "Add the details travellers need to picture their stay and choose with confidence.",
  },
  {
    number: "03",
    title: "Get ready to welcome guests",
    description:
      "Once your details are in place, take the next step toward joining Trip Tangy.",
  },
];


export default function Partners(){
    return(
        <>
         <section className="relative isolate overflow-hidden bg-secondary text-white">
        <Image
          src="/partners_hero.webp"
          alt="A welcoming resort hotel beside a calm pool"
          fill
          priority
          sizes="100vw"
          className="-z-10 object-cover object-center"
        />
        <div className="absolute inset-0 z-0 bg-linear-to-r from-[#071b43]/95 via-[#0a2a6b]/80 to-[#0a2a6b]/35" />
        <div className="absolute inset-0 z-0 bg-linear-to-t from-[#071b43]/50 via-transparent to-transparent" />

        <div className="relative z-10 mx-auto grid min-h-140 max-w-7xl items-center gap-12 px-5 py-20 sm:px-8 lg:min-h-155 lg:grid-cols-[1.15fr_0.85fr] lg:px-12 lg:py-24">
          <div className="max-w-2xl">
            <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-sm font-medium text-white/90 backdrop-blur">
              <Sparkles className="h-4 w-4 text-[#ffc15a]" />A better way to
              meet your next guest
            </p>
            <h1 className="font-(family-name:--font-display) text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              Your hospitality deserves{" "}
              <span className="text-[#ffc15a]">a wider welcome.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-white/80 sm:text-lg sm:leading-8">
              Bring your hotel, resort, or homestay to Trip Tangy. Create a
              thoughtful presence for your property and help travellers discover
              a stay they&apos;ll remember.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/partners/register"
                className="inline-flex min-h-13 items-center justify-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-black/20 transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Become a partner
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#why-partner"
                className="inline-flex min-h-13 items-center justify-center rounded-full border border-white/35 px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Discover the difference
              </a>
            </div>
            <p className="mt-5 text-sm text-white/65">
              A simple first step toward welcoming more travellers.
            </p>
          </div>

          <div className="relative mx-auto w-full max-w-md lg:ml-auto">
            <div className="absolute -inset-4 rounded-4xl border border-white/15" />
            <div className="relative overflow-hidden rounded-[1.6rem] border border-white/20 bg-white/95 p-6 text-secondary shadow-2xl shadow-black/20 backdrop-blur sm:p-8">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Hotel className="h-6 w-6" />
              </div>
              <p className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                For independent stays and established names
              </p>
              <h2 className="mt-3 text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">
                Make room for new possibilities.
              </h2>
              <p className="mt-3 text-sm leading-6 text-secondary/70">
                Your property has its own character. Give travellers the details
                they need to find the stay that feels right for them.
              </p>
              <div className="mt-6 space-y-3 border-t border-secondary/10 pt-5">
                {[
                  "A dedicated place to present your property",
                  "Space to highlight what makes your stay special",
                  "A clear path to begin your partnership",
                ].map((item) => (
                  <p key={item} className="flex items-start gap-3 text-sm">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-island/10 text-island">
                      <ClipboardCheck className="h-3.5 w-3.5" />
                    </span>
                    <span className="leading-5 text-secondary/80">{item}</span>
                  </p>
                ))}
              </div>
              <Link
                href="/partners/register"
                className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-secondary px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-secondary/90"
              >
                Start your registration
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section
        id="why-partner"
        className="scroll-mt-24 bg-[#fbfaf8] px-5 py-20 sm:px-8 lg:px-12 lg:py-24"
      >
        <div className="mx-auto max-w-7xl">
          {/* Left Content + Right Image */}
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            {/* Left Content */}
            <div className="max-w-xl">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
                The Trip Tangy difference
              </p>

              <h2 className="mt-4 text-3xl font-semibold tracking-tight text-secondary sm:text-4xl lg:text-5xl">
                More than a listing. A first impression that feels like you.
              </h2>

              <p className="mt-6 text-base leading-8 text-secondary/65">
                The right stay can make a trip. We want every property to have
                the chance to show travellers what makes it worth discovering.
                Join Trip Tangy and put your property in front of travellers
                looking for their next stay.
              </p>
            </div>

            {/* Right Image */}
            <div className="relative">
              <div className="overflow-hidden rounded-3xl">
                <Image
                  src="/why_partner.webp"
                  alt="Hotel owner partnering with Trip Tangy"
                  width={1648}
                  height={928}
                  className="h-auto w-full object-cover"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
              </div>
            </div>
          </div>

          {/* Benefits */}
          <div className="mt-16 grid gap-5 md:grid-cols-3">
            {benefits.map(({ icon: Icon, title, description }, index) => (
              <article
                key={title}
                className="group rounded-3xl border border-secondary/8 bg-white p-7 shadow-[0_12px_40px_-28px_rgba(10,42,107,0.28)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_20px_48px_-28px_rgba(10,42,107,0.32)] sm:p-8"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary transition group-hover:bg-primary group-hover:text-white">
                    <Icon className="h-5 w-5" />
                  </span>

                  <span className="text-sm font-semibold tracking-[0.14em] text-secondary/30">
                    0{index + 1}
                  </span>
                </div>

                <h3 className="mt-7 text-xl font-semibold text-secondary">
                  {title}
                </h3>

                <p className="mt-3 text-sm leading-6 text-secondary/65">
                  {description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white px-5 py-20 sm:px-8 lg:px-12 lg:py-24">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:gap-20">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
              Getting started
            </p>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-secondary sm:text-4xl">
              Your next chapter starts with three simple steps.
            </h2>
            <p className="mt-5 text-base leading-7 text-secondary/65">
              We make it easy to take the first step. Share your property
              details, shape your profile, and get ready to welcome travellers.
            </p>
            <Link
              href="/partners/register"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-white transition hover:brightness-110"
            >
              Join Trip Tangy
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="space-y-4">
            {steps.map((step) => (
              <article
                key={step.number}
                className="flex gap-5 rounded-2xl border border-secondary/10 bg-white p-5 sm:gap-6 sm:p-6"
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-semibold tracking-wide text-white">
                  {step.number}
                </span>
                <div>
                  <h3 className="text-lg font-semibold text-secondary">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-secondary/65">
                    {step.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 pb-20 sm:px-8 lg:px-12 lg:pb-24">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-4xl bg-secondary px-6 py-12 text-center text-white sm:px-12 sm:py-16">
          <div className="absolute -right-20 -top-32 h-80 w-80 rounded-full bg-primary/20 blur-3xl" />
          <div className="absolute -bottom-40 -left-20 h-80 w-80 rounded-full bg-ocean/15 blur-3xl" />
          <div className="relative mx-auto max-w-2xl">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-[#ffc15a]">
              <Headset className="h-5 w-5" />
            </span>
            <h2 className="mt-6 text-3xl font-semibold tracking-tight sm:text-4xl">
              Let&apos;s help more travellers find their kind of stay.
            </h2>
            <p className="mt-4 text-base leading-7 text-white/70">
              Take the first step to becoming a Trip Tangy partner. We look
              forward to learning what makes your property special.
            </p>
            <Link
              href="/partners/register"
              className="mt-8 inline-flex min-h-13 items-center justify-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-white transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              List your property
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
      </>
    )
}