import type { NodCategory, NodCustomAnswer } from "../types/nod";

/**
 * Editable single file for NOD's voice, bubble prompts, categories,
 * synonym rules, and curated Q&A overrides.
 * Drop in your 50 to 75 refined visitor questions right here.
 */

export const NOD_BUBBLE_PROMPTS: readonly string[] = [
  "Hi, I am Nod! Can I help you?",
  "Hello, wanna talk about Utkarsh?",
  "Quick tour?",
  "Ask about his projects?",
  "Need his stack or CV?",
  "Curious about his research?",
];

export const NOD_CATEGORIES: readonly NodCategory[] = [
  {
    id: "about",
    label: "About",
    description: "Background, roles & contact",
    defaultQuery: "Who is Utkarsh?",
    questions: [
      "Who is Utkarsh?",
      "What roles is he open to?",
      "Where does he study and what is his CGPA?",
      "How can I contact him or get his résumé?",
    ],
  },
  {
    id: "projects",
    label: "Projects",
    description: "Flagship builds & live links",
    defaultQuery: "Show flagship projects",
    questions: [
      "Tell me about e-Nivaran",
      "What is SkillSync / RADIX?",
      "How does ROOTS work?",
      "Show the EDC & CTC Event Platform",
    ],
  },
  {
    id: "skills",
    label: "Skills",
    description: "Tech stack & GitHub signal",
    defaultQuery: "What is his tech stack?",
    questions: [
      "What is his tech stack?",
      "Show his GitHub stats",
      "What AI and GenAI tools does he use?",
      "Does he do backend and databases?",
    ],
  },
  {
    id: "experience",
    label: "Experience",
    description: "Internships & real execution",
    defaultQuery: "Show his internships",
    questions: [
      "Show his internships",
      "What did he build at AptCoder?",
      "What was his role at StarkSeek?",
      "Tell me about Gaurav Go Technologies",
    ],
  },
  {
    id: "research",
    label: "Research",
    description: "IEEE paper & MARL study",
    defaultQuery: "Show his research papers",
    questions: [
      "Show his research papers",
      "Tell me about the published IEEE paper",
      "Is the satellite MARL paper published?",
    ],
  },
  {
    id: "leadership",
    label: "Leadership",
    description: "EDC, IEEE, awards & recognition",
    defaultQuery: "Show his leadership roles",
    questions: [
      "Show his leadership roles",
      "What are his top achievements?",
      "Tell me about EDC and CSE Tech Council",
      "What certifications and languages does he have?",
    ],
  },
];

/** Canonical entity aliases used for weighted & typo-tolerant matching. */
export const ENTITY_ALIASES: Record<string, string[]> = {
  "e-nivaran": ["enivaran", "e-nivaran", "e nivaran", "nivaran", "civic", "complaint", "municipal", "hack4delhi", "bharat mandapam"],
  "event-management-platform": ["event platform", "event portal", "events portal", "event management", "edc and ctc", "ctc and edc", "edc ctc", "ctc edc", "auction", "websocket", "edc portal", "ctc portal", "events.ctcjssun", "events.edcjssun"],
  roots: ["roots", "sustainability", "eco", "yolov8", "carbon", "yesist", "malaysia"],
  "skillsync-radix": ["skillsync", "skill sync", "radix", "talent match", "talencia", "placement", "dossier", "163 parameters", "company intelligence"],
  hack4bihar: ["hack4bihar", "hack 4 bihar", "bihar hackathon"],
  "cyber-trace": ["cybertrace", "cyber trace", "cyber//trace", "cybersecurity challenge", "investigation portal"],
  aptcoder: ["aptcoder", "apt coder"],
  starkseek: ["starkseek", "stark seek"],
  "gaurav-go": ["gaurav go", "gauravgo", "unreal", "ue5", "game dev", "game development", "squid game", "red light"],
  "edge-ai-smart-classrooms": ["icseti", "edge ai", "edge-ai", "smart classroom", "rural india", "raspberry pi", "tflite", "tensorflow lite", "ieee xplore", "published paper"],
  "satellite-swarm-marl": ["marl", "satellite", "swarm", "ncea", "ncea-ssem", "ippo", "mappo", "reinforcement learning", "negative result"],
};

