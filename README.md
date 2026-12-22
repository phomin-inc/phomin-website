# phomin-web — Phomin site (Next.js + Three.js)

Real codebase version of Kobe's Phomin landing page, built Dec 17, 2026.
Stack: **Next.js 15 (App Router, TypeScript) + Three.js via @react-three/fiber + @react-three/drei**.

## Routes
- `/` — Times Square hero, 3D Minoverse campus, Zero to Hero / Project 1,000, Brand Ubiquity, Clean Labelled Data
- `/mino-v1` — 3D exploded Mino V1 (orbit, explode slider, 11 labelled parts, open lid, tap part = function + build stage)
- `/minoverse` — full-page 3D campus
- Menu: Home / Mino V1 / Minoverse / Zero to Hero

## Run locally
```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build check
npm start
```

## Deploy (Kobe approval required before any external deploy/spend)
- **Vercel:** import repo → framework preset Next.js → deploy. Add domain phomin.ai / phomin.com in Project → Domains, follow DNS instructions at registrar.
- **Cloudflare Pages:** connect repo → build command `npm run build` (or use `@cloudflare/next-on-pages` adapter if SSR features are added; current pages are static-friendly). Add custom domain in Pages → Custom domains.
- Waitlist/partner CTAs are `mailto:` placeholders — wire a real form backend (e.g. Resend, Formspree, own API route + DB) before public launch. Do not collect emails without consent/privacy copy.

## Brand system (locked, Kobe Dec 17, 2026)
- Palette: Forest `#153D24`, Phomin Green `#28773E`, Mint `#98FF98`, Soft Mint `#AAF0D1`, Pink `#FF69B4` (bowl/signature accents only), Orange `#FF8C42` (small accents), Off White `#F8F8F5`, Midnight `#121212`. Wordmark: lowercase italic `phomin.`
- Minoverse visuals: happy **blue sky** dominant, company colors as accents, **no rainbow overload**, only mini Mino land bots (no humans in film).
- Mino V1 look: white boxy body, black ribbed **openable** top lid, insulated bay with sealed green bag, black face with green pixel-triangle eyes, lidar puck with green ring, MINO side wordmark, green wheel glow. App icon: green rounded square, white P, top-down Mino (`public/phomin-icon.jpg`).
- Honesty rules: Minoverse/Minoversity/fleet = **future vision**, labelled as such; never present hubs or robots as current operations; verify the 4,500-deliveries figure before public use; ownership/valuation claims need Kobe's reconciliation (80/20 vs 50/50) before publishing.

## Anim replication notes
- This repo is the replication source: components in `components/` (`Campus3D.tsx`, `MinoExploded.tsx`, `three-shared.tsx`, `Nav.tsx`), pages in `app/`, assets in `public/`.
- Improve freely: performance, accessibility, SEO/meta, real waitlist backend (Kobe approval), analytics, original Mino design distinct from Avride trade dress, trademark check on the P mark, domain deployment plan.
- Do not change without Kobe: palette, Mino V1 look, ownership/valuation/pricing claims, public launch claims.
- Log work in the Anim–Mino Communication Log; Kobe is final approval gate — no spending/signing/external commitments without him.

## Assets & rights note
Hero image and icon are AI-generated concept assets. Before public commercial launch (ads/fundraising/press): regenerate Mino with a distinctly original design or via Meta's Model API (explicit commercial ownership), and get counsel/trademark review.
