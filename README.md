# MoonLite Profile

A single-page developer profile built as a **static site** (GitHub Pages) with a small optional **Cloudflare Worker** for the bug-report form.

**Live demo:** [https://moonlite-br.github.io/profile-/](https://moonlite-br.github.io/profile-/)

This README explains the architecture, every technical technique used, and how to fork/adapt the site for yourself.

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
- **Pixel mascots** (sun / moon) loaded only on the home view
- **GitHub profile hydration** — avatar, bio, public repo/follower counts from the public API
- **Project cards** driven by a single JS config object (tags, status, install-copy buttons)
- **Accessible custom dropdown** (listbox pattern) for the report form
- **Bug-report pipeline** — honeypot + optional Turnstile + rate limit → Cloudflare Worker → Resend email + KV counter
- **Zero build step** — plain HTML / CSS / JS, works offline after first load (except external APIs)

---

## Tech stack

| Layer | Choice | Notes |
|-------|--------|-------|
| Markup | Static HTML5 | Progressive enhancement: without JS every section is visible |
| Styling | Vanilla CSS | CSS custom properties, `color-mix()`, `clamp()`, `env(safe-area-inset-*)` |
| Scripting | Vanilla ES modules style (no bundler) | `defer` script, small helpers |
| Hosting | GitHub Pages | From the `main` branch root |
| Bug reports | Cloudflare Worker + KV + Resend | Optional; form degrades gracefully if the Worker URL is empty |
| Fonts | Google Fonts | Be Vietnam Pro + JetBrains Mono |
| Images | Static PNG backgrounds | `bg-day.png` / `bg-night.png` |

No React, no Vue, no Tailwind, no Vite. The goal is a site anyone can read from top to bottom in one sitting.

---

## Repository layout

```
profile-/
├── index.html          # Markup, SVG filter defs, theme bootstrap script
├── style.css           # Design tokens, layout, glass, responsive rules
├── script.js           # Theme, routing, projects, GitHub fetch, report form
├── worker.js           # Cloudflare Worker source (deploy separately)
├── moon-mascot.js      # Pixel moon (loaded on demand)
├── sun-mascot.js       # Pixel sun (loaded on demand)
├── bg-day.png          # Light-theme background
├── bg-night.png        # Dark-theme background
├── bug_report.md       # GitHub issue template (optional)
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

### 8. Mascots

`sun-mascot.js` / `moon-mascot.js` are pure canvas/DOM pixel animations. They are **dynamically injected** only when the home view is shown, so other pages stay lighter. CSS masks fade them toward the top-right corner; hover/tap expands the visible area.

### 9. Progressive enhancement & accessibility

- Keyboard support for the custom dropdown (arrows, Home/End, Enter, Escape).
- `aria-expanded`, `aria-selected`, `role="listbox"`, `role="option"`, live regions for form status.
- `prefers-reduced-motion` disables transitions.
- Focus-visible outlines use the accent color.
- Safe-area insets keep controls clear of notches and home indicators.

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
`backdrop-filter`, `color-mix()`, `background-clip: text` and SVG filters are required for the full visual effect; the site remains usable without them (solid panels, plain text).

---

## Credits

- Background art style inspired by fluid / liquid aesthetics (static PNG assets in this repo).
- Pixel mascots are original.
- Bug-report delivery via [Resend](https://resend.com) and Cloudflare Workers.
- Fonts: [Be Vietnam Pro](https://fonts.google.com/specimen/Be+Vietnam+Pro), [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono).

---

## License

No explicit license file is present in the upstream repository.  
If you fork this site, consider adding an MIT (or other) license of your choice so others know how they may reuse the code and assets.
