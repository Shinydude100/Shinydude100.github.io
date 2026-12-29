---
name: daca.me
description: Professional portfolio for Systems Infrastructure Lead & Security Architect, plus local DFW IT support storefront.
colors:
  primary: "#FDE047"
  secondary: "#0B1018"
  recessed: "#060A10"
  hover: "#111927"
  controlBorder: "#64748B"
  neutral: "#F8FAFC"
  background: "#080C12"
  accentCyan: "#22D3EE"
  accentGreen: "#10B981"
typography:
  h1:
    fontFamily: "'Space Grotesk', sans-serif"
    fontSize: "clamp(2.2rem, 1.55rem + 2.5vw, 3.35rem)"
  body-md:
    fontFamily: "'Inter', sans-serif"
    fontSize: "1rem"
  terminal:
    fontFamily: "'JetBrains Mono', monospace"
    fontSize: "0.75rem"
  scale:
    text-2xs: "0.6875rem"
    text-xs: "0.75rem"
    text-sm: "0.875rem"
    text-base: "1rem"
    text-lg: "1.125rem"
    text-xl: "1.375rem"
    text-2xl: "clamp(1.65rem, 1.35rem + 1.2vw, 2.15rem)"
    text-hero: "clamp(2.2rem, 1.55rem + 2.5vw, 3.35rem)"
rounded:
  portfolio-swiss: "0px – 2px"
  support-storefront: "6px – 10px"
spacing:
  sm: 8px
  md: 16px
---

## Overview
A hardened, Swiss-grid engineering aesthetic (`daca.me/`) paired with an approachable local technical dispatch storefront (`daca.me/support/`). All routes share a single cascade-layered token foundation (`@layer reset, tokens, base, layout, components, pages, utilities`) in `assets/core.css`.

## Colors
The 4-tier dark surface hierarchy and WCAG AA/1.4.11 control tokens:
- **Background (`--bg-pure: #080C12`):** Primary canvas across all routes.
- **Recessed (`--bg-recessed: #060A10`):** Form wells, code containers, and canvas frames.
- **Elevated (`--bg-elevated: #0B1018`):** Matte Swiss cards, drawers, headers, and panels.
- **Card Hover (`--bg-card-hover: #111927`):** Active list items, hovered controls, and table headers.
- **Control Border (`--border-control: #64748B`):** Non-text interactive control boundary (`>= 3.9:1` contrast against dark surfaces).
- **Primary (`--accent-bright: #FDE047`):** High-visibility yellow used for primary CTAs, active tabs, and `:focus-visible` outlines.
- **Route Accents:** `--accent-cyan: #22D3EE` (secondary hover polarity on `/`; primary route accent on `/support/` and `/admin/`) and `--accent-green: #10B981` (healthy telemetry and verified pricing).

## Typography
Self-hosted variable `.woff2` fonts (`Space Grotesk`, `Inter`, `JetBrains Mono`) mapped to an 8-step modular type scale (`--text-2xs` `11px` floor through zoom-safe `rem + vw` `clamp()` headings).

## Layout
Spacing and padding follow a strict, grid-based rhythm with zero horizontal overflow across `375px`, `768px`, `1280px`, and `1440px` viewports and `>= 44x44px` coarse-pointer targets.

## Shapes
- **Portfolio (`/`):** Sharp Swiss matte geometry (`0px` containers, `2px` buttons/badges/inputs, zero 3D tilt).
- **Support Storefront (`/support/`):** Approachable card and control radii (`6px` buttons/inputs, `8px–10px` cards).
