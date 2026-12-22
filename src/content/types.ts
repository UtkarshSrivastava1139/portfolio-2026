export type ContentSource = "cv" | "draft";

export type EvidenceGrade =
  | "Live"
  | "Event record"
  | "Measured in testing"
  | "Team estimate"
  | "Published"
  | "Team result"
  | "Leadership record"
  | "Presented";

export interface EvidenceItem {
  id: string;
  source: ContentSource;
  projectSlug?: string;
  grade: EvidenceGrade;
  metric: string;
  label: string;
  qualifier: string;
  editorNote?: string;
}

export interface ProjectContent {
  slug: string;
  source: ContentSource;
  title: string;
  subtitle: string;
  year?: string;
  role: string;
  stack: readonly string[];
  summary: readonly string[];
  recognition: string;
  statusNote?: string;
  evidenceIds: readonly string[];
  cardTitle: string;
  cardBlurb: string;
  cardProofIds: readonly [string, string];
  liveUrl?: string;
  repoUrl?: string;
}

export interface StoryBeat {
  id: string;
  title: "Already building" | "Community changed me" | "Systems that met real rooms" | "Questions worth a paper" | "Building what's next";
  body: string;
  room: "/work" | "/about" | "/life" | "/contact";
  evidenceIds: readonly string[];
  source: ContentSource;
}

export interface ResearchContent {
  slug: string;
  source: ContentSource;
  title: string;
  role: string;
  venue: string;
  status: string;
  summary: readonly string[];
  doi?: string;
  ieeeUrl?: string;
  publicationNote?: string;
}

export interface ProfileField {
  label: string;
  value: string;
  source: ContentSource;
}

export interface SkillGroup {
  category: string;
  items: readonly string[];
  source: ContentSource;
}

export interface RoleEntry {
  organisation: string;
  title: string;
  period: string;
  source: ContentSource;
  highlights: readonly string[];
}

export interface AwardEntry {
  title: string;
  source: ContentSource;
}

export interface LanguageEntry {
  language: string;
  proficiency: string;
  source: ContentSource;
}

export interface ProfileContent {
  source: ContentSource;
  name: string;
  monogram: string;
  positioning: string;
  education: ProfileField;
  cgpa: ProfileField;
  location: ProfileField;
  portfolio: ProfileField;
  linkedin: ProfileField;
  github: ProfileField;
  email: ProfileField;
  resume: ProfileField;
  skills: readonly SkillGroup[];
  experience: readonly RoleEntry[];
  leadership: readonly RoleEntry[];
  awards: readonly AwardEntry[];
  languages: readonly LanguageEntry[];
}

export interface RouteMetadata {
  path: string;
  title: string;
  description: string;
  canonical: string;
  ogTitle: string;
  source: ContentSource;
}