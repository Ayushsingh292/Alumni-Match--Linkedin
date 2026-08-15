"use client";

import type { Alumni } from "@/lib/types";
import { initials } from "@/lib/utils";
import { Briefcase, Check, GraduationCap, Mail, UserPlus } from "lucide-react";
import { MatchScore } from "./match-score";

export function AlumniCard({
  alumni,
  score,
  reasons,
  onConnect,
  onDraftEmail,
}: {
  alumni: Alumni;
  score: number;
  reasons: string[];
  onConnect: () => void;
  onDraftEmail: () => void;
}) {
  return (
    <article className="flex h-full flex-col rounded-3xl border border-slate-200 bg-white p-6 shadow-sm shadow-slate-200/60">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-sm font-semibold text-white">
            {initials(alumni.name)}
          </div>
          <div>
            <h3 className="text-lg font-semibold text-slate-900">{alumni.name}</h3>
            <p className="text-sm text-slate-500">{alumni.currentRole.city}</p>
          </div>
        </div>
      </div>

      <div className="mt-5">
        <MatchScore score={score} />
      </div>

      <div className="mt-5 rounded-2xl bg-slate-50 p-4">
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
          <GraduationCap className="h-3.5 w-3.5" />
          Education
        </p>
        <p className="mt-2 font-medium text-slate-900">{alumni.study.degree}</p>
        <p className="text-sm text-slate-600">{alumni.study.university}</p>
        <p className="text-sm text-slate-500">{alumni.study.country}</p>
      </div>

      <div className="mt-3 rounded-2xl bg-slate-50 p-4">
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
          <Briefcase className="h-3.5 w-3.5" />
          Current role
        </p>
        <p className="mt-2 font-medium text-slate-900">{alumni.currentRole.title}</p>
        <p className="text-sm text-slate-600">{alumni.currentRole.company}</p>
        <p className="text-sm text-slate-500">{alumni.currentRole.city}</p>
      </div>

      <div className="mt-5">
        <p className="text-sm font-semibold text-slate-900">Why this match?</p>
        <ul className="mt-3 space-y-2">
          {reasons.map((reason) => (
            <li key={reason} className="flex items-start gap-2 text-sm text-slate-600">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>{reason}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-auto grid gap-2 pt-6">
        <button
          type="button"
          onClick={onDraftEmail}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          <Mail className="h-4 w-4" />
          Draft Outreach Email
        </button>
        <button
          type="button"
          onClick={onConnect}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
        >
          <UserPlus className="h-4 w-4" />
          Connect
        </button>
      </div>
    </article>
  );
}
