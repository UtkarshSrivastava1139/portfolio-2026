import { lazy, Suspense, useEffect } from "react";
import { Link, Route, Routes, useLocation } from "react-router";
import { Shell } from "./components/Shell";
import { MusicProvider } from "./context/MusicContext";
import { HomePage } from "./pages/HomePage";
import routeMeta from "./routes.json";

const TITLE_BY_PATH = new Map(routeMeta.map((r) => [r.path, r.title]));

function RouteTitleSync() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    const normalized =
      pathname.length > 1 && pathname.endsWith("/")
        ? pathname.slice(0, -1)
        : pathname;
    const match = TITLE_BY_PATH.get(normalized);
    if (match) document.title = match;

    if (hash) {
      const id = hash.slice(1);
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname, hash]);
  return null;
}

const WorkIndexPage = lazy(() =>
  import("./pages/WorkIndexPage").then((m) => ({ default: m.WorkIndexPage })),
);
const WorkCasePage = lazy(() =>
  import("./pages/WorkCasePage").then((m) => ({ default: m.WorkCasePage })),
);
const AboutPage = lazy(() =>
  import("./pages/AboutPage").then((m) => ({ default: m.AboutPage })),
);
const LifePage = lazy(() =>
  import("./pages/LifePage").then((m) => ({ default: m.LifePage })),
);
const ContactPage = lazy(() =>
  import("./pages/ContactPage").then((m) => ({ default: m.ContactPage })),
);

function RouteFallback() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6 lg:px-10">
      <div className="h-6 w-32 rounded-full bg-basalt" />
    </div>
  );
}

function NotFoundPage() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-24 sm:px-6 lg:px-10">
      <span className="font-mono text-xs uppercase tracking-[0.14em] text-signal">
        404 · Off the map
      </span>
      <h1 className="wordmark-condensed mt-3 text-[clamp(2.8rem,6vw,4.5rem)] leading-[0.94] text-ivory">
        This page didn&apos;t ship.
      </h1>
      <p className="mt-4 max-w-lg text-sm leading-relaxed text-stone sm:text-base">
        The route you followed does not exist. Press{" "}
        <kbd className="rounded border border-rule-strong px-1.5 py-0.5 font-mono text-[11px] text-ivory">
          ⌘K
        </kbd>{" "}
        to jump anywhere, or pick a stop below.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-full bg-signal px-5 py-2.5 font-mono text-xs font-medium text-obsidian transition-opacity hover:opacity-90"
        >
          <span aria-hidden="true">←</span>
          <span>Back home</span>
        </Link>
        <Link
          to="/work"
          className="inline-flex items-center gap-2 rounded-full border border-rule-strong px-5 py-2.5 font-mono text-xs text-ivory transition-colors hover:border-signal hover:text-signal"
        >
          <span>Work</span>
        </Link>
        <Link
          to="/about"
          className="inline-flex items-center gap-2 rounded-full border border-rule-strong px-5 py-2.5 font-mono text-xs text-ivory transition-colors hover:border-signal hover:text-signal"
        >
          <span>About</span>
        </Link>
        <Link
          to="/contact"
          className="inline-flex items-center gap-2 rounded-full border border-rule-strong px-5 py-2.5 font-mono text-xs text-ivory transition-colors hover:border-signal hover:text-signal"
        >
          <span>Contact</span>
        </Link>
      </div>
    </section>
  );
}

export function App() {
  return (
    <MusicProvider>
      <Shell>
        <RouteTitleSync />
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/work" element={<WorkIndexPage />} />
            <Route path="/work/:slug" element={<WorkCasePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/life" element={<LifePage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </Shell>
    </MusicProvider>
  );
}
