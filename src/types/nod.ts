import type { EvidenceGrade } from "../content/types";

export type NodCategoryId =
  | "about"
  | "projects"
  | "skills"
  | "experience"
  | "research"
  | "leadership";

export type NodIntent =
  | "greeting"
  | "about"
  | "education"
  | "contact"
  | "resume"
  | "github"
  | "projects_list"
  | "project_detail"
  | "project_role"
  | "project_stack"
  | "project_links"
  | "project_metrics"
  | "next_project"
  | "skills"
  | "experience"
  | "research"
  | "leadership"
  | "awards"
  | "certifications"
  | "languages"
  | "nod_meta"
  | "fallback";

export interface NodAction {
  label: string;
  kind: "route" | "external" | "resume" | "copy_email" | "scroll";
  target: string;
}

export interface NodProofChip {
  grade: EvidenceGrade;
  metric: string;
  label: string;
  qualifier?: string;
}

export type NodRichCard =
  | {
      type: "project";
      slug: string;
      title: string;
      subtitle: string;
      year?: string;
      role: string;
      blurb: string;
      stack: readonly string[];
      recognition?: string;
      statusNote?: string;
      proofs: NodProofChip[];
      actions: NodAction[];
    }
  | {
      type: "experience";
      organisation: string;
      title: string;
      period: string;
      highlights: readonly string[];
      note?: string;
      actions?: NodAction[];
    }
  | {
      type: "research";
      title: string;
      role: string;
      venue: string;
      status: string;
      summary: readonly string[];
      note?: string;
      actions?: NodAction[];
    }
  | {
      type: "skills";
      groups: { category: string; items: readonly string[] }[];
    }
  | {
      type: "github";
      username: string;
      profileUrl: string;
      totalLastYear: number;
      repoCount: number;
      activeDays: number;
      longestStreak: number;
      languages: { name: string; percent: number }[];
    }
  | {
      type: "facts";
      heading: string;
      items: { label: string; value: string; note?: string }[];
      actions?: NodAction[];
    }
  | {
      type: "actions";
      heading: string;
      description?: string;
      actions: NodAction[];
    };

export interface NodCategory {
  id: NodCategoryId;
  label: string;
  description: string;
  defaultQuery: string;
  questions: string[];
}

export interface NodCustomAnswer {
  id: string;
  keywords: string[];
  intent?: NodIntent;
  title?: string;
  answer: string;
  cards?: NodRichCard[];
  actions?: NodAction[];
  followUps?: string[];
}

export interface NodConversationContext {
  lastTopic: NodCategoryId | null;
  lastEntitySlug: string | null;
  lastIntent: NodIntent | null;
  lastProjectCursor: number;
  turnCount: number;
}

export interface NodEngineResponse {
  id: string;
  intent: NodIntent;
  confidence: number;
  text: string;
  cards?: NodRichCard[];
  actions?: NodAction[];
  followUps: string[];
  nextContext: NodConversationContext;
}

export interface NodMessage {
  id: string;
  sender: "user" | "nod";
  text: string;
  response?: NodEngineResponse;
  timestamp: number;
}
