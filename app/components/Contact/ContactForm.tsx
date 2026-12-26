"use client";

import { useState, useCallback } from "react";
import { CheckCircle2, Loader2, Hotel, Send } from "lucide-react";
import { getRecaptchaToken } from "@/lib/recaptcha-client";

interface FormFields {
  name: string;
  email: string;
  phone: string;
  message: string;
}

type FieldErrors = Partial<Record<keyof FormFields, string>>;
type TouchedFields = Partial<Record<keyof FormFields, boolean>>;
type Status = "idle" | "submitting" | "success" | "error";

function validateField(field: keyof FormFields, value: string): string {
  switch (field) {
    case "name":
      if (!value.trim()) return "Full name is required.";
      if (value.trim().length < 2) return "Name must be at least 2 characters.";
      return "";

    case "email":
      if (!value.trim()) return "Email address is required.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()))
        return "Please enter a valid email address.";
      return "";

    case "phone":
      if (!value.trim()) return "Phone number is required.";
      if (!/^\+?[\d\s\-().]{7,20}$/.test(value.trim()))
        return "Please enter a valid phone number.";
      return "";

    case "message":
      if (value.trim().length > 2000)
        return "Message must be under 2000 characters.";
      return "";

    default:
      return "";
  }
}

function validateAll(fields: FormFields): FieldErrors {
  return Object.fromEntries(
    (Object.keys(fields) as (keyof FormFields)[]).map((key) => [
      key,
      validateField(key, fields[key]),
    ]),
  ) as FieldErrors;
}

const INITIAL: FormFields = {
  name: "",
  email: "",
  phone: "",
  message: "",
};

export function ContactForm() {
  const [fields, setFields] = useState<FormFields>(INITIAL);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<TouchedFields>({});
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const { name, value } = e.target as {
        name: keyof FormFields;
        value: string;
      };

      setFields((prev) => ({ ...prev, [name]: value }));

      if (touched[name]) {
        setErrors((prev) => ({
          ...prev,
          [name]: validateField(name, value),
        }));
      }
    },
    [touched],
  );

  const handleBlur = useCallback(
    (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const { name, value } = e.target as {
        name: keyof FormFields;
        value: string;
      };

      setTouched((prev) => ({ ...prev, [name]: true }));
      setErrors((prev) => ({
        ...prev,
        [name]: validateField(name, value),
      }));
    },
    [],
  );

  
