<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->

## PedalTrack Project Conventions

### Domain & Copy Scope
- PedalTrack is a bicycle rental platform operating in **Ifrane, Fes-Meknes, Morocco** across multiple city pickup stations.
- Core domain entities (from the database schema): `customer`, `rent`, `payment`, `rent_status` (`active`, `completed`, `reserved`, `cancelled`), `bike`, `bike_condition` (`good`, `damaged`, `scuffed`), `model`, `category`, `pickup_site` (max 15 available bikes per site), and `repair` (`repair_end = NULL` indicates active maintenance).
- Avoid repeating `"in Ifrane"` across general subpages; reserve explicit location metadata for the footer address and the `/contact` page (and the landing hero headline where explicitly specified).

### Visual Language & Tactile Skeumorphism
- **Palette**: Defined via OKLCH CSS variables in `app/globals.css`. Brand electric green (`--primary`: `oklch(0.875 0.25 146.55)`) paired with deep ink (`#0a0d1e` / `oklch(0.166 0.036 274.3)`) in dark mode and crisp snow (`oklch(0.985 0.003 220)`) in light mode.
- **Tactile Surface & Button System**: All bordered buttons, cards, and floating surfaces use subtle top-edge specular highlights (`--tactile-edge-top`) + soft bottom drop shadows (`--tactile-shadow-bottom`) and gentle vertical gradients:
  - `.tactile-surface`, `.tactile-card`, `.tactile-btn`, `.tactile-btn-primary`, and `.nav-floating-pill` in `app/globals.css`.
  - `components/ui/button.tsx` and `components/ui/card.tsx` apply these classes by default so pages inherit the tactile look automatically.
- **Typography**:
  - `font-brand`: `BBH Bartle` (`--font-brand`) — reserved for the `"PedalTrack"` brand wordmark.
  - `font-heading`: `Space Grotesk` (`--font-heading`) — headings, display text, and card titles.
  - `font-sans`: `IBM Plex Sans` (`--font-sans`) — body copy and UI controls.

### App Router Hierarchy & Shared Chrome
- `app/layout.tsx`: Root layout only (loads Google fonts, `<meta name="color-scheme" content="light dark" />`, synchronous FOUC prevention script, and `<ThemeProvider>`).
- `app/(site)/layout.tsx`: Shared public site shell rendering `<SiteNavbar />`, `<main>`, and `<SiteFooter />`. Place all standard public pages (`/`, `/models`, `/stations`, `/explore`, `/contact`) inside `app/(site)/` so they automatically inherit the persistent navbar and footer without duplication.

### Theme Switching Behavior
- Implemented in `components/theme-provider.tsx` (`useTheme()`):
  - Follows OS `prefers-color-scheme` by default (`localStorage` key `pedaltrack-color-scheme` unset, `<meta name="color-scheme" content="light dark" />`).
  - Toggling opposite to OS saves `"light"` or `"dark"` in `localStorage` and pins that scheme (never cleared retroactively if the OS later changes to match it).
  - Toggling back to match the current OS removes the stored override and resumes following future system changes.

### UI Libraries & 3D Assets
- **Component Libraries**: `shadcn` (`base-nova` style) with `@phosphor-icons/react` icons, plus `@react-bits` components installed under `components/`.
- **`public/bike.glb`**: Simplified (~78K triangles) and compressed with `EXT_meshopt_compression` (~739 KB, decoded automatically by `@react-three/drei`'s `useGLTF(url, true, true)` via bundled `MeshoptDecoder`), with the `'Plane'` ground mesh already removed. `components/ModelViewer.tsx` also strips any `'Plane'` node defensively on clone inside `GltfModel` before computing `Box3` bounds.

