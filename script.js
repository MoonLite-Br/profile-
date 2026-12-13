// ===== Config: edit here =====
const USER = 'MoonLite-Br'; // GitHub username

const PROJECTS = [
  {
    name: 'Cpy', color: '#8b7bff', status: 'Maintenance',
    desc: 'A self-hosting programming language with Python-inspired syntax. The 1.x line now receives bug fixes only.',
    term: [['$', 'cpy hello.cpi'], ['#', 'source files use the .cpi extension']],
    links: [['GitHub', `https://github.com/${USER}/Cpy`]]
  },
  {
    name: 'llmf (llmfree)', color: '#3ddbc0', status: 'Alpha',
    desc: 'Free, keyless LLM access in one call, with automatic fallback between providers. Standard library only, plus an OpenAI-compatible server.',
    term: [['$', 'pip install -U llmf'], ['$', 'llmf "Explain the GIL"']],
    links: [['GitHub', `https://github.com/${USER}/llmfree`], ['PyPI', 'https://pypi.org/project/llmf/']],
    copy: 'pip install -U llmf'
  },
  {
    name: 'llmfree-js', color: '#f4a77a', status: 'Released',
    desc: 'The Node port of llmf: ESM, zero dependencies, and a CLI that mirrors the Python one.',
    term: [['$', 'npm i llmf'], ['#', 'same CLI flags as the Python version']],
    links: [['GitHub', `https://github.com/${USER}/llmfree-js`], ['npm', 'https://www.npmjs.com/package/llmf']],
    copy: 'npm i llmf'
  },
  {
    name: 'Cpy2', color: '#e7c36d', status: 'Coming soon', soon: true,
    desc: 'A scripting language with Python-inspired syntax, written in C11 and running on a single bytecode VM. Specification stage only.',
    term: [['$', 'make'], ['$', 'make check']],
    links: []
  }
];
// =============================

const $ = s => document.querySelector(s);
const root = document.documentElement;
const REPORT_API = '';        // your Worker URL, e.g. 'https://moonlite-reports.YOURNAME.workers.dev'
const TURNSTILE_SITEKEY = ''; // optional: Cloudflare Turnstile site key

// --- Theme
$('#theme').addEventListener('click', () => {
  const t = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = t;
  $('meta[name=theme-color]').content = t === 'dark' ? '#080a12' : '#eeeef3';
  try { localStorage.setItem('theme', t); } catch (e) {}
});

// --- Menu
const menu = $('#menu'), mbtn = $('#menu-btn');
let isHome = false, mascotLoading = false;
const mascotHost = () => [...document.body.children].find(e => e.shadowRoot);
function syncMascot() {
  const h = mascotHost();
  if (h) h.hidden = !isHome || !menu.hidden;
  else if (isHome && !mascotLoading) {
    mascotLoading = true;
    const s = document.createElement('script');
    s.src = 'moon-mascot.js';
    document.body.append(s);
  }
}
const setMenu = open => {
  menu.hidden = !open;
  syncMascot();
  mbtn.setAttribute('aria-expanded', open);
  mbtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  document.body.style.overflow = open ? 'hidden' : '';
};
mbtn.addEventListener('click', () => setMenu(menu.hidden));
menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

// --- Pages by #hash (older Vietnamese hashes still work)
const ALIAS = { 'trang-chu': 'home', 'gioi-thieu': 'about', 'du-an': 'projects' };
const views = [...document.querySelectorAll('.view')];
function route() {
  const raw = location.hash.slice(1);
  const id = ALIAS[raw] || raw;
  const v = views.find(x => x.id === id) || views[0];
  views.forEach(x => x.classList.toggle('on', x === v));
  document.body.dataset.view = v.id;
  isHome = v.id === 'home';
  document.querySelectorAll('#menu a, .inline a').forEach(a => a.classList.toggle('cur', a.hash === '#' + v.id));
  setMenu(false);
  scrollTo(0, 0);
}
addEventListener('hashchange', route);
route();

