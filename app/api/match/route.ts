import { extractCandidateProfile, isValidLinkedInUrl, TARGET_COUNTRIES } from "@/lib/utils";
import { findTopMatches } from "@/lib/matching";
import { improveMatchReasons } from "@/lib/ai";
import type { MatchRequest } from "@/lib/types";

export async function POST(request: Request) {
  let body: MatchRequest;

  try {
    body = (await request.json()) as MatchRequest;
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const linkedinUrl = body.linkedinUrl?.trim() ?? "";
  const stream = body.stream?.trim() ?? "";
  const country = body.country?.trim() ?? "";
  const city = body.city?.trim() ?? "";

  if (!linkedinUrl || !isValidLinkedInUrl(linkedinUrl)) {
    return Response.json(
      { error: "Please enter a valid LinkedIn profile URL." },
      { status: 400 },
    );
  }

  if (!stream) {
    return Response.json({ error: "Please select a target degree / stream." }, { status: 400 });
  }

  if (!country || !TARGET_COUNTRIES.includes(country as (typeof TARGET_COUNTRIES)[number])) {
    return Response.json({ error: "Please select a valid target country." }, { status: 400 });
  }

  if (!city) {
    return Response.json({ error: "Please enter your current city." }, { status: 400 });
  }

  const candidate = extractCandidateProfile(linkedinUrl, city);
  const matches = findTopMatches(candidate, stream, country);

  if (matches.length < 3) {
    return Response.json(
      {
        error:
          "We couldn't find strong matches for this combination. Try a related degree or another country.",
      },
      { status: 404 },
    );
  }

  const polished = await Promise.all(
    matches.map(async (match) => ({
      alumni: match.alumni,
      score: match.score,
      reasons: await improveMatchReasons(candidate, match.alumni, match.reasons),
    })),
  );

  return Response.json({ candidate, matches: polished });
}
