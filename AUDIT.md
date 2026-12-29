# Design-System & UI Consistency Audit (`daca.me` & `/support/`)

**Audit Date:** 2026-12-28  
**Primary Routes Audited:** `/` (`index.html`, `assets/core.css`, `assets/critical.css`, `assets/home.css`, `script.js`, `neuro-spectacle.js`, `command-palette.js`) and `/support/` (`support/index.html`, `support/es/index.html`, `assets/support.css`, `support/support.js`)  
**Cross-Route Token & Invariant Verification:** `/DaedalusX64/`, `/admin/`, `/privacy/`, `/privacy/es/`, `/404.html`, `design.md`  
**Live Render Matrix:** Headless Google Chrome (`1280×900` desktop, `375×812` mobile, `iPhone 13` real `pointer: coarse`, plus horizontal-overflow sweeps at `375px`, `768px`, `1280px`, `1440px`) — 39 full-page, scrolled-band, and interactive-state screenshots + computed DOM style extraction.

---

## 1. Executive Summary & Superseding Prior Scan Assumptions

1. **Full Band & Route Coverage Confirmed:** Every major band on `/` (`#hero`, `#neuro-control-bar`, `#scale-instrument`, `#services`, `#pc-builds`, `#case-studies`, `#tools`, `#command-deck`, `#about`, `#contact`, `#arch-spec-drawer`) and `/support/` (`#hero`, `#no-lock-in`, `#who-i-help`, `#services`, `#reviews`, `#quote-estimator`, `#book`, `#faq`) was scrolled, rendered, and inspected at both `1280px` and `375px`.
2. **Root Architectural Cause of Drift:** The repository currently runs **two competing visual systems simultaneously**:
   - **System A ("Machined Obsidian / Specular Glass"):** Authored in `assets/core.css`, the first `945` lines of `assets/critical.css`, the first `3,078` lines of `assets/home.css`, `assets/support.css`, and `assets/daedalus.css` (`4px`–`12px` radii, `backdrop-filter: blur(...)`, `var(--surface-elevated-gradient)`, `var(--rim-specular)`, glowing pill dots).
   - **System B ("Swiss Engineering-First Matte Override"):** Appended at `assets/critical.css:947-1165` and `assets/home.css:3080-3917` for `/` (`[data-route="home"]`) only—stripping radii to `0px`/`2px`, removing gradients/shadows/blurs, and **hardcoding `#080c12`, `#0b1018`, `#060a10`, `#111927`, `#131c2b`, and `#64748b`** instead of updating `:root` design tokens.
3. **High-Impact Live Bugs Caught Beyond Static Token Drift:**
   - **Unscoped `header` and `footer` selectors in `assets/support.css`** match inner `<header>` and `<footer class="card-footer">` elements inside `#who-i-help` cards—turning card headers into `position: sticky; top: 0; z-index: 50` bars that **paint over the site navigation header on scroll**, adding `40px` black footer boxes inside cards, and creating duplicate `view-transition-name: site-header` elements that abort View Transitions.
   - **Cascade-layer inversion (`core.css` unlayered `:root` vs. `@layer pages { :root { ... } }` in `support.css`, `daedalus.css`, and `admin.css`)** silently blocks route-level `:root` overrides of `--accent`, `--border-glow`, `--bg-card`, and `--text-main`—causing `/support/` to render `var(--accent)` in `#f59e0b` tungsten amber instead of its authored `#22d3ee` cyan.
   - **Zero-specificity `:where(...)` wrappers inside `@media (pointer: coarse)` and `@media (forced-colors: active)`** lose to `(0,1,0)` base class selectors, leaving `#arch-drawer-open` (`34px`), `.node-inspect-btn` (`32px`), `.hud-tab` (`38px`), and `#hud-ping-btn` (`38px`) below the `44×44px` coarse-pointer invariant on real touch devices.
   - **Horizontal overflow (`1290px > 1280px`) on `/support/es/` at `1280px`** caused by Spanish navigation links + `.nav-actions` exceeding the `1180px` collapse breakpoint.

---

## 2. Prioritized Findings by Severity

Status tags:
- **`[VERIFIED]`** — Confirmed across static source analysis, live Chrome `getComputedStyle` / `getBoundingClientRect()`, and visual screenshot inspection.
- **`[NEEDS-VERIFICATION]`** — Behavior is verified in runtime, but the target remediation depends on product/design-intent confirmation before editing.

### Critical / High Severity (`P0`–`P1`)

#### `H-01` `[VERIFIED]` Unscoped `header` / `footer` rules in `assets/support.css` corrupt `#who-i-help` cards, overlap the sticky navbar on scroll, and break View Transitions
- **Files & Selectors:**
  - `assets/support.css:38-47` (`header`)
  - `assets/support.css:1061-1068` (`footer`)
  - `assets/core.css:38-40` (`:where(#site-header, .sys-header, header) { view-transition-name: site-header; }`)
  - `support/index.html:257, 412, 424, 431, 443, 450, 462` & `support/es/index.html` (`<article class="card audience-card"> > <header>` and `<footer class="card-footer">`)
- **Evidence:**
  - Each `.audience-card` uses semantic `<header>` and `<footer class="card-footer">`. Because `support.css:38` styles bare `header` (`position: sticky; top: 0; z-index: 50; background: rgba(8, 12, 20, 0.9); backdrop-filter: blur(14px); border-bottom: 1px solid var(--border-glow); padding: 10px 0`), all three card headers stick to `top: 0` at `z-index: 50` (later in DOM order than the page `<header>`) and **paint directly on top of the site navbar** as `#who-i-help` scrolls past `#services` at both `1280px` and `375px`.
  - Bare `footer` at `support.css:1061` overrides `.card-footer` (`support.css:364`), injecting `padding: 40px 0; background: rgba(6, 9, 15, 0.9); text-align: center` inside `.audience-card` footers (while `#services` cards use `<div class="card-footer">` and appear normal).
  - `core.css:38` assigns `view-transition-name: site-header` to every `<header>` on `/support/`, violating View Transition uniqueness (`4` simultaneous `site-header` elements) and aborting transitions.
- **Fix Direction:** Add explicit class/ID (`<header id="site-header" class="support-header">`, `<footer class="support-footer">`) or scope to `body > header` and `body > footer` in `support.css` and `core.css:38`.

#### `H-02` `[VERIFIED]` Cascade-layer inversion silently breaks route `:root` token overrides (`support.css`, `daedalus.css`, `admin.css`) and misorders `@layer layout` (`not-found.css`)
- **Files & Selectors:**
  - `assets/core.css:6` (`@layer reset, base, components, pages, utilities;`)
  - `assets/core.css:93-190` (unlayered `:root` and `[data-route="*"]`)
  - `assets/support.css:5-21` (`@layer pages { :root { --accent: var(--accent-cyan, #22d3ee); --border-glow: rgba(34, 211, 238, 0.28); ... } }`)
  - `assets/daedalus.css:5-29` (`@layer pages { :root { --bg-card: #0b101b; --text-main: #f8fafc; ... } }`)
  - `assets/admin.css:5-16` (`@layer pages { :root { --accent: #00e5ff; ... } }`)
  - `assets/not-found.css:5` (`@layer layout { ... }`)
