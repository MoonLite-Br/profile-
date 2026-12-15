# MoonLite Profile

A single-page developer profile built as a **static site** (GitHub Pages) with a small optional **Cloudflare Worker** for the bug-report form.

**Live demo:** [https://moonlite-br.github.io/profile-/](https://moonlite-br.github.io/profile-/)

This README explains the architecture, every technical technique used, and how to fork/adapt the site for yourself.

> Not everything is documented here. A few small details are left out on purpose, and one of them is hiding on a single page. It only shows itself to people who look closely.

---

## Screenshots

All screenshots below are **desktop** (1440×900), light and dark theme, one per section.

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

---

## Features

- **Hash-based SPA routing** — `#home`, `#about`, `#projects`, `#report` (plus Vietnamese aliases for older links)
- **Light / dark theme** with `localStorage` persistence and system preference fallback
- **Glass / liquid typography** — multi-layer clipped backgrounds + SVG displacement filter
- **Glassmorphism panels** — `backdrop-filter` + translucent CSS variables
- **Responsive layout** — mobile overlay menu, desktop inline nav, safe-area insets for notched phones
- **Pixel mascots** (moon at night, sun by day) — shadow-DOM SVG sprites, lazy-loaded per view, edge-faded with a CSS mask
- **GitHub profile hydration** — avatar, bio, public repo/follower counts from the public API
- **Project cards** driven by a single JS config object (tags, status, install-copy buttons)
- **Accessible custom dropdown** (listbox pattern) and **themed inline validation** (no native browser bubbles) for the report form
- **Bug-report pipeline** — honeypot + optional Turnstile + rate limit → Cloudflare Worker → Resend email + KV counter
- **Zero build step** — plain HTML / CSS / JS, no `package.json`, no bundler
- **Small surprises** — a few details are intentionally not listed here

---

## Tech stack

| Layer | Choice | Notes |
|-------|--------|-------|
| Markup | Static HTML5 | Progressive enhancement: without JS every section is visible |
| Styling | Vanilla CSS | CSS custom properties, `color-mix()`, `clamp()`, `env(safe-area-inset-*)` |
| Scripting | Vanilla JS, classic `defer` script (no bundler, no modules) | Small helpers, one config block at the top |
| Animation | CSS keyframes + Web Animations API | Mascots use `steps()` easing for the pixel-art feel |
| Hosting | GitHub Pages | From the `main` branch root |
| Bug reports | Cloudflare Worker + KV + Resend | Optional; form degrades gracefully if the Worker URL is empty |
| Fonts | Google Fonts | Be Vietnam Pro + JetBrains Mono |
| Images | Static PNG backgrounds | `bg-day.png` / `bg-night.png` |

No React, no Vue, no Tailwind, no Vite. The goal is a site anyone can read from top to bottom in one sitting.

## Architecture at a glance

```
Browser  (static files served by GitHub Pages)
 ├─ index.html + style.css + script.js      UI, hash router, theme, project cards
 ├─ *-mascot.js  (lazy, per view)            shadow-DOM pixel sprites
 ├─ api.github.com/users/{USER}              avatar, bio, counts (public, no token)
 └─ fetch() ──► Cloudflare Worker (REPORT_API)
                 ├─ KV   REPORTS              report counter + per-IP hourly rate-limit keys
                 ├─ Turnstile (optional)      spam check
                 └─ Resend                    plain-text email to the owner, with attachments
```

Everything the visitor sees is static. The only server-side code is the Worker, and the site still works if it is absent: the form disables itself and says so.

---

## Repository layout

```
profile-/
├── index.html          # Markup, SVG filter defs, theme bootstrap script
├── style.css           # Design tokens, layout, glass, mascot edge-fade, responsive rules
├── script.js           # Theme, routing, mascot loader, projects, GitHub fetch, report form
├── worker.js           # Cloudflare Worker source (deploy separately)
├── moon-mascot.js      # Pixel moon (night, loaded on demand)
├── sun-mascot.js       # Pixel sun (day, loaded on demand)
├── x-mascot.js         # undocumented, on purpose
├── bg-day.png          # Light-theme background
├── bg-night.png        # Dark-theme background
└── assets/             # README screenshots (not required at runtime)
    ├── day-home.png
    ├── day-about.png
    ├── …
    └── night-report.png
```

---

## How it works

### 1. Theme system

On first paint an inline script (in `<head>`) runs **before** CSS to avoid flash of wrong theme:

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

- `data-theme="light"` | `"dark"` on `<html>` drives all tokens via `[data-theme=dark] { … }`.
- The toggle button (`#theme`) flips the attribute, updates `meta[name=theme-color]`, and writes `localStorage`.
- CSS variables (`--bg`, `--fg`, `--panel`, `--bgimg`, …) change in one place; components never hard-code colors.

### 2. Hash routing (SPA without a framework)

```js
const views = [...document.querySelectorAll('.view')];
function route() {
  const raw = location.hash.slice(1);
  const id = ALIAS[raw] || raw;
  const v = views.find(x => x.id === id) || views[0];
  views.forEach(x => x.classList.toggle('on', x === v));
  document.body.dataset.view = v.id;
  // … close menu, scroll to top, update current link
}
addEventListener('hashchange', route);
route();
```

- Without JS every `.view` is visible (normal document flow).
- With JS (class `js` on `<html>`) only `.view.on` is shown (`display: none` / `block` or `grid` for the hero).
- Navigation is plain `<a href="#about">` links — works with middle-click, shareable URLs, and back/forward.

### 3. Liquid glass text

The large titles use a multi-layer background clipped to text, then an SVG filter for a subtle “liquid” distortion:

```css
.glass {
  color: transparent;
  background-image:
    linear-gradient(180deg, #ffffffa6 0%, #ffffff00 46%, #ffffff2e 100%),
    linear-gradient(var(--gt), var(--gt)),
    var(--bgimg);
  background-size: auto, auto, 260% auto;
  background-attachment: scroll, scroll, fixed;
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-stroke: 1.2px var(--gedge);
  filter: url(#liquid) drop-shadow(0 8px 22px #00000047);
}
```

The SVG filter (defined once in `index.html`) is a classic turbulence → displacement → specular pipeline:

```xml
<filter id="liquid" …>
  <feTurbulence type="fractalNoise" baseFrequency=".01 .018" numOctaves="2" seed="7" result="n"/>
  <feDisplacementMap in="SourceGraphic" in2="n" scale="3" … result="d"/>
  <feGaussianBlur in="d" stdDeviation="2.4" result="b"/>
  <feSpecularLighting … result="s">…</feSpecularLighting>
  <feComposite in="s" in2="d" operator="in" result="si"/>
  <feMerge>…</feMerge>
</filter>
```

A smaller variant (`#liquid-sm`) is used on card titles so the effect stays readable at smaller sizes.

### 4. Glass panels & header

Panels use translucent surfaces:

```css
.panel {
  background: var(--panel);           /* e.g. #ffffff9e / #ffffff10 */
  border: 1px solid var(--line);
  border-radius: 20px;
  backdrop-filter: blur(14px) saturate(1.2);
  box-shadow: inset 0 1px 0 #ffffff1f;
}
```

The fixed header fades out with a masked gradient + backdrop blur so content can scroll underneath without a hard edge.

### 5. Project cards (data-driven)

Edit only the `PROJECTS` array at the top of `script.js`:

```js
const PROJECTS = [
  {
    tags: ['Language', 'Self-hosting', 'Python-like'],
    name: 'Cpy',
    color: '#8b7bff',
    status: 'Maintenance',
    desc: '…',
    links: [['GitHub', `https://github.com/${USER}/Cpy`]],
    // optional: copy: 'pip install …', soon: true
  },
  // …
];
```

The grid is rendered once on load. Status badges, tag pills, external links and “Copy install command” buttons are generated automatically.

### 6. GitHub profile hydration

```js
fetch(`https://api.github.com/users/${USER}`)
  .then(r => r.ok ? r.json() : Promise.reject())
  .then(u => {
    avatar.src = u.avatar_url + '&s=264';
    // name, bio, public_repos, followers
  })
  .catch(() => { /* fallback to github.com/{USER}.png */ });
