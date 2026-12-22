import { evidence, profile, projects, research } from "../../content";
import githubSnapshot from "../../data/githubSnapshot.json";
import {
  CURATED_ANSWERS,
  ENTITY_ALIASES,
  FALLBACK_SUGGESTIONS,
  SYNONYMS,
} from "../../data/nodPrompts";
import type {
  NodAction,
  NodConversationContext,
  NodEngineResponse,
  NodIntent,
  NodProofChip,
  NodRichCard,
} from "../../types/nod";

const STOPWORDS = new Set([
  "a", "an", "the", "is", "are", "was", "were", "be", "to", "of", "in", "on",
  "for", "at", "by", "with", "about", "me", "my", "you", "your", "he", "his",
  "him", "tell", "show", "give", "can", "could", "would", "do", "does", "did",
  "what", "whats", "which", "who", "where", "how", "any", "some", "and", "or",
  "please", "utkarsh", "srivastava", "info", "information",
]);

const PROJECT_SLUGS = projects.map((p) => p.slug);

const PROJECT_LIVE_URLS: Record<string, { label: string; url: string }[]> = {
  "event-management-platform": [
    { label: "EDC portal", url: "https://events.edcjssun.com/" },
    { label: "CTC portal", url: "https://events.ctcjssun.live/" },
  ],
  roots: [{ label: "Live site", url: "https://roots4abetterearth.vercel.app/" }],
  "skillsync-radix": [{ label: "Live site", url: "https://www.skillsyncjss.vercel.app/" }],
};

const SHORT_EXP_HIGHLIGHTS: Record<string, string[]> = {
  aptcoder: [
    "Built SMS Spam Detector (Scikit-learn, TF-IDF, REST API on Render).",
    "99.20% eval acc (~10.5k msgs; manual tests saw some false positives).",
  ],
  starkseek: [
    "Frontend revamp, shared components & Django integration.",
    "Core tech contributor for Hack4Bihar (25k+ visits, 5k+ regs).",
  ],
  gaurav: [
    "UE5 + C++/Blueprint training; built 2 team games.",
    "Stealth AI patrol/pursuit & Red Light, Green Light mechanics.",
  ],
};

/** Exact guaranteed lookup table for every clickable chip & suggested question. */
type ExactRoute =
  | { kind: "project"; slug: string }
  | { kind: "experience"; org?: string }
  | { kind: "research"; slug?: string }
  | { kind: "curated"; id: string }
  | { kind: "category"; cat: "about" | "projects" | "skills" | "github" | "education" | "contact" | "resume" | "awards" | "leadership" };