- **Evidence:**
  - In CSS Cascade Layers, **unlayered declarations always beat layered declarations**. Because `core.css:93` declares `--accent: #f59e0b`, `--border-glow: rgba(148, 163, 184, 0.24)`, `--bg-card: rgba(15, 21, 34, 0.78)`, and `--text-main: #edf2f7` *outside* any `@layer`, every colliding property inside `@layer pages { :root { ... } }` in `support.css`, `daedalus.css`, and `admin.css` loses!
  - Live computed styles on `/support/` confirm `.brand span`, `.section-title`, `.card-num`, `.req-star`, `.quote-pill-sub`, and `.quote-pill:has(input:checked)` compute to `rgb(245, 158, 11)` (`#f59e0b` amber) instead of `#22d3ee` cyan, and `--border-glow` computes to slate `rgba(148, 163, 184, 0.24)` instead of cyan `rgba(34, 211, 238, 0.28)`. Meanwhile, `core.css:172-190` defines unlayered `--route-accent`, `--route-green`, `--route-border-glow`, `--route-gold`, `--route-magenta`, and `--route-orange`, which none of the route stylesheets consume.
  - `assets/not-found.css:5` opens `@layer layout`, which is missing from `core.css:6`'s layer order statement—placing `layout` *after* `utilities` in priority (higher than `.u-*` utilities!).

#### `H-03` `[VERIFIED]` Zero-specificity `:where(...)` inside `@media (pointer: coarse)` and `@media (forced-colors: active)` fails to override `(0,1,0)` base class rules
- **Files & Selectors:**
  - `assets/critical.css:1153-1164` (`:where(.arch-spec-btn)`, `:where(.arch-spec-bar, .arch-spec-btn)`)
  - `assets/home.css:2270-2274` (`:where(.node-inspect-btn, .copy-button, .hud-tab, .hud-ping-btn)`)
  - `assets/home.css:3890-3900` (`:where(#arch-drawer-close)`, `:where(dialog.arch-drawer, ...)`)
  - `assets/core.css:926-951` (`:where(.copy-button, .cmd-palette-trigger, .cmd-palette-close)`)
  - `assets/daedalus.css:1986-1991` (`:where(.nav-item a, ..., .lab-preset-btn, .copy-button)`)
  - Missing from `@media (pointer: coarse)` entirely on `/`: `#case-studies-toggle-all.accordion-toggle-all` (`38px`), `a.sys-badge` (`28.56px`), `.scale-detent-btn` (`43px` at `375px` desktop-pointer, `44px` when `(pointer: coarse)` matches).
- **Evidence:**
  - Under real `iPhone 13` emulation (`matchMedia('(pointer: coarse)').matches === true`), controls using plain class selectors (`.neuro-ctrl-btn`, `.lang-btn`, `.tz-btn`) expand to `44px`, whereas `:where(...)`-wrapped controls stay locked at their `(0,1,0)` base heights: `#arch-drawer-open` = **`34px`**, `.node-inspect-btn` = **`32px`**, `.hud-tab` = **`38px`**, `#hud-ping-btn` = **`38px`**, `#case-studies-toggle-all` = **`38px`**, `a.sys-badge` = **`28.56px`**.
  - Replacing `:where(...)` with `:is(...)` (and adding `.accordion-toggle-all, a.sys-badge`) restores `(0,1,0)` specificity so media-query overrides win cleanly.

#### `H-04` `[VERIFIED]` Horizontal overflow (`1290px > 1280px`) on `/support/es/` at `1280px` desktop
- **Files & Selectors:** `assets/support.css:51-57, 74-82, 94-96, 1138-1140` (`.nav-inner`, `.nav-links-bar`, `.nav-actions`) and `support/es/index.html:194-220`.
- **Evidence:**
  - `documentElement.scrollWidth` is `1280px` across `/`, `/support/`, `/DaedalusX64/`, `/admin/`, `/privacy/`, and `/404.html` at `375/768/1280/1440px`, **except `/support/es/` at `1280px`**, where `.nav-actions` (`a.btn.btn-outline` `"💬 Enviar SMS"`) reaches `right: 1290.3px` (`scrollWidth = 1290`).
  - Cause: `.nav-links-bar` only collapses at `@media (max-width: 1180px)`, which fits English copy (`1264px`) but overflows Spanish copy between `1181px` and `1295px`.

#### `H-05` `[VERIFIED]` WCAG 2.4.7 Focus Contrast & WCAG 1.4.11 Non-Text Control Contrast Failures on `/support/`
- **Files & Selectors:**
  - `assets/support.css:835-836` (`.tz-btn[aria-pressed="true"]` + `.tz-btn:focus-visible`)
  - `assets/support.css:998-1002` (`.faq-item > summary:focus-visible`)
  - `assets/support.css:10, 123, 623, 660, 770, 855` (`--border: rgba(148, 163, 184, 0.2)` on `.form-control`, `.btn-outline`, `.quote-pill`, `.quote-addon`, `.slot-btn`)
- **Evidence:**
  - When `.tz-btn` is active (`aria-pressed="true"`), its background is `#fde047` (`rgb(253, 224, 71)`). Its `:focus-visible` rule draws `outline: 2px solid var(--accent)` (which currently resolves to `#f59e0b` due to `H-02`, and even if `#22d3ee` cyan is only `1.42:1` against `#fde047`!) with **`outline-offset: -2px` inside the yellow fill**—yielding **`1.36:1` contrast** (invisible keyboard focus ring, failing WCAG 2.4.7 / 1.4.11 `3:1`).
  - Form inputs and outline buttons on `/support/` use `1px solid rgba(148, 163, 184, 0.2)` against `#080c14` / `#0d1320` (**`~1.35:1` contrast**, failing WCAG 1.4.11 `3:1` UI component boundary contrast), whereas `/` upgraded control borders to `#64748b` (**`3.9:1` contrast**).

---

### Medium Severity (`P2`)

#### `M-01` `[VERIFIED]` Missing form-control font reset in `assets/core.css` leaks browser-default `Arial` into `<button>` controls
- **Files & Selectors:**
  - `assets/core.css:192-243` (`@layer reset` / `@layer base` lacks `:where(button, input, select, textarea) { font: inherit; color: inherit; }`)
  - `assets/home.css:2866` (`button.scale-detent-btn` sets padding/background/border without `font-family`, computing to **`13.3333px Arial 400`** on its button box)
  - `assets/support.css:98-111` (`.btn` omits `font-family`, so `<a class="btn">` inherits `Inter` from `<body>` while `<button id="quote-apply-btn" class="btn ...">` and `<button id="submit-btn" class="btn ...">` compute to **`14.4px Arial 600`**!).

#### `M-02` `[VERIFIED]` Cross-Route & Intra-Route Aesthetic Split ("Swiss Matte" `/` vs. "Machined Obsidian Glass" `/support/` & Mobile Menu)
- **Files & Selectors:**
  - `assets/critical.css:947-1165` & `assets/home.css:3080-3442` vs. `assets/core.css:293-908` & `assets/support.css:1-1175`
  - Mobile menu drawer leak on `/`: `assets/critical.css:500-530` (`.nav-links.active` at `375px` retains `border-radius: 0 0 12px 12px`, `backdrop-filter`, and `4px`-rounded `.nav-pill a` buttons right above a `2px`-sharp `.cmd-palette-trigger`!).
- **Evidence (Shared Component Drift Across `/` vs `/support/`):**

