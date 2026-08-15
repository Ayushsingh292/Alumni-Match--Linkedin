import type { CandidateProfile } from "./types";

export const TARGET_COUNTRIES = [
  "Germany",
  "USA",
  "UK",
  "Canada",
  "Netherlands",
  "Ireland",
  "Australia",
  "France",
] as const;

export const TARGET_DEGREES = [
  "MS in Data Science",
  "MS in Computer Science",
  "MS in Artificial Intelligence",
  "MBA",
  "MS in Business Analytics",
] as const;

export const DEMO_CANDIDATE: CandidateProfile = {
  name: "Ayush Sharma",
  headline:
    "Computer Science Student | Python | Machine Learning | Generative AI",
  city: "Bangalore",
  skills: [
    "Python",
    "Machine Learning",
    "Generative AI",
    "FastAPI",
    "React",
    "SQL",
  ],
  industries: ["Software", "Artificial Intelligence"],
  yearsExperience: 1,
  education: ["B.Tech Computer Science"],
  interests: ["AI Engineering", "Data Science", "LLMs"],
};

export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function normalizeText(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
}

export function isValidLinkedInUrl(url: string): boolean {
  try {
    const parsed = new URL(url.trim());
    const host = parsed.hostname.replace(/^www\./, "");
    if (host !== "linkedin.com") return false;
    const parts = parsed.pathname.split("/").filter(Boolean);
    return parts[0] === "in" && Boolean(parts[1]);
  } catch {
    return false;
  }
}

/**
 * MVP profile extraction: we never scrape LinkedIn.
 * Any valid profile URL maps to the seeded demo candidate.
 * The city from the search form is applied so city matching uses real input.
 */
export function extractCandidateProfile(
  _linkedinUrl: string,
  city: string,
): CandidateProfile {
  return {
    ...DEMO_CANDIDATE,
    city: city.trim() || DEMO_CANDIDATE.city,
  };
}

export function uniqueNormalized(values: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const value of values) {
    const key = normalizeText(value);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    result.push(value);
  }
  return result;
}

export function sharedTerms(left: string[], right: string[]): string[] {
  const rightSet = new Set(right.map(normalizeText));
  return uniqueNormalized(
    left.filter((item) => rightSet.has(normalizeText(item))),
  );
}

export function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}
