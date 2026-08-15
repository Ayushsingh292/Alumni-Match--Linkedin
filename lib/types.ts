export type PreStudyProfile = {
  headline: string;
  skills: string[];
  industries: string[];
  yearsExperience: number;
  education: string[];
  interests: string[];
  city: string;
};

export type Alumni = {
  id: string;
  name: string;
  profileImage?: string;
  linkedinUrl: string;
  twitterUrl?: string;
  personalWebsite?: string;
  email?: string;
  preStudyProfile: PreStudyProfile;
  study: {
    degree: string;
    field: string;
    university: string;
    country: string;
    graduationYear: number;
  };
  currentRole: {
    title: string;
    company: string;
    city: string;
  };
};

export type CandidateProfile = {
  name: string;
  headline: string;
  city: string;
  skills: string[];
  industries: string[];
  yearsExperience: number;
  education: string[];
  interests: string[];
};

export type MatchRequest = {
  linkedinUrl: string;
  stream: string;
  country: string;
  city: string;
};

export type ScoredMatch = {
  alumni: Alumni;
  score: number;
  reasons: string[];
};

export type MatchResponse = {
  candidate: CandidateProfile;
  matches: ScoredMatch[];
};

export type EmailRequest = {
  candidate: CandidateProfile;
  alumni: Alumni;
  targetDegree: string;
  targetCountry: string;
};

export type EmailResponse = {
  subject: string;
  body: string;
};

export type ScoreBreakdown = {
  degree: number;
  skills: number;
  industry: number;
  experience: number;
  city: number;
  career: number;
};
