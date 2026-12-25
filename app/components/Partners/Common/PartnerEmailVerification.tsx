"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, MailCheck } from "lucide-react";

export default function PartnerEmailVerification({ email }: { email: string }) {
  const router = useRouter();
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);

  async function verifyEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    setIsVerifying(true);

    try {
      const response = await fetch("/api/partners/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
      });
      const data: { message?: string } = await response.json();
      if (!response.ok) {
        setError(data.message || "Unable to verify your email");
        return;
      }
      router.replace("/partners/thank-you");
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setIsVerifying(false);
    }
  }

  async function resendCode() {
    setError("");
    setNotice("");
    setIsResending(true);

    try {
      const response = await fetch("/api/partners/resend-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data: { message?: string } = await response.json();
      if (!response.ok) {
        setError(data.message || "Unable to resend the code");
        return;
      }
      setNotice(data.message || "A new code has been sent");
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setIsResending(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl rounded-3xl border border-secondary/10 bg-white p-6 shadow-[0_20px_70px_-45px_rgba(10,42,107,0.35)] sm:p-10">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <MailCheck className="h-6 w-6" />
      </span>
      <p className="mt-6 text-sm font-semibold uppercase tracking-[0.16em] text-primary">
        Verify your email
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-secondary">
        Check your inbox
      </h1>
      <p className="mt-3 text-sm leading-6 text-secondary/65">
        We sent a six-digit verification code to{" "}
        <span className="font-semibold text-secondary">{email}</span>. The code
        expires in 10 minutes.
      </p>

      <form onSubmit={verifyEmail} className="mt-8 space-y-5">
        <label className="block text-sm font-medium text-secondary/85">
          Verification code
          <input
            name="otp"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]{6}"
            maxLength={6}
            required
            value={otp}
            onChange={(event) =>
              setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))
            }
            className="mt-2 min-h-12 w-full rounded-xl border border-secondary/15 bg-white px-4 text-center text-lg tracking-[0.4em] text-secondary outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10"
          />
        </label>

        {error && (
          <p
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}
        {notice && (
          <p
            role="status"
            className="rounded-xl border border-island/20 bg-island/5 px-4 py-3 text-sm text-island"
          >
            {notice}
          </p>
        )}

        <button
          type="submit"
          disabled={isVerifying}
          className="inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-sm font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isVerifying ? "Verifying..." : "Verify email"}
          {!isVerifying && <ArrowRight className="h-4 w-4" />}
        </button>
      </form>

      <button
        type="button"
        disabled={isResending}
        onClick={resendCode}
        className="mt-5 w-full text-center text-sm font-semibold text-primary hover:underline disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isResending ? "Sending new code..." : "Resend verification code"}
      </button>
    </div>
  );
}