const EXACT_ROUTES: Record<string, ExactRoute> = {
  // About tab
  "who is utkarsh": { kind: "category", cat: "about" },
  "what roles is he open to": { kind: "curated", id: "target-roles" },
  "open roles": { kind: "curated", id: "target-roles" },
  "where does he study and what is his cgpa": { kind: "category", cat: "education" },
  "education": { kind: "category", cat: "education" },
  "how can i contact him or get his résumé": { kind: "category", cat: "contact" },
  "how can i contact him or get his resume": { kind: "category", cat: "contact" },
  "contact": { kind: "category", cat: "contact" },
  // Projects tab
  "show flagship projects": { kind: "category", cat: "projects" },
  "flagship projects": { kind: "category", cat: "projects" },
  "tell me about e-nivaran": { kind: "project", slug: "e-nivaran" },
  "e-nivaran": { kind: "project", slug: "e-nivaran" },
  "what is skillsync / radix": { kind: "project", slug: "skillsync-radix" },
  "skillsync": { kind: "project", slug: "skillsync-radix" },
  "how does roots work": { kind: "project", slug: "roots" },
  "roots": { kind: "project", slug: "roots" },
  "show the edc & ctc event platform": { kind: "project", slug: "event-management-platform" },
  "event platform": { kind: "project", slug: "event-management-platform" },
  "cyber//trace": { kind: "project", slug: "cyber-trace" },
  // Skills tab
  "what is his tech stack": { kind: "category", cat: "skills" },
  "tech stack": { kind: "category", cat: "skills" },
  "show his github stats": { kind: "category", cat: "github" },
  "github stats": { kind: "category", cat: "github" },
  "what ai and genai tools does he use": { kind: "curated", id: "skills-ai" },
  "ai / ml tools": { kind: "curated", id: "skills-ai" },
  "does he do backend and databases": { kind: "curated", id: "skills-db" },
  "databases": { kind: "curated", id: "skills-db" },
  // Experience tab
  "show his internships": { kind: "experience" },
  "internships": { kind: "experience" },
  "what did he build at aptcoder": { kind: "experience", org: "aptcoder" },
  "aptcoder": { kind: "experience", org: "aptcoder" },
  "what was his role at starkseek": { kind: "experience", org: "starkseek" },
  "starkseek": { kind: "experience", org: "starkseek" },
  "tell me about gaurav go technologies": { kind: "experience", org: "gaurav" },
  // Research tab
  "show his research papers": { kind: "research" },
  "research papers": { kind: "research" },
  "tell me about the published ieee paper": { kind: "research", slug: "edge-ai-smart-classrooms" },
  "is the satellite marl paper published": { kind: "research", slug: "satellite-swarm-marl" },
  "is marl published": { kind: "research", slug: "satellite-swarm-marl" },
  // Leadership tab
  "show his leadership roles": { kind: "category", cat: "leadership" },
  "leadership": { kind: "category", cat: "leadership" },
  "what are his top achievements": { kind: "category", cat: "awards" },
  "achievements": { kind: "category", cat: "awards" },
  "tell me about edc and cse tech council": { kind: "category", cat: "leadership" },
  "what certifications and languages does he have": { kind: "curated", id: "certifications" },
  "certifications": { kind: "curated", id: "certifications" },
};

export const INITIAL_NOD_CONTEXT: NodConversationContext = {
  lastTopic: null,
  lastEntitySlug: null,
  lastIntent: null,
  lastProjectCursor: -1,
  turnCount: 0,
};

let seq = 0;
function nextId(prefix = "nod"): string {
  seq += 1;
  return `${prefix}-${Date.now().toString(36)}-${seq}`;
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Strict word/phrase boundary matcher so "orm" NEVER matches "platform". */
function hasTerm(text: string, term: string): boolean {
  const escaped = escapeRegex(term);
  const re = new RegExp(`(^|[\\s,.;:!?()'"&/-])${escaped}($|[\\s,.;:!?()'"&/-])`, "i");
  return re.test(text);
}

/** Lowercase, strip extraneous punctuation, remove stopwords, and lightly stem plurals. */
function normalize(raw: string): { clean: string; exactKey: string; tokens: string[] } {
  const clean = raw
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9/.+&-\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const exactKey = clean.replace(/[?.!,;:]+$/g, "").trim();

  const rawTokens = clean.split(" ").filter(Boolean);
  const tokens = rawTokens
    .filter((t) => !STOPWORDS.has(t))
    .map((t) => (t.length > 4 && t.endsWith("s") && !t.endsWith("ss") ? t.slice(0, -1) : t));

  return { clean, exactKey, tokens };
}

/** Bounded Levenshtein distance strictly for typos on longer entity names. */
function editDistance(a: string, b: string): number {
  if (Math.abs(a.length - b.length) > 2) return 3;
  const dp: number[] = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const temp = dp[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
      prev = temp;
    }
  }
  return dp[b.length];
}

