import enivaranTallImg from "../assets/enivaran-tall.webp";
import enivaranImg from "../assets/enivaran.webp";
import eventPortalCtcImg from "../assets/event-portal-ctc.webp";
import eventPortalEdcTallImg from "../assets/event-portal-edc-tall.webp";
import eventPortalEdcImg from "../assets/event-portal-edc.webp";
import eventPortalTallImg from "../assets/event-portal-tall.webp";
import aboutKeynoteImg from "../assets/life/about-keynote.webp";
import aboutMicrosoftImg from "../assets/life/about-microsoft.webp";
import convergexImg from "../assets/life/convergex.webp";
import ctaPortraitImg from "../assets/life/cta-portrait.webp";
import dumpCreativeAwardImg from "../assets/life/dump-creative-award.webp";
import edcLinkedinSpeakerImg from "../assets/life/edc-linkedin-speaker.webp";
import edcWorkshopImg from "../assets/life/edc-workshop.webp";
import hack4delhiBadgeImg from "../assets/life/hack4delhi-badge.webp";
import hackwithupImg from "../assets/life/hackwithup.webp";
import ieeeAllImg from "../assets/life/ieee-all.webp";
import ieeeOrientationImg from "../assets/life/ieee-orientation.webp";
import ieeeYesistMalaysiaImg from "../assets/life/ieee-yesist-malaysia.webp";
import introSpeakerImg from "../assets/life/intro-speaker.webp";
import newAiSummitFlagsImg from "../assets/life/new-ai-summit-flags.webp";
import newBharatMandapamSoloImg from "../assets/life/new-bharat-mandapam-solo.webp";
import newFoundersPitActionImg from "../assets/life/new-founders-pit-action.webp";
import newHack4DelhiTeamImg from "../assets/life/new-hack4delhi-team.webp";
import newHackWithUpInnoplanImg from "../assets/life/new-hackwithup-innoplan.webp";
import newIcsetiPresentImg from "../assets/life/new-icseti-present.webp";
import newIeeeBotsBuildImg from "../assets/life/new-ieee-bots-build.webp";
import newIeeeDayStageImg from "../assets/life/new-ieee-day-stage.webp";
import newIndiaInnovatesHallImg from "../assets/life/new-india-innovates-hall.webp";
import newMicrosoftTeamImg from "../assets/life/new-microsoft-team.webp";
import newNceaSsemPresentImg from "../assets/life/new-ncea-ssem-present.webp";
import newYesistPitchImg from "../assets/life/new-yesist-pitch.webp";
import researchAwardImg from "../assets/life/research-award.webp";
import profileCutoutImg from "../assets/profile-cutout.webp";
import rootsImg from "../assets/roots.webp";
import skillsyncTallImg from "../assets/skillsync-tall.webp";
import skillsyncImg from "../assets/skillsync.webp";
import automindImg from "../assets/work/automind.webp";
import cyberTraceImg from "../assets/work/cyber-trace.webp";
import hack4biharImg from "../assets/work/hack4bihar.webp";
import llmtrustImg from "../assets/work/llmtrust.webp";
import { evidence, modes, profile, projects, research, story } from "../content";
import type { EvidenceItem, HeroModeId, ProjectContent } from "../content";

export interface LiveLink {
  label: string;
  url: string;
}

export interface PortalPreviewVariant {
  id: string;
  label: string;
  domain: string;
  url: string;
  src: string;
  tall?: string;
  video?: string;
  videoStart?: number;
  alt: string;
}

export interface WorkProjectView extends ProjectContent {
  cardTitle: string;
  evidence: readonly EvidenceItem[];
  screenshot?: string;
  tallScreenshot?: string;
  videoSrc?: string;
  videoStart?: number;
  screenshotAlt?: string;
  liveLinks?: readonly LiveLink[];
  portalVariants?: readonly PortalPreviewVariant[];
}

const CARD_TITLE_OVERRIDES: Record<string, string> = {
  "e-nivaran": "e-Nivaran",
  "event-management-platform": "Event Platform",
  roots: "ROOTS",
  "skillsync-radix": "SkillSync",
  hack4bihar: "Hack4Bihar",
  "cyber-trace": "CYBER//TRACE",
  llmtrust: "LLMTrust",
  automind: "AutoMind",
};

