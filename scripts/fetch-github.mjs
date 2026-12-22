import fs from "node:fs/promises";
import path from "node:path";

const GH_USER = "UtkarshSrivastava1139";
const OUT_PATH = path.resolve(process.cwd(), "src/data/githubSnapshot.json");
const HEADERS = {
  "User-Agent": "utkarsh-portfolio-snapshot",
  Accept: "application/vnd.github+json",
  ...(process.env.GITHUB_TOKEN
    ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }
    : {}),
};

async function fetchContributions() {
  const res = await fetch(`https://github.com/users/${GH_USER}/contributions`, {
    headers: { "User-Agent": "utkarsh-portfolio-snapshot" },
  });
  if (!res.ok) throw new Error(`Contributions page returned ${res.status}`);
  const html = await res.text();

  // Map tool-tip id ("for" attribute) -> numeric count
  const tooltipCounts = new Map();
  const tipRegex = /<tool-tip[^>]*for="([^"]+)"[^>]*>([^<]+)<\/tool-tip>/g;
  let m;
  while ((m = tipRegex.exec(html)) !== null) {
    const forId = m[1];
    const text = m[2].trim();
    if (/^No contributions/i.test(text)) {
      tooltipCounts.set(forId, 0);
    } else {
      const numMatch = text.match(/(\d[\d,]*)\s+contribution/i);
      tooltipCounts.set(forId, numMatch ? Number(numMatch[1].replace(/,/g, "")) : 0);
    }
  }

  // Extract every day cell
  const days = [];
  const tdRegex = /<td[^>]*data-date="(\d{4}-\d{2}-\d{2})"[^>]*id="([^"]+)"[^>]*data-level="(\d+)"[^>]*><\/td>/g;
  while ((m = tdRegex.exec(html)) !== null) {
    const date = m[1];
    const id = m[2];
    const level = Number(m[3]);
    const count = tooltipCounts.has(id) ? tooltipCounts.get(id) : level;
    days.push({ date, count });
  }

  // Sort chronologically
  days.sort((a, b) => a.date.localeCompare(b.date));

  const totalMatch = html.match(/(\d[\d,]*)\s*contributions?\s*in the last year/i);
  const totalLastYear = totalMatch
    ? Number(totalMatch[1].replace(/,/g, ""))
    : days.reduce((sum, d) => sum + d.count, 0);

  return { days, totalLastYear };
}

function summarizeWeeks(days) {
  const weeks = [];
  for (let i = 0; i < days.length; i += 7) {
    const chunk = days.slice(i, i + 7);
    if (chunk.length === 0) continue;
    let total = 0;
    let peakCount = 0;
    let peakDate = chunk[0].date;
    for (const d of chunk) {
      total += d.count;
      if (d.count > peakCount) {
        peakCount = d.count;
        peakDate = d.date;
      }
    }
    weeks.push({
      startDate: chunk[0].date,
      endDate: chunk[chunk.length - 1].date,
      total,
      peakCount,
      peakDate,
    });
  }
  return weeks;
}

function computeStreaksAndPeak(days) {
  const todayIso = new Date().toISOString().slice(0, 10);
  const upToToday = days.filter((d) => d.date <= todayIso);

  let currentStreak = 0;
  for (let i = upToToday.length - 1; i >= 0; i--) {
    if (upToToday[i].count > 0) {
      currentStreak++;
    } else if (currentStreak > 0) {
      break;
    } else if (i === upToToday.length - 1) {
      // Allow today to have 0 commits so far without breaking yesterday's streak
      continue;
    } else {
      break;
    }
  }

  let longestStreak = 0;
  let running = 0;
  let peakDay = { date: upToToday[0]?.date ?? "", count: 0 };
  for (const d of upToToday) {
    if (d.count > 0) {
      running++;
      if (running > longestStreak) longestStreak = running;
    } else {
      running = 0;
    }
    if (d.count > peakDay.count) {
      peakDay = { date: d.date, count: d.count };
    }
  }

  const activeDays = upToToday.filter((d) => d.count > 0).length;
  return { currentStreak, longestStreak, peakDay, activeDays };
}

async function fetchReposAndLanguages() {
  const reposRes = await fetch(
    `https://api.github.com/users/${GH_USER}/repos?per_page=100&sort=pushed&type=owner`,
    { headers: HEADERS },
  );
  if (!reposRes.ok) throw new Error(`GitHub repos API returned ${reposRes.status}`);
  const repos = await reposRes.json();
  const owned = repos.filter((r) => !r.fork);

  // Aggregate exact language byte counts across all owned non-fork repos (same metric GitHub uses)
  const langBytes = new Map();
  await Promise.all(
    owned.map(async (r) => {
      try {
        const lRes = await fetch(
          `https://api.github.com/repos/${GH_USER}/${r.name}/languages`,
          { headers: HEADERS },
        );
        if (!lRes.ok) return;
        const map = await lRes.json();
        for (const [lang, bytes] of Object.entries(map)) {
          if (typeof bytes !== "number" || bytes <= 0) continue;
          langBytes.set(lang, (langBytes.get(lang) ?? 0) + bytes);
        }
      } catch {
        // Skip unreachable repo language breakdown gracefully
      }
    }),
  );

  // Fallback to primary repo language count only if per-repo API was rate-limited
  if (langBytes.size === 0) {
    for (const r of owned) {
      if (!r.language) continue;
      langBytes.set(r.language, (langBytes.get(r.language) ?? 0) + 1);
    }
  }

  const totalBytes = Array.from(langBytes.values()).reduce((s, v) => s + v, 0) || 1;
  const languages = Array.from(langBytes.entries())
    .map(([name, bytes]) => ({
      name,
      bytes,
      percent: Math.round((bytes / totalBytes) * 1000) / 10,
    }))
    .sort((a, b) => b.bytes - a.bytes)
    .slice(0, 5);

  return {
    repoCount: owned.length,
    languages,
  };
}

const [{ days, totalLastYear }, { repoCount, languages }] = await Promise.all([
  fetchContributions(),
  fetchReposAndLanguages(),
]);

const weeks = summarizeWeeks(days);
const { currentStreak, longestStreak, peakDay, activeDays } =
  computeStreaksAndPeak(days);

const snapshot = {
  username: GH_USER,
  profileUrl: `https://github.com/${GH_USER}`,
  totalLastYear,
  activeDays,
  currentStreak,
  longestStreak,
  peakDay,
  repoCount,
  languages,
  weeks,
  fetchedAt: new Date().toISOString(),
};

await fs.mkdir(path.dirname(OUT_PATH), { recursive: true });
await fs.writeFile(OUT_PATH, `${JSON.stringify(snapshot, null, 2)}\n`, "utf8");

console.log(
  `Saved ${OUT_PATH}: ${totalLastYear} contributions (${weeks.length} wks), ${repoCount} repos, langs=${languages.map((l) => `${l.name}:${l.percent}%`).join(", ")}, streak=${currentStreak}d, peak=${peakDay.count} on ${peakDay.date}`,
);
