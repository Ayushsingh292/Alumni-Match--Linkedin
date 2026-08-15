import type {
  Alumni,
  CandidateProfile,
  ScoreBreakdown,
  ScoredMatch,
} from "./types";
import { ALUMNI } from "./alumni-data";
import { normalizeText, sharedTerms } from "./utils";

const DEGREE_WEIGHT = 0.3;
const SKILLS_WEIGHT = 0.25;
const INDUSTRY_WEIGHT = 0.15;
const EXPERIENCE_WEIGHT = 0.1;
const CITY_WEIGHT = 0.1;
const CAREER_WEIGHT = 0.1;

const FIELD_GROUPS: Record<string, string[]> = {
  "data-science": [
    "data science",
    "data analytics",
    "business analytics",
    "analytics",
    "data engineering",
    "statistics",
  ],
  "ai-ml": [
    "artificial intelligence",
    "machine learning",
    "deep learning",
    "ai",
    "ml",
    "nlp",
  ],
  "computer-science": [
    "computer science",
    "software engineering",
    "information technology",
    "information systems",
    "cs",
  ],
  business: ["mba", "business administration", "management", "finance"],
};

const RELATED_GROUPS: Record<string, Record<string, number>> = {
  "data-science": { "ai-ml": 85, "computer-science": 72, business: 48 },
  "ai-ml": { "data-science": 85, "computer-science": 72, business: 30 },
  "computer-science": { "data-science": 72, "ai-ml": 72, business: 28 },
  business: { "data-science": 48, "ai-ml": 30, "computer-science": 28 },
};

const CITY_ALIASES: Record<string, string> = {
  bengaluru: "bangalore",
  bombay: "mumbai",
  gurugram: "gurgaon",
  "new delhi": "delhi",
};

const CITY_GROUPS: string[][] = [
  ["bangalore", "hyderabad", "chennai", "pune"],
  ["delhi", "gurgaon", "noida"],
  ["mumbai", "pune"],
];

const INDIAN_CITIES = new Set([
  "bangalore",
  "delhi",
  "mumbai",
  "hyderabad",
  "pune",
  "chennai",
  "kolkata",
  "gurgaon",
  "noida",
  "ahmedabad",
  "jaipur",
  "kochi",
]);

const SKILL_ALIASES: Record<string, string> = {
  ml: "machine learning",
  ai: "artificial intelligence",
  genai: "generative ai",
  "gen ai": "generative ai",
  llm: "llms",
  "node.js": "nodejs",
  "node": "nodejs",
};

function canonicalizeSkill(value: string): string {
  const normalized = normalizeText(value);
  return SKILL_ALIASES[normalized] ?? normalized;
}

function canonicalizeCity(value: string): string {
  const normalized = normalizeText(value);
  return CITY_ALIASES[normalized] ?? normalized;
}

function extractField(stream: string): string {
  return normalizeText(stream)
    .replace(/^m\.?s\.?c?\.?/, "")
    .replace(/^mba/, "mba")
    .replace(/^in /, "")
    .trim();
}

function fieldGroup(field: string): string | null {
  const normalized = extractField(field);
  for (const [group, terms] of Object.entries(FIELD_GROUPS)) {
    if (terms.some((term) => normalized === term || normalized.includes(term))) {
      return group;
    }
  }
  return null;
}

/**
 * Jaccard similarity: |A ∩ B| / |A ∪ B|.
 * Returns 0–100. Easy to explain and fully deterministic.
 */
function jaccardScore(left: string[], right: string[], alias = false): number {
  const setA = new Set(
    left.map((item) => (alias ? canonicalizeSkill(item) : normalizeText(item))),
  );
  const setB = new Set(
    right.map((item) => (alias ? canonicalizeSkill(item) : normalizeText(item))),
  );
  if (setA.size === 0 || setB.size === 0) return 0;

  let intersection = 0;
  for (const item of setA) {
    if (setB.has(item)) intersection += 1;
  }
  const union = setA.size + setB.size - intersection;
  return union === 0 ? 0 : (intersection / union) * 100;
}

