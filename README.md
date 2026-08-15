# Alumni Match

A lightweight alumni matchmaking prototype for study-abroad students. Built as an SDE-1 assignment: a student shares a LinkedIn URL, target degree, country, and current city, then gets **exactly 3 relevant alumni**, match reasons, connect options, and a draft outreach email.

## 1. Problem

Students applying to master's programs abroad often want to talk to people who already made that move. Searching LinkedIn by university and country is slow, and it is hard to tell who had a similar pre-study background.

## 2. Solution

The student fills a short form. The app loads a candidate profile, filters alumni by target country, scores remaining profiles with a transparent weighted formula, and returns the top 3. Each card explains the match and offers connect channels plus a copyable cold email.

## 3. Architecture

```text
User
 ↓
Search Form
 ↓
Candidate Profile
 ↓
Country + Degree Filtering
 ↓
Similarity Scoring
 ↓
Top 3 Alumni
 ↓
Connect / Email
```

This is a single Next.js app. UI lives in React components. Matching and email generation run on Next.js API routes. There is no separate backend, database, or auth.

```text
app/page.tsx              Landing + search form
app/results/page.tsx      Top 3 matches
app/api/match/route.ts    POST /api/match
app/api/email/route.ts    POST /api/email
lib/matching.ts           Deterministic scoring
lib/ai.ts                 Optional LLM + fallback templates
lib/alumni-data.ts        Seeded fictional alumni
```

## 4. Matching Algorithm

After country filtering, each alumnus gets a score from 0–100:

| Signal | Weight | How it is scored |
| --- | --- | --- |
| Degree / academic similarity | 30% | Target stream vs alumni degree and field. Data Science, ML, and AI are treated as a close family. |
| Skills | 25% | Jaccard overlap of candidate skills and pre-study skills. |
| Industry | 15% | Jaccard overlap of industries. |
| Experience | 10% | Closer pre-master's years of experience score higher. |
| City | 10% | Same city is strongest; other Indian tech hubs get partial credit. |
| Career / interests | 10% | Jaccard overlap of interests. |

```text
finalScore =
  degreeScore * 0.30 +
  skillsScore * 0.25 +
  industryScore * 0.15 +
  experienceScore * 0.10 +
  cityScore * 0.10 +
  careerScore * 0.10;
```

The ranking is deterministic: the same input always produces the same top 3. Match reasons are generated from the actual overlapping skills, education, city, and degree — they are not hardcoded per person.

If a country has fewer than 3 alumni in the demo dataset, the API does not invent people. It returns a clear empty state.

## 5. Why hybrid matching?

- Rule-based filtering gives predictable results.
- Weighted scoring is explainable in an interview and in the UI.
- An LLM is only used for language generation (clearer reasons and emails).
- This keeps the MVP cheap and reliable. The product still works if `OPENAI_API_KEY` is missing.

## 6. Data / privacy

For the MVP, alumni data is represented using a seeded demo dataset. The data-source layer is designed so that a compliant third-party provider or approved API could be integrated later.

This prototype does **not** scrape LinkedIn and does **not** use real people's private information. Contact links are fictional demo URLs. Emails use `example.com` only when a public-looking address is part of the seed record. Missing emails are shown as "No public email available."

**Demo profile extraction:** any valid LinkedIn URL maps to this seeded candidate (city comes from the form):

```ts
{
  name: "Ayush Sharma",
  headline: "Computer Science Student | Python | Machine Learning | Generative AI",
  city: "Bangalore",
  skills: ["Python", "Machine Learning", "Generative AI", "FastAPI", "React", "SQL"],
  industries: ["Software", "Artificial Intelligence"],
  yearsExperience: 1,
  education: ["B.Tech Computer Science"],
  interests: ["AI Engineering", "Data Science", "LLMs"]
}
```

## 7. Future improvements

Not built in this MVP, on purpose:

- Compliant LinkedIn / people-data API integration
- Vector embeddings for semantic profile similarity
- PostgreSQL
- Authentication
- Mentor availability
- Payments
- Real-time availability
- Better ranking evaluation
- Analytics

## Demo input

Use the **Use demo values** button, or enter:

```text
LinkedIn: https://linkedin.com/in/demo
Degree:   MS in Data Science
Country:  Germany
City:     Bangalore
```

Expected: 3 German alumni, scores, match reasons, working Connect modal, and a copyable outreach email. No API key required.

Ireland, Australia, and France have no seeded alumni, so they demonstrate the empty-match state.

## Setup

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Optional LLM (match-reason polish and email drafting):

```bash
cp .env.example .env.local
# add OPENAI_API_KEY=sk-...
```

Without the key, `lib/ai.ts` uses deterministic templates.