function matchEntity(clean: string, tokens: string[]): { slug: string; score: number } | null {
  let best: { slug: string; score: number } | null = null;
  for (const [slug, aliases] of Object.entries(ENTITY_ALIASES)) {
    let score = 0;
    for (const alias of aliases) {
      if (hasTerm(clean, alias)) {
        score = Math.max(score, alias.includes(" ") ? 8 : 6);
        continue;
      }
      // Fuzzy typo check strictly for single-word proper nouns >= 5 chars
      if (!alias.includes(" ") && alias.length >= 5) {
        for (const tok of tokens) {
          if (tok.length >= 5 && editDistance(tok, alias) <= 1) {
            score = Math.max(score, 5);
          } else if (tok.length >= 7 && alias.length >= 7 && editDistance(tok, alias) <= 2) {
            score = Math.max(score, 4);
          }
        }
      }
    }
    if (score > 0 && (!best || score > best.score)) {
      best = { slug, score };
    }
  }
  return best;
}

function scoreSynonymGroup(group: string, clean: string, tokens: string[]): number {
  const words = SYNONYMS[group] ?? [];
  let hits = 0;
  for (const w of words) {
    if (w.includes(" ")) {
      if (hasTerm(clean, w)) hits += 2;
    } else if (hasTerm(clean, w) || tokens.includes(w)) {
      hits += 1;
    }
  }
  return hits;
}

function proofsForIds(ids: readonly string[]): NodProofChip[] {
  return ids
    .map((id) => evidence.find((e) => e.id === id))
    .filter((e): e is NonNullable<typeof e> => Boolean(e))
    .slice(0, 3)
    .map((e) => ({
      grade: e.grade,
      metric: e.metric,
      label: e.label,
      qualifier: e.qualifier,
    }));
}

function buildProjectCard(slug: string): NodRichCard | null {
  const proj = projects.find((p) => p.slug === slug);
  if (!proj) return null;

  const actions: NodAction[] = [
    { label: "Open case study", kind: "route", target: `/work/${proj.slug}` },
  ];
  const extras = PROJECT_LIVE_URLS[proj.slug];
  if (extras) {
    for (const ex of extras) {
      actions.push({ label: ex.label, kind: "external", target: ex.url });
    }
  } else if (proj.liveUrl) {
    actions.push({ label: "Live site", kind: "external", target: proj.liveUrl });
  }
  if (proj.repoUrl) {
    actions.push({ label: "GitHub", kind: "external", target: proj.repoUrl });
  }

  return {
    type: "project",
    slug: proj.slug,
    title: proj.title,
    subtitle: proj.subtitle,
    year: proj.year,
    role: proj.role,
    blurb: proj.cardBlurb,
    stack: proj.stack,
    recognition: proj.recognition,
    statusNote: proj.statusNote,
    proofs: proofsForIds(proj.cardProofIds),
    actions,
  };
}

function buildResearchCards(filterSlug?: string): NodRichCard[] {
  const list = filterSlug
    ? research.filter((r) => r.slug === filterSlug)
    : research;
  return list.map((r) => {
    const actions: NodAction[] = [];
    if (r.ieeeUrl) {
      actions.push({ label: "IEEE Xplore", kind: "external", target: r.ieeeUrl });
    }
    if (r.doi) {
      actions.push({ label: "DOI link", kind: "external", target: r.doi });
    }
    return {
      type: "research",
      title: r.title,
      role: r.role,
      venue: r.venue,
      status: r.status,
      summary: r.summary.slice(0, 1),
      note:
        r.slug === "satellite-swarm-marl"
          ? "Accepted and presented, not published."
          : undefined,
      actions: actions.length ? actions : undefined,
    };
  });
}

function buildExperienceCards(orgFilter?: string): NodRichCard[] {
  const list = orgFilter
    ? profile.experience.filter((e) =>
        e.organisation.toLowerCase().includes(orgFilter.toLowerCase()),
      )
    : profile.experience;

  return list.map((e) => {
    const low = e.organisation.toLowerCase();
    const isApt = low.includes("aptcoder");
    const shortKey = isApt ? "aptcoder" : low.includes("starkseek") ? "starkseek" : "gaurav";
    return {
      type: "experience",
      organisation: e.organisation,
      title: e.title,
      period: e.period.split(" · ")[0],
      highlights: SHORT_EXP_HIGHLIGHTS[shortKey] ?? e.highlights.slice(0, 2),
      actions: isApt
        ? [
            { label: "Live demo", kind: "external", target: "https://sms-spam-detector-v2.onrender.com/" },
            { label: "GitHub", kind: "external", target: "https://github.com/UtkarshSrivastava1139/sms_spam_detector_v2" },
          ]
        : undefined,
    };
  });
}

