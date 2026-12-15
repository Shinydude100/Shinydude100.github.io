# AGENTS.md — Repository Rules & Architecture (`daca.me`)

Read this file first before planning, editing, or delegating work in `Shinydude100/Shinydude100.github.io`.

## 1. Route & Module Map
- `/` (`index.html`, `script.js`, `command-palette.js`, `assets/home.css`) — B2B consulting & engineering leadership portfolio, WebMCP `<form toolname="contactForm">`, N64/systems case studies, and `#command-deck`.
- `/DaedalusX64/` (`DaedalusX64/index.html`, `DaedalusX64/daedalus.js`, `assets/daedalus.css`) — Bare-metal N64-on-PSP emulator deep dive, interactive RDP Color Combiner, and plain-English executive context banner.
- `/support/` (`support/index.html`, `support/support.js`, `assets/support.css`) — Local Irving/DFW tech support & custom PC build booking storefront.
- `/admin/` (`admin/index.html`, `admin/admin.js`, `assets/admin.css`) — D1-backed appointment & dispatch CRM.
- `assets/core.css` & `fonts/*.woff2` — Shared cascade-layered design tokens (`@layer reset, tokens, base, layout, components, utilities`) and self-hosted variable fonts.
- `worker/` (`worker/index.ts`, `worker/contact.js`, `worker/mcp.js`, `worker/migrations/`) & `wrangler.toml` — Cloudflare Worker serving `/api/contact` (D1 intake) and `/mcp` + `/messages` (Streamable HTTP MCP JSON-RPC).
- Agentic & SEO Discovery (`llms.txt`, `portfolio.md`, `schema.jsonld`, `.well-known/mcp.json`, `.well-known/agent-card.json`) — Static canonical discovery files served directly by Cloudflare Pages (`_headers`).

## 2. Branch, Scope & Protected-File Rules
1. **Never push directly to `main`.** Always create a focused feature branch (`git push -u origin HEAD:refs/heads/<branch>`) and open a Pull Request against `main`. Never commit `.agents/`, `test-results/`, or scratch files.
2. **Protected paths (do not edit unless explicitly asked):**
   - `llms.txt` — Preserve canonical static structure.
   - `support/*` & `assets/support.css` — Do not modify when working on portfolio or Worker tasks (navigation links to `/support/` are fine).
   - Never add Worker routes in `wrangler.toml` that shadow static `/llms.txt`, `/schema.jsonld`, or `/.well-known/mcp.json`.
3. **Zero third-party frontend dependencies.** Keep the site vanilla HTML/CSS/JS with zero external runtime frameworks, trackers, or third-party widgets (target: 95–100 PageSpeed / Core Web Vitals).

## 3. Hard Engineering Invariants (Jules Triad)
Every PR is gated in CI (`.github/workflows/ci.yml`) by `sh scripts/audit-triad.sh .`, Jest, and Playwright:

- **Sentinel (Security & Strict CSP):**
  - Every HTML entry MUST enforce `script-src 'self'; style-src 'self'` with **zero** `'unsafe-inline'`, **zero** `<style>` blocks, **zero** `style="..."` attributes, and **zero** inline HTML event handlers (`onclick`, `onload`, etc.).
  - **Zero `innerHTML` sinks** in production JS/TS — use `textContent`, `createElement`, and `appendChild`.
  - **Zero `Math.random()`** in production code — use Web Crypto (`crypto.getRandomValues` / `crypto.randomUUID`) and fail fast if unavailable.
  - Every browser `fetch()` call MUST use an `AbortController` timeout and validate response payloads defensively.
  - Every `target="_blank"` link MUST include `rel="noopener noreferrer"` and `referrerpolicy="no-referrer"`.
- **Bolt (Performance):**
  - All `<script src="...">` tags MUST include `defer` (or `type="module"`).
  - Preload and serve only self-hosted `.woff2` fonts (`font-display: swap`) — zero external Google Fonts links.
  - Avoid `Math.hypot()` and string/GC thrashing inside `requestAnimationFrame` loops; pause loops when hidden or idle.
- **Palette (Accessibility & UX):**
  - Symbolic or terminal-styled controls MUST carry natural-language `aria-label` + matching `title`.
  - Enforce `>= 44x44px` touch targets under `@media (pointer: coarse)`, `@media (forced-colors: active)` borders, and `@media (prefers-reduced-motion: reduce)`.
  - Dialogs and mobile menus MUST close on `Escape` and outside click and restore focus to their trigger button.
  - Verify zero horizontal overflow (`documentElement.scrollWidth <= innerWidth`) across `375px`, `768px`, `1280px`, and `1440px`.

## 4. Browser Support & Verification Commands
- **Browser Policy:** Baseline Widely Available features require no fallbacks; Newly Available features (e.g., View Transitions, `:user-invalid`, WebMCP `SubmitEvent.agentInvoked`) MUST degrade gracefully via feature detection with zero external polyfills.
- **Install (CI-safe):** `pnpm install --frozen-lockfile --ignore-scripts`
- **Static Triad Audit:** `pnpm run audit:triad` (`sh scripts/audit-triad.sh .`)
- **Unit & Worker Suite:** `pnpm run test:unit` (`npx jest --no-cache`)
- **Playwright E2E Suite:** `pnpm run test:e2e` (`npx playwright test` — serialized `workers: 1` on port `3000`; ensure no stale `http-server -p 3000` from another directory is running first)
- **Full Gate:** `pnpm test`

## 5. Quota-Smart Subagent Discipline
- **1–4 files or sequential changes:** Execute directly in a single agent (0 subagents) to conserve weekly LLM quota.
- **3+ disjoint modules:** Decompose into non-overlapping `Files Allowed` / `Files Forbidden` briefs (`quota-smart-factory` skill), store briefs only in scratch space (never in git), and run Playwright once serially in the orchestrator after workers finish.
