import automindImg from "../assets/work/automind.webp";
import ieeeJssunImg from "../assets/work/ieee-jssun.webp";
import innoplanaiImg from "../assets/work/innoplanai.webp";
import llmtrustImg from "../assets/work/llmtrust.webp";
import nceaSsemImg from "../assets/work/ncea-ssem.webp";
import smartResumeImg from "../assets/work/smart-resume.webp";
import smsSpamImg from "../assets/work/sms-spam.webp";
import starkseekImg from "../assets/work/starkseek.webp";

export type WorkCategory = "all" | "ai" | "fullstack" | "community";

export interface WorkFilterOption {
  id: WorkCategory;
  label: string;
}

export const WORK_FILTERS: readonly WorkFilterOption[] = [
  { id: "all", label: "All" },
  { id: "ai", label: "AI & ML" },
  { id: "fullstack", label: "Full-Stack" },
  { id: "community", label: "Community & Web" },
];

export const FLAGSHIP_CATEGORIES: Record<string, readonly Exclude<WorkCategory, "all">[]> = {
  "e-nivaran": ["ai", "fullstack"],
  "skillsync-radix": ["ai", "fullstack"],
  "event-management-platform": ["fullstack", "community"],
  roots: ["ai"],
  hack4bihar: ["fullstack", "community"],
  "cyber-trace": ["fullstack", "community"],
};

export interface ExtraProjectItem {
  id: string;
  name: string;
  tag: string;
  year: string;
  categories: readonly Exclude<WorkCategory, "all">[];
  blurb: string;
  stack: readonly string[];
  image?: string;
  imageAlt?: string;
  plateLabel?: string;
  plateMetric?: string;
  plateNote?: string;
  liveUrl?: string;
  liveLabel?: string;
  repoUrl?: string;
}

export interface CoreEngineeringItem {
  id: string;
  name: string;
  eyebrow: string;
  year: string;
  categories: readonly Exclude<WorkCategory, "all">[];
  blurb: string;
  note: string;
  stats: readonly { value: string; label: string }[];
  stack: readonly string[];
  image: string;
  imageAlt: string;
  caption: string;
  liveUrl?: string;
  liveLabel?: string;
  repoUrl: string;
}

/**
 * Pure-systems & evaluation builds highlighted in the Core Engineering tier on /work.
 */
export const CORE_ENGINEERING_PROJECTS: readonly CoreEngineeringItem[] = [
  {
    id: "llmtrust",
    name: "LLMTrust",
    eyebrow: "AI Evaluation & Reliability",
    year: "Dec 2026",
    categories: ["ai", "fullstack"],
    blurb:
      "Multi-provider LLM hallucination benchmarking workspace across OpenRouter, NVIDIA NIM, Gemini, Groq, and Ollama with bounded concurrency, SQLite caching, checkpoint/resume, and bootstrap CIs.",
    note:
      "Labels lexical mismatch honestly as a deterministic reference-mismatch proxy, separate from claim-level verification.",
    stats: [
      { value: "1,790", label: "Benchmark Qs" },
      { value: "5", label: "LLM providers" },
      { value: "49", label: "Free-tier models" },
    ],
    stack: ["Python", "FastAPI", "SQLite", "Plotly", "Streamlit"],
    image: llmtrustImg,
    imageAlt:
      "LLMTrust overview workspace showing 21 experiments, 556 saved responses, 16 models evaluated, and reliability metrics",
    caption: "21 experiments · 556 responses · 16 models evaluated",
    repoUrl: "https://github.com/UtkarshSrivastava1139/llm-hallucination-benchmark",
  },
  {
    id: "automind",
    name: "AutoMind",
    eyebrow: "Formal Languages & Deterministic Engine",
    year: "2026",
    categories: ["ai", "fullstack"],
    blurb:
      "Monorepo featuring a custom TypeScript DFA/NFA engine (regex AST parser, Thompson's construction, subset construction, Hopcroft minimization, and equivalence verifier) paired with React Flow, ELKjs auto-layout, and an AI tutor.",
    note:
      "Deterministic engine guarantees mathematical DFA correctness while the LLM handles intent parsing and explanations.",
    stats: [
      { value: "4-stage", label: "Regex pipeline" },
      { value: "13", label: "Engine modules" },
      { value: "9", label: "Vitest suites" },
    ],
    stack: ["Next.js", "TypeScript", "React Flow", "ELKjs", "Vitest", "Gemini"],
    image: automindImg,
    imageAlt: "AutoMind interactive automata theory platform interface",
    caption: "Monorepo: apps/web + packages/engine · Live on Vercel",
    liveUrl: "https://automind-eight.vercel.app",
    liveLabel: "Live site",
    repoUrl: "https://github.com/UtkarshSrivastava1139/AutoMind",
  },
];

