// ===== Config: edit here =====
const USER = 'MoonLite-Br';                       // GitHub username
const ISSUES_REPO = `${USER}/${USER}.github.io`;  // repo that receives bug reports (Issues must be enabled)

const PROJECTS = [
  {
    name: 'Cpy', theme: 'night', tags: ['Language', 'Self-hosting'],
    desc: 'A self-hosting programming language with Python-inspired syntax. The 1.x line now receives bug fixes only.',
    links: [['GitHub', `https://github.com/${USER}/Cpy`]]
  },
  {
    name: 'llmf (llmfree)', theme: 'night', tags: ['Python 3.8+', 'CLI', 'MIT'],
    desc: 'Free, keyless LLM access in one call, with automatic fallback between providers. Standard library only, plus an OpenAI-compatible server.',
    links: [['GitHub', `https://github.com/${USER}/llmfree`], ['PyPI', 'https://pypi.org/project/llmf/']],
    copy: 'pip install -U llmf'
  },
  {
    name: 'llmfree-js', theme: 'night', tags: ['Node.js', 'ESM', 'Zero deps'], bug: 'llmfree-js',
    desc: 'The Node port of llmf: ESM, zero dependencies, and a CLI that mirrors the Python one.',
    links: [['GitHub', `https://github.com/${USER}/llmfree-js`], ['npm', 'https://www.npmjs.com/package/llmf']],
    copy: 'npm i llmf'
  },
  {
    name: 'Cpy2', theme: 'night', tags: ['C11', 'Pre-alpha'], soon: true,
    desc: 'A scripting language with Python-inspired syntax, written in C11 and running on a single bytecode VM. Specification stage only.',
    links: []
  }
];
// =============================

const $ = s => document.querySelector(s);
const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// --- Theme
$('#theme').addEventListener('click', () => {
  const t = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = t;
  document.querySelector('meta[name=theme-color]').content = t === 'dark' ? '#080a12' : '#eeeef3';
  try { localStorage.setItem('theme', t); } catch (e) {}
});

// --- Menu
const menu = $('#menu'), mbtn = $('#menu-btn');
const setMenu = open => {
  menu.hidden = !open;
  mbtn.setAttribute('aria-expanded', open);
  mbtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  document.body.style.overflow = open ? 'hidden' : '';
};
mbtn.addEventListener('click', () => setMenu(menu.hidden));
menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

// --- Pages by #hash (old Vietnamese hashes still work)
const ALIAS = { 'trang-chu': 'home', 'gioi-thieu': 'about', 'du-an': 'projects', 'bao-loi': 'report' };
const views = [...document.querySelectorAll('.view')];
function route() {
  let id = location.hash.slice(1);
  id = ALIAS[id] || id;
  const v = views.find(x => x.id === id) || views[0];
  views.forEach(x => x.classList.toggle('on', x === v));
  document.querySelectorAll('#menu a, .inline a').forEach(a => a.classList.toggle('cur', a.hash === '#' + v.id));
  setMenu(false);
  scrollTo(0, 0);
}
addEventListener('hashchange', route);
route();

// --- Projects
const grid = $('#projects-grid');
grid.innerHTML = PROJECTS.map(p => `
  <article class="card ${p.theme}">
    ${p.soon ? '<span class="state">Coming soon</span>' : ''}
    <h3>${p.name}</h3>
    <p>${p.desc}</p>
    <div class="tags">${p.tags.map(t => `<span>${t}</span>`).join('')}</div>
    <div class="links">
      ${p.links.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`).join('')}
      ${p.copy ? `<button type="button" class="copy" data-copy="${p.copy}">${p.copy}</button>` : ''}
      ${p.soon ? '<em>No release yet</em>' : `<a href="#report" data-bug="${p.bug || p.name}">Report a bug</a>`}
    </div>
  </article>`).join('');

grid.addEventListener('click', e => {
  const b = e.target.closest('[data-copy]');
  if (b) {
    const old = b.textContent;
    navigator.clipboard.writeText(b.dataset.copy).then(() => {
      b.textContent = 'Copied';
      setTimeout(() => (b.textContent = old), 1400);
    }).catch(() => {});
  }
  const a = e.target.closest('[data-bug]');
  if (a) $('#f-project').value = a.dataset.bug;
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

// --- Bug report: open a pre-filled GitHub issue
$('#bug').addEventListener('submit', e => {
  e.preventDefault();
  const v = id => $(id).value.trim();
  const project = $('#f-project').value;
  const body = [
    `**Project:** ${project}`,
    `### What happened\n${v('#f-desc')}`,
    `### Steps to reproduce\n${v('#f-steps') || '_Not provided_'}`,
    `### Environment\n${v('#f-env') || '_Not provided_'}`,
    '### Attachments\n<!-- Drag and drop screenshots or files here -->'
  ].join('\n\n');
  const q = new URLSearchParams({
    template: 'bug_report.md',
    title: `[${project}] ${v('#f-title')}`,
    body,
    labels: 'bug-report'
  });
  const a = Object.assign(document.createElement('a'), {
    href: `https://github.com/${ISSUES_REPO}/issues/new?${q}`, target: '_blank', rel: 'noopener'
  });
  document.body.append(a); a.click(); a.remove();
  $('#status').textContent = 'GitHub opened in a new tab. If nothing happened, allow pop-ups for this site and try again.';
});

// --- Count of reports received (issues in the repo)
fetch(`https://api.github.com/search/issues?q=${encodeURIComponent(`repo:${ISSUES_REPO} is:issue`)}&per_page=1`)
  .then(r => r.ok ? r.json() : Promise.reject())
  .then(d => { $('#counter').textContent = `${d.total_count} report${d.total_count === 1 ? '' : 's'} received through GitHub.`; })
  .catch(() => {});

// --- "Gravity": project cards lean toward the pointer (mouse only)
if (!calm) {
  const cards = () => grid.querySelectorAll('.card');
  grid.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    cards().forEach(c => {
      const r = c.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy) || 1, f = Math.min(10, 2200 / d);
      c.style.transform = `translate(${dx / d * f}px,${dy / d * f}px)`;
    });
  });
  grid.addEventListener('pointerleave', () => cards().forEach(c => (c.style.transform = '')));
} else {
  const s = $('.cosmos');
  if (s && s.pauseAnimations) s.pauseAnimations();
}