/** Domain synonym expansion so natural phrasing matches cleanly. */
export const SYNONYMS: Record<string, string[]> = {
  skills: ["skill", "skills", "stack", "tech", "technology", "technologies", "framework", "frameworks", "tools", "frontend", "backend", "database", "databases", "genai", "rag", "ml", "ai"],
  experience: ["experience", "intern", "interns", "internship", "internships", "job", "work history", "company", "worked", "career", "aptcoder", "starkseek"],
  research: ["research", "paper", "papers", "publication", "publications", "published", "doi", "journal", "conference", "icseti", "marl", "satellite", "ieee xplore"],
  leadership: ["leader", "leadership", "club", "clubs", "cell", "edc", "rac", "council", "president", "head", "coordinator", "webmaster", "ambassador", "mentor", "volunteer", "ieee", "ieeextreme", "por"],
  awards: ["award", "awards", "achievement", "achievements", "win", "won", "prize", "rank", "finalist", "hackathon", "recognition", "flipkart", "grid", "lenovo", "sih", "smart india", "hackwithup", "convergex", "biztech"],
  education: ["education", "college", "university", "jss", "degree", "btech", "b.tech", "cgpa", "gpa", "score", "marks", "study", "studies", "graduation", "graduate", "summer analytics", "iit guwahati"],
  contact: ["contact", "email", "mail", "reach", "hire", "hiring", "available", "availability", "connect", "linkedin", "location", "noida", "message"],
  resume: ["resume", "résumé", "cv", "pdf", "download"],
  github: ["github", "git", "commit", "commits", "contribution", "contributions", "repo", "repos", "open source", "activity", "streak"],
  projects: ["project", "projects", "build", "builds", "built", "shipped", "portfolio", "case study"],
  role: ["role", "did he do", "contribution", "responsibility", "responsible", "led"],
  stack: ["stack", "tech", "technology", "built with", "used", "tools", "framework", "database"],
  links: ["link", "links", "url", "live", "demo", "repo", "github", "website", "visit", "try"],
  metrics: ["metric", "metrics", "number", "numbers", "stat", "stats", "accuracy", "users", "visits", "impact", "result", "outcome"],
  more: ["more", "detail", "details", "deep", "deeper", "explain", "elaborate", "tell me more"],
  next: ["next", "other", "another", "else", "different"],
};

/**
 * Curated answers for verified Master CV entries that aren't mirrored 1:1
 * in src/content/ (additional projects, role targets, certifications, meta).
 * Note: all single-word keywords are matched strictly on word boundaries.
 */
