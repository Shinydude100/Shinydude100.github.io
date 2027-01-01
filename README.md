# daca.me — Agent-Native Systems Lab, Interactive Workbenches & MCP Server

## Overview

This repository contains the source code for the personal, consulting, and technical engineering platform hosted at [daca.me](https://daca.me). It pairs a high-contrast, executive-clear **Command-Center UI** across static routes (`/`, `/support/`, `/support/es/`, `/privacy/`, `/privacy/es/`, `/DaedalusX64/`, `/admin/`, plus three DFW AI-citation guides at `/support/slow-pc-checklist/`, `/support/rescue-or-replace-kiosks/`, and `/support/break-fix-vs-msp/`) with `100%` first-party requests (zero third-party scripts or trackers), a strict Content Security Policy (`script-src 'self'; style-src 'self'`), cascade-layered external CSS, zero external font dependencies, interactive 2D canvas hardware simulations, native `<dialog>` and `<details>` workflows, and dual-layer **MCP + WebMCP** AI agent integration.

What started as a performance-hardened portfolio evolved into a live testbed for **Agentic Web Readiness Level 5** and **Chrome Modern Web Guidance**—combining machine-readable discovery endpoints and Cloudflare Edge Workers with browser-native APIs (`@view-transition`, Invoker Commands, `<dialog closedby="any">`, `<details>` `::details-content` accordions, CSS Anchor Positioning, Scroll-Driven Animations, and `navigator.modelContext`).

## Architecture

This project uses a dual-layer architecture on a single domain:

```text
daca.me
├── Cloudflare Pages (GitHub integration, strict _headers CSP script-src 'self'; style-src 'self')
│   ├── /                → Executive Hero (Dual-WAN/VLAN Failover Topology & "Problems I Solve" Panel),
│   │                      Asymmetric Bento Showcase, <details> Case Studies Accordion, Relocated #command-deck & Node Inspector (<dialog>)
│   ├── /support/        → Irving Computer & Tech Support, Bilingual EN/ES Switcher, Instant Quote Estimator & Timezone-Aware Booking
│   ├── /support/es/     → Spanish `/support/` route with reciprocal hreflang, verified zero-JS Google Reviews JSON-LD
│   ├── /support/slow-pc-checklist/, /support/rescue-or-replace-kiosks/, /support/break-fix-vs-msp/ → 3 static DFW AI-citation Q&A/cost guides (FAQPage JSON-LD)
│   ├── /DaedalusX64/    → Interactive N64 RDP → Sony PSP GU Color Combiner Playground & Exhibits
│   ├── /privacy/        → Standalone Privacy Policy (zero third-party trackers, WebPage JSON-LD linked to #person & #business)
│   ├── /privacy/es/     → Spanish Privacy Policy with reciprocal hreflang
│   ├── /admin/          → Zero Trust Dispatch CRM (D1 ticket search, status filters, inline client CRM notes & 1-click Google Review requests)
│   ├── Assets           → /sw.js (CACHE_VERSION = 'v2'), /assets/critical.css, external /assets/speculation-rules.json, /favicon.ico, /assets/icon-192.png
│   └── Discovery        → /_headers, /_redirects, /robots.txt, /sitemap.xml, /llms.txt, /portfolio.md, /schema.jsonld, /.well-known/*
└── Cloudflare Workers (edge / dynamic)
    ├── /mcp             → Live MCP server (Shinydude100/remote-mcp-server, stateless Streamable HTTP, D1-ready canonical GBP & portfolio tools)
    ├── /api/telemetry   → Live Cloudflare edge POP telemetry (colo, protocol, TLS, CF-RAY, RTT)
    ├── /api/beacon      → Cookie-free, PII-free `hits` D1 upsert, Workers Rate Limiting BEACON_LIMITER (60/60s, IPv6 /64)
    ├── /api/availability, /api/book, /api/admin/* → Live D1 booking engine & RS256 Cloudflare Access-verified CRM API (`daca-booking-api`)
    └── worker/index.ts  → Cloudflare Worker /api/contact D1 intake & edge JSON-RPC reference handler
```

* **Static layer (Cloudflare Pages):** Raw HTML5, cascade-layered CSS (`@layer reset, base, components, pages, utilities` in `assets/*.css`), and vanilla externalized ES JavaScript with self-hosted variable `.woff2` fonts (`Inter`, `JetBrains Mono`, `Space Grotesk`), zero frameworks, zero inline styles/handlers, zero `innerHTML` sinks, and zero layout shifts.
* **Interactive & Simulation layer:** Shared native `<dialog>` `Ctrl+K` / `⌘K` Command Palette (`command-palette.js`), 5 inspectable fleet infrastructure nodes (`#node-inspector-dialog`), native `<details>` Case Studies accordion (`#case-studies`), relocated `#command-deck` live edge/MCP terminal, an interactive DFW Quote Estimator pre-filling booking forms, and a pixel-accurate `64×64` procedural N64 2-cycle RDP to Sony PSP GU shader/blend playground.
* **Dynamic & WebMCP layer:** Live Cloudflare Worker at `/mcp` (`Shinydude100/remote-mcp-server`, backed by a typed canonical GBP & portfolio data module) + `/api/telemetry` + `daca-booking-api` (D1 + Google Calendar webhook + RS256 Cloudflare Access JWT verification), complemented by browser-native WebMCP tool registration (`get_portfolio_info`, `get_services_and_pricing`) and `SubmitEvent.agentInvoked` form states on `/support/`.
* **Edge layer:** Cloudflare Pages `_headers` and `_redirects` + Transform Rules for `Content-Type` overrides, `Link` discovery headers, `Accept: text/markdown` negotiation (rewriting `/` to `/portfolio.md`), and hardened response security headers (`Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, `Cross-Origin-Opener-Policy: same-origin`, `frame-ancestors 'none'`).

## Recent Engineering Milestones (PRs #93–#128)

| PR | Scope | Key Improvements Shipped |
| --- | --- | --- |
| **#93** | **Modern Web Guidance & Jules Triad Hardening** | Eliminated stored DOM XSS in `/admin/` (`innerHTML` → `createElement`/`textContent` + `sanitizePhoneHref`); enforced strict `script-src 'self'` CSP & externalized JS across `/support/`, `/admin/`, `/DaedalusX64/`; self-hosted `.woff2` fonts on all sub-routes; added `AbortController` `fetch()` timeouts, `content-visibility: auto`, `<script type="speculationrules">`, `:user-invalid` validation, `field-sizing: content`, WebMCP form states, and global `rel="noopener noreferrer"` link delegation. |
| **#94** | **Command-Center Visual Overhaul & Interactive Telemetry HUD** | Unified routes with a shared command-center aesthetic; added scroll-progress bar (`animation-timeline: scroll()` + `rAF` fallback), interactive Command Deck (3 ARIA tabs + live `./ping_edge_telemetry.sh` probe + `--copy` Invoker buttons), CSS Anchor Positioning active nav underline, 5 distinct fleet node cards (`NODE-01`–`03`, `NODE-RX1`–`RX2`), `/support/` DFW dispatch console + service pre-selection, `/DaedalusX64/` exhibit jump bar + copyable C++, and `/admin/` ticket search & status filter pills. |
| **#95** | **Consistent Cross-Document Named View Transitions** | Enabled `@view-transition { navigation: auto; }` with shared `view-transition-name` landmarks (`site-header`, `brand-mark`, `hero-heading`, `hero-hud`), `<link rel="expect" href="#hero" blocking="render">`, and explicit `prefers-reduced-motion: reduce` opt-outs across `/`, `/support/`, and `/DaedalusX64/`. |
| **#96** | **Global `Ctrl+K` / `⌘K` Command Palette (`<dialog>`)** | Built `command-palette.js` on native modal `<dialog closedby="any">` with `@starting-style` + `transition-behavior: allow-discrete` entry/exit animations, `canTransitionDisplay()` fallback for Firefox/Safari, `overscroll-behavior: contain` backdrop/modal scroll trapping, keyboard navigation, and route-aware command catalogs. |
| **#97** | **Bilingual `EN / ES` Toggle & Instant Quote Estimator** | Added persistent `EN | ES` language switching (`?lang=es`, `localStorage`, `document.documentElement.lang` sync, strict `textContent` updates) and a live DFW Quote Estimator (`#quote-estimator`) calculating service tiers, dispatch zones, and add-ons before pre-filling the `/support/#book` form. |
| **#98** | **Interactive N64 Color Combiner Playground & Clickable Node Inspector** | Built a live 2-cycle N64 RDP `(A - B) * C + D` → Sony PSP GU (`GU_TFX_*`, `GU_TCC_RGB(A)`, `SetAOpaque()`, `ColourAdjuster`) simulator with triple `64×64` canvases (`N64 Ref`, `PSP HLE`, `4x Δ Heatmap`), parity telemetry table, and live `BlendModes.cpp` code generation on `/DaedalusX64/`; added native `<dialog>` **Node Telemetry Inspector** across all 5 fleet cards on `/` while preserving 3D parallax tilt physics and independent card links. |
| **#99** | **Architecture & Agentic Discovery Documentation Sync** | Documented PRs #93–#98 milestones, `.well-known/` Level 5 agent discovery surfaces, remote MCP + client WebMCP tool catalogs, Cloudflare edge rules, and automated verification workflows in `README.md`. |
| **#100** | **Phase 1 Overhaul: Variable Typography, Cascade-Layered CSS, Strict `style-src 'self'` & De-Gimmicking** | Upgraded to variable-weight `.woff2` fonts (`inter-latin-wght-normal.woff2`, `space-grotesk-latin-wght-normal.woff2`, `jetbrains-mono-latin-wght-normal.woff2`) with `font-size-adjust: from-font`; extracted ~4,000 lines of inline styles into cascade-layered `/assets/*.css` (`core.css`, `home.css`, `support.css`, `daedalus.css`, `admin.css`) to enforce strict `style-src 'self'` (zero `'unsafe-inline'`); removed decorative background canvas/scrambler gimmicks and synthetic telemetry jitter. |
| **#101** | **Phase 2: Asymmetric Bento Layout, Tonal Surface Pacing & Case Studies Proof** | Refactored `#services` into a 12-column asymmetric Bento grid (`7/5` + full-width `DaedalusX64` showcase), added the Workstation Engineering Standards bar (`24h Prime95 + MemTest86`, `≤ 21 dBA`) in `#pc-builds`, built the native `<details>` Case Studies accordion (`CASE_01`–`CASE_03`) with Invoker `--toggle-all` controls, and gated scroll-driven reveals via `@supports (animation-timeline: view())`. |
| **#102** | **Conversion & Plain-English Messaging Redesign (Marketing Audit Integration)** | Rewrote `/` copy around plain-English outcomes (*"Eliminate Network Downtime & Hardware Bottlenecks."* — later refined to *"Minimize"* in #125/#126), replaced the hero terminal with the **Problems I Solve** executive summary panel (relocating the interactive 3-tab terminal intact to `#command-deck`), streamlined hero CTAs to 2 actions + 4 KPIs, spotlighted the age-16 `DaedalusX64` origin story, and refined distinct navbar pills (`DFW Support`, `Contact`, `<kbd>⌘K</kbd>`). |
| **#103–#109** | **B2B Intake, CI Gate & Agent Docs** | Synced `portfolio.md` (`#103`); added inline B2B contact form (`#104`); polished `/DaedalusX64/` navigation & context (`#106–#107`); added Triad/Jest/Playwright CI gate & aligned `/mcp` Worker (`#108`); added `AGENTS.md` (`#109`). |
| **#111–#114** | **WebGL/SVG Visuals, OG Cards & Layout Polish** | Added 1200×630 OG preview cards & cleaned `package.json` (`#111`); upgraded to HDR curved light-transport & SVG fluoroscope X-Ray visuals (`#112–#113`); fixed `#contact` layout, mobile clipping & Hero spacing (`#114`). |
| **#115–#119** | **Support SEO/TZ Booking, Crawl Hygiene & Dual-WAN Hero** | Added Playwright E2E coverage for `/support/` SEO & FAQ toggles (`#115`); added visitor timezone conversion with Irving (CT) toggle (`#116`); hardened `robots.txt` & canonical `sitemap.xml` (`#117`); shipped Systems & Optical Wonder UI pass (`#118`) and Dual-WAN/VLAN failover hero topology (`#119`). |
| **#120–#122** | **GBP Parity, 1-Click Review CRM & MCP v2.0.0 Sync** | Added deterministic CI clock & Cloudflare Pages `_headers` (`#120`); added 1-click Google Review Request actions & MCP `PENDING` holds in `/admin/` (`#121`); synced `.well-known` MCP v2.0.0 discovery manifests (`#122`). |
| **Dec 15** | **Zero Trust RS256 CRM, Live Slot Filtering & ARD** | Hardened `daca-booking-api` with RS256 Cloudflare Access JWT verification & `America/Chicago` past-slot filtering; added inline Email/Address/Client Notes CRM fields to `/admin/` and optional Email/Address inputs to `/support/#book`; cleaned `robots.txt` for RFC 9309 (100 SEO) and added `/.well-known/ard.json` (4/4 Agentic Browsing). |
| **#123** | **Agent Search Discovery Endpoint** | Advertised the `/.well-known/search` agent endpoint in `index.html` and `portfolio.md` (`feat/agent-search-discovery`, Dec 16). |
| **Dec 16–17** | **Privacy Route, Discovery Catalogs & Re-Audit Polish** | Added standalone `/privacy/` route (sitemap, footer links, enhanced metadata); published `ai-catalog.json` and `poppy.json`; fixed duplicate CSP meta tag; switched copy buttons to inline SVG icons, added immediate `Escape` dismissal (`closeTopLayer`), updated `daedalus.js` ASCII verdicts, and tightened CSS/WebGL viewport guards. |
| **#124** | **Contact Validation & Canonical Business `@id`** | Added `novalidate` to `#contact-form` on `/` to prevent native HTML5/inline validation collisions; unified `/support/` JSON-LD LocalBusiness `@id` to canonical `https://daca.me/#business` (Dec 17). |
| **#125** | **H1 Phrasing, `/llms.txt` & Slider Labels** | Refined `/` `<h1>` from `"Eliminate"` to `"Minimize"`; added `/DaedalusX64/` and `/privacy/` entries to `/llms.txt`; added WCAG 2.5.3 Label-in-Name `aria-label` expansions to Combiner Lab range sliders (`#lab-prim-lod`, `#lab-env-alpha`, `#lab-prim-alpha`) (Dec 17). |
| **#126** | **Meta Alignment & `/support/` Spanish i18n** | Aligned `/` `description`, `og:description`, and `twitter:description` to `"Minimize"`; added `EN / ES` keys for `/support/` FAQ summaries, `#service_type` options, input placeholders, and bilingual quote-to-book tag prefix/regex (Dec 17). |
| **#127** | **Remaining `/support/` Spanish i18n Leaks** | Completed Spanish translation on `/support/` for remaining FAQ header/answers, booking summary value, privacy note, and quote tag zone display (Dec 17). |
| **#128** | **Starting-Price Copy & Plain-English Cards** | Aligned `/support/` title/meta/OG/Twitter starting-price copy to `From $49` (preserving `data-base="79"` estimator math); rewrote `NODE-01`–`NODE-03` Core Expertise card descriptions on `/` into plain-English outcomes while keeping telemetry chrome and the Scale Instrument intact (Dec 17). |

## Recent Milestones (PRs #140–#152 + `remote-mcp-server` PR #9 & #11)

| PR | Scope | Key Improvements Shipped |
| --- | --- | --- |
| **#140–#142** | **Live Intake, Stateless MCP, Redirects & Spanish Privacy** | `/api/contact` live D1 intake; stateless `/mcp` (`GET`/`DELETE` → `405`); edge `301` redirects; `/support/` SEO metadata; `/privacy/es/` with reciprocal `hreflang`; dynamic EN/ES privacy links. |
| **#143** | **Swiss Monospace Redesign** | Swiss monospace, engineering-first redesign of `/`. |
| **#144** | **Subtraction Audit** | −306 lines net, external Speculation Rules, `/privacy/` CLS `0`. |
| **#145** | **Critical CSS, Fonts & Idle Service Worker** | `critical.css` split with deferred `home.css`, subsetted EN/ES WOFF2 fonts, idle `/sw.js` (`0 B` repeat), 103 Early Hints `Link: rel=preload`. |
| **#146** | **Lazy Spectacle & Payload Trim** | Lazy `neuro-spectacle.js` post-idle, trimmed `script.js`, DOM `1,341 → 1,016` at load, dead `jetbrains-mono` ligature table stripped (`42.3 KB` total WOFF2); pre-`load` cold `/` Brotli **`100.7 KB`**; throttled 4G/4× CPU script time `171.3 → 31.7 ms`. |
| **`feat/support-trust-packaging`** | **Support Trust Packaging** | Anti-MSP / No-Lock-In promise, "Who I Help" cards, real verified zero-JS Google Reviews + `AggregateRating`/`Review` JSON-LD on `/support/` & `/support/es/`. |
| **#148** | **Cascade Layers & Tokens** | `@layer` cascade layers, unified tokens (`--border-control`), `body > header`/`footer` scoping, `/support/es/` overflow fix, `>= 44×44px` coarse-pointer targets, retired `initParallaxArchitecture`. |
| **#149** | **`/DaedalusX64/` Mobile Polish** | Mobile `<h1>` `< 240px`, `>= 44×44px` / `>= 12px` preset chips, `--border-control` borders + Playwright lock-in. |
| **#150** | **`/support/` Bridge & AI-Citation Guides** | 1-line above-the-fold `/support/` bridge on `/`; 3 static AI-citation Q&A/cost guides (`FAQPage` JSON-LD, responsive `@container` tables, `sitemap.xml`). |
| **#151 + `remote-mcp-server` PR #9 & #11** | **Zero-Cookie Beacon** | `/api/beacon` → D1 `hits` + `BEACON_LIMITER` (`60/60s`, IPv6 `/64`, fail-open) + client `sendBeacon` in `command-palette.js`. |
| **#152** | **SERP Entity, Favicons & Reviews** | Unified GBP `alternateName`, crawlable `/favicon.ico` + `/assets/icon-192.png` (replacing `data:` SVG), synced `5.0★ / 8` verified Google reviews, full DFW + EN/ES coverage copy. |

## Agent Discovery Surfaces

The site implements machine-readable discovery surfaces across root paths and `/.well-known/`, achieving verified Level 5 Agentic Readiness scores (10/10) and **4/4 Agentic Browsing** in Lighthouse:

| Surface | URL | Purpose |
| --- | --- | --- |
| **robots.txt** | `/robots.txt` | RFC 9309-valid AI crawler permissions & crawl hygiene |
| **sitemap.xml** | `/sitemap.xml` | XML sitemap with discovery and route endpoints |
| **llms.txt** | `/llms.txt` | LLM-optimized content summary with discovery links |
| **ARD Manifest** | `/.well-known/ard.json` | Agentic Resource Discovery v0.91 catalog for AI registries |
| **Agent Search** | `/.well-known/search` | Advertised agent search discovery endpoint |
| **MCP Server Card** | `/.well-known/mcp/server-card.json` | MCP transport & capability declaration |
| **Agent Card** | `/.well-known/agent-card.json` | A2A + MCP interface declaration with skills |
| **Agent Skills Index** | `/.well-known/agent-skills/index.json` | Advertised agent skill capabilities |
| **MCP Manifest** | `/.well-known/mcp.json` | MCP endpoint & capabilities manifest |
| **API Catalog & Auth Metadata** | `/.well-known/api-catalog` | API catalog plus OAuth/OIDC discovery documents (`oauth-authorization-server`, `oauth-protected-resource`, `openid-configuration`) |
| **JSON-LD Schema** | `/schema.jsonld` | Schema.org `Person` & `ProfessionalService` entity disambiguation |

## MCP & WebMCP Tools

The live stateless Streamable HTTP MCP server (`Shinydude100/remote-mcp-server` `v2.0.0`) at `https://daca.me/mcp` exposes canonical discovery tools, D1-backed transactional booking/quoting tools, SSRF-hardened domain audits, `daca://...` Resources (`daca://llms.txt`, `daca://portfolio.md`, `daca://scripts/win_maintenance_routine.ps1`, `daca://case-studies/{project_id}`), and bilingual `EN / ES` Prompts (`triage_pc_issue`, `scope_agentic_audit`):

| Tool | Description |
| --- | --- |
| `get_agentic_status` | Returns the agentic readiness status, Cloudflare Pages + Workers + D1 stack, and discovery surfaces of `daca.me` |
| `get_services` | Lists B2B consulting and **Irving Computer & Tech Support** offerings, flat-rate pricing, symptoms, keywords, and entity boundaries |
| `get_contact` | Returns contact information, verified GBP hours & holiday schedule, cached social proof (`5.0 ★`), and professional links |
| `get_llms_txt` | Fetches and returns the `/llms.txt` content for LLM context ingestion |
| `get_portfolio` | Fetches and returns the live `/portfolio.md` content |
| `get_track_record` | Returns track record including `DaedalusX64` (Core Contributor `Shinydude100`), 24/7 commercial display & endpoint fleet lifecycle, `daca.me`, and custom workstations |
| `get_availability` | Returns current consulting & local DFW dispatch availability, hours, and verified holiday overrides |
| `get_case_study` | Returns detailed case study by project name (`DaedalusX64`, `Zero-Trust` / `Fleet-Lifecycle`, `daca.me`, `Workstations`) |
| `check_irving_support_slots` | Queries live `daca-crm` D1 appointments + GBP holiday `blackout_dates` in `America/Chicago` (up to 14 days) |
| `estimate_irving_repair_quote` | Computes flat-rate labor + locked ZIP travel fees (`$0` Irving/Las Colinas/Valley Ranch, `+$20` extended DFW, `$49` remote) and rejects physical/forensic data recovery & Irving ISD inquiries |
| `create_booking_request` | Records a `PENDING` appointment hold in D1, triggers the Google Calendar webhook, and returns an opaque `bh_<32-hex>` `booking_handle` |
| `check_booking_status` | Returns sanitized booking status and `America/Chicago` time window by `booking_handle` with zero customer PII |
| `audit_agentic_readiness` | SSRF-hardened live domain auditor checking `robots.txt`, `sitemap.xml`, `/llms.txt`, `/.well-known/*`, JSON-LD, `Accept: text/markdown`, and `CSP`/`HSTS`/`COOP`/`nosniff` |
| `list_pending_bookings` / `update_booking_status` | Private D1 CRM administration tools gated behind cryptographic Cloudflare Zero Trust RS256 JWT validation |

Client pages also register WebMCP tools (`get_portfolio_info`, `get_services_and_pricing` via `document.modelContext` / `navigator.modelContext`) and declarative/imperative WebMCP booking state feedback on `/support/`.

## File Structure

* `index.html`: Core Command-Center Systems Lab (`/`) with plain-English Executive Hero + *Problems I Solve* panel, Dual-WAN/VLAN failover topology, inline JSON-LD (`Person` + `ProfessionalService` / `ComputerRepair`), MCP discovery links, asymmetric 12-column Bento showcase (spotlighting age-16 `DaedalusX64`), `<details>` Case Studies accordion (`#case-studies`), relocated `#command-deck` live edge/MCP terminal, 5 inspectable node cards, and `#node-inspector-dialog`.
* `_headers` & `_redirects`: Cloudflare Pages edge response headers (`Content-Security-Policy` with `frame-ancestors 'none'`, 103 Early Hints `Link: <...>; rel=preload` headers for critical above-the-fold stylesheets and primary fonts, HSTS, COOP, `X-Content-Type-Options: nosniff`, and canonical MIME types for `/.well-known/*`, `/llms.txt`, `/portfolio.md`, and `/schema.jsonld`) and clean non-shadowing redirect rules.
* `script.js`: UI interactions, relocated `#command-deck` tabs & live `/api/telemetry` ping probe, Invoker `--copy` & `--toggle-all` engines + feature-detected fallbacks, Case Studies `<details>` accordion (`initCaseStudyAccordion`), Clickable Node Inspector (`NODE_TELEMETRY_CATALOG`), WebMCP registration (`initWebMCP`), and parallax card tilt physics.
* `sw.js`: Minimal zero-dependency CSP-safe Service Worker implementing cache-first WOFF2 fonts, stale-while-revalidate static assets and versioned HTML routes, `AbortController`-bounded network fetches, and strict bypass for `/api/*`, `/admin/*`, `/mcp`, `/messages`, and non-GET requests.
* `assets/`: Cascade-layered stylesheets (`assets/core.css`, `assets/critical.css`, `assets/home.css`, `assets/support.css`, `assets/daedalus.css`, `assets/admin.css`) and UI icons (`assets/chevron-down.svg`) enforced under strict `style-src 'self'`.
* `command-palette.js`: Shared global `Ctrl+K` / `⌘K` Command Palette (`<dialog closedby="any">`), intent prefetching, and idle CSP-aware `/sw.js` registration across public routes.
* `support/`: **Irving Computer & Tech Support** storefront (`support/index.html`, `support/support.js`) featuring bilingual `EN / ES` translation, `#quote-estimator`, dispatch HUD, optional email/address fields, and `America/Chicago` timezone-aware booking form validation.
* `DaedalusX64/`: Reverse-engineering showcase (`DaedalusX64/index.html`, `DaedalusX64/daedalus.js`, `DaedalusX64/assets/`) featuring the Interactive N64 RDP → PSP GU Color Combiner Playground and PSP-1000 comparison sliders across Exhibits 1–4.
* `privacy/`: Standalone Privacy Policy route (`privacy/index.html`) documenting zero third-party trackers, strict CSP, and `WebPage` JSON-LD linked to `#person` and `#business`.
* `admin/`: Zero Trust Dispatch CRM (`admin/index.html`, `admin/admin.js`) with search, status filter pills, inline client email/address/notes editing, 1-click Google Review requests, D1 ticket sync, and safe DOM creation.
* `worker/index.ts`, `worker/canonical.js` & `wrangler.toml`: Canonical GBP/portfolio metadata, `/api/contact` D1 intake, and Cloudflare Worker JSON-RPC 2.0 MCP reference implementation.
* `tests/`: Jest unit/DOM test suites (21 suites, 133 tests) and Playwright E2E (38 tests); Jest suites (`ui-interactions.test.js`, `n64-combiner.test.js`, `node-inspector.test.js`, `portfolio-markdown.test.js`, `canonical-parity.test.js`) and Playwright browser E2E suites (`test.spec.js`, `support-seo-geo.spec.js`).
* `fonts/`: Zero-trust self-hosted variable `.woff2` fonts (`inter-latin-wght-normal.woff2`, `jetbrains-mono-latin-wght-normal.woff2`, `space-grotesk-latin-wght-normal.woff2`).
* `.well-known/`: Agent discovery files (`ard.json`, `mcp/server-card.json`, `agent-card.json`, `mcp.json`, `agent-skills/index.json`, `api-catalog`, `oauth-authorization-server`, `oauth-protected-resource`, `openid-configuration`, `ai-catalog.json`, `poppy.json`).
* `portfolio.md`, `llms.txt`, `schema.jsonld`, `robots.txt`, `sitemap.xml`: Machine-readable discovery and content negotiation endpoints.
* `.jules/` & `.Jules/`: AI agent operational memory logs (`bolt.md`, `palette.md`, `sentinel.md`).
* `design.md`, `auth.md`, `SECURITY.md`, `LICENSE`: Design system specification, authentication docs, security policy, and license.

## Collaborative Workflow & Quality Gates

This repository is developed with **Chrome Modern Web Guidance** best practices and specialized engineering personas:

* **Sentinel (Security & Strict CSP):** Enforces `script-src 'self'` and `style-src 'self'` across all routes, zero inline styles or event handlers, zero `innerHTML` sinks, URL scheme sanitization, `AbortController` `fetch()` timeouts, fail-fast CSPRNG randomness, and `rel="noopener noreferrer"` link delegation.
* **Bolt (Performance & Core Web Vitals):** Self-hosts variable `.woff2` fonts (`font-display: swap`, `font-size-adjust: from-font`), defers non-critical scripts, pauses `requestAnimationFrame` loops on idle/hidden tabs, uses fast square-root pixel math instead of `Math.hypot()`, and applies `content-visibility: auto`.
* **Palette (UX, Accessibility & Forced Colors):** Enforces native `<dialog>` & `<details>` focus/disclosure semantics, WCAG 2.5.3 Label in Name, `<fieldset>`/`<caption>`/`<th scope>` semantics, non-color status badges, `prefers-reduced-motion` fallbacks, and `@media (forced-colors: active)` system contrast borders.

### Running Automated Verification

* **Unit & DOM Integration (`pnpm run test:unit`)**: Runs `21` Jest suites / `133` tests (`tests/*.test.js`) covering strict `style-src 'self'` CSP & external asset invariants across all routes, Cloudflare Pages `_headers` & canonical GBP parity, N64/PSP GU blend math, Node Inspector `<dialog>` state & tilt preservation, Case Studies `<details>` accordion, plain-English hero & relocated `#command-deck` structure, and `portfolio.md` / `README.md` parity.
* **Browser E2E (`pnpm run test:e2e`)**: Runs `38` Playwright browser tests (`tests/*.spec.js`, serialized `workers: 1`) against a local HTTP server verifying deterministic frozen-clock timezone booking flows, telemetry error/timeout handling, `#node-inspector-dialog` workflows, `/DaedalusX64/` Combiner Lab canvas rendering + live C++ output, asymmetric Bento layout & Case Studies accordion, relocated `#command-deck` & navbar pills, `Ctrl+K` Command Palette, responsive zero horizontal overflow across `375px` / `768px` / `1280px` / `1440px`, and zero runtime console/page errors.
* **Static Triad Audit (`pnpm run audit:triad`)**: Sentinel/Bolt/Palette static checks — `Audit PASSED (0 violations)`.

## Cloudflare Configuration

| Feature | Configuration |
| --- | --- |
| **Static Hosting** | Cloudflare Pages (GitHub integration on `Shinydude100/Shinydude100.github.io`) |
| **Worker Route** | `daca.me/mcp*` → `remote-mcp-server` |
| **Worker Route** | `daca.me/api/telemetry*` → `remote-mcp-server` |
| **Worker Route** | `daca.me/api/availability*`, `/api/book*`, `/api/admin/*` → `daca-booking-api` (D1 + RS256 Access JWT) |
| **Pages `_headers`** | Strict per-route CSP (`frame-ancestors 'none'`), HSTS, COOP, `Link` headers, and `/schema.jsonld` + `/.well-known/*` MIME types |
| **URL Rewrite Rule** | `Accept: text/markdown` on `/` → serve `/portfolio.md` |
| **Bot Fight Mode** | Disabled (agent accessibility) |
| **DNSSEC** | Enabled at root |
| **Worker Route** | `daca.me/api/beacon*` → `remote-mcp-server` (cookie-free `hits` D1 upsert + `BEACON_LIMITER`) |
| **Early Hints** | ON |
| **Speed Brain** | OFF |
| **Email Obfuscation** | OFF |
| **Web Analytics / RUM injection** | OFF (zero third-party/injected scripts) |
| **Rocket Loader** | OFF |
| **Minimum TLS** | 1.2 |
| **0-RTT** | OFF |
| **Preview Protection** | `*.shinydude100-github-io.pages.dev` previews protected behind Cloudflare Access (`Hugo Owner Access`) |

## Audit Results

| Auditor | Score | Date |
| --- | --- | --- |
| **WebPageTest (Columbus, OH, Chrome 152, WiFi)** | **`/`**: `84 ms` TTFB, `369 ms` FCP/LCP, `0` CLS, `445 ms` Speed Index, `130 KB` Doc Complete (`172 KB` Fully Loaded). **`/support/`**: `124 ms` TTFB, `591 ms` FCP/LCP, `0` CLS, **`0 ms` TBT**, `112 KB` / `13` requests | **2026-12-31** |
| **Yellow Lab Tools v2.0.0** | **`95/100` (Grade A)** across all 4 profiles (Phone, Tablet, Desktop, HD Desktop) | **2026-12-31** |
| **Cloudflare Radar (Agent Readiness + Live Scan)** | Level 5 Agent-Native, `0` malicious, `0` cookies, `15/15` first-party requests (Dec 31 live scan) | **2026-12-26** |
| **Google Search (Incognito, Irving, TX)** | `#1` and only Home/Computer Repair pick in AI Overview, `#1` Maps Pack (`5.0★`, 8 reviews), Page 1 organic ahead of Yelp/Thumbtack/Resultant | **2026-12-30** |
| **Cloudflare Radar Agent Readiness** | **[Level 5 — Agent-Native (18/18 Checks Passing)](https://radar.cloudflare.com/scan/6b872f8c-f1af-4dcc-ba04-7c2a7e1a06ca)** | **2026-12-17** |
| **PageSpeed Insights (Lighthouse 13.8.0 Mobile & Desktop)** | **100 Perf / 100 A11y / 100 BP / 100 SEO / 4/4 Agentic Browsing** | **2026-12-17** |
| PageSpeed Insights (Lighthouse 13.8.0 Desktop) | 99 Perf / 100 A11y / 96 BP / 100 SEO / 4/4 Agentic Browsing | 2026-12-15 |
| **Gemini Spark** | **10.0 / 10** | **2026-08-03** |
| **ChatGPT** | **9.5 / 10** | **2026-08-03** |
| Initial (pre-MCP) | 8.1 / 10 | 2026-07-28 |

## The Vision

This codebase is a living system — not a static artifact. It serves as a real-world proof that a single engineer can build agent-native, standards-first infrastructure combining Cloudflare Pages, Cloudflare Workers, Cloudflare D1, the Model Context Protocol, and modern web platform capabilities—where every interactive control works natively in the browser, every metric is earned, and every discovery surface is verifiable.