```

No token required for public data. Rate limit is generous for a personal site.

### 7. Bug-report form → Worker

**Client (`script.js`)**

- Custom accessible dropdown (ARIA listbox) instead of native `<select>` so styling matches the theme.
- Honeypot field (`#f-hp`) — bots fill it, Worker pretends success.
- Optional Cloudflare Turnstile (site key in `TURNSTILE_SITEKEY`).
- Files are read as base64 and sent in the JSON body (max 3 files × 3 MB).
- `REPORT_API` points at the Worker; if empty the form shows a friendly “not connected” message.

**Worker (`worker.js`)**

| Binding / secret | Purpose |
|------------------|---------|
| `REPORTS` (KV) | Counter + per-IP hourly rate-limit keys |
| `RESEND_API_KEY` | Send the email |
| `OWNER_EMAIL` | Destination address |
| `ALLOWED_ORIGIN` | CORS allow-list (exact match) |
| `TURNSTILE_SECRET` | Optional spam check |
| `FROM_EMAIL` | Optional Resend “from” identity |

Endpoints:

- `GET /count` → `{ count }`
- `POST /report` → validates project/title/description, checks rate limit (5/hour/IP), verifies Turnstile if configured, sends mail via Resend, increments KV counter.

Deploy the Worker with `wrangler` (or the Cloudflare dashboard) and set the secrets. Then put the Worker URL into `REPORT_API` in `script.js`.

