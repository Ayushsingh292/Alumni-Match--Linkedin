import { generateOutreachEmail } from "@/lib/ai";
import type { EmailRequest } from "@/lib/types";

export async function POST(request: Request) {
  let body: EmailRequest;

  try {
    body = (await request.json()) as EmailRequest;
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (!body.candidate || !body.alumni || !body.targetDegree || !body.targetCountry) {
    return Response.json(
      { error: "Candidate, alumni, target degree, and country are required." },
      { status: 400 },
    );
  }

  const email = await generateOutreachEmail(
    body.candidate,
    body.alumni,
    body.targetDegree,
    body.targetCountry,
  );

  return Response.json(email);
}
