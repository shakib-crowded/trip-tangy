"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { ArrowLeft, ArrowRight, Building2 } from "lucide-react";
import PartnerEmailVerification from "@/app/components/Partners/Common/PartnerEmailVerification";
import { getRecaptchaToken } from "@/lib/recaptcha-client";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type LoginErrors = {
  email?: string;
  password?: string;
};

function validateLogin(email: string, password: string): LoginErrors {
  const errors: LoginErrors = {};

  if (!email.trim()) {
    errors.email = "Email is required.";
  } else if (!EMAIL_RE.test(email.trim().toLowerCase())) {
    errors.email = "Enter a valid email address.";
  }

  if (!password) {
    errors.password = "Password is required.";
  }

  return errors;
}

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<LoginErrors>({});
  const [verificationEmail, setVerificationEmail] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    // Client-side validation
    const validationErrors = validateLogin(email, password);
    setFieldErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      setError("Please fix the highlighted fields below.");
      return;
    }

    setIsSubmitting(true);

    try {

      const recaptchaToken = await getRecaptchaToken("partner_login"); 

      const response = await fetch("/api/partners/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
          recaptchaToken
        }),
      });
      const data: {
        message?: string;
        requiresOtp?: boolean;
        email?: string;
      } = await response.json();
      if (data.requiresOtp && data.email) {
        setVerificationEmail(data.email);
        return;
      }
      if (!response.ok) {
        setError(data.message || "Unable to log in");
        return;
      }
      router.push("/partners/dashboard");
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (verificationEmail) {
    return (
      <div className="bg-[#fbfaf8] px-5 py-12 sm:px-8 sm:py-16">
        <PartnerEmailVerification email={verificationEmail} />
      </div>
    );
  }

  return (
    <div className="bg-[#fbfaf8] px-5 py-12 sm:px-8 sm:py-16">
      <div className="mx-auto max-w-xl">
        <Link
          href="/partners"
          className="inline-flex items-center gap-2 text-sm font-medium text-secondary/70 transition hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          Partner information
        </Link>

        <div className="mt-8 rounded-3xl border border-secondary/10 bg-white p-6 shadow-[0_20px_70px_-45px_rgba(10,42,107,0.35)] sm:p-10">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Building2 className="h-6 w-6" />
          </span>
          <p className="mt-6 text-sm font-semibold uppercase tracking-[0.16em] text-primary">
            Partner portal
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-secondary sm:text-4xl">
            Welcome back
          </h1>
          <p className="mt-3 text-sm leading-6 text-secondary/65">
            Sign in to continue to your Trip Tangy partner dashboard.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5" noValidate>
            <label className="block text-sm font-medium text-secondary/85">
              Email
              <input
                name="email"
                type="email"
                autoComplete="email"
                required
                aria-invalid={!!fieldErrors.email}
                aria-describedby={fieldErrors.email ? "email-error" : undefined}
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  if (fieldErrors.email) {
                    setFieldErrors((current) => {
                      const next = { ...current };
                      delete next.email;
                      return next;
                    });
                  }
                }}
                className={`mt-2 min-h-12 w-full rounded-xl border bg-white px-4 text-sm text-secondary outline-none transition focus:ring-4 ${
                  fieldErrors.email
                    ? "border-red-400 focus:border-red-500 focus:ring-red-500/10"
                    : "border-secondary/15 focus:border-primary focus:ring-primary/10"
                }`}
              />
              {fieldErrors.email && (
                <span
                  id="email-error"
                  className="mt-1.5 block text-xs font-normal text-red-600"
                >
                  {fieldErrors.email}
                </span>
              )}
            </label>

            <label className="block text-sm font-medium text-secondary/85">
              Password
              <input
                name="password"
                type="password"
                autoComplete="current-password"
                required
                aria-invalid={!!fieldErrors.password}
                aria-describedby={
                  fieldErrors.password ? "password-error" : undefined
                }
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  if (fieldErrors.password) {
                    setFieldErrors((current) => {
                      const next = { ...current };
                      delete next.password;
                      return next;
                    });
                  }
                }}
                className={`mt-2 min-h-12 w-full rounded-xl border bg-white px-4 text-sm text-secondary outline-none transition focus:ring-4 ${
                  fieldErrors.password
                    ? "border-red-400 focus:border-red-500 focus:ring-red-500/10"
                    : "border-secondary/15 focus:border-primary focus:ring-primary/10"
                }`}
              />
              {fieldErrors.password && (
                <span
                  id="password-error"
                  className="mt-1.5 block text-xs font-normal text-red-600"
                >
                  {fieldErrors.password}
                </span>
              )}
            </label>

            {error && (
              <p
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-sm font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Signing in..." : "Sign in"}
              {!isSubmitting && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          <p className="mt-7 border-t border-secondary/10 pt-6 text-sm text-secondary/65">
            New to Trip Tangy?{" "}
            <Link
              href="/partners/register"
              className="font-semibold text-primary hover:underline"
            >
              Create a partner account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}