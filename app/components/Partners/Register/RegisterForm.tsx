"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { ArrowLeft, ArrowRight, Building2 } from "lucide-react";
import PartnerEmailVerification from "@/app/components/Partners/Common/PartnerEmailVerification";
import { getRecaptchaToken } from "@/lib/recaptcha-client";

const accountFields = [
  { name: "fullName", label: "Full name", type: "text", autoComplete: "name" },
  { name: "email", label: "Email", type: "email", autoComplete: "email" },
  { name: "phone", label: "Phone", type: "tel", autoComplete: "tel" },
  {
    name: "password",
    label: "Password",
    type: "password",
    autoComplete: "new-password",
  },
  {
    name: "confirmPassword",
    label: "Confirm password",
    type: "password",
    autoComplete: "new-password",
  },
] as const;

const businessFields: {
  name: "businessName" | "ownerName" | "businessEmail" | "businessPhone";
  label: string;
  type?: "email" | "tel";
}[] = [
  { name: "businessName", label: "Business / hotel company name" },
  { name: "ownerName", label: "Business owner name" },
  { name: "businessEmail", label: "Business email", type: "email" },
  { name: "businessPhone", label: "Business phone", type: "tel" },
] as const;

// --- Validation rules (mirrors Mongoose schemas) ---
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[1-9]\d{7,14}$/;
const GSTIN_RE = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
const PINCODE_RE = /^\d{6}$/;
const BUSINESS_TYPES = ["Hotel", "Resort", "Homestay", "Guest house", "Other"];

type FormData = {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  businessName: string;
  businessType: string;
  ownerName: string;
  businessEmail: string;
  businessPhone: string;
  businessAddress: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
  gstin: string;
};

type FieldErrors = Partial<Record<keyof FormData, string>>;

function validateForm(data: FormData): FieldErrors {
  const errors: FieldErrors = {};

  // --- Account ---
  if (!data.fullName.trim()) errors.fullName = "Full name is required.";
  if (!data.email.trim()) {
    errors.email = "Email is required.";
  } else if (!EMAIL_RE.test(data.email.trim().toLowerCase())) {
    errors.email = "Enter a valid email address.";
  }

  if (!data.phone.trim()) {
    errors.phone = "Phone number is required.";
  } else if (!PHONE_RE.test(data.phone.trim())) {
    errors.phone =
      "Enter a valid phone (8–15 digits, optional leading +).";
  }

  if (!data.password) {
    errors.password = "Password is required.";
  } else if (data.password.length < 8) {
    errors.password = "Password must be at least 8 characters.";
  }

  if (!data.confirmPassword) {
    errors.confirmPassword = "Please confirm your password.";
  } else if (data.password !== data.confirmPassword) {
    errors.confirmPassword = "Passwords do not match.";
  }

  // --- Business ---
  if (!data.businessName.trim())
    errors.businessName = "Business name is required.";
  if (!data.ownerName.trim())
    errors.ownerName = "Owner name is required.";

  if (!data.businessType.trim()) {
    errors.businessType = "Please select a business type.";
  } else if (!BUSINESS_TYPES.includes(data.businessType)) {
    errors.businessType = "Select a valid business type.";
  }

  if (!data.businessEmail.trim()) {
    errors.businessEmail = "Business email is required.";
  } else if (!EMAIL_RE.test(data.businessEmail.trim().toLowerCase())) {
    errors.businessEmail = "Enter a valid business email.";
  }

  if (!data.businessPhone.trim()) {
    errors.businessPhone = "Business phone is required.";
  } else if (!PHONE_RE.test(data.businessPhone.trim())) {
    errors.businessPhone =
      "Enter a valid phone (8–15 digits, optional leading +).";
  }

  if (!data.businessAddress.trim())
    errors.businessAddress = "Business address is required.";
  if (!data.city.trim()) errors.city = "City is required.";
  if (!data.state.trim()) errors.state = "State is required.";

  if (!data.pincode.trim()) {
    errors.pincode = "Pincode is required.";
  } else if (!PINCODE_RE.test(data.pincode.trim())) {
    errors.pincode = "Enter a valid 6-digit pincode.";
  }

  if (!data.country.trim()) errors.country = "Country is required.";

  // GSTIN is optional, but validate format if provided
  if (data.gstin.trim() && !GSTIN_RE.test(data.gstin.trim().toUpperCase())) {
    errors.gstin = "Enter a valid 15-character GSTIN.";
  }

  return errors;
}