const WORK_MEDIA: Record<
  string,
  {
    src: string;
    tall?: string;
    video?: string;
    videoStart?: number;
    alt: string;
    liveLinks?: readonly LiveLink[];
    portalVariants?: readonly PortalPreviewVariant[];
  }
> = {
  "e-nivaran": {
    src: enivaranImg,
    tall: enivaranTallImg,
    video: "/previews/enivaran.webm",
    videoStart: 0.15,
    alt: "e-Nivaran civic complaint platform interface",
  },
  "skillsync-radix": {
    src: skillsyncImg,
    tall: skillsyncTallImg,
    video: "/previews/skillsync.webm",
    videoStart: 1.95,
    alt: "SkillSync AI-powered placement intelligence platform interface",
    liveLinks: [{ label: "Open SkillSync", url: "https://skillsyncjss.vercel.app/" }],
  },
  "event-management-platform": {
    src: eventPortalEdcImg,
    tall: eventPortalEdcTallImg,
    video: "/previews/event-portal-edc.webm",
    videoStart: 0.6,
    alt: "EDC and CSE Technical Council event management portals",
    liveLinks: [
      { label: "EDC JSSUN Portal", url: "https://events.edcjssun.com/" },
      { label: "CTC JSSUN Portal", url: "https://events.ctcjssun.live/" },
    ],
    portalVariants: [
      {
        id: "edc",
        label: "EDC JSSUN",
        domain: "events.edcjssun.com",
        url: "https://events.edcjssun.com/",
        src: eventPortalEdcImg,
        tall: eventPortalEdcTallImg,
        video: "/previews/event-portal-edc.webm",
        videoStart: 0.6,
        alt: "EDC JSS University event management portal interface",
      },
      {
        id: "ctc",
        label: "CTC JSSUN",
        domain: "events.ctcjssun.live",
        url: "https://events.ctcjssun.live/",
        src: eventPortalCtcImg,
        tall: eventPortalTallImg,
        video: "/previews/event-portal.webm",
        videoStart: 1.2,
        alt: "CSE Technical Council event management portal interface",
      },
    ],
  },
  roots: {
    src: rootsImg,
    video: "/previews/roots.webm",
    videoStart: 0.6,
    alt: "ROOTS AI-powered sustainability platform interface",
    liveLinks: [{ label: "Open ROOTS", url: "https://roots4abetterearth.vercel.app/" }],
  },
  hack4bihar: {
    src: hack4biharImg,
    alt: "Hack4Bihar national hackathon platform interface",
    liveLinks: [{ label: "LinkedIn", url: "https://www.linkedin.com/company/hack4bihar/" }],
  },
  "cyber-trace": {
    src: cyberTraceImg,
    alt: "CYBER//TRACE 2026 interactive cybersecurity challenge portal",
    liveLinks: [{ label: "Open CYBER//TRACE", url: "https://cyber-trace-rac.vercel.app/" }],
  },
  llmtrust: {
    src: llmtrustImg,
    alt: "LLMTrust overview workspace showing 21 experiments, 556 saved responses, 16 models evaluated, and reliability metrics",
    liveLinks: [
      {
        label: "Explore on GitHub",
        url: "https://github.com/UtkarshSrivastava1139/llm-hallucination-benchmark",
      },
    ],
  },
  automind: {
    src: automindImg,
    alt: "AutoMind interactive automata theory platform interface",
    liveLinks: [
      { label: "Live site", url: "https://automind-eight.vercel.app" },
      { label: "Explore on GitHub", url: "https://github.com/UtkarshSrivastava1139/AutoMind" },
    ],
  },
};

export function getWorkBySlug(slug: string): WorkProjectView | undefined {
  const project = projects.find((p) => p.slug === slug);
  if (!project) return undefined;
  const media = WORK_MEDIA[project.slug];
  const projectEvidence = project.evidenceIds
    .map((id) => evidence.find((e) => e.id === id))
    .filter((e): e is EvidenceItem => Boolean(e));

  const projectWithOptionalCardTitle = project as ProjectContent & {
    cardTitle?: string;
  };

  return {
    ...project,
    cardTitle:
      projectWithOptionalCardTitle.cardTitle ??
      CARD_TITLE_OVERRIDES[project.slug] ??
      project.title,
    evidence: projectEvidence,
    screenshot: media?.src,
    tallScreenshot: media?.tall,
    videoSrc: media?.video,
    videoStart: media?.videoStart,
    screenshotAlt: media?.alt,
    liveLinks: media?.liveLinks,
    portalVariants: media?.portalVariants,
  };
}