| Shared Primitive | `/` (`[data-route="home"]`) | `/support/` (`[data-route="support"]`) |
| :--- | :--- | :--- |
| `#scroll-progress` | `2px` flat `#fde047`, no glow, `::after` hidden | `3px` 4-stop gradient + `12px` cyan/yellow glow + `44px` `::after` bloom |
| `.holiday-dot` | `6×6px` sharp square (`border-radius: 0`) | `8×8px` circle (`border-radius: 50%`) |
| `.cmd-palette-trigger` | Flat `#0b1018`, `1px solid #64748b`, `radius: 2px`, no shadow | Gradient + noise grain, `rgba(148,163,184,0.24)` border, `radius: 4px`, specular bevel |
| `dialog.cmd-palette` | Flat `#080c12`, `radius: 0`, no blur, no shadow | `blur(22px)` glass, radial glow + gradient, `radius: 10px`, `--shadow-optical-lg` |
| Cards / Panels | Flat `#0b1018`, `radius: 0`, `1px solid rgba(148,163,184,0.3)` | Translucent `rgba(15,21,34,0.84)`, `radius: 10px`–`12px`, hover lift + shadow |
| Primary / Secondary Buttons | `radius: 2px`, `#64748b` secondary border, flat | `radius: 6px`, `rgba(148,163,184,0.2)` secondary border, hover yellow glow |
| Form `.form-control` | `#070a11`, `radius: 2px`, `1px solid #64748b`, custom SVG `<select>` arrow | `#080c14`, `radius: 6px`, `1px solid rgba(148,163,184,0.2)`, raw browser `<select>` arrow |

- **`[NEEDS-VERIFICATION]` Design Decision:** Should `/support/` adopt the sharper high-contrast Swiss border/surface tokens while keeping approachable `6px`–`8px` consumer radii, or should shared `core.css` chrome (`#scroll-progress`, `.holiday-dot`, `.cmd-palette-trigger`, `dialog.cmd-palette`) unify across both routes? (Also clean up the ~1,050 lines of duplicate override churn inside `critical.css` and `home.css` once target aesthetic is confirmed.)

#### `M-03` `[VERIFIED]` Near-Duplicate Dark Surfaces & Untokenized Color Literals
- **Evidence (62 dark surface hex literals `< rgb(55,55,55)` scanned across CSS/JS/docs):**
  - **Base Canvas Tier (`~#080c12`):**
    - `#080c12` (`rgb(8, 12, 18)`) — `core.css:98-99` (`--bg-obsidian`, `--bg-pure`) + **25 hardcoded repeats** in `critical.css` and `home.css`.
    - `#080c14` (`rgb(8, 12, 20)`) — **10 hardcoded repeats** (`support.css:622,659,769,854`, `admin.css:7,88,198,304`, `critical.css:502`, `daedalus.css:330`) — only `+2` blue channel delta from `#080c12`!
    - `#07090e` (`rgb(7, 9, 14)`) — `core.css:155` (`--scrollbar-track`) + `home.css:2850,2870`.
    - `#070a11` (`rgb(7, 10, 17)`) — `home.css:1663,1685,1695` (`#contact .form-control` inset background).
    - `#060a10` (`rgb(6, 10, 16)`) — `home.css:3227` (`.scale-canvas-frame` recessed well).
    - `#090b10` (`rgb(9, 11, 16)`) — `design.md:8` (stale documentation token).
  - **Elevated Panel / Card Tier (`~#0b1018`–`#0d1320`):**
    - `#0c1018` (`rgb(12, 16, 24)`) — declared as `--bg-elevated` in `core.css:100` (**0 `var()` consumers**).
    - `#0b1018` (`rgb(11, 16, 24)`) — **11 hardcoded repeats** across `critical.css` and `home.css` (`1` red channel away from `--bg-elevated: #0c1018`!).
    - `#0b101b` (`rgb(11, 16, 27)`) — `critical.css:786`, `daedalus.css:8`.
    - `#0d1320` (`rgb(13, 19, 32)`) — declared as `--bg-elevated` in `support.css:8` (**0 `var()` consumers**).
    - `#0e1522` (`rgb(14, 21, 34)`) — `home.css:3598` (`.swiss-spec-table thead th`).
  - **Interactive Hover / Active / Keycap Tier (`~#111927`–`#141b26`):**
    - `rgba(19, 27, 43, 0.94)` (`~#131b2b`) — declared as `--bg-card-hover` in `core.css:102` (**0 `var()` consumers**).
    - `#111927` (`critical.css:999`, `home.css:3118`), `#121822` (`home.css:3284`), `#131b26` (`admin.css:8`), `#131c2b` (`critical.css:1019`, `home.css:3125`), `#141b26` (`home.css:3311`), `#0d1624` (`critical.css:1143`) — six ad-hoc hover/active/keycap dark slates within 1–3 RGB steps of each other.
  - **Hardcoded High-Contrast Control Border (`#64748b`):**
    - Repeated **9 times** across `critical.css:989,1020,1085,1129` and `home.css:3126,3256,3417,3556` without a shared `--border-strong` or `--border-control` token in `core.css`.

#### `M-04` `[VERIFIED]` Typography & Orphan `font-size` Proliferation (`52` distinct computed px sizes on `/`, `31` on `/support/`)
- **Evidence (Exact Mapping of Audited Orphan Sizes at `1280px` / `16px` Root):**