export default function Register() {
  const [verificationEmail, setVerificationEmail] = useState<string | null>(null);
  const [formData, setFormData] = useState<FormData>({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    businessName: "",
    businessType: "",
    ownerName: "",
    businessEmail: "",
    businessPhone: "",
    businessAddress: "",
    city: "",
    state: "",
    pincode: "",
    country: "",
    gstin: "",
  });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    // Client-side validation
    const validationErrors = validateForm(formData);
    setFieldErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      setError("Please fix the highlighted fields below.");
      return;
    }

    setIsSubmitting(true);
    try {

      const recaptchaToken = await getRecaptchaToken("partner_register"); 

      const response = await fetch("/api/partners/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          fullName: formData.fullName.trim(),
          email: formData.email.trim().toLowerCase(),
          phone: formData.phone.trim(),
          businessName: formData.businessName.trim(),
          ownerName: formData.ownerName.trim(),
          businessEmail: formData.businessEmail.trim().toLowerCase(),
          businessPhone: formData.businessPhone.trim(),
          businessAddress: formData.businessAddress.trim(),
          city: formData.city.trim(),
          state: formData.state.trim(),
          pincode: formData.pincode.trim(),
          country: formData.country.trim(),
          gstin: formData.gstin.trim().toUpperCase(),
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
        setError(data.message || "Unable to create your account");
        return;
      }
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function updateField(name: keyof FormData, value: string) {
    setFormData((current) => ({ ...current, [name]: value }));
    // Clear a field's error as soon as the user edits it
    setFieldErrors((current) => {
      if (!current[name]) return current;
      const next = { ...current };
      delete next[name];
      return next;
    });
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
      <div className="mx-auto max-w-4xl">
        <Link
          href="/partners"
          className="inline-flex items-center gap-2 text-sm font-medium text-secondary/70 transition hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          Partner information
        </Link>

        <div className="mt-8 rounded-3xl border border-secondary/10 bg-white p-6 shadow-[0_20px_70px_-45px_rgba(10,42,107,0.35)] sm:p-10">
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Building2 className="h-6 w-6" />
            </span>
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">
                Become a Trip Tangy partner
              </p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-secondary sm:text-4xl">
                Create your partner account
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-secondary/65">
                Set up your sign-in details and tell us about your business.
                You can start adding your hotel after registration.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-9 space-y-9" noValidate>
            <section aria-labelledby="account-details">
              <h2
                id="account-details"
                className="text-lg font-semibold text-secondary"
              >
                1. Account details
              </h2>
              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                {accountFields.map((field) => {
                  const err = fieldErrors[field.name];
                  return (
                    <label
                      key={field.name}
                      className="block text-sm font-medium text-secondary/85"
                    >
                      {field.label}
                      <input
                        name={field.name}
                        type={field.type}
                        autoComplete={field.autoComplete}
                        required
                        minLength={
                          field.name === "password" ||
                          field.name === "confirmPassword"
                            ? 8
                            : undefined
                        }
                        aria-invalid={!!err}
                        aria-describedby={
                          err ? `${field.name}-error` : undefined
                        }
                        value={formData[field.name]}
                        onChange={(event) =>
                          updateField(field.name, event.target.value)
                        }
                        className={`mt-2 min-h-12 w-full rounded-xl border bg-white px-4 text-sm text-secondary outline-none transition placeholder:text-secondary/35 focus:ring-4 ${
                          err
                            ? "border-red-400 focus:border-red-500 focus:ring-red-500/10"
                            : "border-secondary/15 focus:border-primary focus:ring-primary/10"
                        }`}
                      />
                      {err && (
                        <span
                          id={`${field.name}-error`}
                          className="mt-1.5 block text-xs font-normal text-red-600"
                        >
                          {err}
                        </span>
                      )}
                    </label>
                  );
                })}
              </div>
            </section>

            <section aria-labelledby="business-details">
              <h2
                id="business-details"
                className="text-lg font-semibold text-secondary"
              >
                2. Business profile
              </h2>
              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                {businessFields.map((field) => {
                  const err = fieldErrors[field.name];
                  return (
                    <label
                      key={field.name}
                      className="block text-sm font-medium text-secondary/85"
                    >
                      {field.label}
                      <input
                        name={field.name}
                        type={field.type || "text"}
                        autoComplete="organization"
                        required
                        aria-invalid={!!err}
                        aria-describedby={
                          err ? `${field.name}-error` : undefined
                        }
                        value={formData[field.name]}
                        onChange={(event) =>
                          updateField(field.name, event.target.value)
                        }
                        className={`mt-2 min-h-12 w-full rounded-xl border bg-white px-4 text-sm text-secondary outline-none transition focus:ring-4 ${
                          err
                            ? "border-red-400 focus:border-red-500 focus:ring-red-500/10"
                            : "border-secondary/15 focus:border-primary focus:ring-primary/10"
                        }`}
                      />
                      {err && (
                        <span
                          id={`${field.name}-error`}
                          className="mt-1.5 block text-xs font-normal text-red-600"
                        >
                          {err}
                        </span>
                      )}
                    </label>
                  );
                })}

                <label className="block text-sm font-medium text-secondary/85">
                  Business type
                  <select
                    name="businessType"
                    required
                    aria-invalid={!!fieldErrors.businessType}
                    aria-describedby={
                      fieldErrors.businessType
                        ? "businessType-error"
                        : undefined
                    }
                    value={formData.businessType}
                    onChange={(event) =>
                      updateField("businessType", event.target.value)
                    }
                    className={`mt-2 min-h-12 w-full rounded-xl border bg-white px-4 text-sm text-secondary outline-none transition focus:ring-4 ${
                      fieldErrors.businessType
                        ? "border-red-400 focus:border-red-500 focus:ring-red-500/10"
                        : "border-secondary/15 focus:border-primary focus:ring-primary/10"
                    }`}
                  >
                    <option value="">Select a business type</option>
                    <option value="Hotel">Hotel</option>
                    <option value="Resort">Resort</option>
                    <option value="Homestay">Homestay</option>
                    <option value="Guest house">Guest house</option>
                    <option value="Other">Other</option>
                  </select>
                  {fieldErrors.businessType && (
                    <span
                      id="businessType-error"
                      className="mt-1.5 block text-xs font-normal text-red-600"
                    >
                      {fieldErrors.businessType}
                    </span>
                  )}
                </label>

                <label className="block text-sm font-medium text-secondary/85">
                  GSTIN{" "}
                  <span className="font-normal text-secondary/45">
                    (optional)
                  </span>
                  <input
                    name="gstin"
                    type="text"
                    autoComplete="off"
                    maxLength={15}
                    aria-invalid={!!fieldErrors.gstin}
                    aria-describedby={
                      fieldErrors.gstin ? "gstin-error" : undefined
                    }
                    value={formData.gstin}
                    onChange={(event) =>
                      updateField("gstin", event.target.value.toUpperCase())
                    }
                    className={`mt-2 min-h-12 w-full rounded-xl border bg-white px-4 text-sm uppercase text-secondary outline-none transition focus:ring-4 ${
                      fieldErrors.gstin
                        ? "border-red-400 focus:border-red-500 focus:ring-red-500/10"
                        : "border-secondary/15 focus:border-primary focus:ring-primary/10"
                    }`}
                  />
                  {fieldErrors.gstin && (
                    <span
                      id="gstin-error"
                      className="mt-1.5 block text-xs font-normal text-red-600"
                    >
                      {fieldErrors.gstin}
                    </span>
                  )}
                </label>

                <label className="block text-sm font-medium text-secondary/85 sm:col-span-2">
                  Business address
                  <textarea
                    name="businessAddress"
                    required
                    rows={3}
                    autoComplete="street-address"
                    aria-invalid={!!fieldErrors.businessAddress}
                    aria-describedby={
                      fieldErrors.businessAddress
                        ? "businessAddress-error"
                        : undefined
                    }
                    value={formData.businessAddress}
                    onChange={(event) =>
                      updateField("businessAddress", event.target.value)
                    }
                    className={`mt-2 w-full resize-y rounded-xl border bg-white px-4 py-3 text-sm text-secondary outline-none transition focus:ring-4 ${
                      fieldErrors.businessAddress
                        ? "border-red-400 focus:border-red-500 focus:ring-red-500/10"
                        : "border-secondary/15 focus:border-primary focus:ring-primary/10"
                    }`}
                  />
                  {fieldErrors.businessAddress && (
                    <span
                      id="businessAddress-error"
                      className="mt-1.5 block text-xs font-normal text-red-600"
                    >
                      {fieldErrors.businessAddress}
                    </span>
                  )}
                </label>

                {(
                  [
                    ["city", "City", "address-level2"],
                    ["state", "State", "address-level1"],
                    ["pincode", "Pincode", "postal-code"],
                    ["country", "Country", "country-name"],
                  ] as const
                ).map(([name, label, autoComplete]) => {
                  const err = fieldErrors[name];
                  return (
                    <label
                      key={name}
                      className="block text-sm font-medium text-secondary/85"
                    >
                      {label}
                      <input
                        name={name}
                        required
                        autoComplete={autoComplete}
                        aria-invalid={!!err}
                        aria-describedby={err ? `${name}-error` : undefined}
                        value={formData[name]}
                        onChange={(event) =>
                          updateField(name, event.target.value)
                        }
                        className={`mt-2 min-h-12 w-full rounded-xl border bg-white px-4 text-sm text-secondary outline-none transition focus:ring-4 ${
                          err
                            ? "border-red-400 focus:border-red-500 focus:ring-red-500/10"
                            : "border-secondary/15 focus:border-primary focus:ring-primary/10"
                        }`}
                      />
                      {err && (
                        <span
                          id={`${name}-error`}
                          className="mt-1.5 block text-xs font-normal text-red-600"
                        >
                          {err}
                        </span>
                      )}
                    </label>
                  );
                })}
              </div>
            </section>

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
              className="inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-sm font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:min-w-56"
            >
              {isSubmitting ? "Creating account..." : "Create partner account"}
              {!isSubmitting && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          <p className="mt-7 border-t border-secondary/10 pt-6 text-sm text-secondary/65">
            Already registered?{" "}
            <Link
              href="/partners/login"
              className="font-semibold text-primary hover:underline"
            >
              Sign in to your account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}