export const ANCHOR_PROJECT_SLUGS = [
  "e-nivaran",
  "skillsync-radix",
  "event-management-platform",
  "roots",
] as const;

export const bentoProjects: readonly WorkProjectView[] = ANCHOR_PROJECT_SLUGS.map(
  (slug) => getWorkBySlug(slug),
).filter((item): item is WorkProjectView => Boolean(item));

export const INITIAL_PORTRAIT = profileCutoutImg;

export async function loadModePortrait(mode: HeroModeId): Promise<string> {
  if (mode === "builder") return profileCutoutImg;
  if (mode === "researcher") {
    const mod = await import("../assets/profile-researcher.webp");
    return mod.default;
  }
  const mod = await import("../assets/profile-leader.webp");
  return mod.default;
}

export function resolveEvidenceIds(ids: readonly string[]): readonly EvidenceItem[] {
  return ids
    .map((id) => evidence.find((item) => item.id === id))
    .filter((item): item is EvidenceItem => Boolean(item));
}

export const lifePhotos = {
  aboutMicrosoft: aboutMicrosoftImg,
  aboutKeynote: aboutKeynoteImg,
  introSpeaker: introSpeakerImg,
  edcWorkshop: edcWorkshopImg,
  convergex: convergexImg,
  hackwithup: hackwithupImg,
  ieeeAll: ieeeAllImg,
  ieeeYesistMalaysia: ieeeYesistMalaysiaImg,
  ieeeOrientation: ieeeOrientationImg,
  researchAward: researchAwardImg,
  ctaPortrait: ctaPortraitImg,
};

export const aboutMomentDeck = [
  {
    id: "microsoft",
    src: aboutMicrosoftImg,
    alt: "Utkarsh Srivastava visiting the Microsoft office",
    tag: "Industry visit",
    caption: "Microsoft office visit · building toward production AI & full-stack teams",
    objectPos: "object-top",
  },
  {
    id: "keynote",
    src: aboutKeynoteImg,
    alt: "Speaking at the JSS University Orientation and Induction Program",
    tag: "On stage",
    caption: "Addressing B.Tech first-year students at JSS University Orientation",
    objectPos: "object-top",
  },
  {
    id: "research",
    src: researchAwardImg,
    alt: "Receiving the ICSETI 2026 primary author certificate on stage",
    tag: "Published research",
    caption: "ICSETI 2026 · Primary author award for offline Edge-AI smart classrooms",
    objectPos: "object-[90%_center]",
  },
] as const;

export const photoDumpItems: readonly {
  src: string;
  alt: string;
  objectPos?: string;
}[] = [
  { src: newBharatMandapamSoloImg, alt: "Outside Bharat Mandapam by the Nataraja statue", objectPos: "object-[50%_20%]" },
  { src: ieeeYesistMalaysiaImg, alt: "Representing India at IEEE YESIST'12 2025 Grand Finale in Malaysia", objectPos: "object-top" },
  { src: newAiSummitFlagsImg, alt: "AI Impact Summit 2026 international flags", objectPos: "object-[50%_20%]" },
  { src: newIcsetiPresentImg, alt: "Presenting ICSETI 2026 Edge-AI paper", objectPos: "object-top" },
  { src: newIndiaInnovatesHallImg, alt: "India Innovates 2026 hall at Bharat Mandapam" },
  { src: newMicrosoftTeamImg, alt: "Team photo at Microsoft Office", objectPos: "object-top" },
  { src: newFoundersPitActionImg, alt: "Founder's Pit judging floor at EDC JSSUN", objectPos: "object-top" },
  { src: newNceaSsemPresentImg, alt: "Presenting MARL paper at NCEA-SSEM 2026", objectPos: "object-top" },
  { src: newIeeeBotsBuildImg, alt: "Hands-on robot building at IEEE Bot Blitz" },
  { src: newHack4DelhiTeamImg, alt: "Team building e-Nivaran at Hack4Delhi" },
  { src: newIeeeDayStageImg, alt: "Speaking on stage at IEEE Day 2025" },
  { src: newHackWithUpInnoplanImg, alt: "InnoPlan AI live on laptop at HackWithUP" },
  { src: dumpCreativeAwardImg, alt: "Creative team recognition at JSS University", objectPos: "object-top" },
  { src: edcWorkshopImg, alt: "EDC workshop session" },
  { src: researchAwardImg, alt: "ICSETI 2026 primary author certificate", objectPos: "object-[90%_center]" },
  { src: ctaPortraitImg, alt: "Speaking session portrait", objectPos: "object-[50%_42%]" },
];

