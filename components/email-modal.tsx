"use client";

import type { Alumni, CandidateProfile, EmailResponse } from "@/lib/types";
import { Check, Copy, LoaderCircle, Pencil, RefreshCw, X } from "lucide-react";
import { useEffect, useState } from "react";

async function requestEmail(
  candidate: CandidateProfile,
  alumni: Alumni,
  targetDegree: string,
  targetCountry: string,
): Promise<EmailResponse> {
  const response = await fetch("/api/email", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      candidate,
      alumni,
      targetDegree,
      targetCountry,
    }),
  });
  const data = (await response.json()) as EmailResponse & { error?: string };
  if (!response.ok) {
    throw new Error(data.error || "Could not generate email.");
  }
  return { subject: data.subject, body: data.body };
}

export function EmailModal({
  candidate,
  alumni,
  targetDegree,
  targetCountry,
  onClose,
}: {
  candidate: CandidateProfile;
  alumni: Alumni;
  targetDegree: string;
  targetCountry: string;
  onClose: () => void;
}) {
  const [email, setEmail] = useState<EmailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;

    requestEmail(candidate, alumni, targetDegree, targetCountry)
      .then((draft) => {
        if (cancelled) return;
        setEmail(draft);
        setError("");
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Could not generate email.");
      })
      .finally(() => {
        if (cancelled) return;
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [alumni, candidate, targetCountry, targetDegree]);

  async function loadEmail() {
    setLoading(true);
    setError("");
    setCopied(false);
    try {
      const draft = await requestEmail(
        candidate,
        alumni,
        targetDegree,
        targetCountry,
      );
      setEmail(draft);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not generate email.");
    } finally {
      setLoading(false);
    }
  }

  async function copyEmail() {
    if (!email) return;
    const text = `Subject: ${email.subject}\n\n${email.body}`;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 p-4 sm:items-center">
      <button className="absolute inset-0 cursor-default" onClick={onClose} aria-label="Close" />
      <div className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-indigo-600">Draft outreach</p>
            <h3 className="mt-1 text-xl font-semibold text-slate-900">
              Email {alumni.name.split(" ")[0]}
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              This draft is for you to copy and send. We never send email for you.
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {loading ? (
          <div className="mt-10 flex items-center justify-center gap-2 text-sm text-slate-500">
            <LoaderCircle className="h-4 w-4 animate-spin" />
            Drafting a concise email...
          </div>
        ) : error ? (
          <p className="mt-6 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
        ) : email ? (
          <div className="mt-5 grid gap-4">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-slate-700">Subject</span>
              <input
                value={email.subject}
                readOnly={!editing}
                onChange={(event) =>
                  setEmail((current) =>
                    current ? { ...current, subject: event.target.value } : current,
                  )
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-slate-700">Body</span>
              <textarea
                value={email.body}
                readOnly={!editing}
                onChange={(event) =>
                  setEmail((current) =>
                    current ? { ...current, body: event.target.value } : current,
                  )
                }
                rows={14}
                className="w-full resize-y rounded-xl border border-slate-200 px-3.5 py-3 text-sm leading-6 text-slate-900 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              />
            </label>
          </div>
        ) : null}

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => void loadEmail()}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw className="h-4 w-4" />
            Regenerate
          </button>
          <button
            type="button"
            onClick={() => setEditing(true)}
            disabled={!email || loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <Pencil className="h-4 w-4" />
            Edit
          </button>
          <button
            type="button"
            onClick={() => void copyEmail()}
            disabled={!email || loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
      </div>
    </div>
  );
}
