import { readFile, mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import routes from "../src/routes.json" with { type: "json" };

const root = process.cwd();
const dist = path.join(root, "dist");
const SITE_URL = "https://www.utkarshsrivastava.tech";
const OG_IMAGE = `${SITE_URL}/og-image.png`;
const TODAY = new Date().toISOString().slice(0, 10);

const template = await readFile(path.join(dist, "index.html"), "utf8");
const serverEntry = await import(
  pathToFileURL(path.join(dist, "server", "entry-server.js")).href
);

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function buildJsonLd(route) {
  const person = {
    "@type": "Person",
    "@id": `${SITE_URL}/#person`,
    name: "Utkarsh Srivastava",
    url: `${SITE_URL}/`,
    image: OG_IMAGE,
    email: "mailto:utkarshsri1139@gmail.com",
    jobTitle: "Full-Stack & Applied AI/ML Developer",
    description:
      "Computer Science undergraduate building applied AI systems, agentic workflows, full-stack platforms and research prototypes.",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Noida",
      addressCountry: "IN",
    },
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: "JSS University, Noida",
    },
    sameAs: [
      "https://github.com/UtkarshSrivastava1139",
      "https://www.linkedin.com/in/utkarshsri1139/",
    ],
    knowsAbout: [
      "Full-Stack Development",
      "Applied AI",
      "Machine Learning",
      "Agentic AI",
      "TypeScript",
      "React",
      "Next.js",
      "Python",
      "PyTorch",
      "PostgreSQL",
      "MongoDB",
    ],
  };

  if (route.path === "/") {
    return {
      "@context": "https://schema.org",
      "@graph": [
        person,
        {
          "@type": "WebSite",
          "@id": `${SITE_URL}/#website`,
          url: `${SITE_URL}/`,
          name: "Utkarsh Srivastava",
          description: route.description,
          publisher: { "@id": `${SITE_URL}/#person` },
          inLanguage: "en-IN",
        },
        {
          "@type": "ProfilePage",
          url: `${SITE_URL}/`,
          name: route.title,
          mainEntity: { "@id": `${SITE_URL}/#person` },
        },
      ],
    };
  }

  const segments = route.path.split("/").filter(Boolean);
  const items = [
    {
      "@type": "ListItem",
      position: 1,
      name: "Home",
      item: `${SITE_URL}/`,
    },
  ];
  let acc = "";
  segments.forEach((seg, idx) => {
    acc += `/${seg}`;
    items.push({
      "@type": "ListItem",
      position: idx + 2,
      name: idx === segments.length - 1 ? route.ogTitle.split("|")[0].trim() : seg.charAt(0).toUpperCase() + seg.slice(1),
      item: `${SITE_URL}${acc}`,
    });
  });

  const graph = [
    {
      "@type": "BreadcrumbList",
      itemListElement: items,
    },
  ];

  if (route.path.startsWith("/work/") && route.path !== "/work") {
    graph.push({
      "@type": "CreativeWork",
      name: route.ogTitle.split("|")[0].trim(),
      description: route.description,
      url: route.canonical,
      author: { "@id": `${SITE_URL}/#person` },
    });
  }

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}

function replaceMeta(html, pattern, value) {
  return html.replace(pattern, `$1${escapeHtml(value)}$2`);
}

for (const route of routes) {
  const rendered = await serverEntry.render(route.path);
  let html = template.replace(
    '<div id="root"></div>',
    `<div id="root">${rendered}</div>`,
  );

  html = html.replace(
    /<title>.*?<\/title>/,
    `<title>${escapeHtml(route.title)}</title>`,
  );
  html = replaceMeta(
    html,
    /(<meta\s+name="description"\s+content=")[^"]*(")/s,
    route.description,
  );
  html = replaceMeta(
    html,
    /(<link\s+rel="canonical"\s+href=")[^"]*(")/s,
    route.canonical,
  );
  html = replaceMeta(
    html,
    /(<meta\s+property="og:title"\s+content=")[^"]*(")/s,
    route.ogTitle,
  );
  html = replaceMeta(
    html,
    /(<meta\s+property="og:description"\s+content=")[^"]*(")/s,
    route.description,
  );
  html = replaceMeta(
    html,
    /(<meta\s+property="og:url"\s+content=")[^"]*(")/s,
    route.canonical,
  );
  html = replaceMeta(
    html,
    /(<meta\s+name="twitter:title"\s+content=")[^"]*(")/s,
    route.ogTitle,
  );
  html = replaceMeta(
    html,
    /(<meta\s+name="twitter:description"\s+content=")[^"]*(")/s,
    route.description,
  );

  const jsonLd = JSON.stringify(buildJsonLd(route)).replaceAll("<", "\\u003c");
  html = html.replace(
    "</head>",
    `  <script type="application/ld+json">${jsonLd}</script>\n  </head>`,
  );

  const relative =
    route.path === "/"
      ? "index.html"
      : path.join(route.path.slice(1), "index.html");
  const output = path.join(dist, relative);
  await mkdir(path.dirname(output), { recursive: true });
  await writeFile(output, html, "utf8");
}

function priorityFor(p) {
  if (p === "/") return "1.0";
  if (p === "/work" || p === "/about") return "0.9";
  if (p.startsWith("/work/")) return "0.8";
  return "0.7";
}

const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...routes.map(
    (route) =>
      `  <url>\n    <loc>${route.canonical}</loc>\n    <lastmod>${TODAY}</lastmod>\n    <changefreq>${route.path === "/" ? "weekly" : "monthly"}</changefreq>\n    <priority>${priorityFor(route.path)}</priority>\n  </url>`,
  ),
  "</urlset>",
  "",
].join("\n");
await writeFile(path.join(dist, "sitemap.xml"), sitemap, "utf8");
await rm(path.join(dist, "server"), { recursive: true, force: true });
console.log(
  `Prerendered ${routes.length} routes with SEO/OG/JSON-LD, generated sitemap.xml, and cleaned dist/server.`,
);