export const engineeringPrinciples = [
  {
    title: "Ship before polishing abstractions",
    body: "Started building websites before first semester. I learn fastest by putting working software in front of real users.",
  },
  {
    title: "Design for what happens after launch",
    body: "Civic complaints, campus events, and live registrations taught me to care about workflows, edge cases, and reliability.",
  },
  {
    title: "Keep AI honest & measurable",
    body: "Separate deterministic logic from ML models, test real failure modes, and never claim accuracy without evidence.",
  },
  {
    title: "Build people alongside software",
    body: "Leading EDC, IEEE, and student technical cells sharpened communication, ownership, and cross-team execution.",
  },
] as const;

export const stackIndexGroups = [
  {
    label: "Full-Stack",
    items: ["TypeScript", "React", "Next.js", "Node.js", "Express.js", "FastAPI", "WebSockets", "Tailwind CSS"],
  },
  {
    label: "AI / ML & GenAI",
    items: ["Python", "PyTorch", "TensorFlow Lite", "YOLOv8", "Scikit-learn", "LLM APIs", "RAG", "AI Agents"],
  },
  {
    label: "Data & Infra",
    items: ["PostgreSQL", "MongoDB", "Supabase", "Prisma", "SQL", "C++", "Git / GitHub", "Vercel"],
  },
] as const;

export const communityRows = [
  {
    id: "edc",
    title: "EDC & Student Leadership",
    subtitle: "Vice President · Founding Technical Head",
    description:
      "Built EDC JSS University into a student execution cell running events, workshops, and live portals.",
    statIds: ["EDC-MEMBERS", "EDC-EVENTS", "EDC-MENTORED"] as const,
    photos: [
      { src: edcLinkedinSpeakerImg, alt: "Leading an EDC LinkedIn workshop session on stage" },
      { src: convergexImg, alt: "Team presenting at Convergex Hackathon" },
      { src: hackwithupImg, alt: "HackWithUP National Hackathon Grand Finale" },
    ],
  },
  {
    id: "ieee",
    title: "IEEE & Research Community",
    subtitle: "Webmaster · IEEEXtreme Ambassador Co-Lead · RAC Coordinator",
    description:
      "Maintain branch web operations, co-lead UP student ambassadors, and ran R² Cohort 2026.",
    statIds: ["IEEE-EVENTS", "IEX-AMBASSADORS", "R2-COHORT"] as const,
    photos: [
      { src: ieeeAllImg, alt: "IEEE JSS University Student Branch team" },
      { src: newYesistPitchImg, alt: "Pitching ROOTS live at the IEEE YESIST'12 Grand Finale in Malaysia" },
      { src: newIeeeDayStageImg, alt: "Speaking on stage at IEEE Day 2025" },
    ],
  },
] as const;

export const resumeExperience = [
  {
    organisation: "AptCoder",
    title: "AI/ML Intern",
    period: "Jun 2026 – Jul 2026",
    highlights: [
      "Built and deployed an SMS spam and phishing detector (Python, Scikit-learn, Logistic Regression, Joblib) with a REST API on Render.",
      "Curated ~10,500 messages and a TF-IDF pipeline; project showcase reported 99.20% accuracy, 99.12% precision, and 98.41% recall.",
    ],
  },
  {
    organisation: "StarkSeek",
    title: "Software Engineering Intern",
    period: "Dec 2024 – Oct 2025 · Remote",
    highlights: [
      "Owned the website revamp frontend, refactoring React/Next.js into reusable components and integrating with the Django backend.",
      "Core technical contributor for Hack4Bihar, owning registration workflows across 25,000+ visits and 5,000+ registrations.",
    ],
  },
  {
    organisation: "Gaurav Go Technologies",
    title: "Game Development Intern",
    period: "Jun – Jul 2025 · Remote",
    highlights: [
      "Completed hands-on Unreal Engine 5 and C++ gameplay programming across two team-developed games.",
    ],
  },
] as const;