| Computed `px` | Authored CSS / Source | Exact Selectors & Files | Assessment |
| :--- | :--- | :--- | :--- |
| `7.2px`–`9.5px` | SVG `font-size="7.2"`..`"9.5"` | Inline `<text>` inside `.xray-svg-schematic` (`neuro-spectacle.js` SVG DOM builder) | Intentional vector schematic coordinate space (scales with `viewBox`), not prose |
| `9.28px` | `0.58rem` | `.node-cluster` (`home.css:727`), `.pipe-step-num` (`home.css:828`), `.inspector-kpi-label` (`home.css:2127`), `.hud-tab` `@<=640px` (`home.css:3340`) | **Too small (`< 10px`)** & orphan step; consolidate to `--text-2xs` (`0.6875rem` / `11px`) |
| `9.6px` | `0.6rem` | `.cmd-item-group` (`core.css:795`), `.topbar-status` (`home.css:516`), `.ws-std-label` (`home.css:704`), `.inspector-spec-card dt` (`home.css:2163`), `.intake-spec-strip dt` (`home.css:3820`) | **Too small (`< 10px`)**; consolidate to `--text-2xs` (`0.6875rem` / `11px`) |
| `9.92px`–`10.4px` | `0.62rem`, `0.63rem`, `0.64rem`, `0.65rem` | `.cmd-palette-count` (`0.62rem`), `.cmd-kbd` (`0.63rem`), `.cmd-palette-close` / `.neuro-state-chip` (`0.64rem`), `.copy-tip` / `.topo-node-stat` (`0.65rem`) | **4 micro-steps within `0.8px`**; collapse into `--text-2xs` (`0.6875rem` / `11px`) |
| `10.56px` | `0.66rem` | `.topbar-node` (`home.css:509`), `.timeline-era` (`home.css:1516`), `.dispatch-channel-tag` (`home.css:1587`), `.arch-snippet-label` (`home.css:3536`), `.swiss-spec-table thead th` (`home.css:3601`) | Orphan micro-step (`0.32px` below `0.68rem`); merge into `--text-2xs` (`11px`) or `--text-xs` (`12px`) |
| `10.88px`–`11.52px` | `0.68rem`, `0.7rem`, `0.72rem` | `.copy-button`, `.arch-spec-btn` (`0.68rem`), `.hud-ping-btn` (`0.7rem`), `.cmd-palette-trigger`, `.neuro-ctrl-btn`, `.hero-eyebrow` (`0.72rem`) | Merge into 2 clean mono UI steps: `--text-2xs` (`0.6875rem` / `11px`) and `--text-xs` (`0.75rem` / `12px`) |
| `11.84px` | `0.74rem` | `.section-subtitle`, `.timeline-link` (`home.css`), `.lang-btn`, `.card-num`, `.card-checklist`, `.quote-total-label` (`support.css`), `.exhibit-nav a` (`daedalus.css`) | `0.16px` below `12px` (`0.75rem`) — classic accidental drift |
| `12px` | `12px` (hardcoded px!) & `0.75rem` | `.terminal-header` (`home.css:948` uses raw `12px`, ignoring user root font-size zoom!), `.scale-metric-pill` (`0.75rem`) | Replace raw `12px` with `0.75rem` (`--text-xs`) |
| `12.16px` | `0.76rem` | `.swiss-spec-table tbody th`, `.cell-mono`, `.field-hint` (`home.css`), `.trust-pill strong`, `.hud-kv` (`support.css`) | `0.16px` above `12px` (`0.75rem`) — merge into `--text-xs` (`0.75rem`) |
| `13.3333px` | Browser UA `Arial`! | `button.scale-detent-btn`, `input#scale-scrubber`, `input#contact-website`, `/support/` radio/checkboxes | **Bug (`M-01`)** — unstyled form-control UA default |
| `13.44px`–`14.72px` | `0.84rem`, `0.85rem` (`13.6px`), `0.86rem`, `0.87rem`, `0.88rem`, `0.89rem`, `0.9rem`, `0.92rem` | **8 prose/UI steps across a `1.28px` span!** `a.skip-link` & `/support/` `label` (`0.85rem` = `13.6px`), `#contact label` (`0.84rem`), `.solution-desc` (`0.87rem`), `.timeline-desc` (`0.89rem`), `.btn-primitive` (`0.9rem`), `/support/` `.card p` (`0.92rem`) | Collapse 8 micro-steps into `--text-sm` (`0.875rem` / `14px`) |
| `15.04px`–`15.68px` | `0.94rem`, `0.95rem`, `0.96rem` (`15.36px`), `0.98rem` | `.card-text` (`home.css:583` = `0.96rem` / `15.36px`), `.promise-head p` (`support.css:400` = `15.36px`), `.section-lead` (`0.98rem`) | Collapse into `--text-base` (`1rem` / `16px`) or `--text-sm` (`0.875rem` / `14px`) |
| `20px` | `1.25rem` | `h3.scale-stage-title` (`home.css:2732`), `h4.contact-success-title` (`home.css:1814`) | Clean modular step (`--text-lg: 1.25rem`) — keep as canonical H3/sub-panel step |
| `22.72px` & `23.68px` | `1.42rem` & `1.48rem` | `h3.card-heading` (`home.css:551` = `22.72px`), `h3.dispatch-heading` (`home.css:1601` = `23.68px`), `h3.tool-title` (`24px`) | Three sibling H3 headings within `1.28px` (`22.72px`, `23.68px`, `24px`); unify to `--text-xl` (`1.5rem` / `24px`) |
| `32px` vs `42.4px` | `clamp(1.45rem, 2.5vw, 2.05rem)` vs `clamp(1.75rem, 1.2rem + 2vw, 2.65rem)` | `h2.scale-instrument-title` (`home.css:2627` = `32px` @1280) vs `h2.section-title` (`home.css:422` = `42.4px` @1280), while `/support/` `h2.section-heading` is fixed `1.85rem` (`29.6px`) and `h2.section-panel-title` is `1.75rem` (`28px`) | `scale-instrument-title` uses pure `2.5vw` (violating zoom-responsive `rem + vw` fluid math) and under-sizes against sibling section `h2`s |

#### `M-05` `[VERIFIED]` `a.skip-link` & Keyboard Focus Navigation Notes
- **Files & Selectors:** `assets/core.css:271-279, 340-357`, `index.html:41,66,249,534,641`, `support/index.html:254,291`, `support/es/index.html:190,227`, `privacy/index.html:61,84`, `404.html:19,30`, `admin/index.html`.
- **Verified Findings:**
  1. **Viewport Edge Outline Clipping (`/` & `/support/`):** `.skip-link:focus` moves to `inset-block-start: 0; inset-inline-start: 0;` (`0, 0`), while `a:focus-visible` draws `outline: 2px solid var(--accent-bright); outline-offset: 3px`. In both `state-home-skip-link-focus.png` and `state-support-skip-link-focus.png`, the **top and left edges of the focus ring render at `(-5px, -5px)` outside the viewport and are clipped off**. Fix: position focused skip-link at `inset-block-start: 8px; inset-inline-start: 8px`.
  2. **Off-Screen Skip Link When Scrolled (`position: absolute` vs `fixed`):** `.skip-link` uses `position: absolute` (`core.css:341`). When tested at `scrollY = 500px`, focusing `a.skip-link` leaves it at `viewportY = -500px` (`visibleInViewport: false`). Fix: use `position: fixed`.
  3. **Zoom/Wrap Peek Risk on `-60px` Offset:** At `16px` root, `.skip-link` is `45.06px` tall (`inset-block-start: -60px`). Under `150%`–`200%` OS text scale or narrow wrap, height exceeds `60px` and bleeds into the top of the page. Fix: hide with `translate: 0 calc(-100% - 16px)` (or pair with `.visually-hidden` pattern) instead of magic `-60px`.
  4. **Inconsistent `<main id="main-content" tabindex="-1">` Focus Suppression & Missing `/admin/` Skip Link:** `index.html:66` and `DaedalusX64/index.html:116` add `class="u-outline-none"` to `<main tabindex="-1">`, whereas `support/index.html:291`, `support/es/index.html:227`, `privacy/index.html:84`, and `404.html:30` omit `u-outline-none`. `admin/index.html` lacks both `a.skip-link` and `<main id="main-content">`.
  5. **Redundant `tabindex="0"` Tab Stops on Non-Overflowing Desktop Tables:** `index.html:249, 534, 641` (`.swiss-table-wrap`) place 3 static wrapper `<div>`s in the desktop keyboard Tab sequence (`Stop #29` in `1280px` trace) even when `scrollWidth === clientWidth` (`1174px`).
  6. **Focus Ring Color Inconsistency on `#scale-scrubber`:** `#scale-scrubber:focus-visible` uses a cyan `2px solid rgb(34, 211, 238)` outline (`Tab Stop #19`), whereas every other control on `/` uses `2px solid rgb(253, 224, 71)` (`--accent-bright`).

#### `M-06` `[VERIFIED]` Interactive State Audit (`#neuro-fault-btn`, `#arch-drawer-open`, `.hud-tab`, `/support/` Controls)
- **`#neuro-fault-btn` (`index.html:117`, `assets/critical.css:800-865, 1075-1086`, `neuro-spectacle.js:1225-1293`):**
  - **Rest / `:hover` / `:focus-visible` / `:active`:** All four CSS pseudo-states are distinct (`rest`: `rgba(245,158,11,0.12)` fill + `rgba(253,224,71,0.45)` border; `:hover`: `0.22` fill + `#fde047` border + `translateY(-1px)`; `:focus-visible`: adds `2px solid #fde047` at `3px` offset; `:active`: `scale(0.961)` press).
  - **Gap 1 — Zero Active Simulation Feedback on the Button:** Clicking `#neuro-fault-btn` triggers a `4,200ms` fault simulation (`injectFault()`), updating `#neuro-readout` text and drawing the red `EOL FAULT` node shockwave on `#neuro-synapse-canvas`, **but `#neuro-fault-btn` itself never changes state** (no `[data-simulating="true"]`, no label/status change, no cooldown/active badge).
  - **Gap 2 — Off-Screen Canvas Action on Click:** `#neuro-control-bar` sits at the bottom of `#hero` (`y ≈ 900px` on desktop, `y ≈ 1840px` on mobile), while the severed Tier-0 node (`y = 0.165` of `#hero`) renders near the top of `#hero`. On `<= 900px`-tall laptops and all mobile screens, **the user clicks `⚡ Simulate EOL Swap` while the simulated fault animation happens scrolled off-screen above the viewport!**