// --- Projects
const grid = $('#projects-grid');
grid.innerHTML = PROJECTS.map(p => `
  <article class="card" style="--c:${p.color}">
    <div class="card-top"><h3>${p.name}</h3><span class="state">${p.status}</span></div>
    <p>${p.desc}</p>
    <pre class="term" tabindex="0" aria-label="Terminal preview">${p.term.map(([k, t]) =>
      k === '#' ? `<span class="c"># ${t}</span>` : `<span class="p">$</span> ${t}`).join('\n')}</pre>
    <div class="links">
      ${p.links.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`).join('')}
      ${p.copy ? `<button type="button" data-copy="${p.copy}">Copy install command</button>` : ''}
      ${p.soon ? '<em>No release yet</em>' : ''}
    </div>
  </article>`).join('');

grid.addEventListener('click', e => {
  const b = e.target.closest('[data-copy]');
  if (!b) return;
  const old = b.textContent;
  navigator.clipboard.writeText(b.dataset.copy).then(() => {
    b.textContent = 'Copied';
    setTimeout(() => (b.textContent = old), 1400);
  }).catch(() => {});
});

// --- Avatar and profile from the GitHub API
const avatar = $('#avatar');
fetch(`https://api.github.com/users/${USER}`)
  .then(r => r.ok ? r.json() : Promise.reject())
  .then(u => {
    avatar.src = `${u.avatar_url}${u.avatar_url.includes('?') ? '&' : '?'}s=264`;
    if (u.name) $('#name').textContent = u.name;
    if (u.bio) $('#bio').textContent = u.bio;
    $('#gh-stats').textContent = `On GitHub: ${u.public_repos} public repos and ${u.followers} followers.`;
  })
  .catch(() => { avatar.src = `https://github.com/${USER}.png?size=264`; });

// --- Bug report: sent to a Cloudflare Worker, which emails the owner
const form = $('#bug'), status = $('#status'), send = $('#f-send'), fileInput = $('#f-files');
const MAX_FILES = 3, MAX_BYTES = 3 * 1024 * 1024;
const say = (t, bad) => { status.textContent = t; status.className = bad ? 'err' : 'ok'; };
const size = n => n < 1048576 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1048576).toFixed(1)} MB`;

if (!REPORT_API) {
  send.disabled = true;
  say('Reports are not connected yet.', true);
} else {
  fetch(`${REPORT_API}/count`).then(r => r.ok ? r.json() : Promise.reject())
    .then(d => { $('#counter').textContent = `${d.count} report${d.count === 1 ? '' : 's'} received so far.`; })
    .catch(() => {});
  if (TURNSTILE_SITEKEY) {
    const s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    s.async = true;
    s.onload = () => turnstile.render('#ts', { sitekey: TURNSTILE_SITEKEY });
    document.head.append(s);
  }
}

fileInput.addEventListener('change', () => {
  const fs = [...fileInput.files];
  $('#f-list').innerHTML = fs.map(f => `<li>${f.name.replace(/[<>&]/g, '')} (${size(f.size)})</li>`).join('');
  if (fs.length > MAX_FILES || fs.some(f => f.size > MAX_BYTES)) say(`Please attach up to ${MAX_FILES} files, ${size(MAX_BYTES)} each.`, true);
  else say('');
});

const b64 = f => new Promise((ok, no) => {
  const r = new FileReader();
  r.onload = () => ok(r.result.split(',')[1]);
  r.onerror = no;
  r.readAsDataURL(f);
});

form.addEventListener('submit', async e => {
  e.preventDefault();
  if (!REPORT_API) return;
  const fs = [...fileInput.files];
  if (fs.length > MAX_FILES || fs.some(f => f.size > MAX_BYTES)) return say(`Please attach up to ${MAX_FILES} files, ${size(MAX_BYTES)} each.`, true);
  send.disabled = true;
  say('Sending...');
  try {
    const body = {
      project: $('#f-project').value, title: $('#f-title').value, desc: $('#f-desc').value,
      steps: $('#f-steps').value, env: $('#f-env').value, website: $('#f-hp').value,
      token: TURNSTILE_SITEKEY && window.turnstile ? turnstile.getResponse() : '',
      files: await Promise.all(fs.map(async f => ({ name: f.name, data: await b64(f) })))
    };
    const r = await fetch(`${REPORT_API}/report`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error || 'Something went wrong. Please try again.');
    form.reset();
    $('#f-list').innerHTML = '';
    if (window.turnstile && TURNSTILE_SITEKEY) turnstile.reset();
    if (d.count) $('#counter').textContent = `${d.count} report${d.count === 1 ? '' : 's'} received so far.`;
    say('Thanks. Your report was sent.');
  } catch (err) {
    say(err.message || 'Could not reach the server. Please try again.', true);
  } finally {
    send.disabled = false;
  }
});