function buildGithubCard(): NodRichCard {
  return {
    type: "github",
    username: githubSnapshot.username,
    profileUrl: githubSnapshot.profileUrl,
    totalLastYear: githubSnapshot.totalLastYear,
    repoCount: githubSnapshot.repoCount,
    activeDays: githubSnapshot.activeDays,
    longestStreak: githubSnapshot.longestStreak,
    languages: githubSnapshot.languages.slice(0, 5).map((l) => ({
      name: l.name,
      percent: l.percent,
    })),
  };
}

function buildContactCard(): NodRichCard {
  return {
    type: "actions",
    heading: "Reach Utkarsh",
    description: `${profile.location.value} · Open to Full-Stack, Applied AI/ML & Forward Deployed roles.`,
    actions: [
      { label: "Copy email", kind: "copy_email", target: profile.email.value },
      { label: "Résumé PDF", kind: "resume", target: profile.resume.value },
      { label: "LinkedIn", kind: "external", target: profile.linkedin.value },
      { label: "GitHub", kind: "external", target: profile.github.value },
      { label: "Contact page", kind: "route", target: "/contact" },
    ],
  };
}

function makeResponse(
  intent: NodIntent,
  confidence: number,
  text: string,
  context: NodConversationContext,
  opts: {
    cards?: NodRichCard[];
    actions?: NodAction[];
    followUps?: string[];
    topic?: NodConversationContext["lastTopic"];
    slug?: string | null;
    projectCursor?: number;
  } = {},
): NodEngineResponse {
  return {
    id: nextId("resp"),
    intent,
    confidence,
    text,
    cards: opts.cards,
    actions: opts.actions,
    followUps: opts.followUps ?? FALLBACK_SUGGESTIONS.slice(0, 3),
    nextContext: {
      lastTopic: opts.topic ?? context.lastTopic,
      lastEntitySlug: opts.slug !== undefined ? opts.slug : context.lastEntitySlug,
      lastIntent: intent,
      lastProjectCursor:
        opts.projectCursor !== undefined
          ? opts.projectCursor
          : context.lastProjectCursor,
      turnCount: context.turnCount + 1,
    },
  };
}

function respondProject(
  slug: string,
  context: NodConversationContext,
  subIntent?: "role" | "stack" | "links" | "metrics",
): NodEngineResponse {
  const proj = projects.find((p) => p.slug === slug)!;
  const idx = PROJECT_SLUGS.indexOf(proj.slug);
  const card = buildProjectCard(proj.slug);

  const text =
    subIntent === "role"
      ? `${proj.title}: ${proj.role}.`
      : subIntent === "stack"
        ? proj.stack.length
          ? `${proj.title}: ${proj.stack.join(" · ")}.`
          : `No stack list saved for ${proj.title}.`
        : subIntent === "links"
          ? `Links for ${proj.title}:`
          : `${proj.title}`;

  const cardOverride =
    card && card.type === "project" && (subIntent === "role" || subIntent === "stack" || subIntent === "links")
      ? ({ ...card, proofs: [], statusNote: undefined } as NodRichCard)
      : card;

  return makeResponse(
    subIntent === "role"
      ? "project_role"
      : subIntent === "stack"
        ? "project_stack"
        : subIntent === "links"
          ? "project_links"
          : subIntent === "metrics"
            ? "project_metrics"
            : "project_detail",
    0.98,
    text,
    context,
    {
      cards: cardOverride ? [cardOverride] : undefined,
      topic: "projects",
      slug: proj.slug,
      projectCursor: idx,
      followUps: ["Stack?", "Role?", "Next project"],
    },
  );
}