- **`#arch-drawer-open` & `#arch-spec-drawer` (`index.html:96, 675`, `assets/critical.css:1122-1164`, `assets/home.css:3444-3548`):**
  - **Drawer Transition & Focus Lifecycle (Verified Working):** Clicking `#arch-drawer-open` opens `<dialog id="arch-spec-drawer">` via `showModal()` (`opacity: 0 -> 1`, `translateX(24px) -> 0`), moves focus immediately to `button#arch-drawer-close`, locks background scroll (`overscroll-behavior: contain`), and pressing `Escape` closes the modal and **cleanly restores focus to `#arch-drawer-open`**.
  - **Gap 1 — Missing `:active` State:** Computed style on mouse-down is identical to `:hover` (`active diff: NONE`).
  - **Gap 2 — Coarse-Pointer Failure (`34px < 44px`):** Fails `44px` on touch screens due to `:where(.arch-spec-btn)` (`H-03`).
  - **Gap 3 — Dual-Accent Focus Clash & Tight Neighbor Clearance:** `:focus-visible` turns border/text cyan (`#22d3ee`) while applying the global yellow (`#fde047`) `2px` outline (`3px` offset = `5px` outward spread) inside a `7.2px` flex gap (`2.2px` from sibling `Command ⌘K`). Inside `#arch-spec-drawer`, `#arch-drawer-close`'s top focus outline sits within `1px` of `dialog.arch-drawer`'s `overflow: hidden` top clip edge.
- **Other Interactive State Gaps:**
  - `.hud-tab` (`#command-deck`): Arrow-key roving `tabindex` (`0` / `-1`) and `aria-selected` switching work properly, but `.hud-tab` has **zero `:active` press state** and active tab has **zero `:hover` response**.
  - `/support/` `.btn-primary`, `.btn-outline`, `.tz-btn`, `.lang-btn`: **Zero `:active` press feedback** (`scale` / `translateY`).
  - `/support/` `.form-control`: **Zero `:hover` border feedback** (unlike `#contact .form-control` on `/`) and `<select class="form-control">` uses unstyled browser-native arrow flush against the border.

#### `M-07` `[NEEDS-VERIFICATION]` Default Foveal X-Ray Hover Occlusion & Residual `initParallaxArchitecture()` Inline 3D Tilt
- **Foveal X-Ray (`neuro-spectacle.js:448-501`, `assets/home.css:2525-2585, 3362-3370`):** Because X-ray defaults to `FOVEAL` (`fullMode = false`), moving a pointer across any `.interactive-card` in `#services` or `#pc-builds` to read the card or click `INSPECT` opens a `255px`-radius SVG schematic directly over the prose and table rows, causing simultaneous foreground/background text overlap in the `145px`–`255px` feather zone. Confirm whether default should remain `FOVEAL` (with an opaque mask core / tighter feather) or start `OFF` until `#neuro-xray-toggle` is engaged.
- **Residual JS 3D Tilt (`script.js:72-95`, `tests/ui-interactions.test.js:90-106`):** `home.css:3190-3195` removed 3D perspective (`.matrix-cell { perspective: none }`), yet `initParallaxArchitecture()` still attaches `mousemove` listeners that set dead `--m-x`/`--m-y` inline styles and `rotateX`/`rotateY` transforms. Confirm before removing because `tests/ui-interactions.test.js` explicitly tests `--m-x`/`--m-y`.

---

### Low Severity (`P3`)

#### `L-01` `[VERIFIED]` Non-Functional `cubic-bezier(...)` Fallbacks Before `var(--spring-*)`
- **Files & Lines:** `assets/core.css:81-82`, `assets/core.css:556-557`, `assets/core.css:765-766`.
- **Cause:** Declaring `transition-timing-function: cubic-bezier(...);` immediately before `transition-timing-function: var(--spring-gentle);` discards the `cubic-bezier` declaration at CSS parse time because custom property `var()` substitution occurs at computed-value time. (`linear()` is Baseline Widely Available since Dec 2023, so either inline `linear()` or remove the dead duplicate line.)

#### `L-02` `[VERIFIED]` `.sys-badge` Static-vs-Link Affordance Ambiguity & `#contact-organization` Placeholder Clipping
- **Files & Selectors:** `assets/home.css:625-645, 3402` (`span.sys-badge` in `#services` vs `a.sys-badge` in `#services` NODE-02 and `#pc-builds`); `index.html:590` (`input#contact-organization` placeholder `"Company, studio, or hiring team"` truncates to `"Company, studio, or hiring tea"` at `253px` width on `1280px` desktop).

#### `L-03` `[VERIFIED]` `design.md` Out of Sync with Production Tokens
- **File:** `design.md:4-25` lists `background: "#090B10"`, `secondary: "#111827"`, `neutral: "#E2E8F0"`, `h1: 3rem`, `rounded: 4px / 8px`, none of which match `assets/core.css` (`#080c12`, `#edf2f7`) or `/` (`2px` / `0px` Swiss radii).

---

## 3. Exhaustive CSS Custom Property Census

Every custom property (`--*`) was scanned across all `.css`, `.js`, `.ts`, `.html`, `worker/*`, and `tests/*` files (`98` declared/registered properties + `16` runtime JS properties).

### 3.1 Verification of Guarded `core.css` Tokens & `--xray-*`

> **Proof Methodology:** Checked across all 7 stylesheets (`core.css`, `critical.css`, `home.css`, `support.css`, `daedalus.css`, `admin.css`, `not-found.css`), all 7 HTML entry points, all production JS/TS scripts (`script.js`, `neuro-spectacle.js`, `command-palette.js`, `support/support.js`, `DaedalusX64/daedalus.js`, `admin/admin.js`, `sw.js`, `worker/*`), and all Jest/Playwright tests.