/**
 * Curated secondary shipped builds sourced from current-portfolio/data.ts
 * and Master CV v2.1. Kept intentionally concise and visually compact.
 */
export const MORE_PROJECTS: readonly ExtraProjectItem[] = [
  {
    id: "innoplan-ai",
    name: "InnoPlan AI",
    tag: "AI Project Planning · Hackathon",
    year: "2025",
    categories: ["ai", "fullstack"],
    blurb:
      "Multi-agent workflow platform turning raw project ideas into structured roadmaps, PRDs, and execution plans.",
    stack: ["Next.js", "LLM APIs", "Multi-Agent", "MongoDB"],
    image: innoplanaiImg,
    imageAlt: "InnoPlan AI project planning platform interface",
    liveUrl: "https://innoplanai.vercel.app/",
    liveLabel: "Live site",
  },
  {
    id: "sms-spam-detector",
    name: "SMS Spam Detector",
    tag: "Applied ML · AptCoder",
    year: "2026",
    categories: ["ai"],
    blurb:
      "TF-IDF + Logistic Regression API trained on ~10,500 real & synthetic SMS messages (99.20% showcase eval; manual tests saw some false positives).",
    stack: ["Python", "Scikit-learn", "TF-IDF", "Joblib", "Render"],
    image: smsSpamImg,
    imageAlt: "SMS Spam Detector live fraud inspection interface",
    liveUrl: "https://sms-spam-detector-v2.onrender.com/",
    liveLabel: "Live demo",
    repoUrl: "https://github.com/UtkarshSrivastava1139/sms_spam_detector_v2",
  },
  {
    id: "smartresume-ai",
    name: "SmartResume AI",
    tag: "AI Tool · Deployed",
    year: "2025",
    categories: ["ai"],
    blurb:
      "Resume-generation tool with Gemini-assisted content drafting, live preview, PDF export, and JSON import/export.",
    stack: ["Python", "Streamlit", "Gemini API"],
    image: smartResumeImg,
    imageAlt: "SmartResume AI resume builder interface",
    liveUrl: "https://ai-smart-resume.streamlit.app/",
    liveLabel: "Live app",
    repoUrl: "https://github.com/UtkarshSrivastava1139/SmartResume",
  },
  {
    id: "ncea-ssem-2026",
    name: "NCEA-SSEM 2026",
    tag: "Conference · Sole Student Coord.",
    year: "2026",
    categories: ["community", "fullstack"],
    blurb:
      "Official national IEEE student conference portal owned end-to-end (highlights, awards, speakers, gallery); led 35+ volunteers as the sole student coordinator.",
    stack: ["React", "TanStack Router", "Vite", "Tailwind CSS"],
    image: nceaSsemImg,
    imageAlt: "NCEA-SSEM 2026 national IEEE student conference website",
    liveUrl: "https://ncea-ssem-2026.vercel.app/",
    liveLabel: "Live site",
  },
  {
    id: "ieee-jssun",
    name: "IEEE JSSUN Website",
    tag: "Branch Infrastructure",
    year: "2024-Present",
    categories: ["community", "fullstack"],
    blurb:
      "Official Student Branch website covering events, announcements, membership guides, and team operations.",
    stack: ["HTML", "CSS", "JavaScript", "Tailwind CSS"],
    image: ieeeJssunImg,
    imageAlt: "Official IEEE JSS University Student Branch website",
    liveUrl: "https://ieeejssuninoida.vercel.app/",
    liveLabel: "Live site",
  },
  {
    id: "starkseek",
    name: "StarkSeek",
    tag: "Internship · Production Site",
    year: "2024-2025",
    categories: ["fullstack"],
    blurb:
      "Frontend revamp shipped during my SWE internship: reusable components and Django backend form integration.",
    stack: ["React", "Next.js", "Tailwind CSS", "Django"],
    image: starkseekImg,
    imageAlt: "StarkSeek production platform website",
    liveUrl: "https://starkseek.com/",
    liveLabel: "Live site",
  },
];