function respondCategory(
  cat: "about" | "projects" | "skills" | "github" | "education" | "contact" | "resume" | "awards" | "leadership",
  prevContext: NodConversationContext,
): NodEngineResponse {
  switch (cat) {
    case "about":
      return makeResponse(
        "about",
        0.95,
        `Full-Stack & AI/ML dev in ${profile.location.value}. B.Tech CSE (Data Science) Student (Pre Final Year).`,
        prevContext,
        {
          cards: [
            {
              type: "actions",
              heading: "Quick links",
              actions: [
                { label: "About page", kind: "route", target: "/about" },
                { label: "Résumé PDF", kind: "resume", target: profile.resume.value },
                { label: "Copy email", kind: "copy_email", target: profile.email.value },
              ],
            },
          ],
          topic: "about",
          slug: null,
          followUps: ["Flagship projects", "Internships", "Open roles"],
        },
      );
    case "resume":
      return makeResponse("resume", 0.96, "Latest one-page résumé & contact:", prevContext, {
        cards: [buildContactCard()],
        topic: "about",
        followUps: ["Flagship projects", "Internships", "Open roles"],
      });
    case "contact":
      return makeResponse("contact", 0.96, `${profile.email.value} · ${profile.location.value}`, prevContext, {
        cards: [buildContactCard()],
        topic: "about",
        followUps: ["Open roles", "Flagship projects"],
      });
    case "github":
      return makeResponse(
        "github",
        0.96,
        `${githubSnapshot.totalLastYear.toLocaleString()} commits (12 mo) · ${githubSnapshot.repoCount} repos.`,
        prevContext,
        {
          cards: [buildGithubCard()],
          actions: [
            { label: "Jump to Commit pulse", kind: "scroll", target: "#commit-pulse" },
            { label: "Open GitHub", kind: "external", target: githubSnapshot.profileUrl },
          ],
          topic: "skills",
          followUps: ["Tech stack", "Flagship projects"],
        },
      );
    case "education":
      return makeResponse(
        "education",
        0.96,
        "B.Tech CSE (Data Science), JSS University, Noida (2024-2028).",
        prevContext,
        {
          cards: [
            {
              type: "facts",
              heading: "Education",
              items: [
                { label: "Degree", value: "JSS University, Noida · 2024-28" },
                { label: "CGPA", value: profile.cgpa.value },
                { label: "Enrichment", value: "Summer Analytics 2026 · IIT Guwahati" },
              ],
            },
          ],
          topic: "about",
          followUps: ["Research papers", "Internships", "Tech stack"],
        },
      );
    case "awards":
      return makeResponse(
        "awards",
        0.94,
        "Top verified highlights (team results noted):",
        prevContext,
        {
          cards: [
            {
              type: "facts",
              heading: "Achievements",
              items: [
                { label: "YESIST'12 2025", value: "Top 30 / 3,000+ (Malaysia)" },
                { label: "Hack4Delhi 2026", value: "Top 30 / 1,500+ (Bharat Mandapam)" },
                { label: "RADIX Hackathon", value: "5th / 100+ teams (SkillSync)" },
                { label: "IEEEXtreme 19.0", value: "Top 10% globally (19k+)" },
                { label: "Flipkart GRiD 8.0", value: "National Semifinalist" },
              ],
              actions: [{ label: "See all work", kind: "route", target: "/work" }],
            },
          ],
          topic: "leadership",
          followUps: ["ROOTS", "e-Nivaran", "Leadership"],
        },
      );
    case "leadership":
      return makeResponse(
        "leadership",
        0.95,
        "Key campus & IEEE leadership:",
        prevContext,
        {
          cards: [
            {
              type: "facts",
              heading: "Leadership",
              items: [
                { label: "EDC JSSUN", value: "VP · 120+ members, 15+ events" },
                { label: "CSE Tech Council & RAC", value: "Founding Coordinator · R² Cohort" },
                { label: "IEEE JSSUN", value: "Webmaster & ExCom · 25+ events" },
                { label: "IEEEXtreme 20.0 UP", value: "Ambassador Co-Lead · 50+ leads" },
              ],
            },
          ],
          topic: "leadership",
          followUps: ["Achievements", "Event Platform", "Who is Utkarsh?"],
        },
      );
    case "skills":
      return makeResponse("skills", 0.95, "Core hands-on stack:", prevContext, {
        cards: [
          {
            type: "skills",
            groups: profile.skills.map((s) => ({
              category: s.category,
              items: s.items,
            })),
          },
        ],
        topic: "skills",
        followUps: ["GitHub stats", "Flagship projects", "AptCoder"],
      });
    case "projects": {
      const flagship = ["e-nivaran", "skillsync-radix", "roots", "event-management-platform"];
      return makeResponse(
        "projects_list",
        0.95,
        "4 flagship builds. Tap any or ask stack/role:",
        prevContext,
        {
          cards: flagship
            .map((s) => buildProjectCard(s))
            .filter((c): c is NodRichCard => Boolean(c))
            .map((c) =>
              c.type === "project" ? { ...c, proofs: [], statusNote: undefined } : c,
            ),
          actions: [{ label: "Browse all work", kind: "route", target: "/work" }],
          topic: "projects",
          slug: null,
          projectCursor: 0,
          followUps: ["e-Nivaran", "SkillSync", "Next project"],
        },
      );
    }
  }
}