export const projectCardMeta: Record<
  string,
  { stack: readonly string[]; blurb: string }
> = {
  "e-nivaran": {
    stack: ["Next.js", "TypeScript", "Node.js", "MongoDB"],
    blurb:
      "Citizen complaint submission, tracking, and deterministic municipal routing APIs (92% accuracy in testing; exhibited at Bharat Mandapam).",
  },
  "skillsync-radix": {
    stack: ["Python", "FastAPI", "LangGraph", "React", "TypeScript", "Supabase", "PostgreSQL"],
    blurb:
      "LangGraph agentic company-research workflow producing 163-parameter intelligence dossiers across 22 categories, plus owner-scoped Profile Builder APIs.",
  },
  roots: {
    stack: ["Next.js", "Flask", "YOLOv8", "Gemini API", "Scikit-learn"],
    blurb:
      "Custom fine-tuned YOLOv8 pipeline recognizing eco-activities with LLM-assisted context and formula-based carbon scoring.",
  },
  "event-management-platform": {
    stack: ["React", "TypeScript", "Node.js", "Express", "PostgreSQL", "Prisma", "WebSockets", "Supabase"],
    blurb:
      "Shared-codebase event operations platform with RBAC, self-service workflows, and a real-time WebSocket auction deployed for both EDC and CTC JSSUN.",
  },
};

export const tickerRows = {
  top: [
    "Applied AI",
    "Agentic Workflows",
    "Full-Stack Platforms",
    "WebSockets & Real-Time",
    "Edge-AI Research",
    "RAG Systems",
    
  ] as const,
  bottom: [
    "Technical Leadership",
    "Event Infrastructure",
    "Research Mentorship",
    "Systems Thinking",
    "Scrum & Integration",
    "Student Communities",
  ] as const,
};

export const featuredAwardIndices = [0, 1, 2, 3, 4, 11] as const;

export const featuredAchievements = [
  {
    id: "yesist-2025",
    rank: "Global Finalist",
    scale: "of 3,000+ teams",
    title: "IEEE YESIST'12 2025",
    detail: "Top 30 · represented India in Malaysia",
    src: ieeeYesistMalaysiaImg,
    alt: "Representing India at IEEE YESIST'12 2025 Grand Finale in Malaysia",
    to: "/work/roots",
    objectPos: "object-top",
  },
  {
    id: "icseti-2026",
    rank: "Primary Author",
    scale: "IEEE Xplore",
    title: "ICSETI 2026 Paper",
    detail: "Offline Edge-AI architecture for rural classrooms",
    src: researchAwardImg,
    alt: "Receiving primary author award at ICSETI 2026",
    href: "https://ieeexplore.ieee.org/document/11636417/",
    objectPos: "object-center",
  },
  {
    id: "hack4delhi-2026",
    rank: "National Finalist",
    scale: "of 1,500+ teams",
    title: "Hack4Delhi 2026",
    detail: "Top 30 · e-Nivaran at Bharat Mandapam",
    src: hack4delhiBadgeImg,
    alt: "Hack4Delhi participant badge for Team Syntax Spark at Civic Centre, New Delhi",
    to: "/work/e-nivaran",
    objectPos: "object-center",
  },
] as const;

