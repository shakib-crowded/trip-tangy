import { ShieldCheck } from "lucide-react";
import PartnerLogoutButton from "@/app/components/Partners/Common/PartnerLogoutButton";

export default function ThankYou() {
  return (
    <div className="flex min-h-[65vh] items-center justify-center bg-[#fbfaf8] px-5 py-12 sm:px-8">
      <section className="w-full max-w-2xl rounded-3xl border border-secondary/10 bg-white p-7 text-center shadow-[0_20px_70px_-45px_rgba(10,42,107,0.35)] sm:p-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <ShieldCheck className="h-8 w-8" />
        </div>
        <p className="mt-6 text-sm font-semibold uppercase tracking-[0.16em] text-primary">
          Email verified
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-secondary sm:text-4xl">
          Thank you for registering
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-secondary/70">
          Your partner profile is awaiting verification by the Trip Tangy team.
          Once it&apos;s approved, you&apos;ll be able to access your dashboard
          and list your property.
        </p>
        <div className="mt-8 flex justify-center">
          <PartnerLogoutButton />
        </div>
      </section>
    </div>
  );
}
