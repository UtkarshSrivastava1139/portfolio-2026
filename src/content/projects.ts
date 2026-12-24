import type { ProjectContent } from "./types";

export const projects: readonly ProjectContent[] = [
  {
    slug: "e-nivaran", source: "cv", title: "e-Nivaran",
    subtitle: "AI Civic Intelligence Platform", year: "February 2026", role: "Full-Stack Developer",
    stack: ["Next.js", "Node.js", "TypeScript", "MongoDB"],
    summary: [
      "Built a civic platform using Next.js, Node.js, TypeScript and MongoDB for citizen complaint submission and municipal routing.",
      "Implemented deterministic, rule-based complaint classification and departmental routing, achieving 92% routing accuracy during testing.",
      "Developed backend APIs and workflows for complaint submissions, tracking and departmental processing.",
      "During approximately one month of public testing, the deployed portal received 1,500+ page visits, created 100+ user accounts and received around 50–60 genuine complaints."
    ],
    recognition: "Top 30 among 1,500+ teams at Hack4Delhi 2026, organised by the Government of Delhi; exhibited at Bharat Mandapam, New Delhi.",
    statusNote: "A separate AI/ML service existed but was not connected to the deployed portal.",
    evidenceIds: ["EN-ROUTING-TEST", "EN-VISITS", "EN-ACCOUNTS", "EN-COMPLAINTS", "EN-HACK4DELHI"],
    cardTitle: "e-Nivaran",
    cardBlurb: "Civic complaint platform with deterministic municipal routing, public tracking and departmental workflows.",
    cardProofIds: ["EN-ROUTING-TEST", "EN-HACK4DELHI"]
  },
  {
    slug: "event-management-platform", source: "cv",
    title: "Event Management Platform: EDC & CSE Technical Council", subtitle: "EDC & CSE Technical Council",
    year: "August 2026–Present", role: "Full-Stack Developer & Platform Owner",
    stack: ["React", "Vite", "TypeScript", "Node.js", "Express", "PostgreSQL", "Prisma", "WebSockets", "Supabase"],
    summary: [
      "Designed and built a full-stack event-management platform for EDC JSS University covering registrations, submissions, communications and event operations.",
      "Developed a real-time WebSocket auction system with role-based access and live operational functionality.",
      "Adapted the same codebase and underlying infrastructure for a second organisation-specific CSE Technical Council deployment with its own customised frontend."
    ],
    recognition: "EDC deployment: four successful events hosted between August and November 2026. CTC deployment hosted approximately four to five events in its first two months.",
    statusNote: "EDC and CTC are separate organisation-specific deployments using the same codebase and underlying infrastructure.",
    evidenceIds: ["EVENT-EDC-EVENTS", "EVENT-EDC-VISITS", "EVENT-EDC-ACCOUNTS", "EVENT-CTC-EVENTS"],
    cardTitle: "Event Platform",
    cardBlurb: "Full-stack event operations platform with registrations, submissions and a real-time WebSocket auction.",
    cardProofIds: ["EVENT-EDC-VISITS", "EVENT-EDC-EVENTS"],
    liveUrl: "https://events.ctcjssun.live/"
  },
  {
    slug: "roots", source: "cv", title: "ROOTS: AI-Powered Sustainability Platform",
    subtitle: "AI-Powered Sustainability Platform", year: "2025", role: "Team Lead",
    stack: ["YOLOv8", "LLM APIs"],
    summary: [
      "Led development of a sustainability platform designed to verify environmental activities and encourage measurable eco-friendly behaviour.",
      "Fine-tuned YOLOv8 using a custom-collected image dataset to recognise sustainability-related activities in uploaded images.",
      "Built image-analysis workflows for activity recognition, categorisation and quantity estimation where feasible.",
      "Used image-analysis outputs as context for an LLM-assisted information workflow.",
      "Carbon-impact estimates and eco-points were computed through formula-based scoring logic; the carbon module itself was not an AI model."
    ],
    recognition: "IEEE YESIST'12 2025 Global Finalist: Top 30 among 3,000+ teams; team lead and represented India at the Grand Finale in Malaysia.",
    statusNote: "The reported 90%+ detection rate was measured during project testing using a configured confidence threshold.",
    evidenceIds: ["ROOTS-DETECTION", "ROOTS-YESIST"],
    cardTitle: "ROOTS",
    cardBlurb: "Sustainability platform using YOLOv8 to verify eco-actions and an LLM-assisted information workflow.",
    cardProofIds: ["ROOTS-DETECTION", "ROOTS-YESIST"],
    liveUrl: "https://roots4abetterearth.vercel.app/"
  },
  {
    slug: "skillsync-radix", source: "cv", title: "SkillSync / RADIX Talent Match",
    subtitle: "AI-Powered Placement Intelligence Platform", year: "2026",
    role: "Profile Builder Lead & Scrum Master", stack: ["Agentic AI", "LLM APIs", "Supabase", "JSON APIs"],
    summary: [
      "Evolved the JSS University Placement Intelligence Hub into SkillSync, an integrated company-intelligence and placement-readiness platform.",
      "Independently designed, coded and implemented the original agentic company-research workflow. The bootcamp provided methodology, parameters and guidelines; the candidate independently built and owns the workflow/source code.",
      "The workflow transforms a company name into a structured intelligence dossier, organised across 163 parameters, 22 categories and a 12-category technical skill framework.",
      "Served as Profile Builder module lead in a five-member hackathon team.",
      "Implemented candidate profile creation, validation, editing and persistence, with owner-scoped API operations and Supabase integration.",
      "Served as Scrum Master and integration coordinator: maintained shared JSON contracts, coordinated team execution, reviewed cross-module changes and supported final integration.",
      "Contributed to shared integration foundations, including API conventions, authentication boundaries, schema validation and route integration.",
      "The broader team submission described five integrated modules and reported 364 backend tests."
    ],
    recognition: "5th place among 100+ teams at RADIX Talent Match Hackathon, Talencia Global.",
    evidenceIds: ["SKILLSYNC-SCHEMA", "SKILLSYNC-TEAM-RESULT"],
    cardTitle: "SkillSync",
    cardBlurb: "Agentic company research workflow and placement-readiness platform built around structured intelligence dossiers.",
    cardProofIds: ["SKILLSYNC-SCHEMA", "SKILLSYNC-TEAM-RESULT"],
    liveUrl: "https://www.skillsyncjss.vercel.app/"
  },
  {
    slug: "hack4bihar", source: "cv", title: "Hack4Bihar",
    subtitle: "National Hackathon Platform", role: "Core technical contributor and organising-team member", stack: [],
    summary: [
      "Served as a core technical contributor and organising-team member for Hack4Bihar, taking major responsibility for technical execution.",
      "Owned key website workflows including the registration flow, updated the website frequently and coordinated with design, marketing and outreach teams."
    ],
    recognition: "Hack4Bihar platform metrics: 25,000+ visits and 5,000+ registrations.",
    evidenceIds: ["HACK4BIHAR-VISITS", "HACK4BIHAR-REGISTRATIONS"],
    cardTitle: "Hack4Bihar",
    cardBlurb: "Contributed core technical execution and registration workflows for a national hackathon platform.",
    cardProofIds: ["HACK4BIHAR-VISITS", "HACK4BIHAR-REGISTRATIONS"]
  },
  {
    slug: "cyber-trace", source: "draft", title: "CYBER//TRACE 2026",
    subtitle: "Interactive Cybersecurity Challenge Platform", year: "October 2026",
    role: "Student Coordinator", stack: [],
    summary: [
      "Designed and built a dedicated browser-based challenge portal for a cybersecurity investigation event organised by RAC and the CSE Technical Council.",
      "Built an evidence-driven, progressive investigation experience with fictional cases and sequential rounds.",
      "Portal design included team authentication, case assignment, answer evaluation, challenge progression, scoring, hints, organiser controls and a live leaderboard.",
      "Designed for server-authoritative challenge state, timed submissions and team-specific case variants.",
      "Developed the challenge portal independently."
    ],
    recognition: "Event outcome: 30+ teams and approximately 65 participants.",
    statusNote: "A purpose-built event challenge platform, not a commercial cybersecurity product.",
    evidenceIds: ["CYBERTRACE-TEAMS", "CYBERTRACE-PARTICIPANTS"],
    cardTitle: "CYBER//TRACE",
    cardBlurb: "Browser-based investigation challenge portal with team authentication, progressive rounds and live scoring.",
    cardProofIds: ["CYBERTRACE-TEAMS", "CYBERTRACE-PARTICIPANTS"]
  },
  {
    slug: "llmtrust", source: "draft", title: "LLMTrust",
    subtitle: "AI Evaluation & Hallucination Benchmarking", year: "December 2026",
    role: "Creator & Sole Developer",
    stack: ["Python", "FastAPI", "SQLite", "Plotly", "Streamlit"],
    summary: [
      "Built a multi-provider LLM hallucination benchmarking workspace supporting OpenRouter, NVIDIA NIM, Gemini, Groq, and local Ollama through unified adapters.",
      "Curated a 1,790-question evaluation corpus with bounded async concurrency, SQLite response caching, checkpoint/resume recovery, and bootstrap confidence intervals.",
      "Engineered interactive Plotly reliability views comparing all-question accuracy, reference-mismatch proxy rates, abstention, latency percentiles, and token budgets.",
      "Recorded 21 experiments, 556 saved responses, and 16 evaluated models inside the local workspace."
    ],
    recognition: "Designed for transparent evaluation across 5 LLM providers and 49 discovered free-tier models.",
    statusNote: "Reports lexical mismatch explicitly as a deterministic reference-mismatch proxy, distinct from full claim-level fact verification.",
    evidenceIds: ["LLMTRUST-DATASET", "LLMTRUST-PROVIDERS"],
    cardTitle: "LLMTrust",
    cardBlurb: "Multi-provider LLM reliability workbench with bounded concurrency, SQLite caching, and bootstrap CIs.",
    cardProofIds: ["LLMTRUST-DATASET", "LLMTRUST-PROVIDERS"],
    repoUrl: "https://github.com/UtkarshSrivastava1139/llm-hallucination-benchmark"
  },
  {
    slug: "automind", source: "draft", title: "AutoMind",
    subtitle: "Formal Languages & Deterministic Engine", year: "2026",
    role: "Creator & Sole Developer",
    stack: ["Next.js", "TypeScript", "React Flow", "ELKjs", "Vitest", "Gemini"],
    summary: [
      "Architected a monorepo separating a pure TypeScript automata engine (packages/engine) from the interactive Next.js learning studio (apps/web).",
      "Implemented a 4-stage deterministic pipeline across 13 modules: regex AST parsing, Thompson's NFA construction, subset construction to DFA, and Hopcroft minimization with equivalence checking.",
      "Paired the graph engine with React Flow and ELKjs auto-layout so students can step through state transitions and inspect minimized automata visually.",
      "Scoped the Gemini AI layer strictly to natural-language intent parsing and explanations while deterministic code guarantees mathematical correctness."
    ],
    recognition: "Backed by 9 Vitest suites verifying pipeline equivalence and edge-case regex grammars; deployed live on Vercel.",
    statusNote: "The LLM never generates automaton transition tables directly; every state machine is verified by the TypeScript engine.",
    evidenceIds: ["AUTOMIND-PIPELINE", "AUTOMIND-TESTS"],
    cardTitle: "AutoMind",
    cardBlurb: "Interactive automata studio built on a deterministic 4-stage TypeScript regex-to-DFA engine.",
    cardProofIds: ["AUTOMIND-PIPELINE", "AUTOMIND-TESTS"],
    liveUrl: "https://automind-eight.vercel.app",
    repoUrl: "https://github.com/UtkarshSrivastava1139/AutoMind"
  }
];