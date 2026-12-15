// ===== Config: edit here =====
const USER = 'MoonLite-Br'; // GitHub username

const PROJECTS = [
  {
    tags: ['Language','Self-hosting','Python-like'], name: 'Cpy', color: '#8b7bff', status: 'Maintenance',
    desc: 'A self-hosting programming language with Python-inspired syntax. The 1.x line now receives bug fixes only.',
    links: [['GitHub', `https://github.com/${USER}/Cpy`]]
  },
  {
    tags: ['Python 3.8+','CLI','MIT'], name: 'llmfree', color: '#3ddbc0', status: 'Alpha',
    desc: 'Free, keyless LLM access in one call, with automatic fallback between providers. Standard library only, plus an OpenAI-compatible server.',
    links: [['GitHub', `https://github.com/${USER}/llmfree`], ['PyPI', 'https://pypi.org/project/llmf/']],
    copy: 'pip install -U llmf'
  },
  {
    tags: ['Node.js','ESM','Zero deps'], name: 'llmfree-js', color: '#f4a77a', status: 'Released',
    desc: 'The Node port of llmf: ESM, zero dependencies, and a CLI that mirrors the Python one.',
    links: [['GitHub', `https://github.com/${USER}/llmfree-js`], ['npm', 'https://www.npmjs.com/package/llmf']],
    copy: 'npm i llmf'
  },
  {
    tags: ['C11','Bytecode VM','Pre-alpha'], name: 'Cpy2', color: '#e7c36d', status: 'Coming soon', soon: true,
    desc: 'A scripting language with Python-inspired syntax, written in C11 and running on a single bytecode VM. Specification stage only.',
    links: []
  }
];
// =============================

const $ = s => document.querySelector(s);
const root = document.documentElement;
const REPORT_API = 'https://moonlite-reports.tranvu198026.workers.dev';        // your Worker URL, e.g. 'https://moonlite-reports.YOURNAME.workers.dev'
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
let isHome = false, isAbout = false, mascotsLoaded = false, extraLoaded = false;
const load = src => { const s = document.createElement('script'); s.src = src; document.body.append(s); };
function syncMascot() {
  document.querySelectorAll('#moon-mascot, #sun-mascot').forEach(h => { h.hidden = !isHome || !menu.hidden; });
  const x = $('#x-mascot');
  if (x) x.hidden = !isAbout || !menu.hidden;
  if (isHome && !mascotsLoaded) { mascotsLoaded = true; ['sun-mascot.js', 'moon-mascot.js'].forEach(load); }
  if (isAbout && !extraLoaded) { extraLoaded = true; load('x-mascot.js'); }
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
addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) setMenu(false); });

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
  isAbout = v.id === 'about';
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
    <div class="card-top"><h3 class="glass">${p.name}</h3><span class="state">${p.status}</span></div>
    <p>${p.desc}</p>
    <div class="pills">${p.tags.map(t => `<span>${t}</span>`).join('')}</div>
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

// --- Themed project dropdown (replaces the native select)
const OPTIONS = [['Cpy', 'Cpy'], ['llmf (llmfree)', 'llmfree'], ['llmfree-js', 'llmfree-js'], ['Cpy2', 'Cpy2'], ['This website', 'This website']];
const dd = $('#dd'), ddBtn = $('#dd-btn'), ddList = $('#dd-list');
const CHECK = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
ddList.innerHTML = OPTIONS.map(([v, l], i) => `<li role="option" id="opt-${i}" data-v="${v}" aria-selected="${i === 0}"><span>${l}</span>${CHECK}</li>`).join('');
let ddIdx = 0;
const ddOpts = [...ddList.children];
function ddSet(i) {
  ddIdx = i;
  ddOpts.forEach((o, k) => { o.setAttribute('aria-selected', k === i); o.classList.toggle('act', k === i); });
  $('#f-project').value = OPTIONS[i][0];
  $('#dd-val').textContent = OPTIONS[i][1];
  ddList.setAttribute('aria-activedescendant', `opt-${i}`);
}
function ddOpen(open) {
  ddList.hidden = !open;
  ddBtn.setAttribute('aria-expanded', open);
  if (open) { ddList.focus(); ddOpts.forEach((o, k) => o.classList.toggle('act', k === ddIdx)); }
  else if (document.activeElement === ddList) ddBtn.focus();
}
ddBtn.addEventListener('click', () => ddOpen(ddList.hidden));
ddBtn.addEventListener('keydown', e => {
  if (['ArrowDown', 'ArrowUp'].includes(e.key)) { e.preventDefault(); ddOpen(true); }
});
ddList.addEventListener('click', e => {
  const li = e.target.closest('li');
  if (li) { ddSet(ddOpts.indexOf(li)); ddOpen(false); ddBtn.focus(); }
});
ddList.addEventListener('keydown', e => {
  const k = e.key;
  if (k === 'ArrowDown') { e.preventDefault(); ddSet(Math.min(ddIdx + 1, ddOpts.length - 1)); }
  else if (k === 'ArrowUp') { e.preventDefault(); ddSet(Math.max(ddIdx - 1, 0)); }
  else if (k === 'Home') { e.preventDefault(); ddSet(0); }
  else if (k === 'End') { e.preventDefault(); ddSet(ddOpts.length - 1); }
  else if (k === 'Enter' || k === ' ') { e.preventDefault(); ddOpen(false); ddBtn.focus(); }
  else if (k === 'Escape') { e.stopPropagation(); ddOpen(false); ddBtn.focus(); }
  else if (k === 'Tab') ddOpen(false);
});
document.addEventListener('pointerdown', e => { if (!ddList.hidden && !dd.contains(e.target)) ddOpen(false); });
ddSet(0);

// --- Themed validation (replaces the browser's pop-up bubbles)
const RULES = [['#f-title', '#e-title', 'Add a short title for the bug.'], ['#f-desc', '#e-desc', 'Tell me what happened.']];
function validate() {
  let first = null;
  RULES.forEach(([f, e, msg]) => {
    const el = $(f), bad = !el.value.trim();
    $(e).textContent = bad ? msg : '';
    el.setAttribute('aria-invalid', bad);
    if (bad && !first) first = el;
  });
  if (first) { first.focus(); first.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
  return !first;
}
RULES.forEach(([f, e]) => $(f).addEventListener('input', () => { $(e).textContent = ''; $(f).setAttribute('aria-invalid', 'false'); }));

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
  if (!validate()) return;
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
      
