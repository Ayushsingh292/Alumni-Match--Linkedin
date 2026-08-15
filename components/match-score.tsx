import { cn } from "@/lib/utils";

function labelForScore(score: number) {
  if (score >= 85) return "Strong Match";
  if (score >= 70) return "Good Match";
  if (score >= 55) return "Fair Match";
  return "Possible Match";
}

export function MatchScore({ score }: { score: number }) {
  const radius = 18;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="flex items-center gap-3">
      <div className="relative h-16 w-16">
        <svg className="h-16 w-16 -rotate-90" viewBox="0 0 44 44">
          <circle
            cx="22"
            cy="22"
            r={radius}
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="6"
          />
          <circle
            cx="22"
            cy="22"
            r={radius}
            fill="none"
            stroke="#4f46e5"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-sm font-semibold text-slate-900">
          {score}%
        </span>
      </div>
      <div>
        <p className="text-lg font-semibold text-slate-900">{score}% Match</p>
        <p
          className={cn(
            "text-sm font-medium",
            score >= 85 ? "text-emerald-600" : "text-indigo-600",
          )}
        >
          {labelForScore(score)}
        </p>
      </div>
    </div>
  );
}
