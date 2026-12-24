import { useState } from "react";
import { Link } from "react-router";
import { ProofChip } from "../components/ProofTag";
import { SpotlightPlaque } from "../components/SpotlightPlaque";
import {
  getWorkBySlug,
  profile,
  projectCardMeta,
} from "../data/uiConfig";
import {
  CORE_ENGINEERING_PROJECTS,
  FLAGSHIP_CATEGORIES,
  MORE_PROJECTS,
  WORK_FILTERS,
  type WorkCategory,
} from "../data/workShowcase";

export function WorkIndexPage() {
  const [filter, setFilter] = useState<WorkCategory>("all");

  const flagshipOrder = [
    "event-management-platform",
    "e-nivaran",
    "skillsync-radix",
    "roots",
    "hack4bihar",
    "cyber-trace",
  ];
  const flagshipViews = flagshipOrder
    .map((slug) => getWorkBySlug(slug))
    .filter((v): v is NonNullable<typeof v> => Boolean(v))
    .filter((v) =>
      filter === "all"
        ? true
        : (FLAGSHIP_CATEGORIES[v.slug] ?? []).includes(filter),
    );

  const coreViews = CORE_ENGINEERING_PROJECTS.filter((item) =>
    filter === "all" ? true : item.categories.includes(filter),
  );

  const extraViews = MORE_PROJECTS.filter((item) =>
    filter === "all" ? true : item.categories.includes(filter),
  );

  const totalCount =
    flagshipOrder.length + CORE_ENGINEERING_PROJECTS.length + MORE_PROJECTS.length;

  return (
    <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-22 lg:px-10">
      {/* Header */}
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <span className="font-mono text-xs uppercase tracking-[0.14em] text-signal">
            Work · Archive
          </span>
          <h1 className="wordmark-condensed mt-3 text-[clamp(2.6rem,6vw,4.9rem)] leading-[0.92] tracking-[-0.03em] text-ivory">
            Selected <span className="font-serif font-normal italic">projects.</span>
          </h1>
          <p className="mt-4 text-base leading-relaxed text-stone">
            {totalCount} shipped builds across applied AI, full-stack platforms,
            and student communities.
          </p>
        </div>

        {/* Filter pills */}
        <div
          role="group"
          aria-label="Filter projects by category"
          className="flex flex-wrap gap-1.5 rounded-2xl border border-rule bg-basalt/80 p-1.5 sm:rounded-full"
        >
          {WORK_FILTERS.map((opt) => {
            const active = filter === opt.id;
            const count =
              opt.id === "all"
                ? totalCount
                : flagshipOrder.filter((slug) =>
                    (FLAGSHIP_CATEGORIES[slug] ?? []).includes(opt.id as Exclude<WorkCategory, "all">),
                  ).length +
                  CORE_ENGINEERING_PROJECTS.filter((c) =>
                    c.categories.includes(opt.id as Exclude<WorkCategory, "all">),
                  ).length +
                  MORE_PROJECTS.filter((m) =>
                    m.categories.includes(opt.id as Exclude<WorkCategory, "all">),
                  ).length;

            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(opt.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-[11px] transition-colors ${
                  active
                    ? "bg-signal text-obsidian"
                    : "text-stone hover:text-ivory"
                }`}
              >
                <span>{opt.label}</span>
                <span className={active ? "text-obsidian/70" : "text-muted"}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tier 1: Flagship Case Studies */}
      {flagshipViews.length > 0 && (
        <div className="mt-14">
          <div className="mb-6 flex items-baseline justify-between border-b border-rule pb-3">
            <h2 className="font-mono text-xs uppercase tracking-[0.14em] text-ivory">
              Case studies
            </h2>
            <span className="font-mono text-[11px] text-muted">
              {flagshipViews.length} {flagshipViews.length === 1 ? "project" : "projects"}
            </span>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {flagshipViews.map((project) => {
              const meta = projectCardMeta[project.slug];
              const stackList = meta?.stack ?? project.stack;
              const blurb = meta?.blurb ?? project.cardBlurb;
              const isDualPortal = Boolean(project.portalVariants?.length);
              const isCyberBanner =
                project.slug === "cyber-trace" &&
                filter === "all";
              const links =
                project.liveLinks ??
                (project.liveUrl
                  ? [{ label: "Live site", url: project.liveUrl }]
                  : []);

              return (
                <SpotlightPlaque
                  key={project.slug}
                  className={`group overflow-hidden bg-basalt/80 transition-transform duration-300 hover:-translate-y-0.5 ${
                    isDualPortal || isCyberBanner ? "md:col-span-2" : ""
                  }`}
                >
                  <div
                    className={`flex h-full ${
                      isCyberBanner ? "flex-col md:flex-row" : "flex-col"
                    }`}
                  >
                  {/* Visual preview */}
                  <Link
                    to={`/work/${project.slug}`}
                    aria-label={`Open ${project.cardTitle} case study`}
                    className={`block border-rule bg-obsidian/70 p-3 sm:p-4 ${
                      isCyberBanner
                        ? "border-b md:w-[44%] md:border-b-0 md:border-r"
                        : "border-b"
                    }`}
                  >
                    {isDualPortal && project.portalVariants ? (
                      <div className="grid gap-3 sm:grid-cols-2">
                        {project.portalVariants.map((portal) => (
                          <div
                            key={portal.id}
                            className="overflow-hidden rounded-xl border border-rule bg-basalt"
                          >
                            <img
                              src={portal.src}
                              alt={portal.alt}
                              loading="lazy"
                              className="block aspect-[16/10] w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.02]"
                            />
                            <div className="flex items-center justify-between border-t border-rule px-3 py-1.5 font-mono text-[10px] text-stone">
                              <span>{portal.label}</span>
                              <span className="text-muted">{portal.domain}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : project.screenshot ? (
                      <div className="overflow-hidden rounded-xl border border-rule bg-basalt">
                        <img
                          src={project.screenshot}
                          alt={project.screenshotAlt ?? project.cardTitle}
                          loading="lazy"
                          className="block aspect-[16/10] w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.02]"
                        />
                      </div>
                    ) : (
                      <div className="flex aspect-[16/10] flex-col items-center justify-center rounded-xl border border-rule bg-[radial-gradient(ellipse_at_top,rgba(255,90,31,0.14),transparent_65%)] px-6 text-center">
                        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-signal">
                          Purpose-built event portal
                        </span>
                        <span className="wordmark-condensed mt-2 text-3xl tracking-tight text-ivory sm:text-4xl">
                          CYBER<span className="text-signal">//</span>TRACE
                        </span>
                        <span className="mt-2 font-mono text-[11px] text-stone">
                          30+ teams · ~65 participants · Live leaderboard
                        </span>
                      </div>
                    )}
                  </Link>

                  {/* Details */}
                  <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-mono text-[11px] text-muted">
                          {project.year ?? "Portfolio"} · {project.role}
                        </span>
                      </div>

                      <h3 className="mt-2.5 font-serif text-3xl font-normal text-ivory">
                        <Link
                          to={`/work/${project.slug}`}
                          className="transition-colors hover:text-signal"
                        >
                          {project.cardTitle}
                        </Link>
                      </h3>

                      <p className="mt-2 text-sm leading-relaxed text-stone">
                        {blurb}
                      </p>

                      {stackList.length > 0 && (
                        <p className="mt-3 font-mono text-[11px] leading-relaxed text-muted">
                          {stackList.join(" · ")}
                        </p>
                      )}

                      {project.evidence.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-2">
                          {project.evidence.slice(0, 2).map((item) => (
                            <ProofChip key={item.id} item={item} />
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Clean action bar (zero nested anchors) */}
                    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-rule pt-4">
                      <Link
                        to={`/work/${project.slug}`}
                        className="inline-flex items-center gap-1.5 font-mono text-xs text-ivory transition-colors hover:text-signal"
                      >
                        <span>Case study</span>
                        <span aria-hidden="true">→</span>
                      </Link>
                      {links.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {links.map((link) => (
                            <a
                              key={link.url}
                              href={link.url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 rounded-full border border-rule-strong px-3 py-1 font-mono text-[10px] text-stone transition-colors hover:border-signal hover:text-signal"
                            >
                              <span>{link.label}</span>
                              <span aria-hidden="true">↗</span>
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  </div>
                </SpotlightPlaque>
              );
            })}
          </div>
        </div>
      )}

      {/* Tier 2: Core Engineering (LLMTrust + AutoMind) */}
      {coreViews.length > 0 && (
        <div className="mt-20">
          <div className="mb-6 flex items-baseline justify-between border-b border-rule pb-3">
            <h2 className="font-mono text-xs uppercase tracking-[0.14em] text-ivory">
              Core engineering
            </h2>
            <span className="font-mono text-[11px] text-muted">
              {coreViews.length} {coreViews.length === 1 ? "system" : "systems"} · engines &amp; evals
            </span>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {coreViews.map((item) => (
              <SpotlightPlaque
                key={item.id}
                className="group overflow-hidden bg-basalt/75 transition-transform duration-300 hover:-translate-y-0.5"
              >
                <div className="flex h-full flex-col">
                  <Link
                    to={`/work/${item.id}`}
                    aria-label={`Open ${item.name} case study`}
                    className="flex flex-col items-center gap-2.5 border-b border-rule bg-obsidian/80 p-3 sm:p-4"
                  >
                    <div className="flex aspect-[16/9] w-full items-center justify-center overflow-hidden rounded-lg border border-rule bg-basalt">
                      <img
                        src={item.image}
                        alt={item.imageAlt}
                        loading="lazy"
                        decoding="async"
                        className={
                          item.id === "llmtrust"
                            ? "block h-full w-full bg-[#0f172a] object-contain transition-transform duration-500 group-hover:scale-[1.015]"
                            : "block h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.015]"
                        }
                      />
                    </div>
                    <p className="w-full font-mono text-[10px] tracking-[0.04em] text-muted">
                      {item.caption}
                    </p>
                  </Link>

                  <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-muted">
                        <span className="text-signal">{item.eyebrow}</span>
                        <span>{item.year}</span>
                      </div>
                      <h3 className="wordmark-condensed mt-2.5 text-3xl tracking-tight text-ivory">
                        <Link
                          to={`/work/${item.id}`}
                          className="transition-colors hover:text-signal"
                        >
                          {item.name}
                        </Link>
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-stone">
                        {item.blurb}
                      </p>
                      <p className="mt-2 font-mono text-[11px] leading-relaxed text-muted">
                        {item.note}
                      </p>

                      <div className="mt-4 grid grid-cols-3 gap-3 border-y border-rule py-3">
                        {item.stats.map((st) => (
                          <div key={st.label}>
                            <div className="wordmark-condensed text-xl text-ivory tabular-nums">
                              {st.value}
                            </div>
                            <div className="mt-0.5 font-mono text-[10px] text-muted">
                              {st.label}
                            </div>
                          </div>
                        ))}
                      </div>

                      <p className="mt-3.5 font-mono text-[11px] text-muted">
                        {item.stack.join(" · ")}
                      </p>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-2.5">
                      <Link
                        to={`/work/${item.id}`}
                        className="inline-flex items-center gap-1.5 rounded-full bg-signal px-4 py-1.5 font-mono text-xs font-medium text-obsidian transition-opacity hover:opacity-90"
                      >
                        <span>Case study</span>
                        <span aria-hidden="true">→</span>
                      </Link>
                      {item.liveUrl && (
                        <a
                          href={item.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full border border-rule-strong px-4 py-1.5 font-mono text-xs font-medium text-ivory transition-colors hover:border-signal hover:text-signal"
                        >
                          <span>{item.liveLabel ?? "Live site"}</span>
                          <span aria-hidden="true">↗</span>
                        </a>
                      )}
                      <a
                        href={item.repoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-rule-strong px-4 py-1.5 font-mono text-xs font-medium text-ivory transition-colors hover:border-signal hover:text-signal"
                      >
                        <span>GitHub</span>
                        <span aria-hidden="true">↗</span>
                      </a>
                    </div>
                  </div>
                </div>
              </SpotlightPlaque>
            ))}
          </div>
        </div>
      )}

      {/* Tier 3: More Shipped Builds (compact balanced grid) */}
      {extraViews.length > 0 && (
        <div className="mt-16">
          <div className="mb-5 flex items-baseline justify-between border-b border-rule pb-3">
            <h2 className="font-mono text-xs uppercase tracking-[0.14em] text-muted">
              More shipped builds
            </h2>
            <span className="font-mono text-[11px] text-muted">
              {extraViews.length} {extraViews.length === 1 ? "build" : "builds"}
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
            {extraViews.map((item, idx) => {
              const spanClass =
                extraViews.length === 5
                  ? idx < 3
                    ? "lg:col-span-2"
                    : "lg:col-span-3"
                  : extraViews.length === 4
                    ? "lg:col-span-3"
                    : extraViews.length === 2
                      ? "lg:col-span-3"
                      : extraViews.length === 1
                        ? "sm:col-span-2 lg:col-span-3"
                        : "lg:col-span-2";

              return (
                <SpotlightPlaque
                  key={item.id}
                  className={`group overflow-hidden bg-basalt/60 transition-transform duration-300 hover:-translate-y-0.5 ${spanClass}`}
                >
                  <div className="flex h-full flex-col">
                    <div className="border-b border-rule bg-obsidian/70 p-2">
                      {item.image ? (
                        <div className="h-36 overflow-hidden rounded-md border border-rule bg-basalt">
                          <img
                            src={item.image}
                            alt={item.imageAlt ?? item.name}
                            loading="lazy"
                            className="block h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.02]"
                          />
                        </div>
                      ) : (
                        <div className="flex h-36 flex-col items-center justify-center rounded-md border border-rule bg-[radial-gradient(ellipse_at_top,rgba(255,90,31,0.12),transparent_70%)] px-4 text-center">
                          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-signal">
                            {item.plateLabel}
                          </span>
                          <span className="wordmark-condensed mt-1.5 text-2xl tracking-tight text-ivory tabular-nums">
                            {item.plateMetric}
                          </span>
                          <span className="mt-1 max-w-[220px] font-mono text-[10px] leading-snug text-muted">
                            {item.plateNote}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-4">
                      <div>
                        <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-muted">
                          <span className="truncate text-signal">{item.tag}</span>
                          <span className="shrink-0">{item.year}</span>
                        </div>
                        <h3 className="mt-1.5 font-display text-base font-semibold tracking-tight text-ivory">
                          {item.name}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-stone">
                          {item.blurb}
                        </p>
                        <p className="mt-2.5 font-mono text-[10px] leading-relaxed text-muted">
                          {item.stack.join(" · ")}
                        </p>
                      </div>

                      {(item.liveUrl || item.repoUrl) && (
                        <div className="mt-3.5 flex flex-wrap gap-2 border-t border-rule pt-3">
                          {item.liveUrl && (
                            <a
                              href={item.liveUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 rounded-full border border-rule-strong px-2.5 py-1 font-mono text-[10px] text-ivory transition-colors hover:border-signal hover:text-signal"
                            >
                              <span>{item.liveLabel ?? "Live"}</span>
                              <span aria-hidden="true">↗</span>
                            </a>
                          )}
                          {item.repoUrl && (
                            <a
                              href={item.repoUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 rounded-full border border-rule px-2.5 py-1 font-mono text-[10px] text-stone transition-colors hover:border-signal hover:text-ivory"
                            >
                              <span>GitHub</span>
                              <span aria-hidden="true">↗</span>
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </SpotlightPlaque>
              );
            })}
          </div>
        </div>
      )}

      {/* Calm closing row */}
      <div className="mt-16 flex flex-col items-start justify-between gap-4 border-t border-rule pt-8 sm:flex-row sm:items-center">
        <p className="text-sm text-stone">
          Want to inspect more experiments or repositories?
        </p>
        <div className="flex flex-wrap gap-3">
          <a
            href={profile.github.value}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-rule-strong px-4 py-2 font-mono text-xs text-ivory transition-colors hover:border-signal hover:text-signal"
          >
            <span>@{profile.github.value.split("/").pop()}</span>
            <span aria-hidden="true">↗</span>
          </a>
          <Link
            to="/contact"
            className="inline-flex items-center gap-1.5 rounded-full bg-signal px-4 py-2 font-mono text-xs font-medium text-obsidian transition-opacity hover:opacity-90"
          >
            <span>Get in touch</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
