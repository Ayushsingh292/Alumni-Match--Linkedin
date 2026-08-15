"use client";

import { TARGET_COUNTRIES, TARGET_DEGREES } from "@/lib/utils";
import { ArrowRight, MapPin } from "lucide-react";
import { useRouter } from "next/navigation";
import { FormEvent, type ReactNode, useState } from "react";

type FormState = {
  linkedinUrl: string;
  stream: string;
  country: string;
  city: string;
};

type FormErrors = Partial<Record<keyof FormState, string>>;

const DEMO_VALUES: FormState = {
  linkedinUrl: "https://linkedin.com/in/demo",
  stream: "MS in Data Science",
  country: "Germany",
  city: "Bangalore",
};

function validate(values: FormState): FormErrors {
  const errors: FormErrors = {};

  if (!values.linkedinUrl.trim()) {
    errors.linkedinUrl = "LinkedIn profile URL is required.";
  } else {
    try {
      const parsed = new URL(values.linkedinUrl.trim());
      const host = parsed.hostname.replace(/^www\./, "");
      const parts = parsed.pathname.split("/").filter(Boolean);
      if (host !== "linkedin.com" || parts[0] !== "in" || !parts[1]) {
        errors.linkedinUrl = "Please enter a valid LinkedIn profile URL.";
      }
    } catch {
      errors.linkedinUrl = "Please enter a valid LinkedIn profile URL.";
    }
  }

  if (!values.stream) errors.stream = "Please select a target degree / stream.";
  if (!values.country) errors.country = "Please select a target country.";
  if (!values.city.trim()) errors.city = "Please enter your current city.";

  return errors;
}

export function SearchForm() {
  const router = useRouter();
  const [values, setValues] = useState<FormState>({
    linkedinUrl: "",
    stream: "",
    country: "",
    city: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const nextErrors = validate(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const params = new URLSearchParams({
      linkedinUrl: values.linkedinUrl.trim(),
      stream: values.stream,
      country: values.country,
      city: values.city.trim(),
    });
    router.push(`/results?${params.toString()}`);
  }

  return (
    <form
      onSubmit={onSubmit}
      className="w-full rounded-3xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/70 sm:p-7 lg:p-8"
      noValidate
    >
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-indigo-600">Start here</p>
          <h2 className="mt-1 text-lg font-semibold text-slate-900">Your study-abroad plan</h2>
        </div>
        <button
          type="button"
          onClick={() => {
            setValues(DEMO_VALUES);
            setErrors({});
          }}
          className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
        >
          Use demo values
        </button>
      </div>

      <div className="grid gap-5">
        <Field
          label="LinkedIn Profile URL"
          error={errors.linkedinUrl}
          htmlFor="linkedinUrl"
        >
          <div className="relative">
            <LinkedInIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="linkedinUrl"
              value={values.linkedinUrl}
              onChange={(event) => update("linkedinUrl", event.target.value)}
              placeholder="https://linkedin.com/in/your-profile"
              className={inputClass(Boolean(errors.linkedinUrl), "pl-10")}
            />
          </div>
        </Field>

        <Field label="Target Degree / Stream" error={errors.stream} htmlFor="stream">
          <select
            id="stream"
            value={values.stream}
            onChange={(event) => update("stream", event.target.value)}
            className={inputClass(Boolean(errors.stream))}
          >
            <option value="">Select a degree</option>
            {TARGET_DEGREES.map((degree) => (
              <option key={degree} value={degree}>
                {degree}
              </option>
            ))}
          </select>
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Target Country" error={errors.country} htmlFor="country">
            <select
              id="country"
              value={values.country}
              onChange={(event) => update("country", event.target.value)}
              className={inputClass(Boolean(errors.country))}
            >
              <option value="">Select a country</option>
              {TARGET_COUNTRIES.map((country) => (
                <option key={country} value={country}>
                  {country}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Current City" error={errors.city} htmlFor="city">
            <div className="relative">
              <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="city"
                value={values.city}
                onChange={(event) => update("city", event.target.value)}
                placeholder="Bangalore"
                className={inputClass(Boolean(errors.city), "pl-10")}
              />
            </div>
          </Field>
        </div>
      </div>

      <button
        type="submit"
        className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
      >
        Find My 3 Alumni
        <ArrowRight className="h-4 w-4" />
      </button>
    </form>
  );
}

function Field({
  label,
  htmlFor,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <label htmlFor={htmlFor} className="block">
      <span className="mb-1.5 block text-sm font-medium text-slate-700">{label}</span>
      {children}
      {error ? <span className="mt-1.5 block text-sm text-red-600">{error}</span> : null}
    </label>
  );
}

function inputClass(hasError: boolean, extra = "") {
  return [
    "w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition",
    hasError
      ? "border-red-300 focus:border-red-400 focus:ring-2 focus:ring-red-100"
      : "border-slate-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100",
    extra,
  ].join(" ");
}

function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.47-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.56V9h3.56v11.45ZM22.23 0H1.77C.8 0 0 .77 0 1.73v20.54C0 23.22.8 24 1.77 24h20.46c.98 0 1.77-.78 1.77-1.73V1.73C24 .77 23.21 0 22.23 0Z" />
    </svg>
  );
}
