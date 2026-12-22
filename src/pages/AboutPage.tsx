import { Link } from "react-router";
import aiSummitPortraitImg from "../assets/life/new-ai-summit-flags.webp";
import { SpotlightPlaque } from "../components/SpotlightPlaque";
import { honorRoll, profile, research, v3Config } from "../data/uiConfig";

const SKILL_DISPLAY_MAP: Record<string, string> = {
  "model integration and orchestration": "Model Orchestration",
  "multi-agent workflows": "Multi-Agent Workflows",
  "prompt engineering": "Prompt Engineering",
  "AI agents": "AI Agents",
};

function formatSkill(item: string): string {
  return SKILL_DISPLAY_MAP[item] ?? item;
}

export function AboutPage() {
  const quickFacts = [
    { label: "Degree", value: "B.Tech CSE (Data Science)" },
    { label: "University", value: "JSS Noida · 2024-28" },
    { label: "CGPA", value: profile.cgpa.value },
    {
      label: "Languages",
      value: profile.languages.map((l) => l.language).join(" · "),
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-22 lg:px-10">
      {/* 1. Editorial Header + Portrait Split */}
      <header className="grid gap-10 border-b border-rule pb-14 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-8">
          <span className="font-mono text-xs uppercase tracking-[0.14em] text-signal">
            About · Dossier
          </span>
          <h1 className="wordmark-condensed mt-3 text-[clamp(2.6rem,6vw,4.9rem)] leading-[0.92] tracking-[-0.03em] text-ivory">
            Experience, skills &amp;{" "}
            <span className="font-serif font-normal italic">record.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-stone sm:text-lg">
            {profile.positioning}
          </p>

          {/* Compact meta strip */}
          <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-rule pt-6 sm:grid-cols-4">
            {quickFacts.map((fact) => (
              <div key={fact.label}>
                <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                  {fact.label}
                </dt>
                <dd className="mt-1 text-sm font-medium text-ivory">
                  {fact.value}
                </dd>
              </div>
            ))}
          </dl>

          {/* Actions */}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href={v3Config.resumeUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-signal px-5 py-2.5 font-mono text-xs font-medium text-obsidian transition-opacity hover:opacity-90"
            >
              <span>Open Résumé PDF</span>
              <span aria-hidden="true">↗</span>
            </a>
            <a
              href={profile.linkedin.value}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-rule-strong px-4 py-2.5 font-mono text-xs text-ivory transition-colors hover:border-signal hover:text-signal"
            >
              <span>LinkedIn</span>
              <span aria-hidden="true">↗</span>
            </a>
            <a
              href={profile.github.value}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-rule-strong px-4 py-2.5 font-mono text-xs text-ivory transition-colors hover:border-signal hover:text-signal"
            >
              <span>GitHub</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>

        {/* Crisp editorial portrait */}
        <figure className="mx-auto w-full max-w-[300px] lg:col-span-4 lg:max-w-none">
          <div className="overflow-hidden rounded-3xl border border-rule-strong bg-basalt p-2.5 shadow-[0_24px_64px_rgba(0,0,0,0.55)]">
            <img
              src={aiSummitPortraitImg}
              alt="Utkarsh Srivastava at AI Impact Summit 2026 in New Delhi"
              width={907}
              height={1210}
              className="block aspect-[4/5] w-full rounded-2xl object-cover object-[50%_20%]"
            />
          </div>
          <figcaption className="mt-2.5 flex items-center justify-between px-1 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
            <span>AI Impact Summit 2026</span>
            <span>{profile.location.value}</span>
          </figcaption>
        </figure>
      </header>

      {/* 2. Experience: Clean Ruled Timeline */}
      <section aria-labelledby="experience-heading" className="mt-16">
        <div className="flex items-baseline justify-between gap-2 pb-4">
          <h2
            id="experience-heading"
            className="font-mono text-xs uppercase tracking-[0.14em] text-signal"
          >
            Experience
          </h2>
          <span className="font-mono text-[11px] text-muted">
            {profile.experience.length} internships
          </span>
        </div>

        <div className="divide-y divide-rule border-y border-rule">
          {profile.experience.map((role) => (
            <article
              key={role.organisation}
              className="grid gap-4 py-8 md:grid-cols-[13.5rem_minmax(0,1fr)] md:gap-8"
            >
              <div className="font-mono text-xs leading-relaxed text-muted">
                {role.period}
              </div>
              <div>
                <h3 className="font-serif text-2xl font-normal text-ivory sm:text-[1.75rem]">
                  {role.organisation}{" "}
                  <span className="text-stone italic">· {role.title}</span>
                </h3>
                <ul className="mt-3.5 space-y-2">
                  {role.highlights.map((h) => (
                    <li
                      key={h}
                      className="flex gap-3 text-sm leading-relaxed text-stone sm:text-[15px]"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-signal"
                      />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 3. Capabilities & Skills: Balanced Ruled Index (zero orphan cards) */}
      <section aria-labelledby="skills-heading" className="mt-18">
        <div className="flex items-baseline justify-between gap-2 pb-4">
          <h2
            id="skills-heading"
            className="font-mono text-xs uppercase tracking-[0.14em] text-signal"
          >
            Capabilities &amp; Skills
          </h2>
          <span className="font-mono text-[11px] text-muted">
            {profile.skills.length} domains
          </span>
        </div>

        <div className="divide-y divide-rule border-y border-rule">
          {profile.skills.map((group) => (
            <div
              key={group.category}
              className="grid gap-3 py-4.5 md:grid-cols-[13.5rem_minmax(0,1fr)] md:items-center md:gap-8"
            >
              <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-ivory">
                {group.category}
              </div>
              <div className="flex flex-wrap gap-2">
                {group.items.map((item) => (
                  <span
                    key={item}
                    className="rounded-full border border-rule-strong bg-basalt/60 px-3 py-1 font-mono text-[11px] text-stone"
                  >
                    {formatSkill(item)}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Research Papers */}
      <section aria-labelledby="research-heading" className="mt-18">
        <div className="flex items-baseline justify-between gap-2 pb-4">
          <h2
            id="research-heading"
            className="font-mono text-xs uppercase tracking-[0.14em] text-signal"
          >
            Research Papers
          </h2>
          <span className="font-mono text-[11px] text-muted">
            {research.length} IEEE conference papers
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {research.map((paper) => (
            <SpotlightPlaque key={paper.slug} className="bg-basalt/70 p-5 sm:p-6">
              <div className="flex h-full flex-col justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full border border-signal/50 bg-signal/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-signal">
                      {paper.status}
                    </span>
                    <span className="font-mono text-[11px] text-muted">
                      {paper.venue}
                    </span>
                  </div>
                  <h3 className="mt-3 font-serif text-xl font-normal leading-snug text-ivory">
                    {paper.title}
                  </h3>
                  <p className="mt-1.5 font-mono text-xs text-stone">
                    {paper.role}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-4 border-t border-rule pt-3 font-mono text-xs">
                  {paper.ieeeUrl && (
                    <a
                      href={paper.ieeeUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-signal transition-colors hover:text-ivory"
                    >
                      IEEE Xplore ↗
                    </a>
                  )}
                  {paper.doi && (
                    <a
                      href={paper.doi}
                      target="_blank"
                      rel="noreferrer"
                      className="text-stone transition-colors hover:text-ivory"
                    >
                      DOI ↗
                    </a>
                  )}
                  {paper.publicationNote && (
                    <span className="text-muted">
                      Accepted and presented, not published.
                    </span>
                  )}
                </div>
              </div>
            </SpotlightPlaque>
          ))}
        </div>
      </section>

      {/* 5. Community & Roles (aligned with hero Community tab) */}
      <section aria-labelledby="community-heading" className="mt-18">
        <div className="flex items-baseline justify-between gap-2 pb-4">
          <h2
            id="community-heading"
            className="font-mono text-xs uppercase tracking-[0.14em] text-signal"
          >
            Community &amp; Roles
          </h2>
          <span className="font-mono text-[11px] text-muted">
            {profile.leadership.length} positions
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {profile.leadership.map((lead, idx) => {
            const isOddLast =
              profile.leadership.length % 2 === 1 &&
              idx === profile.leadership.length - 1;
            const isCurrentGlobal = lead.organisation.includes("YESIST'12 2027");
            return (
              <div
                key={lead.organisation}
                className={`flex h-full flex-col rounded-2xl border bg-basalt/60 p-5 sm:p-6 ${
                  isOddLast ? "md:col-span-2" : ""
                } ${isCurrentGlobal ? "border-signal/35" : "border-rule"}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-muted">
                    {lead.period}
                  </span>
                  {isCurrentGlobal && (
                    <span className="rounded-full border border-signal/50 bg-signal/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-signal">
                      Global · Current
                    </span>
                  )}
                </div>
                <h3 className="mt-1.5 font-serif text-xl font-normal leading-snug text-ivory sm:text-2xl">
                  {lead.organisation}
                </h3>
                <div className="mt-1 font-mono text-xs text-signal">
                  {lead.title}
                </div>
                <ul className="mt-3.5 space-y-1.5">
                  {lead.highlights.map((h) => (
                    <li key={h} className="text-sm leading-relaxed text-stone">
                      {h}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. Honors & Placements: Compact Ruled Roll */}
      <section aria-labelledby="honors-heading" className="mt-18 border-t border-rule pt-12">
        <div className="flex items-baseline justify-between gap-2 pb-4">
          <h2
            id="honors-heading"
            className="font-mono text-xs uppercase tracking-[0.14em] text-signal"
          >
            Honors &amp; Placements
          </h2>
          <span className="font-mono text-[11px] text-muted">
            {profile.awards.length} verified records
          </span>
        </div>

        <ul className="grid gap-x-10 md:grid-cols-2">
          <li className="border-b border-rule py-3.5">
            <Link to="/work/roots" className="group grid grid-cols-[6.75rem_minmax(0,1fr)] items-baseline gap-4">
              <span className="font-mono text-xs font-medium uppercase tracking-wider text-signal">
                Top 30
              </span>
              <div>
                <div className="text-sm font-medium text-ivory group-hover:text-signal">
                  IEEE YESIST&apos;12 2025 →
                </div>
                <div className="font-mono text-xs text-muted">
                  Global Finalist · 3,000+ teams · Malaysia
                </div>
              </div>
            </Link>
          </li>
          <li className="border-b border-rule py-3.5">
            <Link to="/work/e-nivaran" className="group grid grid-cols-[6.75rem_minmax(0,1fr)] items-baseline gap-4">
              <span className="font-mono text-xs font-medium uppercase tracking-wider text-signal">
                Top 30
              </span>
              <div>
                <div className="text-sm font-medium text-ivory group-hover:text-signal">
                  Hack4Delhi 2026 →
                </div>
                <div className="font-mono text-xs text-muted">
                  1,500+ teams · e-Nivaran at Bharat Mandapam
                </div>
              </div>
            </Link>
          </li>
          {honorRoll.map((entry) => {
            const inner = (
              <div className="grid grid-cols-[6.75rem_minmax(0,1fr)] items-baseline gap-4">
                <span className="font-mono text-xs font-medium uppercase tracking-wider text-signal">
                  {entry.rank}
                </span>
                <div>
                  <div className="text-sm font-medium text-ivory group-hover:text-signal">
                    {entry.event}
                    {entry.to ? " →" : ""}
                  </div>
                  <div className="font-mono text-xs text-muted">
                    {entry.detail}
                  </div>
                </div>
              </div>
            );
            return (
              <li key={entry.event} className="border-b border-rule py-3.5">
                {entry.to ? (
                  <Link to={entry.to} className="group block">
                    {inner}
                  </Link>
                ) : (
                  <div className="group">{inner}</div>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      {/* 7. Calm Closing Row */}
      <div className="mt-16 flex flex-col items-start justify-between gap-4 border-t border-rule pt-8 sm:flex-row sm:items-center">
        <p className="text-sm text-stone">
          Want to see these skills shipped into real products?
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/work"
            className="inline-flex items-center gap-1.5 rounded-full border border-rule-strong px-4 py-2 font-mono text-xs text-ivory transition-colors hover:border-signal hover:text-signal"
          >
            <span>Explore work</span>
            <span aria-hidden="true">→</span>
          </Link>
          <Link
            to="/contact"
            className="inline-flex items-center gap-1.5 rounded-full bg-signal px-4 py-2 font-mono text-xs font-medium text-obsidian transition-opacity hover:opacity-90"
          >
            <span>Get in touch</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