export const honorRoll: readonly {
  rank: string;
  event: string;
  detail: string;
  to?: string;
}[] = [
  {
    rank: "Finalist",
    event: "HackWithUP 2025",
    detail: "Grand Finalist · National Agentic AI Hackathon",
  },
  {
    rank: "Top 10%",
    event: "IEEEXtreme 19.0",
    detail: "Global rank among 19,000+ participants",
  },
  {
    rank: "5th",
    event: "RADIX Talent Match",
    detail: "100+ teams · Talencia Global (SkillSync)",
    to: "/work/skillsync-radix",
  },
  {
    rank: "Semifinalist",
    event: "Flipkart GRiD 8.0",
    detail: "National engineering competition",
  },
  {
    rank: "Shortlisted",
    event: "Lenovo LEAP 2026",
    detail: "Grand Finale shortlist",
  },
  {
    rank: "Top 5",
    event: "Convergex Hackathon 2024",
    detail: "Finalist team placement",
  },
  {
    rank: "Top 10",
    event: "BizTech Ideathon 2025",
    detail: "NDIM New Delhi",
  },
  {
    rank: "1st Prize",
    event: "Project Presentation",
    detail: "JSS University, Noida",
  },
  {
    rank: "2nd Prize",
    event: "Poster Presentation",
    detail: "JSS University, Noida",
  },
  {
    rank: "Selected",
    event: "Smart India Hackathon",
    detail: "Internal-round selection at JSS University",
  },
];

const [wordmarkFirst = profile.name, ...restName] = profile.name.split(" ");

export const v3Config = {
  wordmarkFirst: wordmarkFirst.toUpperCase(),
  wordmarkLast: restName.join(" "),
  portraitCutout: profileCutoutImg,
  portraitAlt: `Cut-out portrait of ${profile.name}`,
  resumeUrl: profile.resume.value,
  navLinks: [
    { label: "Work", to: "/work" },
    { label: "About", to: "/about" },
    { label: "Life", to: "/life" },
    { label: "Contact", to: "/contact" },
  ] as const,
  marqueeItems: [
    "Applied AI",
    "Agentic Systems",
    "Full-Stack Platforms",
    "RAG Pipelines",
    "MERN/Next.js Stack",
    "Event Infrastructure",
    "FastAPI & Node.js",
    "Research",
    "Community & Mentoring",
    "10x Hackathon Finalist"
  ] as const,
};

export const heroModeSubtitles: Record<HeroModeId, string> = {
  builder: "Hackathons & products",
  researcher: "Papers & diagnostics",
  leader: "Orgs & mentoring",
};

export const heroRoleLabels: Record<HeroModeId, string> = {
  builder: "AI & Full-Stack Builder",
  researcher: "Undergraduate Researcher",
  leader: "Community & Organiser",
};

export interface HeroCardRow {
  id: string;
  tag: string;
  label: string;
  metric: string;
}

export const heroCardRows: Record<HeroModeId, readonly HeroCardRow[]> = {
  builder: [
    {
      id: "builder-projects",
      tag: "Shipped",
      label: "Projects built & shipped",
      metric: "15+",
    },
    {
      id: "builder-yesist",
      tag: "Malaysia",
      label: "Represented India · YESIST'12",
      metric: "Top 30 / 3,000+",
    },
    {
      id: "builder-delhi",
      tag: "Delhi Govt",
      label: "Bharat Mandapam · Hack4Delhi",
      metric: "Top 30 / 1,500+",
    },
  ],
  researcher: [
    {
      id: "researcher-count",
      tag: "Papers",
      label: "IEEE conference papers",
      metric: "2 papers",
    },
    {
      id: "researcher-icseti",
      tag: "Published",
      label: "ICSETI 2026 · Primary Author",
      metric: "IEEE Xplore",
    },
    {
      id: "researcher-marl",
      tag: "Presented",
      label: "NCEA-SSEM 2026 · Co-Author",
      metric: "Accepted",
    },
  ],
  leader: [
    {
      id: "community-edc",
      tag: "EDC JSSUN",
      label: "Vice President",
      metric: "120+ members",
    },
    {
      id: "community-ieee",
      tag: "IEEE UP",
      label: "Section Co-Lead",
      metric: "50+ ambassadors",
    },
    {
      id: "community-mentoring",
      tag: "Mentoring",
      label: "5+ sessions conducted",
      metric: "250+ mentored",
    },
  ],
};

export const communityStatLabels: Record<string, string> = {
  "EDC-MEMBERS": "120+ members",
  "EDC-EVENTS": "15+ events",
  "EDC-MENTORED": "~250+ mentored",
  "IEEE-EVENTS": "25+ events",
  "IEX-AMBASSADORS": "50+ ambassadors",
  "R2-COHORT": "~30 students",
};

export { evidence, modes, profile, projects, research, story };
