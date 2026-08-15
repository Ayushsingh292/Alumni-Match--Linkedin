"use client";

import { useEffect, useState } from "react";
import { GraduationCap, Search, Sparkles } from "lucide-react";

const STEPS = [
  "Reading your profile...",
  "Understanding your academic goals...",
  "Finding relevant alumni...",
  "Ranking your matches...",
];

export function LoadingState() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((current) => (current + 1) % STEPS.length);
    }, 550);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <div className="relative mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-200">
        <GraduationCap className="h-7 w-7" />
        <Sparkles className="absolute -right-1 -top-1 h-4 w-4 text-violet-300" />
      </div>
      <p className="text-lg font-medium text-slate-900">{STEPS[index]}</p>
      <p className="mt-2 text-sm text-slate-500">Matching you with alumni who took a similar path.</p>
      <div className="mt-8 flex items-center gap-2">
        {STEPS.map((step, stepIndex) => (
          <span
            key={step}
            className={`h-1.5 rounded-full transition-all ${
              stepIndex === index ? "w-8 bg-indigo-600" : "w-2 bg-slate-200"
            }`}
          />
        ))}
      </div>
      <div className="mt-6 flex items-center gap-2 text-xs text-slate-400">
        <Search className="h-3.5 w-3.5" />
        Demo profile extraction — LinkedIn is not scraped
      </div>
    </div>
  );
}