function respondResearch(slug: string | undefined, prevContext: NodConversationContext): NodEngineResponse {
  if (slug === "satellite-swarm-marl") {
    return makeResponse(
      "research",
      0.98,
      "No. Accepted and presented at NCEA-SSEM 2026 (AI/ML Track), not yet established as published.",
      prevContext,
      {
        cards: buildResearchCards(slug),
        topic: "research",
        slug,
        followUps: ["Research papers", "Flagship projects", "Achievements"],
      },
    );
  }
  if (slug === "edge-ai-smart-classrooms") {
    return makeResponse(
      "research",
      0.98,
      "Published on IEEE Xplore (ICSETI 2026): Primary Author, offline Edge-AI classroom architecture (~US$300/room).",
      prevContext,
      {
        cards: buildResearchCards(slug),
        topic: "research",
        slug,
        followUps: ["Is MARL published?", "Flagship projects", "Achievements"],
      },
    );
  }
  return makeResponse(
    "research",
    0.95,
    "1 published IEEE paper · 1 accepted & presented.",
    prevContext,
    {
      cards: buildResearchCards(),
      topic: "research",
      slug: research[0].slug,
      followUps: ["Is MARL published?", "Flagship projects", "Achievements"],
    },
  );
}

function respondExperience(org: string | undefined, prevContext: NodConversationContext): NodEngineResponse {
  if (org) {
    const exp = profile.experience.find((e) =>
      e.organisation.toLowerCase().includes(org.toLowerCase()),
    );
    return makeResponse(
      "experience",
      0.97,
      exp ? `${exp.organisation} (${exp.title}).` : "Internship record:",
      prevContext,
      {
        cards: buildExperienceCards(org),
        topic: "experience",
        slug: org,
        followUps: ["Internships", "Flagship projects", "Tech stack"],
      },
    );
  }
  return makeResponse(
    "experience",
    0.95,
    "3 internships · AI/ML, Full-stack & Game Development (C++).",
    prevContext,
    {
      cards: buildExperienceCards(),
      topic: "experience",
      followUps: ["AptCoder", "Flagship projects", "Contact"],
    },
  );
}

/**
 * Deterministic, client-side knowledge engine grounded directly in src/content/.
 * Priority: exact chip routes -> greetings -> next-project -> strict entity match
 * -> highest-scoring curated answer -> context follow-up -> category score -> fallback.
 */
