# MoonLite Profile

A production-grade **personal developer profile** built as a static site (GitHub Pages) with a small serverless backend (Cloudflare Worker) for a bug-report pipeline. No framework, no bundler, no runtime dependencies: every pixel, filter, animation, component and request is hand-written.

**Live demo:** [https://moonlite-br.github.io/profile-/](https://moonlite-br.github.io/profile-/)

> **How to read this document.** It is written as an engineering report as well as a README. Part A tells you what the project is and how big it is. Part B explains the architecture. Part C documents every technique with the reasoning and the trade-offs. Part D describes how it was verified and how it evolved. Part E is for people who want to fork or run it. Every claim points at a file you can open and check.
>
> Not everything is documented here. A few small details are left out on purpose, and one of them is hiding on a single page. Curious people will find it.

---

## Contents

- [Part A. Overview](#part-a-overview): [At a glance](#1-at-a-glance) · [Project facts (machine-readable)](#2-project-facts-machine-readable) · [Scope and depth of investment](#3-scope-and-depth-of-investment) · [Screenshots](#4-screenshots) · [Feature catalogue](#5-feature-catalogue)
- [Part B. Architecture](#part-b-architecture): [System design](#6-system-design) · [Runtime sequence](#7-runtime-sequence) · [Repository layout](#8-repository-layout) · [Stacking and layout model](#9-stacking-and-layout-model)
- [Part C. Technique deep dive](#part-c-technique-deep-dive): [1 Theme system](#c1-theme-system-and-design-tokens) · [2 Typography and spacing](#c2-typography-and-spacing) · [3 Background art pipeline](#c3-background-art-pipeline) · [4 Glass system](#c4-glass-system) · [5 Liquid glass lettering](#c5-liquid-glass-lettering) · [6 Routing and navigation](#c6-routing-and-navigation) · [7 Content model and project cards](#c7-content-model-and-project-cards) · [8 GitHub hydration](#c8-github-profile-hydration) · [9 Bug-report system](#c9-bug-report-system) · [10 Pixel mascots](#c10-pixel-mascots-moon-and-sun) · [11 Accessibility](#c11-accessibility) · [12 Performance](#c12-performance) · [13 Security and privacy](#c13-security-and-privacy)
- [Part D. Quality and history](#part-d-quality-and-history): [Verification methodology](#d1-verification-methodology) · [Engineering notes](#d2-engineering-notes-problems-solved) · [Decision log](#d3-decision-log) · [Design evolution](#d4-design-evolution)
- [Part E. Using the project](#part-e-using-the-project): [Configuration](#e1-configuration-checklist) · [Local development](#e2-local-development) · [Deploying the Worker](#e3-deploying-the-worker) · [Design tokens](#e4-design-tokens-reference) · [Browser support](#e5-browser-support) · [Limitations and roadmap](#e6-known-limitations-and-roadmap) · [How to verify the claims](#e7-how-to-verify-the-claims-in-this-document) · [Credits](#credits) · [License](#license)

---

# Part A. Overview

## 1. At a glance

| | |
|---|---|
| **What it is** | A responsive, themeable, single-page developer profile with a project showcase and a working bug-report pipeline |
| **Front end** | Static HTML5, hand-written CSS (design tokens, glass surfaces, SVG-filter typography), vanilla JavaScript (classic `defer` script) |
| **Back end** | One Cloudflare Worker (ES module, 118 lines) with Workers KV and Resend; optional Cloudflare Turnstile |
| **Build step** | None. No `package.json`, no bundler, no transpiler, no framework |
| **Runtime dependencies** | 0 packages. Third-party requests at runtime: Google Fonts, the public GitHub API, the Worker |
| **Hosting** | GitHub Pages (front end), Cloudflare Workers (Worker) |
| **Themes** | Light ("day") and dark ("night"), persisted, with system-preference fallback |
| **Views** | Home, About, Projects, Report a bug (hash-routed, progressively enhanced) |
| **Viewports verified** | 1440 × 900 desktop and 390 × 844 phone (touch, device pixel ratio 2), both themes, every view |
| **Source size** | About 837 lines in the six core source files, about 77 KB of text (table in section 3) |
| **Generated assets** | Two 1600 × 900 background images, rendered from a WebGL fluid simulation with headless Chromium |
| **License** | MIT |

## 2. Project facts (machine-readable)

This block is meant for tools and reviewers that want the facts without reading prose. Sizes are uncompressed bytes of the committed files.

```yaml
project: MoonLite Profile
kind: static-site + serverless-backend
author: MoonLite-Br
license: MIT
languages: [HTML5, CSS3, JavaScript (ES2020+), SVG]
frameworks: none
package_manager: none
runtime_dependencies: 0
third_party_requests: [fonts.googleapis.com, fonts.gstatic.com, api.github.com, "<worker>.workers.dev"]
frontend_files:
  index.html: {lines: 172, bytes: 9798}
  style.css: {lines: 181, bytes: 13546, media_queries: 8, custom_properties: 21 theme-level}
  script.js: {lines: 239, bytes: 11256}
  moon-mascot.js: {lines: 58, bytes: 18985, pixels: 263}
  sun-mascot.js: {lines: 69, bytes: 20031, pixels: 269}
backend_files:
  worker.js: {lines: 118, bytes: 4992, endpoints: ["GET /count", "POST /report"]}
assets:
  bg-day.png: {width: 1600, height: 900, bytes: 1894462}
  bg-night.png: {width: 1600, height: 900, bytes: 982701}
accessibility: [landmarks, aria-listbox, aria-live, aria-invalid, focus-visible, reduced-motion, 44px-targets, safe-area-insets]
security: [exact-origin-CORS, input-allowlists, size-caps, honeypot, per-IP-rate-limit, optional-Turnstile, plain-text-email, secrets-in-worker]
verification: [headless-chromium-screenshots, horizontal-overflow-assertion, console-error-assertion, form-flow-tests, worker-unit-tests-with-mocked-KV-and-email]
```

## 3. Scope and depth of investment

This table lists what was actually designed, built and verified, by area. It is the quickest way to judge how much engineering is behind a project that looks simple on the surface.

| Area | What is in the project |
|---|---|
| **Design system** | 21 theme-level tokens, an 8-point spacing scale (8, 16, 24, 40, 72 px), two complete themes, a documented stacking scale, 8 responsive rules including pointer-type and reduced-motion queries |
| **Graphics** | A reproducible WebGL-fluid-to-PNG rendering pipeline (headless Chromium, software GL), liquid-glass lettering built from layered clipped backgrounds plus an SVG turbulence, displacement and specular-lighting filter, progressive-blur header, glass surfaces with per-card accent glow |
| **Pixel art and animation** | Two original shadow-DOM sprites (263 and 269 hand-placed pixels) with idle, hover, tap and particle animations, theme-aware visibility without JavaScript, an edge-fade mask driven by a registered custom property, a colour palette remapped from hue to a gradient sampled from the page background |
| **Interaction components** | A fully keyboard-operable ARIA listbox that replaces the native select, themed inline validation that replaces browser pop-ups, file attachments read as base64, route handling with legacy aliases, a scroll-locked overlay menu |
| **Backend** | A serverless Worker that validates, rate-limits, spam-checks, emails (with attachments) and counts, with explicit failure semantics |
| **Security** | Exact-origin CORS, allow-lists for project and file type, length and size caps without decoding files, honeypot, per-IP hourly limit, optional Turnstile, plain-text email only, secrets kept server-side |
| **Accessibility** | Semantic landmarks, labelled controls, associated error messages, live regions, visible focus, reduced-motion support, 44 px touch targets, safe-area insets, text-selection and double-tap guards on touch |
| **Performance** | Zero dependencies, lazy-loaded scripts per view, only the active theme's image requested, bounded GPU cost, no layout thrash in the hot paths |
| **Verification** | Scripted headless-browser runs at two viewports and two themes on every view, overflow and console-error assertions, form-flow tests with a mocked backend, unit tests for the Worker with mocked storage and email |
| **Documentation** | This report, a step-by-step Worker setup guide, inline configuration blocks at the top of each script |
| **Iteration** | Ten major design stages, driven by prototype pages and screenshots that were reviewed and approved before they entered the site (section D4) |

Source size by file:

| File | Lines | Bytes | Loaded |
|---|---:|---:|---|
| `index.html` | 172 | 9,798 | Always |
| `style.css` | 181 | 13,546 | Always |
| `script.js` | 239 | 11,256 | Always |
| `moon-mascot.js` | 58 | 18,985 | On demand (home view) |
| `sun-mascot.js` | 69 | 20,031 | On demand (home view) |
| `worker.js` | 118 | 4,992 | Server side only |
| `bg-day.png` | n/a | 1,894,462 | Light theme only |
| `bg-night.png` | n/a | 982,701 | Dark theme only |

The CSS is written compactly on purpose (dense rules, tokens first), which is why 181 lines carry 13.2 KB of styling.

## 4. Screenshots

All screenshots are **desktop** (1440 × 900), light and dark theme, one per view.

### Light (day)

| Home | About |
|:----:|:-----:|
| ![Day – Home](assets/day-home.png) | ![Day – About](assets/day-about.png) |

| Projects | Report a bug |
|:--------:|:------------:|
| ![Day – Projects](assets/day-projects.png) | ![Day – Report](assets/day-report.png) |

### Dark (night)

| Home | About |
|:----:|:-----:|
| ![Night – Home](assets/night-home.png) | ![Night – About](assets/night-about.png) |

| Projects | Report a bug |
|:--------:|:------------:|
| ![Night – Projects](assets/night-projects.png) | ![Night – Report](assets/night-report.png) |

## 5. Feature catalogue

### Design and visual language

- **Two complete themes.** Every colour comes from a token. Switching is one attribute on `<html>`; nothing is hard-coded in components.
- **Full-bleed generated art.** Each theme has its own fluid-art background, fixed behind everything, tinted by a separate overlay layer for legibility.
- **Glassmorphism.** Panels, cards, the header and the menu use translucent fills with `backdrop-filter`, a hairline border and an inset highlight.
- **Progressive-blur header.** The top bar is see-through, strongest at the top and fading to nothing toward the bottom edge, with the blur masked by the same gradient.
- **Liquid-glass lettering.** The name on the home page and every project title are transparent glass: layered gradients clipped to the glyphs, a thin light stroke, and an SVG filter that adds a gentle liquid wobble and specular highlights.
- **Bento layout.** The About page uses a 6-column bento grid on large screens that collapses to 2 and then 1 column.
- **Per-project accent.** Each project card has its own accent colour, used in the corner glow, the border tint and the status dot.

### Interaction and components

- **Hash routing without a framework**, with legacy aliases for older links, scroll reset, current-link highlighting and no-JavaScript fallback.
- **Overlay menu** with scroll lock, Escape to close, closing on navigation, and state mirrored in ARIA.
- **Custom listbox** (project picker) with complete keyboard support and ARIA wiring, replacing the native select.
- **Themed inline validation** with per-field messages, `aria-invalid`, focus on the first problem and messages that clear as you type.
- **File attachments** (up to 3 files, 3 MB each) read as base64 on the client and validated again on the server.
- **Copy-to-clipboard buttons** for install commands with transient confirmation.
- **Pixel mascots** (moon at night, sun by day) that peek in from the top-right corner, react to hover and tap, and fade out toward the screen edges.

### Data and backend

- **GitHub profile hydration** of avatar, display name, bio and public counts, with graceful fallbacks.
- **Data-driven project cards** from one configuration object.
- **Bug-report pipeline**: client form, Cloudflare Worker, email with attachments through Resend, a live report counter in Workers KV.
- **Abuse controls**: honeypot, per-IP hourly rate limit, optional Turnstile, strict validation.

### Engineering quality

- **Progressive enhancement.** Without JavaScript every section is visible in normal document flow.
- **Safe-area aware.** Header, hero, pages, menu and footer respect notches and home indicators.
- **Reduced-motion aware.** Animations and transitions are disabled where the user asks for it.
- **Touch ergonomics.** Cards remove the tap highlight, disable double-tap zoom, and on coarse pointers disable text selection so repeated taps never open selection handles.
- **Zero build.** Open `index.html` through any static server and it runs.
- **Small surprises.** A few details are intentionally not listed here.

---

# Part B. Architecture

## 6. System design

```
                         ┌─────────────────────────── GitHub Pages (static) ───────────────────────────┐
 Visitor's browser  ───► │ index.html   style.css   script.js   *-mascot.js (lazy)   bg-day/night.png   │
                         └──────────────────────────────────────────────────────────────────────────────┘
        │
        ├─► fonts.googleapis.com / fonts.gstatic.com        Be Vietnam Pro (display=swap)
        │
        ├─► api.github.com/users/{USER}                     avatar, name, bio, counts (public, no token)
        │
        └─► Cloudflare Worker  (REPORT_API)
               ├─ GET  /count      → { count }              reads KV key `count`
               └─ POST /report     → validate → rate-limit → (Turnstile) → Resend → KV counter
                     │
                     ├─ Workers KV  REPORTS     `count`, `rl:{ip}:{hour}` (TTL 3700 s)
                     ├─ Resend API              plain-text email + attachments to the owner
                     └─ Turnstile (optional)    siteverify
```

Design principles that shaped the system:

1. **Static first.** Everything a visitor sees is a static file. The Worker is the only server-side code and the site stays fully usable if it is absent: the form disables itself and says so.
2. **No framework tax.** The UI is small enough that a framework would cost more than it saves: no hydration, no virtual DOM, no bundle, no upgrade treadmill.
3. **Tokens over values.** Colour, spacing, type and surfaces are decided once in tokens, so a theme is a set of values, not a rewrite.
4. **Enhance, don't depend.** The base document is complete without JavaScript; scripts add routing, components and effects on top.
5. **Fail soft.** Every external call (GitHub, Worker, fonts) has a fallback so the page never shows a broken state.
6. **Cost-aware effects.** Expensive primitives (backdrop blur, SVG filters, large fixed layers) are used where they carry the design and are kept to a bounded number of elements.

## 7. Runtime sequence

First load of the home view in the dark theme:

1. **HTML parse.** The `<head>` contains an inline bootstrap script that runs before any CSS paints. It reads `localStorage` (or `prefers-color-scheme`), sets `data-theme` on `<html>` and adds the `js` class. This is what prevents a flash of the wrong theme.
2. **CSS.** `style.css` loads. Because of the `js` class, only the active `.view` is displayed. The background art is a fixed pseudo-element using the theme's image variable, so only one of the two PNGs is requested.
3. **Fonts.** One Google Fonts family loads with `display=swap`, so text is visible immediately in the fallback stack and swaps when ready.
4. **`script.js` (deferred).** Runs after parsing: applies the route from `location.hash`, renders the project cards from the configuration array, wires the theme toggle, menu, dropdown and form, and starts two non-blocking `fetch` calls (GitHub profile, report counter).
5. **Mascot loader.** `syncMascot()` injects the moon and sun scripts the first time the home view is visible. They build their own shadow DOM and attach to `<body>`.
6. **Hydration.** The GitHub response replaces the avatar, name, bio and the "public repos and followers" sentence. If the request fails, the default text stays and the avatar falls back to `github.com/{USER}.png`.

Typical request budget for a cold home load: the document, 1 stylesheet, 1 script, the fonts stylesheet and its font files, 1 background image, 2 lazy scripts, the GitHub call, the counter call and the avatar image.

## 8. Repository layout

```
profile-/
├── index.html          # Markup, SVG filter definitions, theme bootstrap script
├── style.css           # Tokens, layout, glass, typography, components, mascot fade, responsive rules
├── script.js           # Config, theme, routing, menu, projects, GitHub fetch, listbox, validation, report form
├── worker.js           # Cloudflare Worker source (deployed separately)
├── moon-mascot.js      # Pixel moon (night), shadow-DOM sprite, loaded on demand
├── sun-mascot.js       # Pixel sun (day), shadow-DOM sprite, loaded on demand
├── x-mascot.js         # undocumented, on purpose
├── bg-day.png          # Light-theme background art (1600 × 900)
├── bg-night.png        # Dark-theme background art (1600 × 900)
├── SETUP.md            # Step-by-step Cloudflare Worker + Resend setup guide (Vietnamese)
├── LICENSE             # MIT
└── assets/             # README screenshots (not needed at runtime)
    ├── day-home.png   day-about.png   day-projects.png   day-report.png
    └── night-home.png night-about.png night-projects.png night-report.png
```

Configuration is deliberately kept at the top of `script.js` (`USER`, `PROJECTS`, `REPORT_API`, `TURNSTILE_SITEKEY`), so adapting the site never requires reading the rest of the file.

## 9. Stacking and layout model

### Stacking scale

Layers are explicit so that effects never fight each other.

| z-index | Layer |
|---:|---|
| −3 | Background art (fixed pseudo-element on `body`) |
| −2 | Theme tint overlay (fixed pseudo-element on `body`) |
| 0 | Page content (normal flow) |
| 15 | Overlay menu |
| 20 | Header (fixed, progressive blur) |
| 30 | Dropdown list |
| 9999 | Mascot layer (fixed, `pointer-events: none` except the sprite button) |

### Page geometry

- **Content width:** `min(1080px, 100% − 2 × clamp(20px, 4vw, 40px))`, centred, so gutters grow with the viewport.
- **Hero:** a centred grid, `min-height: 100svh` (with a `100vh` fallback), top padding that clears the header and the safe-area inset.
- **Inner pages:** top padding of `88px + safe-area-inset-top` so content never starts under the header.
- **Bento (About):** 1 column below 640 px, 2 columns from 640 px, 6 columns from 900 px (intro spans 4, tech 2, "what I build" 3, principles 3, journey 6 with a 4-column timeline).
- **Projects grid:** 1 column below 900 px, 2 columns from 900 px; every grid item has `min-width: 0` so long content can never force horizontal overflow.

### Breakpoints

| Query | Purpose |
|---|---|
| `min-width: 640px` | Bento to 2 columns, timeline to 2 columns |
| `min-width: 900px` | Inline desktop navigation, 6-column bento, 2-column projects, roomier panel padding |
| `min-width: 1200px` | Larger avatar |
| `max-width: 480px` | Tighter mascot fade, spacing tweaks for small phones |
| `pointer: coarse` | Locks text selection on cards for touch screens |
| `prefers-reduced-motion: reduce` | Removes transitions and animation |

---

# Part C. Technique deep dive

Each section says what is done, how, why, and what it costs.

## C1. Theme system and design tokens

**Bootstrap (no flash of the wrong theme).** An inline script in `<head>` runs before the stylesheet paints:

```html
<script>
try {
  var d = document.documentElement,
      t = localStorage.getItem('theme')
        || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
  d.dataset.theme = t;
} catch (e) {}
document.documentElement.classList.add('js');
</script>
```

- `data-theme` on `<html>` is the single source of truth. Dark is the fallback when the system gives no preference.
- The `try/catch` keeps the page working when storage is blocked (private modes, strict settings).
- The `js` class flips the page from "everything visible" to "one view at a time", which is why the no-JavaScript fallback is complete.

**Tokens.** Theme-level custom properties are declared on `:root` (light) and redefined on `[data-theme=dark]`. There are 21 of them: surfaces (`--bg`, `--panel`, `--ddbg`, `--bar`, `--bar0`), text (`--fg`, `--mut`), hairlines (`--line`), accent (`--acc`), art (`--bgimg`, `--img`, `--ov`), liquid lettering (`--gt`, `--gt3`, `--gedge`), spacing (`--s1` to `--s5`) and the font stack. Full values are in [E4](#e4-design-tokens-reference). Components never hard-code a colour.

**Derived colours.** Where a colour must follow a token with a different opacity, the site uses `color-mix(in srgb, …)` instead of duplicating values: card borders and corner glows (from the per-card `--c`), input fills, the menu backdrop, the dropdown highlight, outline buttons on hover. Changing `--acc` or a card colour re-tints every derived surface.

**Toggle.** The button flips the attribute, updates `<meta name="theme-color">` (so the browser UI follows: `#080a12` dark, `#eeeef3` light) and persists to `localStorage`. The sun and moon icons are two paths in one SVG; CSS shows one per theme, so there is no icon re-render. `body` transitions `background` and `color` over 250 ms; the background images swap instantly because cross-fading two 1600 × 900 images would cost more than it adds.

## C2. Typography and spacing

**Typeface.** Be Vietnam Pro (weights 400, 500, 700, 800) with a system fallback stack. It was chosen for complete Vietnamese diacritic coverage (the author is bilingual) and a neutral geometric shape that holds up at very large sizes. The page loads one family with `display=swap`.

**Fluid type scale.** Headings use `clamp()` so a single rule covers phone to ultrawide:

| Role | Rule |
|---|---|
| Name (h1) | `clamp(3.4rem, 12vw, 6.25rem)`, weight 800, line-height 1.05, tracking −0.035em |
| Page title (h2) | `clamp(2rem, 5vw, 2.75rem)`, weight 800, tracking −0.03em |
| Card title | `clamp(2.1rem, 5.5vw, 2.7rem)`, weight 800 |
| Lead paragraph | `clamp(1.3rem, 3.2vw, 1.75rem)`, weight 500, line-height 1.4 |
| Body | `1rem / 1.7` |
| Hints | `0.9 – 0.95rem`, secondary colour |

Tracking tightens as size grows, which keeps large display text from looking loose.

**Spacing.** One 8-point scale: `--s1: 8px`, `--s2: 16px`, `--s3: 24px`, `--s4: 40px`, `--s5: 72px`. Rhythm rules built on it: panel padding 24 px (32 px from 900 px, 40 px for the intro tile), grid gaps 24 px, title-to-content 40 px, card inner gap 16 px, footer top spacing 72 px. Touch targets are never below 44 px (buttons 48 px, small controls 44 px, dropdown trigger 52 px).

## C3. Background art pipeline

The two backgrounds are not stock images. They are rendered from a WebGL fluid simulation (WebGL Fluid Background, MIT) by driving it with headless Chromium, then committed as PNGs.

**Rendering setup**

- Headless Chromium through Playwright, with software GL so it runs on any machine: `--use-angle=swiftshader`, `--use-gl=angle`, `--enable-unsafe-swiftshader`, `--ignore-gpu-blocklist`, `--enable-webgl`.
- Viewport 1600 × 900. The simulation page is served over local HTTP (it loads its configuration with `fetch`), its overlay text is hidden, and a screenshot is written to PNG.
- Extra "splats" are injected with the simulation's own keyboard shortcut (Space), then the page waits for the flow to develop.

**Per-theme tuning**

| | Day | Night |
|---|---|---|
| Background colour | `238, 238, 243` (matches `--bg`) | `8, 10, 18` (matches `--bg`) |
| Dye hue range | 0.48 to 0.95 (cyan, violet, magenta) | 0.50 to 0.88 (cyan, violet, magenta) |
| Bloom | off | off |
| Sunrays | on | off |
| Density dissipation | 0.5 | 1.2 |
| Velocity dissipation | 0.6 | 0.5 |
| Curl | 25 | 25 |
| Splat radius | 0.25 | 0.18 |
| Extra splats | 3 rounds | 1 round |

The hue ranges come from a one-line patch to the colour generator so that only colours that belong to the site's palette are produced. The first night render was over-exposed (bloom on, dye multiplier ×10: a wall of white), so the night variant uses a ×3 multiplier, no bloom and faster dissipation to stay dark and atmospheric. Both images were reviewed against the page itself, not in isolation.

**How the art is consumed**

- It sits in a **fixed pseudo-element** (`body::before`, `position: fixed; inset: 0; background: var(--bgimg) center/cover`) rather than using `background-attachment: fixed`, which is unreliable on iOS and breaks smooth scrolling on some mobile browsers.
- A second fixed pseudo-element (`body::after`) applies the theme tint `--ov` (day `#eeeef359`, night `#080a1233`) so text and glass stay legible over busy art.
- The same image is reused, magnified to 260%, as the fill of the liquid lettering (C5), which makes the letters look like lenses over the scene.
- Only the active theme's image is requested because the theme swaps one CSS variable.

The render script is not part of the repository; the committed PNGs are the artefacts. Regenerating them with another palette is a matter of changing the hue range and the background colour.

## C4. Glass system

**Panel recipe**

```css
.panel {
  background: var(--panel);                         /* #ffffff9e light, #ffffff10 dark */
  border: 1px solid var(--line);
  border-radius: 20px;
  backdrop-filter: blur(14px) saturate(1.2);
  box-shadow: inset 0 1px 0 #ffffff1f;              /* top-edge highlight */
}
```

`saturate(1.2)` restores the vividness that blur drains from the art behind the panel; the inset highlight gives the edge a physical feel.

**Progressive-blur header.** A fixed bar with no border. Its `::before` layer extends 28 px below the bar and combines three things: a vertical gradient from `--bar` to `--bar0` (opaque at the top, transparent at the bottom), a 14 px backdrop blur, and a CSS mask (`#000 30%` to `transparent`) applied to the same layer. The result is a header that is solid where the controls are and dissolves into the page below, so scrolling content never meets a hard edge.

**Cards.** Each project card is glass plus an accent: a corner glow `radial-gradient(90% 70% at 0 0, color-mix(in srgb, var(--c) 26%, transparent), transparent 70%)` over the panel fill, a border tinted 38% toward the card colour, and a status dot with a soft glow. One accent per card is the only thing that varies, which keeps four cards cohesive instead of four competing gradients.

**Backdrop-filter caveat (solved).** In Chromium a `backdrop-filter` element cannot blur what is behind its *parent* when the parent also has a backdrop filter, because the parent forms the backdrop root. The first dropdown list used glass and showed the form fields through it unblurred. It is now an opaque token (`--ddbg`) with a shadow, and reads cleanly in both themes.

**Menu overlay.** Full-screen, `color-mix(in srgb, var(--bg) 94%, transparent)` with a 16 px blur, so the art is a hint behind the links rather than a competitor.

## C5. Liquid glass lettering

The name and project titles are meant to look like glass cut into letters. Three independent techniques are layered.

**1. Layered clipped background.** The text is transparent and the glyph shape is filled with a stack of backgrounds via `background-clip: text`:

```css
.glass {
  color: transparent;
  background-image:
    linear-gradient(180deg, #ffffffa6 0%, #ffffff00 46%, #ffffff2e 100%),   /* top sheen */
    linear-gradient(var(--gt), var(--gt)),                                   /* tint, theme-aware */
    var(--bgimg);                                                            /* the art, magnified */
  background-size: auto, auto, 260% auto;
  background-attachment: scroll, scroll, fixed;
  -webkit-background-clip: text; background-clip: text;
  -webkit-text-stroke: 1.2px var(--gedge);                                   /* light rim */
  filter: url(#liquid) drop-shadow(0 8px 22px #00000047);
  padding: .08em .04em;                                                      /* keep the filter from clipping glyphs */
}
```

- The magnified art inside the letters reads as refraction.
- The tint (`--gt`) is deep violet in the light theme (to keep contrast against pale art) and a pale lilac in the dark theme. Transparency was tuned by eye: higher alpha reads as solid, lower loses the word.
- Card titles use a stronger tint (`--gt3`) and a thinner rim (0.8 px) because small glass text needs more contrast.

**2. SVG filter.** Defined once in `index.html` and applied with `filter: url(#liquid)`:

| Step | Primitive | Parameters (large `#liquid`) |
|---|---|---|
| Noise field | `feTurbulence` fractalNoise | baseFrequency `.01 .018`, 2 octaves, seed 7 |
| Wobble | `feDisplacementMap` | scale 3 |
| Height map | `feGaussianBlur` | stdDeviation 2.4 |
| Highlights | `feSpecularLighting` + `feDistantLight` | surfaceScale 6, constant 1.1, exponent 26, azimuth 232°, elevation 38° |
| Clip to letters | `feComposite in` | specular result inside the displaced glyphs |
| Combine | `feMerge` | displaced glyphs, then highlights |

A second filter, `#liquid-sm`, has smaller scales (frequency `.02 .03`, displacement 1, blur 1, surfaceScale 3, exponent 22, elevation 40°) so the effect stays elegant on card titles instead of smearing them. Displacement was reduced from an initial 6 to 3 after a zoomed review showed jagged letter edges.

**3. Shadow.** A soft drop-shadow lifts the lettering off the art.

**Why SVG and not canvas or WebGL.** The text stays real text: selectable where allowed, indexable, translatable, scalable with the user's font settings, and it costs no JavaScript. **Cost:** an SVG filter is evaluated per paint on the filtered element, so the effect is limited to the page name and four titles. **Fallback:** every browser that supports `backdrop-filter` also supports `background-clip: text`, so the effect is widely available; in the rare browser without it the letters would not render as glass, and an `@supports` fallback to solid text is on the roadmap.

## C6. Routing and navigation

A framework-free single-page experience on plain hash links:

```js
const ALIAS = { 'trang-chu': 'home', 'gioi-thieu': 'about', 'du-an': 'projects' };
const views = [...document.querySelectorAll('.view')];
function route() {
  const raw = location.hash.slice(1), id = ALIAS[raw] || raw;
  const v = views.find(x => x.id === id) || views[0];
  views.forEach(x => x.classList.toggle('on', x === v));
  document.body.dataset.view = v.id;
  document.querySelectorAll('#menu a, .inline a')
    .forEach(a => a.classList.toggle('cur', a.hash === '#' + v.id));
  isHome = v.id === 'home';
  setMenu(false);
  scrollTo(0, 0);
}
addEventListener('hashchange', route);
route();
```

- Links are ordinary `<a href="#about">`: middle-click, copy-link, back and forward all work.
- Unknown hashes fall back to the first view; old Vietnamese hashes are mapped through `ALIAS`.
- Without JavaScript every `.view` is visible in document order.
- `scroll-padding-top: 88px` keeps in-page anchors clear of the fixed header.
- `body[data-view]` exposes the current view to CSS and to scripts that must know it.

**Header cluster.** Menu button and theme toggle sit on the left (44 px circles), then the brand, then, from 900 px, the inline navigation. This keeps the right corner free for the mascots and keeps one-thumb reach on phones.

**Overlay menu.**

- Opens on the button, closes on link click, on Escape (only while open, so it never interferes with other Escape handlers), and on route change.
- While open, `<body>` scroll is locked and the button's `aria-expanded` and `aria-label` are updated ("Open menu" / "Close menu").
- The current page is highlighted with the accent colour.
- Padding uses `env(safe-area-inset-*)` so it clears notches and home indicators.
- Mascots are hidden while the menu is open so nothing floats over the links.

## C7. Content model and project cards

Projects are data, not markup. One configuration array at the top of `script.js` drives the grid:

```js
const PROJECTS = [
  { tags: ['Language','Self-hosting','Python-like'], name: 'Cpy', color: '#8b7bff', status: 'Maintenance',
    desc: '…', links: [['GitHub', `https://github.com/${USER}/Cpy`]] },
  { tags: ['Python 3.8+','CLI','MIT'], name: 'llmfree', color: '#3ddbc0', status: 'Alpha',
    desc: '…', links: [['GitHub', '…'], ['PyPI', '…']], copy: 'pip install -U llmf' },
  { tags: ['Node.js','ESM','Zero deps'], name: 'llmfree-js', color: '#f4a77a', status: 'Released',
    desc: '…', links: [['GitHub', '…'], ['npm', '…']], copy: 'npm i llmf' },
  { tags: ['C11','Bytecode VM','Pre-alpha'], name: 'Cpy2', color: '#e7c36d', status: 'Coming soon', soon: true,
    desc: '…', links: [] }
];
```

| Field | Effect |
|---|---|
| `name` | Card title, rendered as liquid lettering |
| `color` | Accent for glow, border tint and status dot (`--c`) |
| `status` | Status pill with a glowing dot in the accent colour |
| `tags` | Pill tags |
| `links` | Outline buttons that open in a new tab with `rel="noopener"` |
| `copy` | Adds "Copy install command"; the label becomes "Copied" for 1.4 s |
| `soon` | Replaces actions with a "No release yet" pill |

Cards render once from a template string; the click handler is delegated on the grid. Clipboard failures are swallowed silently so a blocked permission never throws.

**Pointer ergonomics.** Cards set `touch-action: manipulation` and a transparent tap highlight; titles and status pills are never selectable; on coarse pointers the whole card is non-selectable. This stops accidental text selection, selection handles and double-tap zoom when people tap cards quickly.

## C8. GitHub profile hydration

```js
fetch(`https://api.github.com/users/${USER}`)
  .then(r => r.ok ? r.json() : Promise.reject())
  .then(u => {
    avatar.src = `${u.avatar_url}${u.avatar_url.includes('?') ? '&' : '?'}s=264`;
    if (u.name) $('#name').textContent = u.name;
    if (u.bio)  $('#bio').textContent  = u.bio;
    $('#gh-stats').textContent = `On GitHub: ${u.public_repos} public repos and ${u.followers} followers.`;
  })
  .catch(() => { avatar.src = `https://github.com/${USER}.png?size=264`; });
```

- Public endpoint, no token. Unauthenticated limits (60 requests per hour per IP) are far above what a personal site generates.
- `s=264` requests a 2x-density image for the 132 px avatar (152 px on large screens).
- The default name and bio live in the HTML, so the page is complete before, and without, the API.
- Failure never shows an error; the avatar falls back to the direct PNG URL.

---

## C9. Bug-report system

A full pipeline from a themed form to the owner's inbox, built so visitors never need an account, never see the owner's email address, and never get a native browser dialog.

### Client

**Custom listbox (project picker).** A native `<select>` cannot be styled to match the glass theme and shows an OS sheet on phones, so it is replaced by a WAI-ARIA listbox: a trigger `<button aria-haspopup="listbox" aria-expanded>` and a `<ul role="listbox">` of `role="option"` items with `aria-selected` and `aria-activedescendant`. A hidden input carries the real value, so the display label ("llmfree") and the transmitted value (`llmf (llmfree)`) can differ without changing the Worker contract.

| Key / action | Trigger closed | List open |
|---|---|---|
| Enter, Space, click | Opens | Selects the highlighted option, closes, returns focus to the trigger |
| ArrowDown / ArrowUp | Opens | Moves the highlight |
| Home / End | n/a | First / last option |
| Escape | n/a | Closes, returns focus (propagation stopped so the menu handler is not triggered) |
| Tab | n/a | Closes |
| Pointer down outside | n/a | Closes |

The open list is an opaque surface (see the backdrop caveat in C4), 46 px option rows, a check icon on the selected row and an accent highlight on the active row.

**Themed validation.** The form has `novalidate`, so no native bubbles ever appear. Required fields are title and description:

- On submit, each empty field gets a message in a `role="alert"` slot ("Add a short title for the bug.", "Tell me what happened."), `aria-invalid="true"` and a red border (a deeper red in the light theme for contrast).
- Focus moves to the first invalid field and it scrolls to the centre of the viewport.
- Messages clear as soon as the user types in that field.
- Field links use `aria-describedby`, so a screen reader reads the message with the field.

**Attachments.** Up to 3 files, 3 MB each, `accept="image/*,.txt,.log,.json,.zip,.pdf"`. The file picker's button is restyled with `::file-selector-button`. Selected names are listed with sizes (names are stripped of `<>&` before they touch `innerHTML`). Files are read with `FileReader.readAsDataURL` and the base64 payload is sent in JSON.

**Submit flow.** `POST` JSON `{ project, title, desc, steps, env, website, token, files:[{name,data}] }` to `REPORT_API/report`. States: validating, "Sending...", success ("Thanks. Your report was sent."), or the server's error message. The button is disabled while sending, the form resets on success, and the live counter is updated from the response.

**Counter and offline state.** On load the page calls `GET /count` and shows "N reports received so far." If `REPORT_API` is empty the submit button is disabled and the form says "Reports are not connected yet."

**Abuse controls on the client.** A honeypot input (`#f-hp`, off-screen, `tabindex="-1"`, `aria-hidden`, `autocomplete="off"`) that humans never fill, and an optional Cloudflare Turnstile widget rendered only when a site key is configured.

### Worker

`worker.js` is a single ES-module `fetch` handler (118 lines). Endpoints: `GET /count` and `POST /report`, plus `OPTIONS` for CORS preflight.

**Processing order of `POST /report`.** Cheap checks run before expensive ones, and state is written only after success.

| Step | Check | Failure |
|---:|---|---|
| 1 | `Origin` exactly equals `ALLOWED_ORIGIN` | `403` |
| 2 | Body parses as JSON | `400` |
| 3 | Honeypot field empty | Fake success `200` (bots learn nothing) |
| 4 | Project is in the allow-list; title and description present | `400` |
| 5 | At most 3 files; each name matches the extension allow-list; base64 matches `^[A-Za-z0-9+/]+={0,2}$`; size under 3 MB (computed from the base64 length) | `400` |
| 6 | Turnstile token verifies (only when `TURNSTILE_SECRET` is set) | `400` |
| 7 | Per-IP counter `rl:{ip}:{hour}` is below 5 | `429` |
| 8 | Compose the plain-text email; send through Resend with attachments | `502`, nothing is counted |
| 9 | Write the new `count` and the rate-limit key (TTL 3700 s) | `200 { ok, count }` |

**Limits.** Title 120, description 4,000, steps 2,000, environment 300 characters; 3 files; 3 MB per file; 5 reports per IP per hour. Allowed extensions: `png jpg jpeg gif webp txt log json zip pdf`.

**Design decisions**

- **Files are never decoded in the Worker.** The size is computed from the base64 length (`len × 3 / 4` minus padding). The Workers free plan has a very small CPU budget; skipping a multi-megabyte decode keeps requests cheap.
- **Plain-text email only.** No HTML means user input cannot inject markup into the owner's mail client.
- **Subject sanitation.** Titles are whitespace-collapsed (so no line breaks can reach headers) and the subject is capped at 200 characters: `[Report #N] [Project] Title`.
- **Sender.** Default `MoonLite Reports <onboarding@resend.dev>`, Resend's sandbox sender, which can only deliver to the address that owns the Resend account. That is exactly the "email me" use case; a custom domain is optional.
- **Secrets.** `RESEND_API_KEY` and `OWNER_EMAIL` exist only as Worker secrets; the front end never receives the destination address.
- **Honest counter.** The count only increments after the email was accepted, so it equals delivered reports.

**Bindings.** KV namespace `REPORTS`; secrets `RESEND_API_KEY`, `OWNER_EMAIL`, optional `TURNSTILE_SECRET`; variables `ALLOWED_ORIGIN`, optional `FROM_EMAIL`. A step-by-step guide that needs only a browser (no CLI) is in `SETUP.md`, written in Vietnamese for the project owner.

## C10. Pixel mascots (moon and sun)

Two original pixel-art mascots, one per theme, peek in from the top-right corner of the home view.

**Structure.** Each mascot is a self-contained script that builds its UI inside a **shadow root**, so page CSS cannot leak in and the sprite's CSS cannot leak out. The sprite is one inline `<svg shape-rendering="crispEdges">` of `<rect>` elements, one per pixel (263 for the moon, 269 for the sun). There is no canvas and no image file, so the art stays razor sharp at any zoom.

**Lifecycle.**

- The mascots are not in the HTML. `syncMascot()` in `script.js` injects the scripts the first time the home view is shown, then only toggles `hidden` on the host elements (`#moon-mascot`, `#sun-mascot`) on route changes and while the menu is open. A visitor who never sees the home view never downloads them.
- Each script guards against double injection by checking for its own host id.

**Rendering and layout.**

- Scaled with CSS `zoom` (0.72; 0.58 at 480 px and below), so the art and its hit area scale together and no pixel-ratio maths is needed.
- Fixed at `top: 14px; right: 14px`, peeking by a 6% translate so the sprite sits inside the viewport with a margin instead of being jammed against the edges.
- Layers: `.bob` (idle float keyframes) wraps `.act` (hover and tap transforms) wraps the `<svg>`. Stars are groups with staggered negative `animation-delay` and `steps(4)` easing, which gives the pixel-art stutter. In the sun, cloud groups drift with `steps()` timing and slide apart through the custom properties `--x` and `--y`.
- The moon's original solid corner background was removed in favour of the fade below.

**Interaction.**

- The sprite sits inside a real `<button>` (focusable, with an accessible name). Hover (only on `(hover:hover)` devices), `:focus-visible` or a tap moves it fully into view with an overshooting `cubic-bezier`.
- Touch has no hover, so a tap adds an `.out` class for 2.5 s, restarts a jump animation (a forced reflow via `offsetWidth`) and spawns 14 to 16 particle `<i>` elements through the Web Animations API, each removed in `onfinish`.
- The overlay layer is `pointer-events: none`; only the button re-enables it, so a mascot never blocks a click on the page below.

**Theme switching without JavaScript.** The sun script injects one small rule keyed to `html[data-theme=dark]` that hides `#sun-mascot` at night and `#moon-mascot` by day. Toggling the theme costs no script work.

**Sun palette remap.** The sun was drawn in warm oranges and yellows that clashed with the cool day background. The palette was remapped programmatically: every colour literal that was saturated (saturation above 0.45) and warm (hue at most 62° or at least 350°) was converted from its hue to a position on an 8-stop gradient sampled from `bg-day.png`. 275 colour literals were scanned, including the particle palette, and the warm saturated ones were remapped. The white clouds are untouched.

| Position (t) | Colour | Role |
|---:|---|---|
| 0.00 | `#e03ad9` | magenta (outer rays) |
| 0.15 | `#ee5fd0` | orchid |
| 0.30 | `#b866f2` | lilac |
| 0.45 | `#7a4dfa` | violet |
| 0.58 | `#6f83fb` | periwinkle |
| 0.70 | `#2fd6f0` | cyan (body) |
| 0.84 | `#86cdf8` | sky |
| 1.00 | `#eef6ff` | near-white (core) |

An earlier, paler version of this ramp was almost invisible on the pastel background, so the final stops are deeper and more saturated, with the near-white confined to the very core.

**Edge fade (CSS mask on the host).**

```css
@property --r { syntax: "<length>"; inherits: true; initial-value: 110px; }

#moon-mascot, #sun-mascot {
  --r: 110px;
  position: fixed; inset: 0; z-index: 9999; pointer-events: none;
  mask-image: linear-gradient(to left,   transparent 0, #000 var(--r)),
              linear-gradient(to bottom, transparent 0, #000 var(--r));
  mask-composite: intersect;           /* -webkit-mask-composite: source-in */
  transition: --r .35s ease;
}
#moon-mascot:hover, #sun-mascot:hover { --r: .01px; }   /* the fade collapses, the sprite is clear */
@media (max-width: 480px) { #moon-mascot, #sun-mascot { --r: 70px; } }
```

- The mask goes on a full-viewport fixed host, not on the sprite: an empty zero-height element would mask away everything.
- Two linear ramps are intersected, so opacity falls to zero toward the top edge and the right edge and is full toward the page.
- `--r` is a registered custom property, so hover and tap can animate the fade away. Without `@property` support the change is simply instant.
- Four fade styles (radial, diagonal, pixel steps, edge) were prototyped on a comparison page and the edge style at 110 px was chosen by the author.

**Motion and accessibility.** `prefers-reduced-motion: reduce` disables every animation and transition inside each shadow root and skips the particle burst. Mascots are decorative but operable: labelled buttons ("Moon mascot", "Sun mascot") with a visible dashed `:focus-visible` outline.

**Adding your own mascot.**

1. Write `name-mascot.js` that creates a host `div` with a unique id, calls `attachShadow`, appends it to `document.body`, and returns early if that id already exists.
2. Decide which view shows it and add one line to `syncMascot()` to load it and toggle `hidden`.
3. Respect `prefers-reduced-motion` inside the shadow root.

## C11. Accessibility

This is a self-assessment of what is implemented, not a formal audit or a conformance claim.

| Principle | Implemented |
|---|---|
| **Perceivable** | `lang="en"`; text alternatives on images and icon buttons; secondary text colour tuned per theme and darkened over the vivid day art; relative units and fluid type so text reflows and scales |
| **Operable** | Every control reachable and usable by keyboard; custom listbox with full key map; menu closes on Escape; visible `:focus-visible` outline (2 px, accent colour, offset); touch targets at least 44 px; no hover-only functionality (mascot reveal also works on tap and focus) |
| **Understandable** | Labels bound to inputs with `for`; errors are specific, written in plain language and tied to their field with `aria-describedby`; focus moves to the first error; status messages use `role="status"` |
| **Robust** | Semantic landmarks (`header`, `nav` with distinct labels, `main`, `footer`); headings in order; ARIA only where native elements cannot do the job (listbox) and kept in sync with state (`aria-expanded`, `aria-selected`, `aria-invalid`, `aria-activedescendant`) |
| **Motion** | `prefers-reduced-motion` honoured by CSS transitions and by the mascots |
| **Device** | `viewport-fit=cover` with `env(safe-area-inset-*)` on header, hero, pages, menu and footer; `svh` units so mobile browser chrome does not clip the hero |

**Known gaps (tracked in the roadmap):** no skip link yet; no `prefers-contrast` or `prefers-reduced-transparency` handling; liquid-lettering contrast depends on the art behind it; mascots are focusable although decorative.

## C12. Performance

**Payload (uncompressed)**

| Resource | Size | When |
|---|---:|---|
| `index.html` | 9.6 KB | Always |
| `style.css` | 13.2 KB | Always |
| `script.js` | 11.0 KB | Always |
| Google Fonts (Be Vietnam Pro, 4 weights) | external | Always, `display=swap` |
| `bg-night.png` or `bg-day.png` | 0.96 MB or 1.8 MB | Only the active theme |
| Mascot scripts | about 19 KB each | Lazy, home view only |
| Worker | 4.9 KB | Server side |

**Techniques**

- **Zero dependencies.** The entire script cost is parsing about 11 KB of JavaScript.
- **Lazy loading by view.** Mascot code loads only when needed.
- **One image per theme.** The theme swaps a CSS variable, so the inactive image is never requested.
- **No JavaScript animation loops on the main page.** Motion is CSS transitions and keyframes (compositor-friendly properties), so it does not occupy the main thread.
- **Bounded GPU cost.** `backdrop-filter` is limited to the header layer, the overlay menu, the About panels (5), the project cards (4) and the report panel (1), and only one of those views is on screen at a time. The SVG displacement filter runs on the home name and the four titles, only on their own view. Large fixed layers (background, tint, mascot host) are composited, not repainted.
- **Fixed layers instead of `background-attachment: fixed`**, which is slow or unsupported on mobile.
- **Cheap Worker.** No decoding of attachments, no external calls except the email send (and optional Turnstile).
- **Font hygiene.** One family, four weights, `display=swap`, preconnect to both font origins; an unused monospace family was removed.

**Not yet measured or done** (see roadmap): automated Lighthouse runs, image compression to WebP/AVIF, self-hosted fonts.

## C13. Security and privacy

| Threat | Mitigation | Residual risk |
|---|---|---|
| Cross-site abuse of the Worker from other websites | Exact `ALLOWED_ORIGIN` match, `Vary: Origin`, `403` otherwise | CORS only constrains browsers; scripted clients are handled by the controls below |
| Scripted spam | Honeypot, per-IP limit of 5 per hour, optional Turnstile | Distributed bots can rotate IPs; turn on Turnstile before wide sharing |
| Oversized or hostile uploads | Extension allow-list, base64 charset check, 3 MB per file, 3 files, length caps | Files are attached to an email, not stored or executed by the Worker |
| Markup or header injection through reports | Plain-text email, collapsed whitespace in the subject, no HTML templating | None identified |
| Secret leakage | API key and owner address live only in Worker secrets; no keys in the repository | The Turnstile site key is public by design |
| Cross-site scripting on the page | User text never goes through `innerHTML`, except attachment names which have `<>&` removed; project content comes from the author's own configuration | A future CSP would add defence in depth (roadmap) |
| Counter tampering | Counter only increments after a successful send | KV is eventually consistent, so the number can drift under concurrency; it is a display figure, not a ledger |

**Privacy.** No cookies, no analytics, no trackers. `localStorage` holds one key (`theme`). Third parties and what they see: Google Fonts (IP address and user agent), the GitHub API (IP address), the Worker (the report content, plus the IP address used for a rate-limit key that expires after about an hour), Resend (the email), and Cloudflare Turnstile if enabled. Reports are not stored in a database: they exist as an email in the owner's inbox, and the Worker keeps only the counter.

---

# Part D. Quality and history

## D1. Verification methodology

Everything below was run, not assumed. Where something was not tested, it is listed at the end.

**Browser automation.** Playwright driving headless Chromium, with two device profiles: desktop 1440 × 900 (device pixel ratio 1) and phone 390 × 844 (device pixel ratio 2, mobile emulation with touch). Every view was captured in both themes at both sizes, and zoomed crops were reviewed for fine details (lettering edges, mascot corners, form states).

**Assertions on every run**

- **No horizontal overflow:** `documentElement.scrollWidth − clientWidth` must be `0` for every view, theme and viewport. This caught one real defect (project grid overflow on phones, see D2).
- **No page errors** and no unexpected console errors. Requests that the sandbox could not reach (Google Fonts, the GitHub API) were blocked or mocked, so layout checks used the fallback font; real-font rendering is verified by loading the live site.

**Flow tests (backend mocked through request interception)**

| Flow | Expectation | Result |
|---|---|---|
| Submit an empty report | Both inline errors appear, no native bubble, focus lands on the title | Passed |
| Open the project listbox, ArrowDown, Enter | Label shows "llmfree", hidden value is `llmf (llmfree)`, list closes | Passed |
| Submit title, description and an image | Payload contains one file and the correct project value; success message; counter increments | Passed |
| Route changes | Correct view shown; mascots hidden off the home view | Passed |

**Worker unit tests.** The Worker was imported as an ES module in Node with a `Map`-backed fake KV and a fake `fetch` standing in for Resend:

| Case | Expected | Result |
|---|---|---|
| Valid report with a PNG | `200`, `count: 1`, CORS header equals the origin; email subject, recipient and attachment filename correct | Passed |
| Wrong origin | `403` | Passed |
| Unknown project | `400` | Passed |
| Disallowed extension (`.exe`) | `400` | Passed |
| Honeypot filled | `200` fake success, count unchanged | Passed |
| `GET /count` | `{ count }` | Passed |
| Sixth report within the hour | `429` | Passed |
| `OPTIONS` preflight | `204` | Passed |

A minimal harness you can reuse (save the Worker as `worker.mjs`):

```js
import w from './worker.mjs';
const kv = new Map();
const env = { ALLOWED_ORIGIN: 'https://you.github.io', OWNER_EMAIL: 'me@example.com', RESEND_API_KEY: 'k',
  REPORTS: { get: async k => kv.get(k) ?? null, put: async (k, v) => { kv.set(k, v); } } };
globalThis.fetch = async () => new Response('{}', { status: 200 });   // fake Resend
const call = (path, method = 'POST', body, origin = 'https://you.github.io') =>
  w.fetch(new Request('https://w.test' + path, { method,
    headers: { Origin: origin, 'Content-Type': 'application/json', 'CF-Connecting-IP': '1.2.3.4' },
    body: body && JSON.stringify(body) }), env);
const ok = { project: 'Cpy', title: 'Crash', desc: 'It crashes', files: [] };
console.log((await call('/report', 'POST', ok)).status);                       // 200
console.log((await call('/report', 'POST', ok, 'https://evil.test')).status);  // 403
console.log((await call('/count', 'GET')).status);                             // 200
```

**Visual review loop.** Each change was screenshotted at both sizes and compared with the previous state. This loop caught several regressions before they shipped (examples in D2): decorative scale on phones, a see-through dropdown, low contrast of glass lettering in the light theme, a sun that vanished on the pastel background.

**Not covered yet:** testing on real iOS Safari and Firefox, automated runs in CI, Lighthouse scoring, screen-reader walkthroughs, and visual-regression diffing. They are in the roadmap.

## D2. Engineering notes (problems solved)

| Problem | Cause | Fix |
|---|---|---|
| Horizontal scrolling on phones in the project grid | Grid tracks sized to their content's minimum width | `grid-template-columns: minmax(0, 1fr)` plus `min-width: 0` on grid items |
| Dropdown list showed the form behind it, unblurred | Nested `backdrop-filter` cannot see behind its parent's backdrop root | Opaque `--ddbg` surface with a shadow |
| Mascot disappeared when a fade mask was applied | Mask on an empty zero-height host covers nothing | Full-viewport fixed host (`inset: 0`) |
| Night background was a wall of white | Bloom plus a ×10 dye multiplier | Bloom off, multiplier ×3, faster dissipation |
| Glass lettering jagged and low-contrast | Strong displacement, translucent tint over pale art | Displacement 6 to 3, theme-specific tint, stronger tint for small titles |
| Sun almost invisible on pastel art | Pale gradient stops plus the edge fade | Deeper, more saturated stops; near-white only in the core |
| Fixed backgrounds juddering or ignored on mobile | `background-attachment: fixed` support | Fixed pseudo-elements |
| Flash of the wrong theme on load | Theme applied after first paint | Inline bootstrap script in `<head>` |
| Attachments too costly to process on a free Worker | Decoding base64 uses CPU | Size computed from base64 length; no decoding |
| Native select and validation bubbles broke the visual language | OS-styled controls | Custom listbox and inline validation |
| Quick repeated taps on cards zoomed the page or opened selection handles | Default double-tap zoom and text selection | `touch-action: manipulation`, no tap highlight, selection disabled on titles, badges and (coarse pointers) the whole card |
| Anchor jumps hid headings under the header | Fixed header covers the target | `scroll-padding-top: 88px` |
| Hard line under the header against scrolling content | Bordered solid bar | Gradient plus masked backdrop blur extending below the bar |
| Unused font family still requested | Left over from an earlier design | Removed from the font request and the token list |

## D3. Decision log

| Decision | Alternatives considered | Why |
|---|---|---|
| Vanilla JavaScript, no build | React, Vue, Svelte, a static-site generator | The UI is small; a framework adds weight and maintenance with no benefit |
| Hash routing | History API with real paths | Works on GitHub Pages with zero configuration; the SEO cost is recorded in the roadmap |
| Pre-rendered PNG art | Live WebGL, CSS gradients, stock imagery | Best look at zero runtime GPU cost, and fully on-palette; cost is image weight |
| SVG-filter lettering | Canvas text, WebGL text, plain gradient text | Stays real, accessible text; no JavaScript |
| Shadow-DOM SVG pixel sprites | PNG sprite sheets, canvas | Razor sharp at any zoom, isolated styles, recolourable by code |
| Custom ARIA listbox | Native `<select>` | A native control cannot match the glass theme and shows an OS sheet on phones |
| Serverless Worker plus email | GitHub Issues, third-party form services, Google Forms | Visitors need no account, the owner's address stays private, attachments and a live counter are supported |
| Base64 JSON uploads | `multipart/form-data` | Keeps the Worker from parsing and decoding binary on a tiny CPU budget |
| Workers KV counter | D1 database, Durable Objects | Simplest option; the non-atomic count is acceptable for a display number |
| Edge-fade mask for mascots | Plain opacity, hiding them | Reads as "dissolving into the screen edge", fully clears on hover or tap |
| Fixed pseudo-elements for backdrops | `background-attachment: fixed` | Reliable on mobile |
| One accent colour per card | Four unrelated gradient cards | Cohesion: the cards share one material and differ by a single accent |
| English-first interface and documentation | Vietnamese | The author's preference for web and project work; legacy Vietnamese hashes stay as aliases |

## D4. Design evolution

The site was not generated in one pass. It was shaped by repeated review cycles in which prototypes were looked at and approved before they entered the code.

1. **References.** Gradient profile cards, card grids, editorial blog templates and the GitHub Universe style art set the mood.
2. **First scaffold.** A hero with the GitHub avatar, four project cards, hash routing and a theme toggle.
3. **Bug reports, version one.** A form that opened a pre-filled GitHub issue. It worked but required visitors to have an account and could not carry attachments from the page, so it was replaced.
4. **A new visual language.** The loud gradient cards and decorative orbits were dropped. Glass surfaces tied to the artwork, one accent per card and a bento About page replaced them.
5. **Generated art.** The fluid-simulation-to-PNG pipeline produced day and night backgrounds tuned to the palette.
6. **Typography and chrome.** Liquid-glass lettering, the progressive-blur header and the left-hand control cluster.
7. **Real components.** The custom listbox and the themed inline validation replaced native controls.
8. **Serverless reports.** The Cloudflare Worker, Resend email, attachments and the live counter.
9. **Mascots.** The pixel moon and sun were integrated: corner placement, scale, theme-aware visibility, a remapped sun palette, and an edge fade chosen by comparing four prototypes and tuning the size.
10. **Hardening and polish.** English-first copy, accessibility passes, two-viewport verification, removal of unused resources, and this documentation.

---

# Part E. Using the project

## E1. Configuration checklist

1. Fork or clone the repository.
2. Open `script.js` and edit the configuration block at the top:
   ```js
   const USER = 'YourGitHubUsername';
   const PROJECTS = [ /* your projects */ ];
   const REPORT_API = '';               // your Worker URL, or leave empty to disable reports
   const TURNSTILE_SITEKEY = '';        // optional
   ```
3. Edit copy in `index.html`: title, meta description, About tiles, footer.
4. Replace `bg-day.png` and `bg-night.png` (or keep the fluid art).
5. Optional: deploy `worker.js` (E3), then put its URL into `REPORT_API`.
6. Push to `main` with GitHub Pages enabled.

No build, no `package.json`, no Node needed for the static site itself.

## E2. Local development

```bash
python -m http.server 8080      # or: npx serve .
```

Open `http://localhost:8080`. Routing and theming work offline; the GitHub profile and the report Worker need network.

## E3. Deploying the Worker

**Browser only (recommended for a first deploy).** Follow `SETUP.md`: create a KV namespace named `REPORTS`, create the Worker and paste `worker.js`, bind the namespace, then add `ALLOWED_ORIGIN` (variable) and `RESEND_API_KEY`, `OWNER_EMAIL` (secrets). This works from any browser, including a phone.

**CLI.**

```bash
npm i -g wrangler && wrangler login
wrangler kv namespace create REPORTS      # copy the id into wrangler.toml
wrangler secret put RESEND_API_KEY
wrangler secret put OWNER_EMAIL
wrangler deploy
```

```toml
name = "moonlite-reports"
main = "worker.js"
compatibility_date = "2024-09-01"

[[kv_namespaces]]
binding = "REPORTS"
id = "YOUR_KV_ID"

[vars]
ALLOWED_ORIGIN = "https://your-username.github.io"   # exact origin: scheme + host, no path, no trailing slash
```

Verify with `GET https://<worker>/count` (returns `{"count":0}`), then send a test report.

## E4. Design tokens reference

| Token | Light | Dark | Role |
|---|---|---|---|
| `--bg` | `#eeeef3` | `#080a12` | Page background |
| `--fg` | `#14181c` | `#eef0f6` | Primary text |
| `--mut` | `#4d5560` | `#a6aebd` | Secondary text |
| `--line` | `#1418201f` | `#ffffff24` | Hairlines and borders |
| `--acc` | `#5b3df5` | `#9b86ff` | Accent, focus, highlights |
| `--panel` | `#ffffff9e` | `#ffffff10` | Glass fill |
| `--ddbg` | `#fcfcff` | `#151829` | Opaque dropdown surface |
| `--bar` / `--bar0` | `#eeeef3e6` / `#eeeef300` | `#080a12e6` / `#080a1200` | Header gradient start / end |
| `--ov` | `#eeeef359` | `#080a1233` | Tint over the art |
| `--img` | `.9` | `1` | Art opacity |
| `--bgimg` | `url(bg-day.png)` | `url(bg-night.png)` | Background art |
| `--gt` / `--gt3` | `#4a35b86b` / `#3626a3b3` | `#d6ccff2b` / `#d6ccff40` | Lettering tint (page name / card titles) |
| `--gedge` | `#ffffffd9` | `#ffffff8c` | Lettering rim |
| `--s1` … `--s5` | 8, 16, 24, 40, 72 px | same | Spacing scale |
| `--font` | Be Vietnam Pro, system fallbacks | same | Typeface |

Component-local properties: `--c` (card accent) and `--r` (mascot fade length).

## E5. Browser support

Modern evergreen browsers. Approximate minimum versions for the features the full visual treatment relies on (please confirm on caniuse.com before relying on them):

| Feature | Chrome / Edge | Safari | Firefox | If missing |
|---|---|---|---|---|
| `backdrop-filter` | 76 | 9 (prefixed) | 103 | Panels fall back to their translucent fill |
| `color-mix()` | 111 | 16.2 | 113 | Derived tints are dropped; base colours remain |
| `@property` | 85 | 16.4 | 128 | The mascot fade changes instantly |
| `mask-composite` | 120 (prefixed earlier) | 15.4 | 53 | Mascot fade may not compose |
| `zoom` | yes | yes | 126 | Mascots render at full size |
| `svh` units | 108 | 15.4 | 101 | `100vh` fallback is declared first |

## E6. Known limitations and roadmap

| Priority | Item | Why it matters |
|---|---|---|
| High | WebP or AVIF variants of the backgrounds, with `preload` for the active one | The two PNGs are the largest cost |
| High | Real per-page URLs (or History API with a `404.html` fallback), Open Graph image, JSON-LD and sitemap | Hash routes are not indexable per view and share previews are identical |
| Medium | Enable Turnstile by default before wide sharing | Per-IP limits alone do not stop distributed bots |
| Medium | Self-host the font (Latin and Vietnamese subsets) | One fewer third party and faster first paint |
| Medium | `@supports` fallback for glass lettering, plus `prefers-contrast` and `prefers-reduced-transparency` handling | Robustness and accessibility |
| Medium | Skip link; treat mascots as decorative for assistive technology | Keyboard and screen-reader ergonomics |
| Low | Content Security Policy | Defence in depth |
| Low | Playwright and Lighthouse in CI with visual diffing | Turn today's manual runs into a safety net |
| Low | Per-project detail pages with live release data | Richer evidence of the work |

## E7. How to verify the claims in this document

| Claim | Where to look |
|---|---|
| Zero dependencies, no build | No `package.json`; only the files listed in section 8 |
| No flash of the wrong theme | Inline script in the `<head>` of `index.html` |
| Liquid lettering filters | `<filter id="liquid">` and `id="liquid-sm"` near the top of `index.html`; `.glass` in `style.css` |
| Progressive-blur header | `.top::before` in `style.css` |
| Hash routing and aliases | "Pages by #hash" section in `script.js` |
| Project data model | `PROJECTS` at the top of `script.js` |
| Listbox and key map | "Themed project dropdown" section in `script.js` |
| Inline validation | "Themed validation" section in `script.js` |
| Worker order, limits, allow-lists | Constants at the top of `worker.js` and the `POST /report` branch |
| Mascot fade | `@property --r` rule at the end of `style.css` |
| Sprite pixel counts | `grep -o "<rect" moon-mascot.js \| wc -l` (263) and `sun-mascot.js` (269) |
| File sizes | `wc -c index.html style.css script.js worker.js` |

---

## Credits

- Background art rendered with headless Chromium from WebGL Fluid Background (MIT, Thomas Kabalin), based on Pavel Dobryakov's WebGL Fluid Simulation. Only the rendered PNGs are included.
- Pixel mascots are original work by the author.
- Verification tooling: Playwright and Chromium.
- Bug-report delivery: Cloudflare Workers, Workers KV and [Resend](https://resend.com).
- Fonts: [Be Vietnam Pro](https://fonts.google.com/specimen/Be+Vietnam+Pro).
- Profile data: the public GitHub REST API.

## License

Licensed under the [MIT License](LICENSE).

Copyright (c) 2026 MoonLite
