import { useEffect, useState } from "react";
import { Link } from "react-router";
import { AboutDeck } from "./AboutDeck";
import { CopyEmailButton } from "./CopyEmailButton";
import { GitHubPulse } from "./GitHubPulse";
import { MagneticAction } from "./MagneticAction";
import { PhotoDumpStrip } from "./PhotoDumpStrip";
import { ProjectPreviewFrame } from "./ProjectPreviewFrame";
import { ProofChip } from "./ProofTag";
import { SpotlightPlaque } from "./SpotlightPlaque";
import {
  bentoProjects,
  communityRows,
  communityStatLabels,
  featuredAchievements,
  honorRoll,
  lifePhotos,
  profile,
  projectCardMeta,
  research,
  resolveEvidenceIds,
  resumeExperience,
  stackIndexGroups,
  v3Config,
} from "../data/uiConfig";

export function HomeLowerSections() {
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const allCommunityPhotos = communityRows.flatMap((row) =>
    row.photos.map((photo) => ({ ...photo, group: row.title })),
  );

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      else if (e.key === "ArrowRight") {
        setLightboxIdx((i) => (i === null ? null : (i + 1) % allCommunityPhotos.length));
      } else if (e.key === "ArrowLeft") {
        setLightboxIdx((i) =>
          i === null ? null : (i - 1 + allCommunityPhotos.length) % allCommunityPhotos.length,
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIdx, allCommunityPhotos.length]);

  const featured = bentoProjects.find((p) => p.slug === "e-nivaran");
  const skillsync = bentoProjects.find((p) => p.slug === "skillsync-radix");
  const roots = bentoProjects.find((p) => p.slug === "roots");
  const eventPlatform = bentoProjects.find(
    (p) => p.slug === "event-management-platform",
  );

  return (
    <>
      {/* 4. About Deck (single clear Full-Stack & AI/ML identity + tilted 3-photo stack) */}
      <AboutDeck />

      {/* 5. Compact warm dark-umber Core Stack index (zero filler paragraphs) */}
      <section
        aria-labelledby="stack-heading"
        className="scroll-mt-24 border-y border-umber-rule bg-umber py-14 lg:py-16"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-10">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-3">
              <span
                id="stack-heading"
                className="font-mono text-xs uppercase tracking-[0.14em] text-signal"
              >
                Core stack
              </span>
            </div>
            <dl className="divide-y divide-umber-rule border-y border-umber-rule lg:col-span-9">
              {stackIndexGroups.map((group) => (
                <div
                  key={group.label}
                  className="grid gap-2.5 py-4 sm:grid-cols-12 sm:items-center"
                >
                  <dt className="font-mono text-xs text-muted sm:col-span-3">
                    {group.label}
                  </dt>
                  <dd className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-ivory/95 sm:col-span-9">
                    {group.items.map((item) => (
                      <span
                        key={item}
                        className="transition-colors hover:text-signal"
                      >
                        {item}
                      </span>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* 6. Experience ruled timeline (aligned directly to resume) */}
      <section
        aria-labelledby="experience-heading"
        className="mx-auto max-w-6xl scroll-mt-24 px-4 py-20 sm:px-6 lg:px-10 lg:py-24"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.14em] text-signal">
              Experience
            </span>
            <h2
              id="experience-heading"
              className="wordmark-condensed mt-3 text-[clamp(2.2rem,4.8vw,3.6rem)] leading-[0.96] tracking-[-0.03em] text-ivory"
            >
              Where I&apos;ve <span className="font-serif font-normal italic">shipped.</span>
            </h2>
          </div>
          <Link
            to="/about"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-stone transition-colors hover:text-signal"
          >
            <span>Education &amp; leadership</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>

        <ol className="mt-10 divide-y divide-rule border-y border-rule">
          {resumeExperience.map((role) => (
            <li
              key={`${role.organisation}-${role.title}`}
              className="grid gap-4 py-6 lg:grid-cols-12 lg:items-start lg:gap-8"
            >
              <div className="font-mono text-xs text-muted lg:col-span-3 lg:pt-1">
                {role.period}
              </div>
              <div className="lg:col-span-3">
                <h3 className="text-lg font-medium text-ivory">
                  {role.organisation}
                </h3>
                <p className="mt-0.5 text-sm text-signal">{role.title}</p>
              </div>
              <ul className="space-y-1.5 lg:col-span-6">
                {role.highlights.map((bullet) => (
                  <li
                    key={bullet}
                    className="flex gap-2.5 text-sm leading-relaxed text-stone"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1 w-1 shrink-0 rounded-full bg-signal/80"
                    />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </section>

      {/* 7. Selected Work: 4 anchor projects (dual-portal showcase for Event Platform) */}
      <section
        aria-labelledby="selected-work-heading"
        className="scroll-mt-24 border-t border-rule py-24 lg:py-32"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="font-mono text-xs uppercase tracking-[0.14em] text-signal">
                Selected work
              </span>
              <h2
                id="selected-work-heading"
                className="wordmark-condensed mt-3 text-[clamp(2.25rem,5.2vw,4rem)] leading-[0.95] tracking-[-0.03em] text-ivory"
              >
                Built &amp; <span className="font-serif font-normal italic">shipped.</span>
              </h2>
            </div>
            <Link
              to="/work"
              className="inline-flex items-center gap-2 text-sm font-medium text-stone transition-colors hover:text-signal"
            >
              <span>All projects</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>

          <div className="mt-12 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
            {/* Anchor 1: e-Nivaran (full width featured) */}
            {featured && (
              <Link
                to={`/work/${featured.slug}`}
                className="group block h-full transition-transform duration-300 hover:-translate-y-1 lg:col-span-12"
              >
                <SpotlightPlaque className="h-full p-6 sm:p-8 lg:p-10">
                  <div className="grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-10">
                    <div className="flex flex-col justify-between lg:col-span-5">
                      <div>
                        <div className="flex items-center justify-between gap-4">
                          <span className="font-mono text-xs text-muted">
                            {featured.year ?? "Featured"}
                          </span>
                          <span
                            aria-hidden="true"
                            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-rule-strong text-ivory transition-all duration-300 group-hover:translate-x-0.5 group-hover:border-signal group-hover:text-signal"
                          >
                            →
                          </span>
                        </div>
                        <h3 className="mt-5 font-serif text-4xl font-normal tracking-tight text-ivory sm:text-5xl">
                          {featured.cardTitle}
                        </h3>
                        <p className="mt-3 text-base leading-relaxed text-stone [text-wrap:balance]">
                          {projectCardMeta[featured.slug]?.blurb ?? featured.cardBlurb}
                        </p>
                        {projectCardMeta[featured.slug]?.stack && (
                          <p className="mt-3 font-mono text-xs leading-relaxed text-muted">
                            {projectCardMeta[featured.slug].stack.join(" · ")}
                          </p>
                        )}
                      </div>
                      <div className="mt-6 flex flex-wrap gap-2.5">
                        {featured.cardProofIds
                          .map((id) => featured.evidence.find((e) => e.id === id))
                          .filter(Boolean)
                          .map((item) => (
                            <ProofChip key={item!.id} item={item!} />
                          ))}
                      </div>
                    </div>

                    {featured.screenshot && (
                      <div className="relative -mb-6 -mr-6 sm:-mb-8 sm:-mr-8 lg:col-span-7 lg:-mb-10 lg:-mr-10">
                        <ProjectPreviewFrame
                          src={featured.screenshot}
                          tallSrc={featured.tallScreenshot}
                          videoSrc={featured.videoSrc}
                          videoStart={featured.videoStart}
                          alt={featured.screenshotAlt ?? featured.cardTitle}
                        />
                      </div>
                    )}
                  </div>
                </SpotlightPlaque>
              </Link>
            )}

            {/* Anchors 2 & 3: SkillSync + ROOTS */}
            {[skillsync, roots].map(
              (project) =>
                project && (
                  <Link
                    key={project.slug}
                    to={`/work/${project.slug}`}
                    className="group flex h-full flex-col transition-transform duration-300 hover:-translate-y-1 lg:col-span-6"
                  >
                    <SpotlightPlaque className="flex-1 p-6 sm:p-8">
                      <div className="flex h-full flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between gap-4">
                            <span className="font-mono text-xs text-muted">
                              {project.year ?? "Featured"}
                            </span>
                            <span
                              aria-hidden="true"
                              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-rule-strong text-ivory transition-all duration-300 group-hover:translate-x-0.5 group-hover:border-signal group-hover:text-signal"
                            >
                              →
                            </span>
                          </div>
                          <h3 className="mt-4 font-serif text-3xl font-normal tracking-tight text-ivory sm:text-4xl">
                            {project.cardTitle}
                          </h3>
                          <p className="mt-2.5 text-base leading-relaxed text-stone [text-wrap:balance]">
                            {projectCardMeta[project.slug]?.blurb ?? project.cardBlurb}
                          </p>
                          {projectCardMeta[project.slug]?.stack && (
                            <p className="mt-2.5 font-mono text-xs leading-relaxed text-muted">
                              {projectCardMeta[project.slug].stack.join(" · ")}
                            </p>
                          )}
                          <div className="mt-4 flex flex-wrap gap-2">
                            {project.cardProofIds
                              .map((id) => project.evidence.find((e) => e.id === id))
                              .filter(Boolean)
                              .map((item) => (
                                <ProofChip key={item!.id} item={item!} />
                              ))}
                          </div>
                        </div>

                        {project.screenshot && (
                          <div className="relative -mb-6 -mr-6 mt-auto pt-8 sm:-mb-8 sm:-mr-8">
                            <ProjectPreviewFrame
                              src={project.screenshot}
                              tallSrc={project.tallScreenshot}
                              videoSrc={project.videoSrc}
                              videoStart={project.videoStart}
                              alt={project.screenshotAlt ?? project.cardTitle}
                            />
                          </div>
                        )}
                      </div>
                    </SpotlightPlaque>
                  </Link>
                ),
            )}

            {/* Anchor 4: Event Platform: Dual live portal showcase (EDC JSSUN + CTC JSSUN) */}
            {eventPlatform && (
              <article className="lg:col-span-12">
                <SpotlightPlaque className="p-6 sm:p-8 lg:p-10">
                  <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                    <div className="max-w-2xl">
                      <span className="font-mono text-xs text-muted">
                        {eventPlatform.year ?? "Featured"} · One codebase, two live deployments
                      </span>
                      <h3 className="mt-3 font-serif text-3xl font-normal tracking-tight text-ivory sm:text-5xl">
                        <Link
                          to={`/work/${eventPlatform.slug}`}
                          className="transition-colors hover:text-signal"
                        >
                          {eventPlatform.cardTitle}
                        </Link>
                      </h3>
                      <p className="mt-3 text-base leading-relaxed text-stone [text-wrap:balance]">
                        {projectCardMeta[eventPlatform.slug]?.blurb ?? eventPlatform.cardBlurb}
                      </p>
                      {projectCardMeta[eventPlatform.slug]?.stack && (
                        <p className="mt-2.5 font-mono text-xs leading-relaxed text-muted">
                          {projectCardMeta[eventPlatform.slug].stack.join(" · ")}
                        </p>
                      )}
                      <div className="mt-4 flex flex-wrap gap-2">
                        {eventPlatform.cardProofIds
                          .map((id) =>
                            eventPlatform.evidence.find((e) => e.id === id),
                          )
                          .filter(Boolean)
                          .map((item) => (
                            <ProofChip key={item!.id} item={item!} />
                          ))}
                      </div>
                    </div>

                    <Link
                      to={`/work/${eventPlatform.slug}`}
                      className="inline-flex shrink-0 items-center gap-2 rounded-full border border-rule-strong px-5 py-2.5 text-sm font-medium text-ivory transition-colors hover:border-signal hover:text-signal"
                    >
                      <span>Case study</span>
                      <span aria-hidden="true">→</span>
                    </Link>
                  </div>

                  {eventPlatform.portalVariants && (
                    <div className="mt-8 grid gap-5 md:grid-cols-2">
                      {eventPlatform.portalVariants.map((portal) => (
                        <div
                          key={portal.id}
                          className="group overflow-hidden rounded-2xl border border-rule-strong bg-obsidian/70 p-3"
                        >
                          <div className="overflow-hidden rounded-xl">
                            <ProjectPreviewFrame
                              src={portal.src}
                              tallSrc={portal.tall}
                              videoSrc={portal.video}
                              videoStart={portal.videoStart}
                              alt={portal.alt}
                            />
                          </div>
                          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1">
                            <div>
                              <span className="font-sans text-sm font-medium text-ivory">
                                {portal.label}
                              </span>
                              <span className="ml-2 font-mono text-xs text-muted">
                                {portal.domain}
                              </span>
                            </div>
                            <a
                              href={portal.url}
                              target="_blank"
                              rel="noreferrer"
                              className="font-mono text-xs text-signal transition-colors hover:text-ivory"
                            >
                              Visit live ↗
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </SpotlightPlaque>
              </article>
            )}
          </div>

          <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl border border-rule bg-basalt/60 px-6 py-5 sm:flex-row sm:items-center">
            <p className="text-sm text-stone">
              Looking for <span className="text-ivory">Hack4Bihar</span>,{" "}
              <span className="text-ivory">CYBER//TRACE</span>, and full case studies?
            </p>
            <Link
              to="/work"
              className="inline-flex shrink-0 items-center gap-2 font-mono text-xs uppercase tracking-wider text-signal transition-colors hover:text-ivory"
            >
              <span>Browse all work</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 7b. GitHub Commit Pulse waveform & Field Log */}
      <GitHubPulse />

      {/* 8. Beyond Work / Communities (warm dark-umber band) */}
      <section
        aria-labelledby="communities-heading"
        className="scroll-mt-24 border-y border-umber-rule bg-umber py-20 lg:py-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="font-mono text-xs uppercase tracking-[0.14em] text-signal">
                Beyond code
              </span>
              <h2
                id="communities-heading"
                className="wordmark-condensed mt-2 text-[clamp(2rem,4.4vw,3.4rem)] leading-[0.98] tracking-[-0.03em] text-ivory"
              >
                Communities &amp; <span className="font-serif font-normal italic">teams.</span>
              </h2>
            </div>
            <p className="max-w-sm text-sm text-stone sm:text-right">
              Leading student orgs, running events, and mentoring peers across campus.
            </p>
          </div>

          <div className="mt-10 divide-y divide-umber-rule border-t border-umber-rule">
            {communityRows.map((row) => {
              const rowStats = resolveEvidenceIds(row.statIds);
              return (
                <div
                  key={row.id}
                  className="grid gap-8 py-10 lg:grid-cols-12 lg:items-center"
                >
                  <div className="lg:col-span-5">
                    <h3 className="font-serif text-3xl font-normal text-ivory">
                      {row.title}
                    </h3>
                    <p className="mt-1 font-mono text-xs text-signal">
                      {row.subtitle}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-stone">
                      {row.description}
                    </p>
                    <div className="mt-5 flex flex-wrap gap-2">
                      {rowStats.map((stat) => (
                        <span
                          key={stat.id}
                          className="inline-flex items-center gap-2 rounded-full border border-umber-rule bg-obsidian/50 px-3 py-1 font-mono text-xs"
                        >
                          <span className="text-muted">{stat.grade}</span>
                          <span className="text-ivory">
                            {communityStatLabels[stat.id] ?? stat.metric}
                          </span>
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3 lg:col-span-7">
                    {row.photos.map((photo) => {
                      const flatIdx = allCommunityPhotos.findIndex(
                        (item) => item.src === photo.src && item.alt === photo.alt,
                      );
                      return (
                        <button
                          key={photo.alt}
                          type="button"
                          onClick={() => setLightboxIdx(flatIdx >= 0 ? flatIdx : 0)}
                          aria-label={`View larger photo: ${photo.alt}`}
                          className="group/photo relative cursor-zoom-in overflow-hidden rounded-2xl border border-umber-rule bg-obsidian text-left transition-all duration-300 hover:z-10 hover:scale-[1.04] hover:border-signal/65 hover:shadow-[0_18px_42px_rgba(0,0,0,0.65)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
                        >
                          <img
                            src={photo.src}
                            alt={photo.alt}
                            width={900}
                            height={675}
                            loading="lazy"
                            decoding="async"
                            className="block aspect-[4/3] w-full object-cover object-top transition-transform duration-500 group-hover/photo:scale-105"
                          />
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute right-2 bottom-2 flex h-6 w-6 items-center justify-center rounded-full border border-white/15 bg-obsidian/75 font-mono text-[11px] text-ivory opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover/photo:opacity-100"
                          >
                            +
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex justify-end">
            <Link
              to="/life"
              className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-stone transition-colors hover:text-signal"
            >
              <span>More from Life &amp; Talks</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 9. Full-bleed orbiting gallery wall */}
      <PhotoDumpStrip />

      {/* 10. Research & Recognition (compact paper rows + photo achievements) */}
      <section
        aria-labelledby="research-awards-heading"
        className="mx-auto max-w-6xl scroll-mt-24 px-4 py-20 sm:px-6 lg:px-10 lg:py-24"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.14em] text-signal">
              Research &amp; recognition
            </span>
            <h2
              id="research-awards-heading"
              className="wordmark-condensed mt-2 text-[clamp(2.2rem,4.8vw,3.75rem)] leading-[0.95] tracking-[-0.03em] text-ivory"
            >
              Papers &amp; <span className="font-serif font-normal italic">milestones.</span>
            </h2>
          </div>
        </div>

        <div className="mt-8 grid gap-4 lg:grid-cols-2">
          {research.map((paper) => (
            <SpotlightPlaque key={paper.slug} className="p-5 sm:p-6">
              <div className="flex h-full flex-col justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full border border-signal/50 bg-signal/10 px-2.5 py-0.5 font-mono text-xs text-signal">
                      {paper.status}
                    </span>
                    <span className="font-mono text-xs text-muted">
                      {paper.venue}
                    </span>
                  </div>
                  <h3 className="mt-3 font-serif text-xl font-normal leading-snug text-ivory">
                    {paper.title}
                  </h3>
                  <p className="mt-1.5 font-mono text-xs text-stone">{paper.role}</p>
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
                    <span className="text-muted">Accepted and presented, not published.</span>
                  )}
                </div>
              </div>
            </SpotlightPlaque>
          ))}
        </div>

        {/* Featured Rank + Real Event Photo cards */}
        <div className="mt-14">
          <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
            <span className="font-mono text-xs uppercase tracking-[0.14em] text-signal">
              Selected achievements
            </span>
            <span className="font-mono text-xs text-muted">
              12 awards &amp; IEEE primary author honor
            </span>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {featuredAchievements.map((item) => {
              const inner = (
                <SpotlightPlaque className="flex h-full flex-col overflow-hidden">
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-obsidian">
                    <img
                      src={item.src}
                      alt={item.alt}
                      width={900}
                      height={600}
                      loading="lazy"
                      decoding="async"
                      className={`block h-full w-full object-cover ${item.objectPos} transition-transform duration-500 group-hover:scale-105`}
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-basalt via-basalt/60 to-transparent"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-5 pt-2 sm:p-6 sm:pt-2">
                    <div>
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="wordmark-condensed whitespace-nowrap text-[1.75rem] tracking-[-0.03em] text-signal xl:text-[2rem]">
                          {item.rank}
                        </span>
                        <span className="shrink-0 whitespace-nowrap font-mono text-xs text-muted">
                          {item.scale}
                        </span>
                      </div>
                      <h3 className="mt-3 font-serif text-2xl font-normal text-ivory">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-stone">
                        {item.detail}
                      </p>
                    </div>
                    {("to" in item && item.to) || ("href" in item && item.href) ? (
                      <div className="mt-4 font-mono text-xs text-stone transition-colors group-hover:text-signal">
                        {"to" in item && item.to ? "View project →" : "IEEE Xplore ↗"}
                      </div>
                    ) : null}
                  </div>
                </SpotlightPlaque>
              );

              if ("to" in item && item.to) {
                return (
                  <Link
                    key={item.id}
                    to={item.to}
                    className="group block h-full transition-transform duration-300 hover:-translate-y-1"
                  >
                    {inner}
                  </Link>
                );
              }
              if ("href" in item && item.href) {
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    target="_blank"
                    rel="noreferrer"
                    className="group block h-full transition-transform duration-300 hover:-translate-y-1"
                  >
                    {inner}
                  </a>
                );
              }
              return (
                <div key={item.id} className="group h-full">
                  {inner}
                </div>
              );
            })}
          </div>

          {/* Complete 2-column ruled Honor Roll for remaining verified achievements */}
          <div className="mt-10 border-t border-rule pt-8">
            <div className="mb-4 font-mono text-xs uppercase tracking-[0.14em] text-muted">
              More honors &amp; placements
            </div>
            <ul className="grid gap-x-10 md:grid-cols-2">
              {honorRoll.map((entry) => {
                const rowContent = (
                  <div className="grid grid-cols-[6.75rem_minmax(0,1fr)] items-baseline gap-4 border-b border-rule py-3.5 transition-colors group-hover:border-signal/50">
                    <span className="font-mono text-xs font-medium uppercase tracking-wider text-signal">
                      {entry.rank}
                    </span>
                    <div className="flex flex-col gap-0.5">
                      <span className="text-sm font-medium text-ivory group-hover:text-signal">
                        {entry.event}
                        {entry.to ? " →" : ""}
                      </span>
                      <span className="font-mono text-xs text-muted">
                        {entry.detail}
                      </span>
                    </div>
                  </div>
                );

                return (
                  <li key={entry.event}>
                    {entry.to ? (
                      <Link to={entry.to} className="group block">
                        {rowContent}
                      </Link>
                    ) : (
                      <div className="group">{rowContent}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>

      {/* 11. Closing CTA & minimal footer */}
      <footer className="relative overflow-hidden border-t border-rule bg-obsidian pt-24 pb-10 lg:pt-32">
        <div
          aria-hidden="true"
          className="cta-radial-glow pointer-events-none absolute inset-x-0 bottom-0 h-[560px]"
        />

        <div className="relative z-10 mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-10">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-rule-strong bg-basalt/80 px-4 py-1.5 font-mono text-xs text-stone">
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full bg-emerald-400"
            />
            <span>Open to Full-Stack &amp; AI/ML roles · {profile.location.value}</span>
          </div>

          <h2 className="wordmark-condensed text-[clamp(3rem,9.5vw,7.5rem)] leading-[0.88] tracking-[-0.04em] text-ivory uppercase">
            Let&apos;s build
            <br />
            <span className="text-ivory">together</span>
          </h2>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <MagneticAction to="/contact" variant="primary">
              <span>Get in touch</span>
              <span aria-hidden="true">→</span>
            </MagneticAction>
            <CopyEmailButton email={profile.email.value} />
          </div>

          <div className="mx-auto mt-12 w-52 overflow-hidden rounded-3xl border border-rule-strong bg-basalt shadow-[0_24px_70px_rgba(0,0,0,0.65)] sm:w-60">
            <img
              src={lifePhotos.ctaPortrait}
              alt={`${profile.name} speaking on stage`}
              width={720}
              height={960}
              loading="lazy"
              decoding="async"
              className="block aspect-[4/5] w-full object-cover object-top"
            />
          </div>

          <p className="mx-auto mt-8 max-w-md text-sm leading-relaxed text-stone">
            Open to applied AI engineering, full-stack product roles, and collaborative research projects.
          </p>

          <div className="mt-16 flex flex-col items-center justify-between gap-4 border-t border-rule pt-6 font-mono text-xs text-muted sm:flex-row">
            <span>
              © 2026 {profile.name} · {profile.location.value}
            </span>
            <div className="flex flex-wrap items-center justify-center gap-5">
              <a
                href={profile.github.value}
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-ivory"
              >
                GitHub
              </a>
              <a
                href={profile.linkedin.value}
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-ivory"
              >
                LinkedIn
              </a>
              <a
                href={v3Config.resumeUrl}
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-ivory"
              >
                Résumé
              </a>
            </div>
          </div>
        </div>
      </footer>

      {lightboxIdx !== null && allCommunityPhotos[lightboxIdx] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={allCommunityPhotos[lightboxIdx].alt}
          onClick={() => setLightboxIdx(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/92 p-4 backdrop-blur-md sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex w-full max-w-4xl flex-col gap-3 rounded-2xl border border-rule-strong bg-basalt p-3 shadow-[0_32px_90px_rgba(0,0,0,0.85)] sm:p-4"
          >
            <div className="flex items-center justify-between gap-3 px-1">
              <div className="min-w-0">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-signal">
                  {allCommunityPhotos[lightboxIdx].group}
                </span>
                <p className="truncate text-sm text-ivory">
                  {allCommunityPhotos[lightboxIdx].alt}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                aria-label="Close photo preview"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-rule-strong bg-obsidian font-mono text-sm text-ivory transition-colors hover:border-signal hover:text-signal"
              >
                ×
              </button>
            </div>

            <div className="relative flex max-h-[72vh] items-center justify-center overflow-hidden rounded-xl border border-rule bg-obsidian">
              <img
                src={allCommunityPhotos[lightboxIdx].src}
                alt={allCommunityPhotos[lightboxIdx].alt}
                className="block max-h-[72vh] w-auto max-w-full object-contain"
              />
            </div>

            <div className="flex items-center justify-between px-1 font-mono text-[11px] text-muted">
              <span>
                {lightboxIdx + 1} / {allCommunityPhotos.length}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIdx(
                      (lightboxIdx - 1 + allCommunityPhotos.length) %
                        allCommunityPhotos.length,
                    )
                  }
                  className="rounded-full border border-rule px-3 py-1 text-ivory transition-colors hover:border-signal hover:text-signal"
                >
                  ← Prev
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIdx((lightboxIdx + 1) % allCommunityPhotos.length)
                  }
                  className="rounded-full border border-rule px-3 py-1 text-ivory transition-colors hover:border-signal hover:text-signal"
                >
                  Next →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