| Custom Property | Declared / Set Where | `var()` / JS Read Consumers Across Repo | Verified Status & Action Recommendation |
| :--- | :--- | :--- | :--- |
| `--xray-x`, `--xray-y` | **Runtime JS:** `neuro-spectacle.js:462-463` (`card.style.setProperty('--xray-x', ...)`) | **Active CSS:** `assets/home.css:2538, 2543` (`circle at var(--xray-x, 50%) var(--xray-y, 50%)`) + `tests/neuro-spectacle.test.js:102-103` | **`[VERIFIED ACTIVE — KEEP]`** Intentionally unregistered in `@property` so pointer tracking does not lag under CSS transitions (`home.css:2532` comment), with safe `50%` fallback. Optional polish: declare `--xray-x: 50%; --xray-y: 50%;` on `.interactive-card` for static CSS linters. |
| `--xray-inner`, `--xray-outer` | `@property` in `assets/home.css:9-20` + `:hover` / `[data-xray-mode="full"]` (`home.css:2571-2582`) | **Active CSS:** `assets/home.css:2534-2545` | **`[VERIFIED ACTIVE — KEEP]`** Registered `<length-percentage>` custom properties driving smooth spotlight radius transitions. |
| `--bg-elevated` | `assets/core.css:100` (`#0c1018`) & `assets/support.css:8` (`#0d1320`) | **0 consumers** across all CSS, JS/TS, HTML, and tests | **`[VERIFIED UNCONSUMED — WIRE UP, DO NOT DELETE]`** Canonical Tier-2 surface token bypassed by 11 hardcoded `#0b1018` declarations in `critical.css`/`home.css`. Consolidate `#0b1018`/`#0c1018`/`#0d1320` onto `var(--bg-elevated)`. |
| `--bg-card-hover` | `assets/core.css:102` (`rgba(19, 27, 43, 0.94)`) | **0 consumers** across all CSS, JS/TS, HTML, and tests | **`[VERIFIED UNCONSUMED — WIRE UP, DO NOT DELETE]`** Canonical interactive hover surface bypassed by hardcoded `#111927`, `#121822`, `#131c2b`, `#141b26`. Wire hover/active surfaces to `var(--bg-card-hover)`. |
| `--surface-glass` | `assets/core.css:103` (`rgba(10, 15, 25, 0.84)`) | **0 consumers** (only `--surface-glass-strong` on line 104 is consumed at `core.css:535`) | **`[VERIFIED UNCONSUMED — WIRE UP OR CONSOLIDATE]`** Bypassed by hardcoded translucent header/panel fills (`support.css:40` `rgba(8,12,20,0.9)`, `critical.css:33`). Wire sticky headers to it or consolidate with `--surface-glass-strong`. |
| `--shadow-optical-sm` | `assets/core.css:116` | **0 consumers** (only `--shadow-optical-lg` is consumed at `core.css:549`) | **`[VERIFIED UNCONSUMED — WIRE UP ON ELEVATED CONTROLS/CARDS]`** Bypassed by inline `0 2px 6px rgba(0,0,0,0.38)` (`core.css:388,480`) and `support.css:340`. |
| `--border-bright` | `assets/core.css:135` (`rgba(245, 158, 11, 0.42)`) | **0 consumers** across all CSS, JS/TS, HTML, and tests | **`[VERIFIED UNCONSUMED — WIRE UP, DO NOT DELETE]`** Bypassed by hardcoded `rgba(245, 158, 11, 0.34)` (`core.css:777`), `rgba(253, 224, 71, 0.35)`–`0.45` (`home.css` / `critical.css`). |
| `--duration-spring` | `assets/core.css:151` (`420ms`) | **0 consumers** (`--duration-fast` & `--duration-optical` are active) | **`[VERIFIED UNCONSUMED — WIRE UP OR RETIRE]`** View transitions & dialogs hardcode `0.46s` / `0.28s` (`core.css:80, 555`). Either bind spring transitions to `var(--duration-spring)` or remove. |
| `--bg-obsidian` | `assets/core.css:98` (`#080c12`) | **0 consumers** (`--bg-pure: #080c12` on line 99 is used across `core.css`, `daedalus.css`, `support.css`, `not-found.css`) | **`[VERIFIED DUPLICATE ALIAS OF --bg-pure]`** Identical `#080c12` value to `--bg-pure` one line below; safe to retire in favor of `--bg-pure` (and replace 25 hardcoded `#080c12` literals with `var(--bg-pure)`). |
| `--font-sans` | `assets/core.css:141` (`var(--font-display)`) | **0 consumers** (`--font-display`, `--font-body`, `--font-mono` are active) | **`[VERIFIED UNCONSUMED & SEMANTICALLY MISLEADING]`** Aliases Space Grotesk (`--font-display`) rather than Inter (`--font-body`); safe to retire once confirmed. |
| `--in-oklch` | `assets/core.css:95, 163` (`in oklch`) | **0 consumers** (`--in-oklab` is used 9 times across `core.css` & `daedalus.css`) | **`[VERIFIED UNCONSUMED — INTENTIONALLY AVOIDED ON DARK STOPS]`** `core.css:105` explicitly warns neutral dark stops must use `var(--in-oklab)` (never `oklch`) to prevent magenta hue shifts. Keep only if reserved for high-chroma accent gradients, or retire. |

### 3.2 Additional Orphaned / Write-Only Custom Properties Discovered Across Routes

| Custom Property | Location | Finding |
| :--- | :--- | :--- |
| `--route-green`, `--route-border-glow`, `--route-gold`, `--route-magenta`, `--route-orange` | `assets/core.css:174-189` | Declared on `[data-route="support"\|"daedalus"\|"admin"]`, **0 `var()` consumers** anywhere (`--route-accent` only has 1 consumer at `core.css:910` `form:tool-form-active`). Should become the canonical mechanism replacing broken `@layer pages { :root }` overrides (`H-02`)! |
| `--m-x`, `--m-y` | `script.js:85-86` (`setProperty`) | Written on every `mousemove` rAF on `.interactive-card`; **0 CSS consumers** (tested in `tests/ui-interactions.test.js:90-106`). |
| `--signal-pct` | `script.js:307, 501, 505, 513` (`setProperty`) | Written alongside `--signal-scale`; **`--signal-scale` IS consumed** in `home.css`, **`--signal-pct` has 0 CSS consumers**. |
| `--split-ratio` | `assets/daedalus.css:712` + `DaedalusX64/daedalus.js:556, 1373` | Declared & updated via `setProperty` alongside `--split-pct`; **`--split-pct` IS consumed** in `daedalus.css`, **`--split-ratio` has 0 CSS consumers**. |
| `--accent-hover` (`support.css:13`), `--accent-green-glow`, `--accent-cyan-glow`, `--accent-blue`, `--accent-magenta` (`daedalus.css:11-16`) | Route `:root` blocks | Declared in route stylesheets with **0 `var()` consumers**. |

---

## 4. Component Variant Cluster Audit (Intentional Semantics vs. Accidental Drift)

