"use client";

import type { Alumni } from "@/lib/types";
import { Globe, Mail, X } from "lucide-react";

function XIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M18.9 2H22l-6.8 7.8L23 22h-6.5l-5.1-6.7L5.7 22H2.6l7.3-8.4L1 2h6.6l4.6 6.1L18.9 2Zm-1.1 18h1.8L6.3 3.9H4.4L17.8 20Z" />
    </svg>
  );
}

function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.47-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.56V9h3.56v11.45ZM22.23 0H1.77C.8 0 0 .77 0 1.73v20.54C0 23.22.8 24 1.77 24h20.46c.98 0 1.77-.78 1.77-1.73V1.73C24 .77 23.21 0 22.23 0Z" />
    </svg>
  );
}

export function ConnectModal({
  alumni,
  onClose,
}: {
  alumni: Alumni;
  onClose: () => void;
}) {
  const channels = [
    alumni.linkedinUrl
      ? {
          label: "LinkedIn",
          href: alumni.linkedinUrl,
          icon: LinkedInIcon,
        }
      : null,
    alumni.twitterUrl
      ? {
          label: "Twitter/X",
          href: alumni.twitterUrl,
          icon: XIcon,
        }
      : null,
    alumni.personalWebsite
      ? {
          label: "Personal Website",
          href: alumni.personalWebsite,
          icon: Globe,
        }
      : null,
    alumni.email
      ? {
          label: "Email",
          href: `mailto:${alumni.email}`,
          icon: Mail,
        }
      : null,
  ].filter((channel): channel is NonNullable<typeof channel> => Boolean(channel));

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 p-4 sm:items-center">
      <button className="absolute inset-0 cursor-default" onClick={onClose} aria-label="Close" />
      <div className="relative z-10 w-full max-w-md rounded-3xl bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-indigo-600">Connect</p>
            <h3 className="mt-1 text-xl font-semibold text-slate-900">{alumni.name}</h3>
            <p className="mt-1 text-sm text-slate-500">
              {alumni.currentRole.title} at {alumni.currentRole.company}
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

        <div className="mt-5 grid gap-2">
          {channels.map((channel) => (
            <a
              key={channel.label}
              href={channel.href}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-3 rounded-2xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
            >
              <channel.icon className="h-4 w-4" />
              {channel.label}
            </a>
          ))}
        </div>

        {!alumni.email ? (
          <p className="mt-4 rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-500">
            No public email available.
          </p>
        ) : null}

        {alumni.linkedinUrl ? (
          <a
            href={alumni.linkedinUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-5 flex w-full items-center justify-center rounded-2xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            Connect via LinkedIn
          </a>
        ) : null}
      </div>
    </div>
  );
}