export async function askNod(
  rawQuery: string,
  prevContext: NodConversationContext = INITIAL_NOD_CONTEXT,
): Promise<NodEngineResponse> {
  const { clean, exactKey, tokens } = normalize(rawQuery);

  if (!clean) {
    return makeResponse(
      "greeting",
      1,
      "Pick a topic above or ask about a project, skill, internship, or paper.",
      prevContext,
      { followUps: ["Flagship projects", "Tech stack", "Research papers"] },
    );
  }

  // 1. Exact guaranteed lookup for every UI button, suggested question & follow-up chip
  const exact = EXACT_ROUTES[exactKey];
  if (exact) {
    if (exact.kind === "project") return respondProject(exact.slug, prevContext);
    if (exact.kind === "experience") return respondExperience(exact.org, prevContext);
    if (exact.kind === "research") return respondResearch(exact.slug, prevContext);
    if (exact.kind === "category") return respondCategory(exact.cat, prevContext);
    const curated = CURATED_ANSWERS.find((c) => c.id === exact.id);
    if (curated) {
      return makeResponse(curated.intent ?? "about", 0.99, curated.answer, prevContext, {
        cards: curated.cards,
        actions: curated.actions,
        followUps: curated.followUps ?? FALLBACK_SUGGESTIONS.slice(0, 3),
      });
    }
  }

  // 2. Short greeting
  if (/^(hi|hey|hello|yo|hola|sup|namaste)\b/.test(clean) && tokens.length <= 2) {
    return makeResponse(
      "greeting",
      1,
      "Hey! I'm Nod. Ask about Utkarsh's projects, internships, papers, or stack.",
      prevContext,
      { followUps: ["Flagship projects", "Internships", "Who is Utkarsh?"] },
    );
  }

  // 3. Context-aware "next / another project" follow-up
  const asksNext = scoreSynonymGroup("next", clean, tokens) > 0;
  if (asksNext && (prevContext.lastTopic === "projects" || hasTerm(clean, "project"))) {
    const nextCursor = (prevContext.lastProjectCursor + 1) % PROJECT_SLUGS.length;
    const slug = PROJECT_SLUGS[nextCursor];
    return respondProject(slug, prevContext);
  }

  // Explicit disambiguation: "CTC and EDC event portal" -> Event Management Platform
  const mentionsEdc = hasTerm(clean, "edc");
  const mentionsCtc = hasTerm(clean, "ctc");
  const mentionsPortal =
    hasTerm(clean, "portal") ||
    hasTerm(clean, "platform") ||
    hasTerm(clean, "event") ||
    hasTerm(clean, "events") ||
    hasTerm(clean, "auction") ||
    hasTerm(clean, "websocket");
  if ((mentionsEdc || mentionsCtc) && mentionsPortal) {
    return respondProject("event-management-platform", prevContext);
  }

  // 4. Direct entity match (strict word boundaries + safe typo tolerance)
  const entity = matchEntity(clean, tokens);
  const asksRole = scoreSynonymGroup("role", clean, tokens) > 0;
  const asksStack = scoreSynonymGroup("stack", clean, tokens) > 0 && !hasTerm(clean, "tech stack");
  const asksLinks = scoreSynonymGroup("links", clean, tokens) > 0;
  const asksMetrics = scoreSynonymGroup("metrics", clean, tokens) > 0;
  const asksMore = scoreSynonymGroup("more", clean, tokens) > 0;

  if (entity && entity.score >= 4) {
    const slug = entity.slug;
    if (PROJECT_SLUGS.includes(slug)) {
      return respondProject(
        slug,
        prevContext,
        asksRole ? "role" : asksStack ? "stack" : asksLinks ? "links" : asksMetrics ? "metrics" : undefined,
      );
    }
    if (slug === "aptcoder" || slug === "starkseek" || slug === "gaurav-go") {
      return respondExperience(slug === "gaurav-go" ? "gaurav" : slug, prevContext);
    }
    if (slug === "edge-ai-smart-classrooms" || slug === "satellite-swarm-marl") {
      return respondResearch(slug, prevContext);
    }
  }

  // 5. Highest-scoring curated answer (strict word boundaries, pick BEST not FIRST)
  let bestCurated: { item: (typeof CURATED_ANSWERS)[number]; score: number } | null = null;
  for (const item of CURATED_ANSWERS) {
    let score = 0;
    for (const kw of item.keywords) {
      if (hasTerm(clean, kw)) {
        score += kw.includes(" ") ? 5 : 3;
      }
    }
    if (score >= 3 && (!bestCurated || score > bestCurated.score)) {
      bestCurated = { item, score };
    }
  }
  if (bestCurated) {
    const { item } = bestCurated;
    return makeResponse(item.intent ?? "about", 0.93, item.answer, prevContext, {
      cards: item.cards,
      actions: item.actions,
      followUps: item.followUps ?? FALLBACK_SUGGESTIONS.slice(0, 3),
      slug: item.id === "sms-spam-detector" ? "sms-spam-detector" : prevContext.lastEntitySlug,
    });
  }

  // 6. Context-aware follow-up on previous project (never hijacks explicit new topics)
  const explicitTopicOverride =
    scoreSynonymGroup("github", clean, tokens) > 0 ||
    scoreSynonymGroup("resume", clean, tokens) > 0 ||
    scoreSynonymGroup("contact", clean, tokens) > 0 ||
    scoreSynonymGroup("education", clean, tokens) > 0 ||
    scoreSynonymGroup("research", clean, tokens) > 0 ||
    scoreSynonymGroup("experience", clean, tokens) > 0 ||
    scoreSynonymGroup("awards", clean, tokens) > 0 ||
    scoreSynonymGroup("leadership", clean, tokens) > 0;

  if (
    prevContext.lastEntitySlug &&
    !explicitTopicOverride &&
    PROJECT_SLUGS.includes(prevContext.lastEntitySlug) &&
    (asksRole || asksStack || asksLinks || asksMetrics || asksMore) &&
    tokens.length <= 5
  ) {
    return respondProject(
      prevContext.lastEntitySlug,
      prevContext,
      asksRole ? "role" : asksStack ? "stack" : asksLinks ? "links" : asksMetrics ? "metrics" : undefined,
    );
  }

  // 7. Strict "about Utkarsh" check (NEVER hijack "tell me about X")
  if (
    exactKey === "about" ||
    /\b(who is|about utkarsh|about him|introduce|biography|bio|summary of utkarsh)\b/.test(clean)
  ) {
    return respondCategory("about", prevContext);
  }

  // 8. General category scoring (strict word boundaries)
  const scores: Record<string, number> = {
    resume: scoreSynonymGroup("resume", clean, tokens),
    contact: scoreSynonymGroup("contact", clean, tokens),
    github: scoreSynonymGroup("github", clean, tokens),
    education: scoreSynonymGroup("education", clean, tokens),
    research: scoreSynonymGroup("research", clean, tokens),
    experience: scoreSynonymGroup("experience", clean, tokens),
    awards: scoreSynonymGroup("awards", clean, tokens),
    leadership: scoreSynonymGroup("leadership", clean, tokens),
    skills: scoreSynonymGroup("skills", clean, tokens),
    projects: scoreSynonymGroup("projects", clean, tokens),
  };

  const bestCat = Object.entries(scores).sort((a, b) => b[1] - a[1])[0];
  if (bestCat && bestCat[1] >= 1) {
    if (bestCat[0] === "research") return respondResearch(undefined, prevContext);
    if (bestCat[0] === "experience") return respondExperience(undefined, prevContext);
    return respondCategory(
      bestCat[0] as "about" | "projects" | "skills" | "github" | "education" | "contact" | "resume" | "awards" | "leadership",
      prevContext,
    );
  }

  // 9. Honest low-confidence fallback (never invent facts!)
  return makeResponse(
    "fallback",
    0.15,
    "I'm not sure about that, try a topic below or just contact him.",
    prevContext,
    {
      actions: [
        { label: "Contact", kind: "route", target: "/contact" },
        { label: "Browse /work", kind: "route", target: "/work" },
      ],
      followUps: FALLBACK_SUGGESTIONS.slice(0, 3),
    },
  );
}