export const CURATED_ANSWERS: readonly NodCustomAnswer[] = [
  {
    id: "about-strength",
    keywords: ["best at", "strength", "specialty", "focus", "good at", "ai or swe", "swe or ai"],
    intent: "about",
    answer: "End-to-end builds combining full-stack web platforms with applied AI and agentic workflows.",
    followUps: ["Flagship projects", "Tech stack"],
  },
  {
    id: "edu-enrichment",
    keywords: ["summer analytics", "iit guwahati", "iitg", "enrichment", "bootcamp"],
    intent: "education",
    answer: "Summer Analytics 2026: 6-week programme by IIT Guwahati's Consulting & Analytics Club.",
    followUps: ["Education", "Certifications", "Tech stack"],
  },
  {
    id: "skills-web",
    keywords: ["frontend", "backend", "react", "next.js", "nextjs", "vite", "tailwind", "express", "fastapi", "rest api"],
    intent: "skills",
    answer: "React, Next.js, Vite, Tailwind · Node, Express, FastAPI, REST & WebSockets.",
    followUps: ["Databases", "AI / ML tools", "Flagship projects"],
  },
  {
    id: "skills-db",
    keywords: ["database", "databases", "postgres", "postgresql", "mongo", "mongodb", "supabase", "prisma", "orm", "sql"],
    intent: "skills",
    answer: "PostgreSQL, MongoDB, Supabase & Prisma.",
    followUps: ["Tech stack", "Event Platform", "e-Nivaran"],
  },
  {
    id: "skills-ai",
    keywords: ["ai tool", "ai tools", "ml tool", "ml tools", "genai", "gen ai", "generative ai", "pytorch", "tensorflow", "tflite", "yolov8", "yolo", "scikit", "sklearn", "rag", "multi-agent", "llm api"],
    intent: "skills",
    answer: "PyTorch, TensorFlow/TFLite, YOLOv8, Scikit-learn · LLM APIs, RAG, AI agents & multi-agent workflows.",
    followUps: ["ROOTS", "SkillSync", "Research papers"],
  },
  {
    id: "skills-languages",
    keywords: ["programming language", "programming languages", "coding language", "c++", "cpp", "typescript", "javascript"],
    intent: "skills",
    answer: "Python, C++, JavaScript, TypeScript & SQL.",
    followUps: ["Tech stack", "GitHub stats"],
  },
  {
    id: "proj-strongest",
    keywords: ["best project", "strongest", "favourite", "favorite", "top project", "proudest", "stands out"],
    intent: "projects_list",
    answer: "SkillSync (independent agentic workflow, 5th/100+) for AI engineering, or Event Platform (2 live org portals, ~1k accounts) for full-stack scale.",
    followUps: ["SkillSync", "Event Platform", "e-Nivaran"],
  },
  {
    id: "lead-edc",
    keywords: ["role at edc", "edc role", "about edc", "entrepreneurship development cell", "vice president", "technical head", "edc members"],
    intent: "leadership",
    answer: "Founding Member (Apr 2025) · Tech Head (May '25-Aug '26) -> VP (Aug '26-Present). 120+ members, 8 teams, 15+ events, 250+ mentored.",
    followUps: ["Event Platform", "Leadership", "Achievements"],
  },
  {
    id: "lead-ctc-rac",
    keywords: ["r2 cohort", "r²", "research activity cell", "cse technical council", "founding coordinator", "about ctc", "about rac"],
    intent: "leadership",
    answer: "Founding Student Coordinator (20 Sep 2025-Present). Runs AI, CP, Design & RAC cells plus R² Cohort 2026 (~30 undergrads, 7 wks).",
    followUps: ["CYBER//TRACE", "Event Platform", "Leadership"],
  },
  {
    id: "lead-ieee",
    keywords: ["role in ieee", "ieee role", "about ieee", "webmaster", "excom", "student branch", "star recruiter"],
    intent: "leadership",
    answer: "Webmaster & ExCom Member, IEEE JSSUN (25+ events; branch grew ~48 -> 95 as team, Star Recruiter Badge). Combined single role.",
    followUps: ["Achievements", "Research papers", "Leadership"],
  },
  {
    id: "lead-section-conf",
    keywords: ["ieeextreme 20", "up section", "syptechx", "techx", "ambassador co-lead", "conference coordinator"],
    intent: "leadership",
    answer: "IEEEXtreme 20.0 UP Ambassador Co-Lead (50+ ambassadors) · SYP TechX Ambassador · NCEA-SSEM 2026 Student Coordinator (built site) · ICSETI '26 volunteer.",
    followUps: ["Research papers", "Achievements"],
  },
  {
    id: "awards-other",
    keywords: ["lenovo", "leap", "sih", "smart india", "convergex", "biztech", "poster", "project presentation", "other award", "ndim"],
    intent: "awards",
    answer: "Lenovo LEAP 2026 Finale shortlisted · SIH JSS internal selection · Convergex '24 Top 5 · BizTech '25 Top 10 · 1st Project / 2nd Poster Presentation (JSS).",
    followUps: ["Achievements", "Flagship projects"],
  },
  {
    id: "target-roles",
    keywords: ["target role", "open to", "open roles", "looking for", "internship type", "forward deployed", "job role", "roles is he open"],
    intent: "about",
    answer: "Applied AI/ML, Agentic AI, Full-Stack & Forward Deployed roles.",
    cards: [
      {
        type: "facts",
        heading: "Open roles",
        items: [
          { label: "Core", value: "Applied AI/ML · Agentic AI · Full-Stack" },
          { label: "Client-facing", value: "Forward Deployed · Solutions · Technical Product" },
          { label: "Also", value: "Research Eng · Data Science · SWE internships" },
        ],
        actions: [
          { label: "Copy email", kind: "copy_email", target: "utkarshsri1139@gmail.com" },
          { label: "Résumé PDF", kind: "resume", target: "/Utkarsh_Srivastava_Resume.pdf" },
        ],
      },
    ],
    followUps: ["Internships", "Flagship projects", "Contact"],
  },
  {
    id: "sms-spam-detector",
    keywords: ["sms spam", "sms detector", "phishing detector", "spam detector", "logistic regression", "tfidf", "joblib", "hinglish", "10500", "sms"],
    intent: "project_detail",
    answer: "AptCoder ML build · 99.20% eval acc (~10.5k msgs; manual tests saw some false positives).",
    cards: [
      {
        type: "project",
        slug: "sms-spam-detector",
        title: "SMS Spam & Phishing Detector",
        subtitle: "Applied ML · AptCoder",
        year: "Summer 2026",
        role: "AI/ML Intern",
        blurb: "TF-IDF + Logistic Regression API trained on ~10.5k real & synthetic scam texts.",
        stack: ["Python", "Scikit-learn", "TF-IDF", "Joblib", "Render"],
        statusNote: "Eval metric only; stress tests saw some false positives.",
        proofs: [
          { grade: "Measured in testing", metric: "99.20%", label: "eval accuracy" },
          { grade: "Live", metric: "0.9991", label: "ROC-AUC (eval)" },
        ],
        actions: [
          { label: "Live demo", kind: "external", target: "https://sms-spam-detector-v2.onrender.com/" },
          { label: "GitHub", kind: "external", target: "https://github.com/UtkarshSrivastava1139/sms_spam_detector_v2" },
        ],
      },
    ],
    followUps: ["AptCoder", "Flagship projects", "Tech stack"],
  },
  {
    id: "innoplan-ai",
    keywords: ["innoplan", "inno plan", "roadmap", "prd", "project planning"],
    intent: "project_detail",
    answer: "InnoPlan AI (2025): multi-agent backend turning ideas into roadmaps & PRDs.",
    followUps: ["Flagship projects", "Tech stack"],
  },
  {
    id: "smartresume-automind",
    keywords: ["smartresume", "smart resume", "automind", "auto mind", "automata", "streamlit", "gemini api"],
    intent: "project_detail",
    answer: "SmartResume AI (Python, Streamlit, Gemini) & AutoMind (Next.js, TS, Gemini automata visualiser).",
    followUps: ["Flagship projects", "Tech stack"],
  },
  {
    id: "certifications",
    keywords: ["certification", "certifications", "certificate", "deloitte", "hackerrank", "gssoc", "girlscript", "linkedin learning", "course"],
    intent: "certifications",
    answer: "Deloitte Australia sims · LinkedIn GenAI · HackerRank Python & CSS · GSSoC '24 (Extended Contributor, open-source).",
    followUps: ["Education", "Achievements", "Tech stack"],
  },
  {
    id: "languages",
    keywords: ["speak", "spoken", "english", "hindi", "bilingual", "human language"],
    intent: "languages",
    answer: "English (professional) · Hindi (native/bilingual).",
    followUps: ["Who is Utkarsh?", "Contact"],
  },
  {
    id: "nod-meta",
    keywords: ["who are you", "what are you", "how do you work", "are you ai", "chatgpt", "llm", "nod bot", "are you nod"],
    intent: "nod_meta",
    answer: "I'm Nod, a Local guide grounded in Utkarsh's CV. No external LLM or API.",
    followUps: ["Who is Utkarsh?", "Flagship projects", "GitHub stats"],
  },
];

export const FALLBACK_SUGGESTIONS = [
  "Who is Utkarsh?",
  "Flagship projects",
  "Internships",
  "Research papers",
];
