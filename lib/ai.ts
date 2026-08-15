import type { Alumni, CandidateProfile, EmailResponse } from "./types";
import { sharedTerms } from "./utils";

function hasOpenAiKey() {
  return Boolean(process.env.OPENAI_API_KEY?.trim());
}

function sharedHighlights(candidate: CandidateProfile, alumni: Alumni) {
  const skills = sharedTerms(candidate.skills, alumni.preStudyProfile.skills);
  const interests = sharedTerms(
    candidate.interests,
    alumni.preStudyProfile.interests,
  );
  return {
    skills,
    interests,
    overlapLabel:
      [...skills, ...interests].slice(0, 2).join(" and ") ||
      candidate.interests[0] ||
      "this field",
    background:
      candidate.education[0] ||
      candidate.headline.split("|")[0]?.trim() ||
      "a similar background",
  };
}

export function generateFallbackEmail(
  candidate: CandidateProfile,
  alumni: Alumni,
  targetDegree: string,
  targetCountry: string,
): EmailResponse {
  const { overlapLabel, background } = sharedHighlights(candidate, alumni);

  return {
    subject: `Question about your ${alumni.study.degree} journey in ${targetCountry}`,
    body: `Hi ${alumni.name.split(" ")[0]},

I came across your profile while researching ${targetDegree} programs in ${targetCountry}, and your journey from ${background} to ${alumni.study.degree} at ${alumni.study.university} stood out to me.

I'm currently exploring a similar path and have been working on ${overlapLabel}.

I'd really appreciate 15-20 minutes to hear about your experience with the application process and your transition into the ${targetCountry} tech ecosystem.

If you're open to it, I'd be happy to work around your schedule.

Best,
${candidate.name}`,
  };
}

async function completeChat(system: string, user: string): Promise<string> {
  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      temperature: 0.6,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    }),
  });

  if (!response.ok) {
    throw new Error("LLM request failed");
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const content = data.choices?.[0]?.message?.content?.trim();
  if (!content) throw new Error("Empty LLM response");
  return content;
}

function parseJsonContent<T>(content: string): T {
  const cleaned = content.replace(/^```json\s*|\s*```$/g, "").trim();
  return JSON.parse(cleaned) as T;
}

export async function improveMatchReasons(
  candidate: CandidateProfile,
  alumni: Alumni,
  reasons: string[],
): Promise<string[]> {
  if (!hasOpenAiKey()) return reasons;

  try {
    const content = await completeChat(
      "You rewrite alumni match reasons. Keep 2 or 3 short bullet-style sentences. No numbering, no quotes, no invented facts. Return JSON: {\"reasons\": string[]}",
      JSON.stringify({
        candidate: {
          skills: candidate.skills,
          education: candidate.education,
          city: candidate.city,
        },
        alumni: {
          name: alumni.name,
          study: alumni.study,
          preStudyProfile: alumni.preStudyProfile,
        },
        reasons,
      }),
    );
    const parsed = parseJsonContent<{ reasons: string[] }>(content);
    const cleaned = parsed.reasons
      ?.map((reason) => reason.replace(/^[•\-\d.]+\s*/, "").trim())
      .filter(Boolean)
      .slice(0, 3);
    return cleaned && cleaned.length >= 2 ? cleaned : reasons;
  } catch {
    return reasons;
  }
}

export async function generateOutreachEmail(
  candidate: CandidateProfile,
  alumni: Alumni,
  targetDegree: string,
  targetCountry: string,
): Promise<EmailResponse> {
  const fallback = generateFallbackEmail(
    candidate,
    alumni,
    targetDegree,
    targetCountry,
  );

  if (!hasOpenAiKey()) return fallback;

  try {
    const { overlapLabel, background } = sharedHighlights(candidate, alumni);
    const content = await completeChat(
      "You write concise, professional cold outreach emails from a student to an alumnus. Never claim a personal relationship. Do not sound spammy. Return JSON with keys subject and body.",
      JSON.stringify({
        studentName: candidate.name,
        alumniFirstName: alumni.name.split(" ")[0],
        degree: alumni.study.degree,
        university: alumni.study.university,
        targetDegree,
        targetCountry,
        background,
        shared: overlapLabel,
        currentRole: alumni.currentRole,
      }),
    );
    const parsed = parseJsonContent<EmailResponse>(content);
    if (!parsed.subject || !parsed.body) return fallback;
    return parsed;
  } catch {
    return fallback;
  }
}
