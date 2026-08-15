"use client";

import { AlumniCard } from "@/components/alumni-card";
import { ConnectModal } from "@/components/connect-modal";
import { EmailModal } from "@/components/email-modal";
import { LoadingState } from "@/components/loading-state";
import type { Alumni, CandidateProfile, MatchResponse, ScoredMatch } from "@/lib/types";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

const MIN_LOADING_MS = 2200;

function ResultsContent() {
  const searchParams = useSearchParams();
  const linkedinUrl = searchParams.get("linkedinUrl") ?? "";
  const stream = searchParams.get("stream") ?? "";
  const country = searchParams.get("country") ?? "";
  const city = searchParams.get("city") ?? "";

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [candidate, setCandidate] = useState<CandidateProfile | null>(null);
  const [matches, setMatches] = useState<ScoredMatch[]>([]);
  const [connectAlumni, setConnectAlumni] = useState<Alumni | null>(null);
  const [emailAlumni, setEmailAlumni] = useState<Alumni | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadMatches() {
      setLoading(true);
      setError("");
      const startedAt = Date.now();

      try {
        const response = await fetch("/api/match", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ linkedinUrl, stream, country, city }),
        });
        const data = (await response.json()) as MatchResponse & { error?: string };
        const wait = Math.max(0, MIN_LOADING_MS - (Date.now() - startedAt));
        await new Promise((resolve) => setTimeout(resolve, wait));
        if (cancelled) return;

        if (!response.ok) {
          setError(
            data.error ||
              "We couldn't find strong matches for this combination. Try a related degree or another country.",
          );
          setMatches([]);
          setCandidate(null);
          return;
        }

        setCandidate(data.candidate);
        setMatches(data.matches.slice(0, 3));
      } catch {
        if (!cancelled) {
          setError("Something went wrong while finding alumni. Please try again.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadMatches();
    return () => {
      cancelled = true;
    };
  }, [linkedinUrl, stream, country, city]);

  if (loading) return <LoadingState />;

  if (error || matches.length !== 3 || !candidate) {
    return (
      <div className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center px-4 py-16 text-center">
        <h1 className="text-2xl font-semibold text-slate-900">No strong matches yet</h1>
        <p className="mt-3 text-slate-600">
          {error ||
            "We couldn't find strong matches for this combination. Try a related degree or another country."}
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to search
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-indigo-700"
      >
        <ArrowLeft className="h-4 w-4" />
        New search
      </Link>

      <header className="mt-6 max-w-2xl">
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
          Your Top 3 Alumni Matches
        </h1>
        <p className="mt-2 text-slate-600">
          Based on your academic goals and pre-study profile
        </p>
        <p className="mt-3 text-sm text-slate-500">
          Showing results for {candidate.name} · {stream} · {country} · {city}. Profile is
          demo-extracted — LinkedIn is not scraped.
        </p>
      </header>

      <section className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {matches.map((match) => (
          <AlumniCard
            key={match.alumni.id}
            alumni={match.alumni}
            score={match.score}
            reasons={match.reasons}
            onConnect={() => setConnectAlumni(match.alumni)}
            onDraftEmail={() => setEmailAlumni(match.alumni)}
          />
        ))}
      </section>

      {connectAlumni ? (
        <ConnectModal alumni={connectAlumni} onClose={() => setConnectAlumni(null)} />
      ) : null}

      {emailAlumni ? (
        <EmailModal
          candidate={candidate}
          alumni={emailAlumni}
          targetDegree={stream}
          targetCountry={country}
          onClose={() => setEmailAlumni(null)}
        />
      ) : null}
    </div>
  );
}

export default function ResultsPage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <ResultsContent />
    </Suspense>
  );
}
