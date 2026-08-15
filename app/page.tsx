import { SearchForm } from "@/components/search-form";
import { GraduationCap, Mail, Sparkles, Users } from "lucide-react";
import type { ReactNode } from "react";

export default function HomePage() {
  return (
    <div className="flex flex-1 flex-col">
      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-14">
          <section>
            <p className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
              <GraduationCap className="h-3.5 w-3.5" />
              Alumni matchmaking for study-abroad students
            </p>
            <h1 className="mt-5 max-w-2xl text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.25rem] lg:leading-[1.15]">
              Find alumni who&apos;ve already walked your path.
            </h1>
            <p className="mt-4 max-w-xl text-base leading-7 text-slate-600 sm:text-lg">
              Tell us where you&apos;re going and what you&apos;re studying. We&apos;ll find three
              alumni with similar backgrounds.
            </p>
            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              <Stat label="Alumni in demo" value="20" />
              <Stat label="Countries" value="8" />
              <Stat label="Matches returned" value="3" />
            </div>
          </section>
          <SearchForm />
        </div>

        <section className="mt-10 grid gap-4 sm:grid-cols-3 lg:mt-14">
          <Feature
            icon={<Users className="h-4 w-4" />}
            title="Filter, then rank"
            text="Country first, then degree, skills, industry, city, and experience."
          />
          <Feature
            icon={<Sparkles className="h-4 w-4" />}
            title="See why they matched"
            text="Each card shows 2–3 reasons from the actual overlap, not a black box."
          />
          <Feature
            icon={<Mail className="h-4 w-4" />}
            title="Draft outreach"
            text="Generate a short email you can copy, edit, and send yourself."
          />
        </section>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white/80 px-4 py-3">
      <p className="text-2xl font-semibold text-slate-900">{value}</p>
      <p className="mt-0.5 text-xs text-slate-500">{label}</p>
    </div>
  );
}

function Feature({
  icon,
  title,
  text,
}: {
  icon: ReactNode;
  title: string;
  text: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white/80 p-4 sm:p-5">
      <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
        {icon}
      </div>
      <h2 className="mt-3 text-sm font-semibold text-slate-900">{title}</h2>
      <p className="mt-1 text-sm leading-6 text-slate-600">{text}</p>
    </div>
  );
}
