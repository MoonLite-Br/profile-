// ===== Cấu hình: sửa ở đây =====
const USER = 'MoonLite-Br'; // tên người dùng GitHub

const PROJECTS = [
  {
    name: 'Cpy', theme: 'indigo', tags: ['Ngôn ngữ', 'Self-hosting'],
    desc: 'Ngôn ngữ lập trình tự biên dịch (self-hosting) với cú pháp giống Python. Dòng 1.x hiện chỉ nhận bản sửa lỗi.',
    links: [['GitHub', `https://github.com/${USER}/Cpy`]]
  },
  {
    name: 'llmfree', theme: 'night', tags: ['Python', 'CLI'],
    desc: 'Thư viện và dòng lệnh Python để dùng các API LLM miễn phí qua một giao diện chung.',
    links: [['GitHub', `https://github.com/${USER}/llmfree`], ['PyPI', 'https://pypi.org/project/llmfree/']]
  },
  {
    name: 'llmfree-js', theme: 'peach', tags: ['Node.js', 'ESM'],
    desc: 'Bản npm của llmfree: Node ESM, không phụ thuộc gói ngoài, dòng lệnh dùng giống bản Python.',
    links: [['GitHub', `https://github.com/${USER}/llmfree-js`], ['npm', 'https://www.npmjs.com/package/llmfree-js']]
  },
  {
    name: 'Cpy2', theme: 'sand', tags: ['C11', 'Pre-alpha'], soon: true,
    desc: 'Ngôn ngữ kịch bản cú pháp kiểu Python, viết bằng C11, chạy trên một máy ảo bytecode duy nhất. Chưa ra mắt.',
    links: []
  }
];
// ================================

const $ = s => document.querySelector(s);
const root = document.documentElement;

// Giao diện sáng/tối
$('#theme').addEventListener('click', () => {
  const t = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = t;
  try { localStorage.setItem('theme', t); } catch (e) {}
});

// Dự án
$('#projects').innerHTML = PROJECTS.map(p => `
  <article class="card ${p.theme}">
    ${p.soon ? '<span class="state">Sắp ra mắt</span>' : ''}
    <h3>${p.name}</h3>
    <p>${p.desc}</p>
    <div class="tags">${p.tags.map(t => `<span>${t}</span>`).join('')}</div>
    <div class="links">${p.links.length
      ? p.links.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`).join('')
      : '<em>Chưa có bản phát hành</em>'}</div>
  </article>`).join('');

// Avatar và thông tin từ GitHub API
const avatar = $('#avatar');
fetch(`https://api.github.com/users/${USER}`)
  .then(r => r.ok ? r.json() : Promise.reject())
  .then(u => {
    avatar.src = `${u.avatar_url}${u.avatar_url.includes('?') ? '&' : '?'}s=256`;
    if (u.name) $('#name').textContent = u.name;
    if (u.bio) $('#bio').textContent = u.bio;
  })
  .catch(() => { avatar.src = `https://github.com/${USER}.png?size=256`; });

// Tôn trọng chế độ giảm chuyển động cho SVG
if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const svg = $('.orbit');
  if (svg && svg.pauseAnimations) svg.pauseAnimations();
}