/**
 * 30% — academic similarity between the target stream and alumni degree/field.
 * Exact field matches score highest; DS/ML/AI are treated as a close family.
 */
export function scoreDegree(targetStream: string, alumni: Alumni): number {
  const targetField = extractField(targetStream);
  const alumniField = extractField(alumni.study.field);
  const alumniDegree = extractField(alumni.study.degree);

  if (targetField === alumniField || targetField === alumniDegree) return 100;
  if (alumniField.includes(targetField) || targetField.includes(alumniField)) {
    return 92;
  }

  const targetGroup = fieldGroup(targetStream);
  const alumniGroup = fieldGroup(`${alumni.study.field} ${alumni.study.degree}`);
  if (targetGroup && alumniGroup) {
    if (targetGroup === alumniGroup) return 90;
    return RELATED_GROUPS[targetGroup]?.[alumniGroup] ?? 25;
  }

  return 25;
}

/** 25% — pre-study skill overlap using Jaccard similarity. */
export function scoreSkills(
  candidate: CandidateProfile,
  alumni: Alumni,
): number {
  return jaccardScore(
    candidate.skills,
    alumni.preStudyProfile.skills,
    true,
  );
}

/** 15% — industry overlap. */
export function scoreIndustry(
  candidate: CandidateProfile,
  alumni: Alumni,
): number {
  return jaccardScore(candidate.industries, alumni.preStudyProfile.industries);
}

/**
 * 10% — similar years of experience before the master's.
 * A 0–2 year candidate should rank closer to alumni who also started early.
 */
export function scoreExperience(
  candidate: CandidateProfile,
  alumni: Alumni,
): number {
  const diff = Math.abs(
    candidate.yearsExperience - alumni.preStudyProfile.yearsExperience,
  );
  if (diff === 0) return 100;
  if (diff === 1) return 80;
  if (diff === 2) return 55;
  if (diff === 3) return 35;
  return 15;
}

/**
 * 10% — city background before studying abroad.
 * Same city is strongest; other Indian tech hubs still get partial credit.
 */
export function scoreCity(candidateCity: string, alumni: Alumni): number {
  const left = canonicalizeCity(candidateCity);
  const right = canonicalizeCity(alumni.preStudyProfile.city);
  if (!left || !right) return 0;
  if (left === right) return 100;

  const sameGroup = CITY_GROUPS.some(
    (group) => group.includes(left) && group.includes(right),
  );
  if (sameGroup) return 70;
  if (INDIAN_CITIES.has(left) && INDIAN_CITIES.has(right)) return 45;
  return 15;
}

/** 10% — career interests such as AI, Data Science, or Software Engineering. */
export function scoreCareer(
  candidate: CandidateProfile,
  alumni: Alumni,
): number {
  return jaccardScore(candidate.interests, alumni.preStudyProfile.interests);
}

export function scoreAlumni(
  candidate: CandidateProfile,
  alumni: Alumni,
  targetStream: string,
): { score: number; breakdown: ScoreBreakdown } {
  const breakdown: ScoreBreakdown = {
    degree: scoreDegree(targetStream, alumni),
    skills: scoreSkills(candidate, alumni),
    industry: scoreIndustry(candidate, alumni),
    experience: scoreExperience(candidate, alumni),
    city: scoreCity(candidate.city, alumni),
    career: scoreCareer(candidate, alumni),
  };

  const finalScore =
    breakdown.degree * DEGREE_WEIGHT +
    breakdown.skills * SKILLS_WEIGHT +
    breakdown.industry * INDUSTRY_WEIGHT +
    breakdown.experience * EXPERIENCE_WEIGHT +
    breakdown.city * CITY_WEIGHT +
    breakdown.career * CAREER_WEIGHT;

  return {
    score: Math.round(finalScore),
    breakdown,
  };
}