| Cluster | Selectors Audited | Intentional Semantic / State Variants (Preserve) | Accidental Drift / Defects (Consolidate) |
| :--- | :--- | :--- | :--- |
| **1. `Btn-primitives`** | `.btn-primitive` (`/`), `.btn` (`/support/`), `.copy-button`, `.cmd-palette-trigger`, `.arch-spec-btn` | Primary yellow CTA (`#fde047` fill, dark text) vs. secondary slate outline vs. inline utility micro-button (`.copy-button`, `.cmd-palette-trigger`) | Two parallel class systems (`.btn-primitive.primary`/`.secondary` on `/` with `2px` radius & `#64748b` border vs `.btn.btn-primary`/`.btn-outline` on `/support/` with `6px` radius, `1.35:1` low-contrast border, missing `font-family` leaking `Arial` on `<button class="btn">`, and zero `:active` state). |
| **2. `Buttons`** | All `<button>`, `a.btn*`, `.nav-pill a`, `.accordion-toggle-all`, `#hud-ping-btn`, `.node-inspect-btn`, `.lang-btn`, `.tz-btn`, `a.sys-badge` | Destructive/fault amber (`#neuro-fault-btn`), cyan telemetry inspect (`.node-inspect-btn`), segmented toggles (`.lang-btn`, `.tz-btn`), disabled mock chrome (`div.win-btn[aria-disabled="true"]`) | **9 distinct desktop button heights** (`28.6px`, `32px`, `34px`, `36px`, `38px`, `40px`, `43px`, `44px`, `52px`/`54.8px`), missing `:active` press states on 6 button classes, coarse-pointer `<44px` failures (`H-03`), and `a.sys-badge` indistinguishable from static `span.sys-badge`. |
| **3. `Neuro-ctrl-btns`** | `#neuro-fault-btn`, `#neuro-pause-btn`, `#neuro-xray-toggle`, `#neuro-audio-toggle` (+ `.scale-detent-btn`) | `--accent` amber styling on `#neuro-fault-btn` vs neutral slate on toggle controls; `.neuro-state-chip` (`FOVEAL`/`FULL`, `OFF`/`ON`) | `#neuro-fault-btn` provides no running/active visual state during the `4.2s` EOL simulation (`M-06`); `.scale-detent-btn` (`43px`, `Arial` font leak) lacks `font-family: var(--font-mono)` on the button element itself. |
| **4. `Hud-tabs`** | `.hud-tab[role="tab"]` (`#tab-btn-topology`, `#tab-btn-mcp`, `#tab-btn-sec`) | Active tab (`aria-selected="true"`, `#fde047` text + bottom indicator + `rgba(253,224,71,0.07)` tint, `tabindex="0"`) vs inactive (`#94a3b8`, `tabindex="-1"`) | `.hud-tab` retains `border-radius: 4px 4px 0 0` inside a `0px`-radius Swiss `#command-deck` panel; drops to `0.58rem` (`9.28px`) at `<=640px`; fails `44px` touch target (`38px`) due to `:where()` (`H-03`); zero `:active` state. |
| **5. `Pipe-steps`** | `#tools .pipe-step` (`.is-active-stage`, `.is-complete-stage`), `#command-deck .topo-node` (`.pulsing`) | `.is-active-stage` (`#121822` fill + `#fde047` border), `.is-complete-stage` (`#0b1614` fill + emerald border), `.topo-node.pulsing` (active edge probe highlight) | Verified non-interactive telemetry stage indicators (`div.pipe-step`), not buttons—lack of `:hover`/`:focus` is **intentional**, not a bug. However, `.pipe-step-num` (`9.28px`) is under-sized and stage fills (`#121822`, `#141b26`) are untokenized one-offs. |
| **6. `Timeline-cards`** | `article.timeline-card` (`.timeline-card--spotlight`) on `/`; `.card`, `.audience-card`, `.review-card` on `/support/` | `.timeline-card--spotlight` emerald square marker (`DaedalusX64` origin highlight) vs yellow markers on recent roles; `.review-card--featured` full-span highlight | On `/support/`, `.audience-card` is severely broken by unscoped `header`/`footer` (`H-01`). Typography across card bodies drifts between `14.24px` (`.timeline-desc`), `14.72px` (`/support/ .card p`), `15.04px` (`.review-quote`), and `15.36px` (`/` `.card-text`). |
| **7. `Labels`** | `label`, `legend`, `.section-tag`, `.section-title` (`/support/` kicker), `.solutions-tag`, `.hud-tag`, `.status-badge`, `.cmd-item-group` | Section eyebrow kickers (mono uppercase accent), status pills (emerald `ONLINE` / `MEASURED OUTCOMES`), form field `<label>`s (sentence-case `Inter 600`) | Form `<label>` is `#edf2f7` (`--text-main`, `13.44px`) on `/` vs `#94a3b8` (`--text-muted`, `13.6px`) on `/support/`. Eyebrow kickers use `.section-tag` (`0.72rem` yellow) on `/` vs `.section-title` (`0.82rem` amber-due-to-`H-02`) on `/support/`—while `.section-title` on `/` means the `42.4px` `<h2>`! |
| **8. `Nodes`** | `.topbar-node`, `.node-cluster`, `.topo-node`, `.manifesto-node`, `.memory-node` | Semantic telemetry states on `.memory-node` (`.safe`, `.corrupt`, `.repaired`) and `.manifesto-node.warn` (orange left rule) | Class naming collision ("node" spans `10.56px` inline IDs, `22×22px` visualizer cells, `58px` HUD rows, and `255px` prose panels); `.node-cluster` (`9.28px`) and `.topbar-node` (`10.56px`) use sub-11px orphan sizes. |
| **9. `List Items`** | `.solution-row`, `.node-list li`, `.card-tech-list li`, `.trust-pill`, `.promise-item`, `.card-checklist li`, `.cmd-palette-item` | Structured card lists (`.trust-pill`, `.promise-item`) vs terminal bullet checklists (`.node-list li`, `.card-checklist li`) | Bullet checklists drift across `11.84px` JetBrains Mono (`/support/ .card-checklist`), `13.44px` Inter (`/` `.card-tech-list`), and `14.08px` Inter (`/` `.node-list`). Safari `list-style: none` `<ul>`s outside `<nav>` (`.trust-strip`, `.promise-grid`) omit `role="list"`. |
| **10. `Section-paddings`** | `.hero-viewport`, `.scale-instrument-section`, `.section-padding` (`.section-surface`) on `/`; `.hero`, `.promise-section`, `.audience-section`, `.services`, `.reviews-section`, `.quote-section`, `.booking-section`, `.pedigree`, `.faq-section` on `/support/` | Alternating `#080c12` / `#0b1018` full-bleed bands (`.section-surface`) + compact hero/instrument vertical framing on `/`; boxed callout panels (`.promise-section`, `.quote-section`, `.booking-section`) on `/support/` | `/` is well-systematized (`clamp(3.5rem, 6vw, 5.25rem)` = `76.8px` @1280 across 7 sections, `56px` on `#scale-instrument`), whereas `/support/` uses **9 different ad-hoc pixel paddings** (`52/44px`, `30px`, `20/28px`, `40/54px`, `24/44px`, `34px`, `50/60px`, `50/64px`). |
| **11. `Req-stars`** | `span.req-star` on `/` (`#contact-form`) and `/support/` (`#booking-form`) | Visual required-field indicator (`*` paired with native `required` attribute) | `/` renders `.req-star` in `#fde047` (`--accent-bright`, `700`, `12.48px` in legend / `13.44px` in labels); `/support/` renders `.req-star` in `var(--accent)` (`#f59e0b` amber due to `H-02`, or `#22d3ee` cyan if `H-02` is fixed—neither matching `/`’s `#fde047`). |
| **12. `Inputs`** | `#contact .form-control` (`/`), `.form-control` (`/support/`), `.cmd-palette-input`, `#scale-scrubber`, `.quote-pill input`, `#contact-website` | `max(1rem, 1em)` (`16px`) on text/select/textarea prevents iOS auto-zoom; `field-sizing: content` on `textarea`; `tabindex="-1"` honeypot (`#contact-website`) | Severe `/` vs `/support/` divergence: `#070a11` + `2px` radius + `1px solid #64748b` (`3.9:1`) + `:hover` state + custom SVG `<select>` chevron on `/`, vs `#080c14` + `6px` radius + `rgba(148,163,184,0.2)` (`1.35:1`, fails WCAG 1.4.11) + no `:hover` + unstyled `<select>` arrow on `/support/`. `#contact-organization` placeholder truncates at `1280px`. |

---

## 5. Prioritized Fix Plan & Remediation Log (`fix/design-system-ui-audit`)