async function handleSubmit(e: React.FormEvent) {
  e.preventDefault();
  if (status === "submitting") return;

  setTouched({
    name: true,
    email: true,
    phone: true,
    message: true,
  });

  const allErrors = validateAll(fields);
  setErrors(allErrors);

  if (Object.values(allErrors).some(Boolean)) return;

  setStatus("submitting");
  setErrorMessage("");

  try {
    // Generate Google reCAPTCHA v3 token
    const recaptchaToken = await getRecaptchaToken("contact_form");

    // Submit contact form with reCAPTCHA token
    const res = await fetch("/api/send-contact-message", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: fields.name.trim(),
        email: fields.email.trim(),
        phone: fields.phone.trim(),
        message: fields.message.trim() || undefined,
        recaptchaToken,
      }),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      throw new Error(
        data?.error || "Something went wrong. Please try again."
      );
    }

    setStatus("success");
    setFields(INITIAL);
    setTouched({});
    setErrors({});
  } catch (err) {
    setStatus("error");
    setErrorMessage(
      err instanceof Error
        ? err.message
        : "Something went wrong. Please try again."
    );
  }
}

  const inputClass = (field: keyof FormFields) =>
    `w-full rounded-xl border bg-white px-4 py-3 text-sm text-[#142D4E] placeholder:text-gray-400 outline-none transition-all duration-200 ${
      touched[field] && errors[field]
        ? "border-red-400 focus:border-red-500 focus:ring-4 focus:ring-red-50"
        : touched[field] && !errors[field]
          ? "border-green-400 focus:border-green-500 focus:ring-4 focus:ring-green-50"
          : "border-gray-200 hover:border-gray-300 focus:border-[#F28C28] focus:ring-4 focus:ring-orange-50"
    }`;

  if (status === "success") {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl bg-[#F7F8FA] px-6 py-14 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-600">
          <CheckCircle2 className="h-8 w-8" />
        </div>

        <h3 className="mt-5 text-xl font-semibold text-[#142D4E]">
          Thank you for reaching out!
        </h3>

        <p className="mt-2 max-w-sm text-sm leading-6 text-gray-500">
          Your enquiry has been received successfully. Our team will get back to
          you shortly to assist with your hotel booking.
        </p>

        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-6 text-sm font-semibold text-[#F28C28] transition hover:text-[#D97706]"
        >
          Send another enquiry
        </button>
      </div>
    );
  }

  return (
    <div>
      {/* Form Heading */}
      <div className="mb-7">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-orange-50 text-[#F28C28]">
          <Hotel className="h-6 w-6" />
        </div>

        <h2 className="text-2xl font-semibold tracking-tight text-[#142D4E] sm:text-3xl">
          How can we help you?
        </h2>

        <p className="mt-2 text-sm leading-6 text-gray-500">
          Have a question about a hotel, reservation, or your upcoming stay?
          Send us a message and our team will be happy to assist.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {/* Name and Phone */}
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="name"
              className="mb-2 block text-sm font-medium text-[#142D4E]"
            >
              Full Name <span className="text-[#F28C28]">*</span>
            </label>

            <input
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              value={fields.name}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="Enter your full name"
              className={inputClass("name")}
            />

            {touched.name && errors.name && (
              <p className="mt-1.5 text-xs text-red-500">{errors.name}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="phone"
              className="mb-2 block text-sm font-medium text-[#142D4E]"
            >
              Phone Number <span className="text-[#F28C28]">*</span>
            </label>

            <input
              id="phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              value={fields.phone}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="+91 98765 43210"
              className={inputClass("phone")}
            />

            {touched.phone && errors.phone && (
              <p className="mt-1.5 text-xs text-red-500">{errors.phone}</p>
            )}
          </div>
        </div>

        {/* Email */}
        <div>
          <label
            htmlFor="email"
            className="mb-2 block text-sm font-medium text-[#142D4E]"
          >
            Email Address <span className="text-[#F28C28]">*</span>
          </label>

          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            value={fields.email}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="you@example.com"
            className={inputClass("email")}
          />

          {touched.email && errors.email && (
            <p className="mt-1.5 text-xs text-red-500">{errors.email}</p>
          )}
        </div>

        {/* Message */}
        <div>
          <label
            htmlFor="message"
            className="mb-2 block text-sm font-medium text-[#142D4E]"
          >
            How can we assist you?{" "}
            <span className="font-normal text-gray-400">(Optional)</span>
          </label>

          <textarea
            id="message"
            name="message"
            rows={4}
            value={fields.message}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="Tell us about your hotel enquiry, booking reference, travel dates, or any assistance you need..."
            className={`${inputClass("message")} resize-none`}
          />

          <div className="mt-1.5 flex justify-between">
            {touched.message && errors.message ? (
              <p className="text-xs text-red-500">{errors.message}</p>
            ) : (
              <span />
            )}

            <p className="ml-auto text-xs text-gray-400">
              {fields.message.length}/2000
            </p>
          </div>
        </div>

        {/* Error Message */}
        {status === "error" && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {errorMessage}
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={status === "submitting"}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#F28C28] px-6 py-3.5 text-sm font-semibold text-white shadow-sm shadow-orange-200 transition-all duration-200 hover:bg-[#E17B18] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          {status === "submitting" ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Sending enquiry...
            </>
          ) : (
            <>
              Send Enquiry
              <Send className="h-4 w-4" />
            </>
          )}
        </button>

        <p className="text-xs leading-5 text-gray-400">
          Your contact details will only be used to respond to your enquiry.
        </p>
      </form>
    </div>
  );
}
