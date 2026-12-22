import { lazy, Suspense } from "react";
import { Link, Route, Routes } from "react-router";
import { Shell } from "./components/Shell";
import { HomePage } from "./pages/HomePage";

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
      <span className="font-mono text-xs uppercase tracking-wider text-signal">
        404
      </span>
      <h1 className="wordmark-condensed mt-3 text-5xl text-ivory">
        Page not found
      </h1>
      <p className="mt-4 text-stone">
        The requested route does not exist.
      </p>
      <Link
        to="/"
        className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-signal hover:text-ivory"
      >
        <span aria-hidden="true">←</span>
        <span>Back home</span>
      </Link>
    </section>
  );
}

export function App() {
  return (
    <Shell>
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
  );
}
