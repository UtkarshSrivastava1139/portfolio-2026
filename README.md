# Utkarsh Srivastava · Portfolio

Personal portfolio built with **React 19**, **TypeScript**, **Vite 8**, **Tailwind CSS v4**, **React Router 7**, and **Three.js** (3D Nod mascot & cinema intro loader), statically prerendered across 11 routes with per-route SEO, Open Graph, JSON-LD, and `sitemap.xml`.

## Scripts

```bash
npm run dev              # Start Vite dev server
npm run lint             # Run oxlint across src/
npm run build            # Type-check, build client + SSR, prerender 11 routes, strip dist/server
npm run verify           # Verify prerendered titles, descriptions, canonicals, h1, sitemap & claims
npm run preview          # Preview production dist/ locally
npm run refresh:github   # Refresh src/data/githubSnapshot.json (also runs daily via GitHub Actions)
```

## Architecture

- **Routes (prerendered):** `/`, `/work`, `/work/e-nivaran`, `/work/event-management-platform`, `/work/roots`, `/work/skillsync-radix`, `/work/hack4bihar`, `/work/cyber-trace`, `/about`, `/life`, `/contact`
- **Shared 3D rig:** `src/components/nodRig.ts` is lazy-loaded once and shared between `NodLoader3D` and the roaming `NodMascot`
- **Deployment:** Configured via `vercel.json` (clean URLs, immutable asset caching, security headers, inline PDF résumé delivery)
- **Live data:** `.github/workflows/refresh-github.yml` refreshes `src/data/githubSnapshot.json` daily at `04:00 UTC`
