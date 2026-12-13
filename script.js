// ===== Cấu hình: sửa ở đây =====
const USER = 'MoonLite-Br';                  // tên người dùng GitHub
const ISSUES_REPO = `${USER}/${USER}.github.io`; // repo nhận báo lỗi (cần bật Issues)

const PROJECTS = [
  {
    name: 'Cpy', theme: 'indigo', tags: ['Ngôn ngữ', 'Self-hosting'],
    desc: 'Ngôn ngữ lập trình tự biên dịch (self-hosting) với cú pháp giống Python. Dòng 1.x hiện chỉ nhận bản sửa lỗi.',
    links: [['GitHub', `https://github.com/${USER}/Cpy`]]
  },
  {
    name: 'llmf (llmfree)', theme: 'night', tags: ['Python 3.8+', 'CLI', 'MIT'], bug: 'llmf (llmfree)',
    desc: 'Gọi LLM miễn phí, không cần API key, tự chuyển nhà cung cấp khi lỗi. Chỉ dùng thư viện chuẩn Python, có server tương thích OpenAI.',
    links: [['GitHub', `https://github.com/${USER}/llmfree`], ['PyPI', 'https://pypi.org/project/llmf/']],
    copy: 'pip install -U llmf'
  },
  {
    name: 'llmfree-js', theme: 'peach', tags: ['Node.js', 'ESM', 'Không phụ thuộc'],
    desc: 'Bản Node của llmf: ESM, không phụ thuộc gói ngoài, dòng lệnh dùng giống bản Python.',
    links: [['GitHub', `https://github.com/${USER}/llmfree-js`], ['npm', 'https://www.npmjs.com/package/llmf']],
    copy: 'npm i llmf', bug: 'llmfree-js'
  },
  {
    name: 'Cpy2', theme: 'sand', tags: ['C11', 'Pre-alpha'],
    desc: 'Ngôn ngữ kịch bản cú pháp kiểu Python, viết bằng C11, chạy trên một máy ảo bytecode duy nhất. Hiện mới có đặc tả.',
    links: [['Github', `https://github.com/${USER}/Cpy2`],
  }
];
// ================================

const $ = s => document.querySelector(s);
const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// --- Giao diện sáng/tối
$('#theme').addEventListener('click', () => {
  const t = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = t;
  try { localStorage.setItem('theme', t); } catch (e) {}
});

// --- Menu
const menu = $('#menu'), mbtn = $('#menu-btn');
const setMenu = open => {
  menu.hidden = !open;
  mbtn.setAttribute('aria-expanded', open);
  mbtn.setAttribute('aria-label', open ? 'Đóng menu' : 'Mở menu');
};
mbtn.addEventListener('click', () => setMenu(menu.hidden));
menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

// --- Chuyển trang theo #hash
const views = [...document.querySelectorAll('.view')];
function route() {
  const id = location.hash.slice(1);
  const v = views.find(x => x.id === id) || views[0];
  views.forEach(x => x.classList.toggle('on', x === v));
  menu.querySelectorAll('a').forEach(a => a.classList.toggle('cur', a.hash === '#' + v.id));
  setMenu(false);
  scrollTo(0, 0);
}
addEventListener('hashchange', route);
route();

// --- Dự án
$('#projects').innerHTML = PROJECTS.map(p => `
  <article class="card ${p.theme}">
    ${p.soon ? '<span class="state">Sắp ra mắt</span>' : ''}
    <h3>${p.name}</h3>
    <p>${p.desc}</p>
    <div class="tags">${p.tags.map(t => `<span>${t}</span>`).join('')}</div>
    <div class="links">
      ${p.links.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`).join('')}
      ${p.copy ? `<button type="button" class="copy" data-copy="${p.copy}">${p.copy}</button>` : ''}
      ${p.soon ? '<em>Chưa có bản phát hành</em>' : `<a href="#bao-loi" data-bug="${p.bug || p.name}">Báo lỗi</a>`}
    </div>
  </article>`).join('');

$('#projects').addEventListener('click', e => {
  const b = e.target.closest('[data-copy]');
  if (b) {
    const old = b.textContent;
    navigator.clipboard.writeText(b.dataset.copy).then(() => {
      b.textContent = 'Đã sao chép';
      setTimeout(() => (b.textContent = old), 1400);
    }).catch(() => {});
  }
  const a = e.target.closest('[data-bug]');
  if (a) $('#f-project').value = a.dataset.bug;
});

// --- Avatar và thông tin từ GitHub API
const avatar = $('#avatar');
fetch(`https://api.github.com/users/${USER}`)
  .then(r => r.ok ? r.json() : Promise.reject())
  .then(u => {
    avatar.src = `${u.avatar_url}${u.avatar_url.includes('?') ? '&' : '?'}s=264`;
    if (u.name) $('#name').textContent = u.name;
    if (u.bio) $('#bio').textContent = u.bio;
    $('#gh-stats').textContent = `Trên GitHub: ${u.public_repos} repo công khai, ${u.followers} người theo dõi.`;
  })
  .catch(() => { avatar.src = `https://github.com/${USER}.png?size=264`; });

// --- Báo lỗi: chuyển sang GitHub Issues (có điền sẵn nội dung)
$('#bug').addEventListener('submit', e => {
  e.preventDefault();
  const project = $('#f-project').value;
  const q = new URLSearchParams({
    template: 'bug_report.yml',
    title: `[${project}] ${$('#f-title').value.trim()}`,
    project,
    desc: $('#f-desc').value.trim(),
    steps: $('#f-steps').value.trim(),
    env: $('#f-env').value.trim()
  });
  window.open(`https://github.com/${ISSUES_REPO}/issues/new?${q}`, '_blank', 'noopener');
});

// --- Đếm số báo cáo đã nhận (số issue trong repo)
fetch(`https://api.github.com/search/issues?q=${encodeURIComponent(`repo:${ISSUES_REPO} is:issue`)}&per_page=1`)
  .then(r => r.ok ? r.json() : Promise.reject())
  .then(d => { $('#counter').textContent = `Đã nhận ${d.total_count} báo cáo qua GitHub.`; })
  .catch(() => {});

// --- "Trọng lực": thẻ dự án bị hút nhẹ về phía con trỏ
if (!calm) {
  const g = $('#projects');
  const cards = () => g.querySelectorAll('.card');
  g.addEventListener('pointermove', e => cards().forEach(c => {
    const r = c.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    const d = Math.hypot(dx, dy) || 1, f = Math.min(10, 2200 / d);
    c.style.transform = `translate(${dx / d * f}px,${dy / d * f}px)`;
  }));
  g.addEventListener('pointerleave', () => cards().forEach(c => (c.style.transform = '')));
} else {
  const s = $('.cosmos');
  if (s && s.pauseAnimations) s.pauseAnimations();
}
