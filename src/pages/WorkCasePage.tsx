import { Link, useParams } from "react-router";
import { ProofStatTile } from "../components/ProofTag";
import { SpotlightPlaque } from "../components/SpotlightPlaque";
import { getWorkBySlug, projects } from "../data/uiConfig";

export function WorkCasePage() {
  const { slug } = useParams();
  const project = slug ? getWorkBySlug(slug) : undefined;

  if (!project) {
    return (
      <section className="mx-auto max-w-4xl px-4 py-24 sm:px-6 lg:px-10">
        <span className="font-mono text-xs uppercase tracking-wider text-signal">
          Work
        </span>
        <h1 className="wordmark-condensed mt-3 text-4xl text-ivory">
          Project not found
        </h1>
        <p className="mt-4 text-stone">
          This project slug is not in the catalogue.
        </p>
        <Link
          to="/work"
          className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-signal hover:text-ivory"
        >
          <span aria-hidden="true">←</span>
          <span>Back to Work</span>
        </Link>
      </section>
    );
  }

  const currentIdx = projects.findIndex((p) => p.slug === project.slug);
  const prevProject =
    projects[(currentIdx - 1 + projects.length) % projects.length];
  const nextProject = projects[(currentIdx + 1) % projects.length];

  return (
    <article className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-10">
      <Link
        to="/work"
        className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-stone transition-colors hover:text-signal"
      >
        <span aria-hidden="true">←</span>
        <span>All Work</span>
      </Link>

      <header className="mt-8 max-w-4xl">
        <span className="font-mono text-xs uppercase tracking-wider text-signal">
          {project.subtitle}
        </span>
        <h1 className="mt-3 font-serif text-[clamp(2.75rem,6.5vw,5.25rem)] font-normal leading-[0.98] tracking-[-0.02em] text-ivory">
          {project.title}
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-stone">
          {project.recognition}
        </p>
      </header>

      {/* Large hero visual (dual portal view when multiple deployments exist) */}
      {project.portalVariants && project.portalVariants.length > 0 ? (
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {project.portalVariants.map((portal) => (
            <figure
              key={portal.id}
              className="overflow-hidden rounded-3xl border border-rule-strong bg-basalt p-3 sm:p-4"
            >
              <img
                src={portal.src}
                alt={portal.alt}
                className="block aspect-[16/10] w-full rounded-2xl object-cover object-top"
              />
              <figcaption className="mt-3 flex items-center justify-between px-1 font-mono text-xs text-stone">
                <span>{portal.label}</span>
                <a
                  href={portal.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-signal transition-colors hover:text-ivory"
                >
                  {portal.domain} ↗
                </a>
              </figcaption>
            </figure>
          ))}
        </div>
      ) : (
        project.screenshot && (
          <figure className="mt-10 overflow-hidden rounded-3xl border border-rule-strong bg-basalt p-3 sm:p-4">
            <img
              src={project.screenshot}
              alt={project.screenshotAlt ?? project.title}
              className="block w-full rounded-2xl object-cover"
            />
          </figure>
        )
      )}

      {/* Year / Role / Stack metadata row */}
      <dl className="mt-10 grid grid-cols-1 divide-y divide-rule rounded-3xl border border-rule bg-basalt sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        <div className="p-6">
          <dt className="font-mono text-xs uppercase tracking-wider text-muted">
            Year
          </dt>
          <dd className="mt-2 text-base font-medium text-ivory">
            {project.year ?? "Master CV Record"}
          </dd>
        </div>
        <div className="p-6">
          <dt className="font-mono text-xs uppercase tracking-wider text-muted">
            Role
          </dt>
          <dd className="mt-2 text-base font-medium text-ivory">
            {project.role}
          </dd>
        </div>
        <div className="p-6">
          <dt className="font-mono text-xs uppercase tracking-wider text-muted">
            Stack
          </dt>
          <dd className="mt-2 font-mono text-xs leading-relaxed text-stone">
            {project.stack.length > 0 ? project.stack.join(" · ") : "Master CV summary"}
          </dd>
        </div>
      </dl>

      {/* Proof block: large stat tiles */}
      <section aria-labelledby="proof-heading" className="mt-14">
        <h2
          id="proof-heading"
          className="font-mono text-xs uppercase tracking-wider text-signal"
        >
          Proof
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {project.evidence.map((item) => (
            <ProofStatTile key={item.id} item={item} />
          ))}
        </div>
      </section>

      {/* Narrative bullets & qualifier */}
      <section className="mt-16 grid gap-10 border-t border-rule pt-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 className="font-mono text-xs uppercase tracking-wider text-muted">
            What was built &amp; what happened
          </h2>
        </div>
        <div className="space-y-6 lg:col-span-8">
          <ul className="space-y-4">
            {project.summary.map((line) => (
              <li
                key={line}
                className="flex gap-3.5 text-base leading-relaxed text-ivory/90"
              >
                <span
                  aria-hidden="true"
                  className="mt-2.5 h-1.5 w-1.5 flex-none rounded-full bg-signal"
                />
                <span>{line}</span>
              </li>
            ))}
          </ul>

          {project.statusNote && (
            <SpotlightPlaque className="p-5">
              <div className="font-mono text-xs uppercase tracking-wider text-signal">
                Qualifier
              </div>
              <p className="mt-2 text-sm leading-relaxed text-stone">
                {project.statusNote}
              </p>
            </SpotlightPlaque>
          )}

          {(project.liveLinks?.length ? project.liveLinks : project.liveUrl ? [{ label: "Visit live deployment", url: project.liveUrl }] : []).length > 0 && (
            <div className="flex flex-wrap gap-3">
              {(project.liveLinks?.length
                ? project.liveLinks
                : [{ label: "Visit live deployment", url: project.liveUrl! }]
              ).map((link) => (
                <a
                  key={link.url}
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-rule-strong px-5 py-2.5 text-sm font-medium text-ivory transition-colors hover:border-signal hover:text-signal"
                >
                  <span>{link.label}</span>
                  <span aria-hidden="true">↗</span>
                </a>
              ))}
            </div>
          )}
        </div>
      </section>

      {(prevProject || nextProject) && (
        <nav
          aria-label="Project navigation"
          className="mt-20 grid gap-6 border-t border-rule pt-8 sm:grid-cols-2"
        >
          {prevProject ? (
            <Link
              to={`/work/${prevProject.slug}`}
              className="group flex flex-col items-start gap-1"
            >
              <span className="font-mono text-[10px] uppercase tracking-wider text-muted">
                ← Previous project
              </span>
              <span className="font-serif text-xl italic text-ivory transition-colors group-hover:text-signal sm:text-2xl">
                {prevProject.cardTitle}
              </span>
            </Link>
          ) : (
            <div />
          )}
          {nextProject && (
            <Link
              to={`/work/${nextProject.slug}`}
              className="group flex flex-col items-start gap-1 sm:items-end sm:text-right"
            >
              <span className="font-mono text-[10px] uppercase tracking-wider text-muted">
                Next project →
              </span>
              <span className="font-serif text-xl italic text-ivory transition-colors group-hover:text-signal sm:text-2xl">
                {nextProject.cardTitle}
              </span>
            </Link>
          )}
        </nav>
      )}
    </article>
  );
}