> **Remediation Status (2026-12-29 — Verified):** Following explicit user confirmation authorizing edits across both `/` and `/support/` (preserving sharp Swiss `0–2px` geometry on `/`, approachable `6–10px` radii on `/support/`, opaque-core `FOVEAL` X-ray hover mask, and flat Swiss cards retiring `initParallaxArchitecture` 3D tilt), all Phase 1–3 remediations below have been implemented and verified across `pnpm run audit:triad`, `pnpm run test:unit` (18/18 suites), `pnpm run test:e2e` (34/34 Playwright specs), and live computed-style/overflow/coarse-pointer checks.

### Phase 1 — Critical Bug, Cascade-Layer & Accessibility Fixes (`P0`–`P1`)
1. **Fix `/support/` Unscoped `<header>` & `<footer>` Collision (`H-01`):**
   - Scope `assets/support.css:38` and `1061` to `.support-header` / `body > header` and `body > footer` (and tighten `assets/core.css:38` to `:where(#site-header, .sys-header, body > header)`), eliminating sticky card headers painting over the navbar, oversized black card footers in `#who-i-help`, and duplicate `view-transition-name: site-header` errors.
2. **Fix Cascade-Layer Token Inversion & `@layer` Order (`H-02`):**
   - Declare `@layer reset, tokens, base, layout, components, pages, utilities;` upfront in `assets/core.css:6` (aligning `not-found.css`'s `@layer layout` and `AGENTS.md`).
   - Move `:root` and `[data-route="*"]` token blocks into `@layer tokens` (or map `support.css`, `daedalus.css`, and `admin.css` to `[data-route="..."]` / `--route-*` tokens) so route-level `--accent` (`#22d3ee` cyan on `/support/`) and `--border-glow` resolve as authored without unlayered clobbering.
3. **Fix Coarse-Pointer `44×44px` & Forced-Colors `:where()` Specificity Bug (`H-03`):**
   - Replace `:where(...)` with `:is(...)` inside `@media (pointer: coarse)` and `@media (forced-colors: active)` across `core.css`, `critical.css`, `home.css`, and `daedalus.css`, and add `.accordion-toggle-all` and `a.sys-badge`.
4. **Fix `/support/es/` `1280px` Horizontal Overflow (`H-04`):**
   - Raise `.nav-links-bar` responsive collapse breakpoint (or tighten gap/padding on `[lang="es"]` header) so `/support/es/` satisfies `scrollWidth <= innerWidth` across `1181px`–`1310px` (including `1280px`).
5. **Fix WCAG 1.4.11 & 2.4.7 Contrast on `/support/` & `a.skip-link` (`H-05`, `M-05`):**
   - Upgrade `/support/` control border token (`--border-control: #64748b` or `rgba(148, 163, 184, 0.46)`, `>= 3:1` contrast) on `.form-control`, `.btn-outline`, `.quote-pill`, `.quote-addon`, and `.slot-btn`.
   - Fix `.tz-btn:focus-visible` to use an outer high-contrast `2px solid var(--accent-bright)` ring (`outline-offset: 2px`) instead of an invisible `-2px` inset amber ring on yellow fill.
   - Change `.skip-link` in `assets/core.css:340-357` to `position: fixed`, hide via `translate: 0 calc(-100% - 16px)`, reveal at `inset-block-start: 8px; inset-inline-start: 8px` on `:focus-visible` (preventing viewport outline clipping), add `outline: none` to `<main id="main-content" tabindex="-1">` across all routes, and add `a.skip-link` + `id="main-content"` to `admin/index.html`.

### Phase 2 — Design-Token Consolidation, Typography Scale & Form Reset (`P2`)
1. **Form-Control Font Inheritance (`M-01`):**
   - Add `:where(button, input, select, textarea) { font-family: inherit; font-size: 100%; color: inherit; }` to `assets/core.css` `@layer reset` and explicit `font-family: var(--font-mono)` on `.scale-detent-btn`, eliminating all `Arial` UA leaks.
2. **Dark Surface & Custom Property Consolidation (`M-03`, §3):**
   - Canonize 4 dark surface tiers in `core.css`:
     - `--bg-recessed: #060a10` (canvas wells & form inputs, replacing `#060a10`, `#070a11`, `#07090e`, `#080c14` input fills)
     - `--bg-pure: #080c12` (page ground; replace 25 hardcoded `#080c12` literals; retire duplicate `--bg-obsidian`)
     - `--bg-elevated: #0b1018` (elevated panels/cards; wire up 11 hardcoded `#0b1018` occurrences and `/support/` `#0d1320`)
     - `--bg-card-hover: #131c2b` / `rgba(19, 27, 43, 0.94)` (interactive hover/active/kbd fills, replacing `#111927`, `#121822`, `#131c2b`, `#141b26`)
   - Add `--border-control: #64748b` (`>= 3:1` WCAG 1.4.11 control border) and wire up `--border-bright`, `--surface-glass`, and `--shadow-optical-sm`.
   - Retire confirmed dead/misleading tokens (`--bg-obsidian`, `--font-sans`, `--in-oklch`, write-only `--signal-pct`, `--split-ratio`, and unused route `--accent-hover`/`--accent-*-glow`).
3. **Modular Type Scale Consolidation (`M-04`):**
   - Introduce 8 shared typography scale tokens in `core.css` (`--text-2xs: 0.6875rem` `11px`, `--text-xs: 0.75rem` `12px`, `--text-sm: 0.875rem` `14px`, `--text-base: 1rem` `16px`, `--text-lg: 1.25rem` `20px`, `--text-xl: 1.5rem` `24px`, `--text-2xl: clamp(1.75rem, 1.2rem + 2vw, 2.65rem)`, `--text-hero: clamp(2.15rem, 1.35rem + 2.65vw, 3.5rem)`), collapsing the 30+ `0.01rem` orphan steps (`9.28px`, `9.6px`, `10.56px`, `11.84px`, `12.16px`, `13.6px`, `15.36px`, `22.72px`) and fixing pure-`vw` `clamp()` on `h2.scale-instrument-title`.

### Phase 3 — Interactive State Parity & Aesthetic Alignment (`P2`–`P3`)
1. **Interactive State Fixes (`M-06`):**
   - `#neuro-fault-btn`: Add `[data-simulating="true"]` active visual state + label update (`⚡ Swapping EOL Node…`) during the `4.2s` simulation, and bring the hero topology canvas into view (or display an inline status pulse in `#neuro-control-bar`) when triggered from below the fold.
   - `#arch-drawer-open`, `.hud-tab`, and `/support/` `.btn` + `.form-control`: Add tactile `:active` press feedback (`translateY(1px)` / `scale(0.98)` under `prefers-reduced-motion: no-preference`), unify `:focus-visible` ring polarity (avoiding dual cyan-border + yellow-ring clash), add `:hover` border feedback + custom SVG `<select>` chevron to `/support/` `.form-control`, and remove static `tabindex="0"` from non-overflowing `.swiss-table-wrap` wrappers.
2. **Design-Intent Confirmation Items (`M-02`, `M-07`, `L-01`–`L-03`):**
   - Align `/` mobile menu drawer (`.nav-links.active`), shared `core.css` chrome, and `design.md` once route-aesthetic direction (`/` Swiss `2px` vs `/support/` `6px`–`10px`) is confirmed.
   - Confirm whether `.interactive-card` X-ray should default to `OFF` or opaque-core `FOVEAL`, and whether `initParallaxArchitecture()` (`--m-x`/`--m-y` in `script.js` + `tests/ui-interactions.test.js`) should be retired.