### 8. Pixel mascots (moon and sun)

Each mascot is a self-contained script that builds its own UI inside a **shadow root**, so page CSS cannot leak in and the sprite's CSS cannot leak out.

**Lifecycle**

- The mascots are not in the HTML. `syncMascot()` in `script.js` injects the `<script>` the first time the relevant view is shown. After that it only toggles `hidden` on the host elements, for example when the route changes or while the menu overlay is open. A page that never needs a mascot never downloads it.
- `route()` computes which view is active, `syncMascot()` is the single place that decides visibility, and every script guards against double injection by checking for its own host id.

**Rendering**

- The sprite is a grid of `<rect>` elements in one inline `<svg shape-rendering="crispEdges">`, one rect per pixel. There is no canvas and no image file.
- It scales with CSS `zoom` (`.72` on desktop, `.58` at 480 px and below), so the art and its hit area scale together and no devicePixelRatio maths is needed.
- Layers: `.bob` (idle float keyframes) wraps `.act` (hover / tap transforms) wraps the `<svg>`. Stars are groups with staggered negative `animation-delay` and `steps(4)` easing, which gives the pixel-art stutter. In the sun, cloud groups drift with `steps()` timing and slide apart through the custom properties `--x` and `--y`.

**Interaction**

- The sprite sits inside a real `<button>` (keyboard focusable, accessible name). It peeks in from the corner. Hover (only on `(hover:hover)` devices), `:focus-visible` or a tap moves it fully into view with an overshooting `cubic-bezier`.
- Touch has no hover, so a tap adds an `.out` class for 2.5 s, restarts a jump animation (`offsetWidth` read to force a reflow) and spawns 14 to 16 particle `<i>` elements through the Web Animations API, each removed in `onfinish`.
- The overlay layer is `pointer-events: none`. Only the button re-enables it, so a mascot never blocks a click on the page below.

**Theme switching without JavaScript**

- The sun script injects one small rule keyed to `html[data-theme=dark]` that hides `#sun-mascot` at night and `#moon-mascot` by day. Toggling the theme costs no script work.
- The sun's original warm palette was remapped from hue to an 8-stop gradient sampled from `bg-day.png` (magenta, orchid, violet, periwinkle, cyan, sky). Its white clouds are untouched.

