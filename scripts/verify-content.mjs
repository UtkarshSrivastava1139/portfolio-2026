import fs from "node:fs";
import path from "node:path";

const routes = JSON.parse(fs.readFileSync("src/routes.json", "utf8"));
const escapeHtml = (value) => value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const missing = [];
for (const route of routes) {
  const relative = route.path === "/" ? "index.html" : path.join(route.path.slice(1), "index.html");
  const html = fs.readFileSync(path.join("dist", relative), "utf8");
  if (!html.includes("<title>" + escapeHtml(route.title) + "</title>")) missing.push(route.path + ": title");
  if (!html.includes(escapeHtml(route.description))) missing.push(route.path + ": description");
  if (!html.includes(escapeHtml(route.canonical))) missing.push(route.path + ": canonical");
  if (!/<h1[\s>]/.test(html)) missing.push(route.path + ": h1");
}
const sitemap = fs.readFileSync("dist/sitemap.xml", "utf8");
const sitemapUrls = (sitemap.match(/<loc>/g) ?? []).length;

const projectText = fs.readFileSync("src/content/projects.ts", "utf8");
const orderedSlugs = ["e-nivaran", "event-management-platform", "roots", "skillsync-radix", "hack4bihar", "cyber-trace"];
const slugPositions = orderedSlugs.map((slug) => projectText.indexOf('slug: "' + slug + '"'));
if (slugPositions.some((position) => position < 0) || slugPositions.some((position, index) => index > 0 && position < slugPositions[index - 1])) {
  missing.push("project order");
}

const contentFiles = ["profile.ts", "projects.ts", "research.ts", "evidence.ts", "routes.ts"];
const allContent = contentFiles.map((file) => fs.readFileSync(path.join("src/content", file), "utf8")).join("\n");
const prohibited = [
  "25% load-time", "92% accuracy", "40% SEO", "95% mobile responsiveness",
  "65% organic traffic", "90%+ positive feedback", "In Press", "80-member team"
];
const presentProhibited = prohibited.filter((claim) => allContent.toLowerCase().includes(claim.toLowerCase()));

console.log(JSON.stringify({ routeCount: routes.length, sitemapUrls, projectOrder: orderedSlugs, missing, prohibitedClaimsFound: presentProhibited }, null, 2));
if (missing.length || sitemapUrls !== routes.length || presentProhibited.length) process.exit(1);