function educationOverlap(
  candidate: CandidateProfile,
  alumni: Alumni,
): string | null {
  const alumniEducation = alumni.preStudyProfile.education.join(" ");
  const hasCs =
    /computer science|b\.?tech cs|information technology/i.test(
      candidate.education.join(" "),
    ) &&
    /computer science|information technology|electronics/i.test(alumniEducation);

  if (hasCs) return "Similar Computer Science background";
  return null;
}

/**
 * Build 2–3 concrete reasons from the actual overlap, not hardcoded per person.
 * Order: shared skills, academic path, then city / industry / interests.
 */
export function generateMatchReasons(
  candidate: CandidateProfile,
  alumni: Alumni,
  targetStream: string,
  breakdown: ScoreBreakdown,
): string[] {
  const reasons: string[] = [];
  const skills = sharedTerms(candidate.skills, alumni.preStudyProfile.skills);
  const industries = sharedTerms(
    candidate.industries,
    alumni.preStudyProfile.industries,
  );
  const interests = sharedTerms(
    candidate.interests,
    alumni.preStudyProfile.interests,
  );

  // Prefer the reasons a student would actually care about: skills, degree, then background.
  if (skills.length >= 2) {
    reasons.push(`${skills.slice(0, 2).join(" + ")} overlap`);
  } else if (skills.length === 1) {
    reasons.push(`Shared ${skills[0]} skill`);
  }

  if (breakdown.degree >= 85) {
    reasons.push(
      `Both pursued ${alumni.study.field} in ${alumni.study.country}`,
    );
  } else if (breakdown.degree >= 65) {
    reasons.push(`Related path: ${targetStream} and ${alumni.study.degree}`);
  }

  const csReason = educationOverlap(candidate, alumni);
  if (csReason) reasons.push(csReason);

  if (breakdown.city >= 90) {
    reasons.push(`Both started from ${alumni.preStudyProfile.city}`);
  } else if (breakdown.city >= 60) {
    reasons.push(
      `Similar city background (${candidate.city} → ${alumni.preStudyProfile.city})`,
    );
  }

  if (industries.length > 0) {
    reasons.push(
      `Shared ${industries.slice(0, 2).join(" / ")} industry background`,
    );
  }

  if (interests.length > 0) {
    reasons.push(`Common interest in ${interests.slice(0, 2).join(" and ")}`);
  }

  if (breakdown.experience >= 80) {
    const years = alumni.preStudyProfile.yearsExperience;
    reasons.push(
      `Similar pre-master's experience (${years} ${years === 1 ? "year" : "years"})`,
    );
  }

  const unique = [...new Set(reasons)];
  if (unique.length >= 2) return unique.slice(0, 3);

  unique.push(`Studied ${alumni.study.degree} at ${alumni.study.university}`);
  if (unique.length < 2) {
    unique.push(`Now a ${alumni.currentRole.title} in ${alumni.currentRole.city}`);
  }
  return unique.slice(0, 3);
}

/**
 * 1. Keep only alumni from the selected country.
 * 2. Score every remaining profile with the weighted formula.
 * 3. Sort descending and return the top 3 closest people.
 *
 * If the country has fewer than 3 alumni, we return [] rather than inventing people.
 */
export function findTopMatches(
  candidate: CandidateProfile,
  targetStream: string,
  country: string,
): ScoredMatch[] {
  const inCountry = ALUMNI.filter(
    (alumni) => alumni.study.country.toLowerCase() === country.toLowerCase(),
  );

  if (inCountry.length < 3) return [];

  const scored = inCountry.map((alumni) => {
    const { score, breakdown } = scoreAlumni(candidate, alumni, targetStream);
    return {
      alumni,
      score,
      reasons: generateMatchReasons(candidate, alumni, targetStream, breakdown),
    };
  });

  scored.sort(
    (a, b) => b.score - a.score || a.alumni.id.localeCompare(b.alumni.id),
  );

  return scored.slice(0, 3);
}