**Edge fade (CSS mask on the host)**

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
#moon-mascot:hover, #sun-mascot:hover { --r: .01px; }   /* fade collapses, sprite is clear */
@media (max-width: 480px) { #moon-mascot, #sun-mascot { --r: 70px; } }
```

- The mask goes on a full-viewport fixed host, not on the sprite. An empty zero-height element would mask away everything.
- Two linear ramps are intersected, so opacity falls to zero toward the top edge and the right edge and is full toward the page.
- `--r` is a registered custom property, so hover and tap can animate the fade away. Browsers without `@property` support simply switch instantly.

**Motion and accessibility**

- `prefers-reduced-motion: reduce` disables every animation and transition inside each shadow root, and the particle burst is skipped.
- Mascots are decorative but operable: labelled buttons ("Moon mascot", "Sun mascot") and a visible dashed `:focus-visible` outline.

**Adding your own mascot**

1. Write `name-mascot.js` that creates a host `div` with a unique id, calls `attachShadow`, appends it to `document.body`, and returns early if that id already exists.
2. Decide which view shows it and add one line to `syncMascot()` to load it and toggle `hidden`.
3. Respect `prefers-reduced-motion` inside the shadow root.

### 9. Progressive enhancement & accessibility

- Keyboard support for the custom dropdown (arrows, Home/End, Enter, Escape).
- `aria-expanded`, `aria-selected`, `role="listbox"`, `role="option"`, live regions for form status.
- The report form uses `novalidate` with custom messages: each required field has an `aria-describedby` slot with `role="alert"`, `aria-invalid` is toggled, and focus moves to the first invalid field.
- `prefers-reduced-motion` disables transitions.
- Focus-visible outlines use the accent color.
- Safe-area insets keep controls clear of notches and home indicators.

### 10. Worker security model

- **CORS:** exact-match allow-list (`ALLOWED_ORIGIN`) with `Vary: Origin`. POSTs from other origins get `403`. CORS is enforced by browsers only, so it is not the abuse control; the controls below are.
- **Validation:** project allow-list; length caps (title 120, description 4000, steps 2000, environment 300); at most 3 files; extension allow-list (`png jpg jpeg gif webp txt log json zip pdf`); a base64 character check; 3 MB per file computed from the base64 length. Files are never decoded in the Worker, which keeps CPU time low on the free plan.
- **Output:** the email is plain text, so user input cannot inject markup. Titles are whitespace-collapsed before they reach the subject line.
- **Secrets:** the API key and the recipient live in Worker secrets. The recipient address never reaches the browser.
- **Abuse limits:** honeypot (fake success), per-IP rate limit of 5 reports per hour using KV keys `rl:{ip}:{hour}` with a TTL, and optional Turnstile.
- **Failure behaviour:** if Resend rejects the email the Worker answers `502` and does not increment the counter.
- **Known trade-off:** KV is eventually consistent and not atomic, so the counter can drift under concurrent submissions. It is a display number, not a ledger.

### 11. Performance notes

- Payload (uncompressed): HTML 10 KB, CSS 13 KB, JS 11 KB. Each mascot is about 19 KB and loads only on demand.
- The largest cost is the background art (`bg-day.png` about 1.9 MB, `bg-night.png` about 1.0 MB). Only the active theme's image is requested, because the theme swaps a CSS variable.
- GPU cost is bounded on purpose: `backdrop-filter` is used on a handful of panels and the header, and the SVG displacement filter only on titles. Large fixed layers (background, mascot host) are composited, not repainted.
- Fonts are two Google Fonts families with `display=swap`.

---

## Configuration checklist (make it yours)

1. **Clone / fork** the repository.
2. Open `script.js` and change:
   ```js
   const USER = 'YourGitHubUsername';
   const PROJECTS = [ /* your projects */ ];
   const REPORT_API = '';               // or your Worker URL
   const TURNSTILE_SITEKEY = '';        // optional
   ```
3. Edit copy in `index.html` (title, meta description, About text, footer).
4. Replace `bg-day.png` / `bg-night.png` (or keep the fluid-style art).
5. (Optional) Deploy `worker.js` as a Cloudflare Worker, bind a KV namespace named `REPORTS`, set secrets, then put the Worker URL into `REPORT_API`.
6. Push to `main` — GitHub Pages will publish automatically if enabled for the repository.

No build, no package.json, no Node required for the static site itself.

---

## Local development

Any static file server works:

```bash
# Python
python -m http.server 8080

# Node
npx serve .

# VS Code / Cursor Live Server, etc.
```

Open `http://localhost:8080`. Hash routing and theme work offline; GitHub API and the report Worker need network.

---

## Deploying the Worker (optional)

```bash
# one-time
npm i -g wrangler
wrangler login

# in a folder that contains worker.js
wrangler kv:namespace create REPORTS
# note the id, put it in wrangler.toml

wrangler secret put RESEND_API_KEY
wrangler secret put OWNER_EMAIL
# optional
wrangler secret put TURNSTILE_SECRET

wrangler deploy
```

Minimal `wrangler.toml`:

```toml
name = "moonlite-reports"
main = "worker.js"
compatibility_date = "2024-09-01"

[[kv_namespaces]]
binding = "REPORTS"
id = "YOUR_KV_ID"

[vars]
ALLOWED_ORIGIN = "https://your-username.github.io"
# FROM_EMAIL = "Reports <onboarding@resend.dev>"
```

Then set `REPORT_API` in `script.js` to the deployed URL (e.g. `https://moonlite-reports.YOUR_SUBDOMAIN.workers.dev`).

---

## Design tokens (quick reference)

| Token | Light | Dark | Role |
|-------|-------|------|------|
| `--bg` | `#eeeef3` | `#080a12` | Page background |
| `--fg` | `#14181c` | `#eef0f6` | Primary text |
| `--mut` | `#4d5560` | `#a6aebd` | Secondary text |
| `--acc` | `#5b3df5` | `#9b86ff` | Accent / focus |
| `--panel` | `#ffffff9e` | `#ffffff10` | Glass panel fill |
| `--bgimg` | `bg-day.png` | `bg-night.png` | Full-bleed art |
| `--s1`…`--s5` | 8 → 72 px | same | Spacing scale |

Change the tokens in `:root` / `[data-theme=dark]` and the whole UI follows.

---

## Browser support

Modern evergreen browsers (Chrome, Firefox, Safari, Edge).
`backdrop-filter`, `color-mix()`, `background-clip: text` and SVG filters are required for the full visual effect; the site remains usable without them (solid panels, plain text). `@property` (Chrome 85, Safari 16.4, Firefox 128) is only needed to animate the mascot fade; without it the fade switches instantly.

---

## Known limitations and roadmap

- **Hash routes are not indexable per view.** Every share link previews the same page. Planned: real pages or the History API with a `404.html` fallback.
- **No Open Graph image or JSON-LD yet.**
- **Background PNGs are heavy.** Planned: WebP/AVIF variants with the PNGs kept as sources.
- **Liquid-glass titles** fall back to translucent text where `background-clip: text` or the SVG filter is missing. A solid colour fallback is planned.
- **Turnstile is off by default.** Enable it before sharing the site widely.

---

## Credits

- Background art rendered with headless Chromium from WebGL Fluid Background (MIT, Thomas Kabalin), based on Pavel Dobryakov's WebGL Fluid Simulation. Only the rendered PNGs are included.
- Pixel mascots are original.
- Bug-report delivery via [Resend](https://resend.com) and Cloudflare Workers.
- Fonts: [Be Vietnam Pro](https://fonts.google.com/specimen/Be+Vietnam+Pro), [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono).

---

## License

Licensed under the [MIT License](LICENSE).

Copyright (c) 2026 MoonLite
