/* Quiet little extra. Loaded on demand by script.js. */
(() => {
if (document.getElementById("x-mascot")) return;
const ART = [[7,5,"0b001c"],[8,5,"fa64b7"],[9,5,"ec57b1"],[10,5,"0a0014"],[6,6,"0e0615"],[7,6,"fff8ff"],[8,6,"ff92d0"],[9,6,"ff77bd"],[10,6,"eac5ff"],[11,6,"10031f"],[5,7,"1b002f"],[6,7,"ffffff"],[7,7,"ffffff"],[8,7,"fffaff"],[9,7,"fef2fc"],[10,7,"f9e6fc"],[11,7,"e4b9ff"],[12,7,"130026"],[4,8,"0a001d"],[5,8,"fff5ff"],[6,8,"ff93cd"],[7,8,"ffffff"],[8,8,"ffffff"],[9,8,"ffe260"],[10,8,"ff6dc2"],[11,8,"edcefe"],[12,8,"dcacfb"],[13,8,"060017"],[4,9,"1d0035"],[5,9,"ffdbf4"],[6,9,"ff8fc9"],[7,9,"ff87c2"],[8,9,"ffffff"],[9,9,"ffe668"],[10,9,"fcefff"],[11,9,"f082cd"],[12,9,"dca1f9"],[13,9,"200039"],[4,10,"fff2fe"],[5,10,"ff86c2"],[6,10,"ffffff"],[7,10,"ff7cbb"],[8,10,"ff8bc4"],[9,10,"fffaff"],[10,10,"fc98ca"],[11,10,"f864bc"],[12,10,"e250b5"],[13,10,"d953c1"],[3,11,"100022"],[4,11,"fffeff"],[5,11,"ffffff"],[6,11,"ffffff"],[7,11,"ffffff"],[8,11,"ff7ebd"],[9,11,"ff7ab9"],[10,11,"ff73bb"],[11,11,"f4defe"],[12,11,"e7c3fc"],[13,11,"d249bc"],[14,11,"110027"],[3,12,"17002a"],[4,12,"fffaff"],[5,12,"ffffff"],[6,12,"ffe569"],[7,12,"fffffe"],[8,12,"fffaff"],[9,12,"ff7bbc"],[10,12,"fceeff"],[11,12,"f6e0fc"],[12,12,"e6c2f7"],[13,12,"d49bfb"],[14,12,"21003a"],[3,13,"170031"],[4,13,"8674fe"],[5,13,"ffffff"],[6,13,"ffe469"],[7,13,"fffeff"],[8,13,"fffaff"],[9,13,"8878ff"],[10,13,"faebfe"],[11,13,"f2d9fb"],[12,13,"e1bff5"],[13,13,"dcadfa"],[14,13,"1f003e"],[3,14,"190031"],[4,14,"f2e2ff"],[5,14,"9080ff"],[6,14,"fffcff"],[7,14,"fff8ff"],[8,14,"8975ff"],[9,14,"8973fc"],[10,14,"8368fa"],[11,14,"eccbfe"],[12,14,"ddb0fa"],[13,14,"7148e5"],[14,14,"1d003c"],[4,15,"e9c4fe"],[5,15,"fcf2ff"],[6,15,"8b76fc"],[7,15,"8874ff"],[8,15,"b2a2fa"],[9,15,"faeeff"],[10,15,"8567f6"],[11,15,"7956ef"],[12,15,"724ce9"],[13,15,"bc76f7"],[4,16,"1e0039"],[5,16,"e6c2fb"],[6,16,"b3a0f8"],[7,16,"f4defb"],[8,16,"f6e3fe"],[9,16,"f4e0fa"],[10,16,"e9c7fc"],[11,16,"714cec"],[12,16,"d197fb"],[13,16,"23083f"],[4,17,"170033"],[5,17,"c382f7"],[6,17,"dfadff"],[7,17,"e7c3fe"],[8,17,"e3c2f5"],[9,17,"e0b3f4"],[10,17,"daaafc"],[11,17,"cc8cfb"],[12,17,"b975f5"],[13,17,"13002d"],[5,18,"13002a"],[6,18,"c281f9"],[7,18,"c383f6"],[8,18,"d29afb"],[9,18,"cf95f9"],[10,18,"c07ef6"],[11,18,"9e62dc"],[12,18,"14002e"],[7,19,"1a0037"],[8,19,"1b0034"],[9,19,"1c0038"],[10,19,"1a0035"]];
const rnd = n => Math.random() * n | 0, rand = (a, b) => a + Math.random() * (b - a), pick = a => a[rnd(a.length)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---- every page load: one colour scheme + one pattern ---- */
const hue = rnd(24) * 15, gap = pick([35, 60, 120, 150, 180, 210]), light = pick([90, 80, 68]);
const hsl = (h, s, l) => `hsl(${h % 360} ${s}% ${l}%)`;
const base = hsl(hue, 80, light), main = hsl(hue + gap, 85, 62), extra = hsl(hue + gap * 2 + 40, 90, 66);
const PATTERNS = {
  stripes: (x, y) => y % 4 < 2 && (y % 8 < 4 ? main : extra),
  dots: (x, y) => x % 4 < 2 && (y + (x % 8 < 4 ? 0 : 2)) % 4 < 2 && (x % 8 < 4 ? main : extra),
  zigzag: (x, y) => { const v = (y + Math.abs((x % 6) - 3)) % 7; return v < 2 ? main : v === 3 && extra; },
  diag: (x, y) => (x + y) % 6 < 2 ? main : (x + y) % 6 === 3 && extra,
  checker: (x, y) => y > 8 && y < 15 && ((x >> 1) + (y >> 1)) % 2 ? main : (y === 8 || y === 15) && extra,
  waves: (x, y) => { const v = (y + Math.round(Math.sin(x * .9) * 1.3) + 8) % 6; return v < 2 ? main : v === 2 && extra; },
  rings: (x, y) => { const d = Math.round(Math.hypot(x - 8.5, y - 12)); return d % 4 === 1 ? main : d % 4 === 3 && extra; },
  diamonds: (x, y) => { const d = Math.abs((x % 6) - 3) + Math.abs((y % 6) - 3); return d < 2 ? main : d === 3 && extra; },
  sprinkles: (x, y) => { const v = (x * 37 + y * 91 + x * y * 13 + hue) % 11; return v < 2 ? main : v === 2 && extra; },
  halves: (x, y) => y > 12 ? main : y === 12 && extra
};
const style = pick(["original", ...Object.keys(PATTERNS)]);

function shade([x, y, hex]) {
  const [r, g, b] = hex.match(/../g).map(v => parseInt(v, 16) / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min, l = (max + min) / 2;
  if (l < .2) return { x, y, c: hsl(hue + gap, 55, 17) };            // outline
  let c;
  if (style === "original") {                                             // original art, recoloured
    const h = d ? 60 * (max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4) : 0;
    const s = d ? Math.min(d / (1 - Math.abs(2 * l - 1)), 1) * 100 : 0;
    c = hsl(h + (h >= 295 || h < 15 ? hue : h >= 225 ? hue + gap : gap * 2), s, l * 100);
  } else c = PATTERNS[style](x, y) || base;
  return { x, y, c, dim: x + (y - 12) * .5 > 11.5, gloss: (x === 6 && (y === 8 || y === 9)) || (x === 7 && y === 7) };
}
const egg = ART.map(shade);

/* ---- DOM ---- */
const W = 18, H = 22, S = 2.5, dpr = Math.min(devicePixelRatio || 1, 2);
const host = document.createElement("div");
host.id = "x-mascot";
const root = host.attachShadow({ mode: "open" });
root.innerHTML = `<style>
.w{position:fixed;left:10px;bottom:calc(10px + env(safe-area-inset-bottom,0px));z-index:9999;pointer-events:none;width:${W * S}px;height:${H * S}px}
.w canvas{width:100%;height:100%;opacity:.14;transition:opacity .6s ease;-webkit-mask-image:linear-gradient(45deg,transparent 0,#000 70%);mask-image:linear-gradient(45deg,transparent 0,#000 70%)}
.w:hover canvas,.w.on canvas{opacity:.7}
button{all:unset;position:absolute;left:0;top:6px;width:45px;height:49px;pointer-events:auto;cursor:pointer;border-radius:50%;
  touch-action:manipulation;-webkit-tap-highlight-color:transparent}
button:focus-visible{outline:1px dashed currentColor}
.fx{position:fixed;inset:0;width:100%;height:100%;z-index:9998;pointer-events:none}
</style><div class="w"><canvas width="${W * S * dpr}" height="${H * S * dpr}"></canvas><button type="button" tabindex="-1" aria-hidden="true"></button></div>`;
document.body.append(host);
const g = root.querySelector("canvas").getContext("2d"), wrap = root.querySelector(".w"), btn = root.querySelector("button");

/* ---- animated pixel-art cracks ---- */
const CRACK_DIRS = [[0,-1],[-1,-1],[1,-1],[-1,0],[1,0],[0,1],[-1,1],[1,1]];
const eggPixels = new Set(ART.map(([x, y]) => `${x},${y}`)); // the set of real shell pixels
const inner = new Set([...eggPixels].filter(k => { const [x, y] = k.split(",").map(Number); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (!eggPixels.has(`${x + a},${y + b}`)) return false; return true; })); // pixels with a full ring of shell around them
let crack = [];          // growth order
let sepY = {};           // x -> separating y (min y per column)
let hits = 0, crackShown = 0, open = false;

function generateCrack(sx, sy) {
  // nearest crackable pixel to the click
  let best = null, bestD = Infinity;
  for (const key of inner) {
    const [px, py] = key.split(",").map(Number);
    const d = Math.abs(px - sx) + Math.abs(py - sy);
    if (d < bestD) { bestD = d; best = { x: px, y: py }; }
  }
  if (!best) return;
  sx = best.x; sy = best.y;

  const visited = new Set([`${sx},${sy}`]);
  crack = [{ x: sx, y: sy }];

  // horizontal random walk, biased upward, with small branches
  function walk(dirX, steps) {
    let x = sx, y = sy;
    for (let i = 0; i < steps; i++) {
      const dy = pick([-1, -1, 0, 0, 1]); // prefer going up
      const nx = x + dirX;
      const ny = y + dy;
      const key = `${nx},${ny}`;
      if (!inner.has(key) || visited.has(key)) {
        // try other directions if the main one is blocked
        let found = false;
        for (const [tdx, tdy] of [[dirX, 0], [dirX, -1], [dirX, 1], [0, -1], [0, 1]]) {
          const tx = x + tdx, ty = y + tdy;
          const tkey = `${tx},${ty}`;
          if (inner.has(tkey) && !visited.has(tkey)) {
            visited.add(tkey);
            crack.push({ x: tx, y: ty });
            x = tx; y = ty;
            found = true;
            break;
          }
        }
        if (!found) break;
        continue;
      }
      visited.add(key);
      crack.push({ x: nx, y: ny });
      // short side branch
      if (Math.random() < 0.28) {
        const bx = nx + pick([-1, 0, 1]);
        const by = ny + pick([-1, -1, 0]);
        const bkey = `${bx},${by}`;
        if (inner.has(bkey) && !visited.has(bkey)) {
          visited.add(bkey);
          crack.push({ x: bx, y: by });
        }
      }
      x = nx; y = ny;
    }
  }
  walk(-1, 7 + rnd(5));
  walk(1, 7 + rnd(5));

  // a few extra random branches
  for (let k = 0; k < 4 + rnd(6); k++) {
    const p = pick(crack);
    const [dx, dy] = pick(CRACK_DIRS);
    const nx = p.x + dx, ny = p.y + dy;
    const key = `${nx},${ny}`;
    if (inner.has(key) && !visited.has(key)) {
      visited.add(key);
      crack.push({ x: nx, y: ny });
    }
  }

  // sepY = min y per column (the split line)
  sepY = {};
  for (const p of crack) {
    if (!(p.x in sepY) || p.y < sepY[p.x]) sepY[p.x] = p.y;
  }
  // only fill columns that contain shell pixels
  const eggXs = [...new Set(ART.map(([x]) => x))].sort((a, b) => a - b);
  for (const x of eggXs) {
    if (!(x in sepY)) {
      let bestY = 12, bestD = 99;
      for (const [xx, yy] of Object.entries(sepY)) {
        const d = Math.abs(+xx - x);
        if (d < bestD) { bestD = d; bestY = yy; }
      }
      sepY[x] = bestY;
    }
  }
}

/* ---- wobble springs ---- */
let angle = 0, spin = 0, squash = 0, squashV = 0, lean = 0, hover = false;
const kick = (a, s = 0) => { if (!calm) { spin += a; squashV += s; } };

/* ---- candy and shell-piece physics ---- */
const GRAVITY = 1500; // px/s²
let fx, fg, bodies = [];
const SPRITES = [
  ["x.ooo.x", "xxoWoxx", "x.ooo.x"],
  [".oo.", "oWoo", "oooo", ".oo."],
  [".oo.", "oWoo", ".oo.", ".s..", ".s.."],
  [".ooo", "oWoo", "ooo."],
  ["..o..", ".oWo.", "ooooo", ".ooo."]
];
function candy() {
  const h = pick([0, 28, 48, 130, 190, 220, 275, 325]), rows = pick(SPRITES);
  const col = { o: hsl(h, 90, 60), x: hsl(h, 90, 78), W: "#fff", s: "#b9a9c9" }, cells = [];
  rows.forEach((r, j) => [...r].forEach((ch, i) => col[ch] && cells.push([i - r.length / 2, j - rows.length / 2, col[ch]])));
  return { cells, size: 3, r: 7, life: rand(5, 7) };
}
const launch = (b, x, y, vx, vy) => bodies.push(Object.assign(b, { x, y, vx, vy, a: 0, va: rand(-9, 9) }));
function sizeFx() {
  fx.width = innerWidth * dpr; fx.height = innerHeight * dpr;
}
function burst() {
  open = true;
  fx = document.createElement("canvas"); fx.className = "fx"; root.append(fx); fg = fx.getContext("2d"); sizeFx();
  const r = wrap.getBoundingClientRect(), cx = r.left + 9 * S, cy = r.top + 11 * S;
  // the top shell splits along the crack line (sepY)
  const pieces = {};
  egg.filter(p => {
    const sy = sepY[p.x];
    return sy !== undefined ? p.y < sy : p.y < 12;
  }).forEach(p => (pieces[(p.x / 3 | 0) + "," + (p.y / 3 | 0)] ||= []).push(p));
  if (!calm) Object.values(pieces).forEach(list => {
    const mx = list.reduce((s, p) => s + p.x, 0) / list.length, my = list.reduce((s, p) => s + p.y, 0) / list.length;
    launch({ cells: list.map(p => [p.x - mx - .5, p.y - my - .5, p.c]), size: S, r: 6, life: rand(2.2, 3.2) },
      r.left + mx * S, r.top + my * S, (mx - 8.5) * rand(25, 50) + rand(-30, 60), rand(-520, -220));
  });
  for (let i = 0; i < (calm ? 0 : 34); i++) {
    const a = rand(-1.75, -.55), v = rand(280, 860);
    launch(candy(), cx + rand(-8, 8), cy + rand(-4, 8), Math.cos(a) * v, Math.sin(a) * v);
  }
}
function step(dt) {
  const floor = innerHeight - 2, right = innerWidth;
  for (const b of bodies) {
    b.vy += GRAVITY * dt; b.vx *= 1 - .25 * dt;
    b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt; b.life -= dt;
    if (b.y > floor - b.r) {
      b.y = floor - b.r;
      if (b.vy > 90) { b.vy *= -.48; b.vx *= .75; b.va = b.vx / 20; }
      else { b.vy = 0; b.vx *= 1 - 5 * dt; b.va = b.vx / b.r; }
    }
    if (b.x < b.r || b.x > right - b.r) { b.x = Math.max(b.r, Math.min(right - b.r, b.x)); b.vx *= -.6; }
  }
  bodies = bodies.filter(b => b.life > 0);
}
addEventListener("resize", () => fx && sizeFx());

/* ---- interaction ---- */
let mx = -999, my = -999;
addEventListener("pointermove", e => {
  const r = wrap.getBoundingClientRect(), dx = e.clientX - r.left - 9 * S;
  lean = Math.hypot(dx, e.clientY - r.top - 12.5 * S) < 110 ? Math.max(-1, Math.min(1, dx / 60)) * .16 : 0;
  const speed = Math.hypot(e.clientX - mx, e.clientY - my);
  mx = e.clientX; my = e.clientY;
  for (const b of bodies) if (Math.hypot(b.x - mx, b.y - my) < 22 && b.vy === 0) { // flick resting candy
    b.vy = -200 - Math.min(speed * 12, 350); b.vx += (b.x - mx) * 9; b.va = rand(-10, 10);
  }
}, { passive: true });
btn.addEventListener("pointerenter", () => { hover = true; kick(rand(1.5, 2.5), -1); });
btn.addEventListener("pointerleave", () => { hover = false; });
btn.addEventListener("click", e => {
  wrap.classList.add("on");
  kick((Math.random() < .5 ? -1 : 1) * 4, -2.5);
  if (open) return;
  if (hits === 0) {
    const r = wrap.getBoundingClientRect();
    const gx = Math.floor((e.clientX - r.left) / S);
    const gy = Math.floor((e.clientY - r.top) / S);
    generateCrack(gx, gy);
  }
  hits++;
  if (calm) {
    const target = (hits === 1 ? 0.35 : hits === 2 ? 0.7 : 1) * crack.length;
    crackShown = target;
  }
  if (hits === 3) burst();
});
addEventListener("scroll", () => kick(rand(-.5, .5)), { passive: true, capture: true });

/* crack colour by depth: grey at the shell edge, dark grey, then near-black at the centre */
const DEPTH = [[138, 138, 146], [58, 58, 66], [5, 5, 8]];
function crackColor(x, y) {
  const d = Math.min(1, Math.hypot((x - 8.5) / 6, (y - 12.2) / 7.5)), t = (1 - d) * 2, i = Math.min(1, t | 0), f = t - i;
  const [a, b] = [DEPTH[i], DEPTH[i + 1]];
  return `rgb(${[0, 1, 2].map(k => Math.round(a[k] + (b[k] - a[k]) * f)).join()})`;
}

/* ---- render loop ---- */
const STEP = 1 / 120;
let prev = performance.now(), acc = 0, twitch = prev + 8000;
function tick(t) {
  const dt = Math.min((t - prev) / 1000, .05); prev = t;
  if (t > twitch && !open) { twitch = t + rand(9000, 16000) - hits * 1500; kick(rand(-1.2, 1.2) * (1 + hits * .4)); }
  for (acc += dt; acc >= STEP; acc -= STEP) {
    spin += (-90 * (angle - (open ? 0 : lean)) - 5 * spin) * STEP; angle += spin * STEP;
    squashV += (-220 * squash - 11 * squashV) * STEP; squash += squashV * STEP;
    step(STEP);
  }
  const targetCrack = (hits <= 0 ? 0 : hits === 1 ? 0.35 : hits === 2 ? 0.7 : 1) * (crack.length || 0);
  if (calm) crackShown = targetCrack;
  else crackShown += (targetCrack - crackShown) * Math.min(dt * 9, 1);

  g.setTransform(S * dpr, 0, 0, S * dpr, 0, 0);
  g.clearRect(0, 0, W, H);
  g.fillStyle = "#0000002e"; g.beginPath(); g.ellipse(9, 20.3, 5, .7, 0, 0, 7); g.fill();
  const breathe = calm || open ? 0 : Math.sin(t / 550) * .018;
  g.translate(9, 20); g.rotate(open ? angle * .3 : angle); g.scale(1 - squash * .6, 1 + squash + breathe); g.translate(-9, -20);
  for (const p of egg) {
    if (open && p.y < (sepY[p.x] !== undefined ? sepY[p.x] : 12)) continue;
    g.fillStyle = p.c; g.fillRect(p.x, p.y, 1.04, 1.04);
    if (p.dim) { g.fillStyle = "#2a0b4a30"; g.fillRect(p.x, p.y, 1.04, 1.04); }
    if (p.gloss) { g.fillStyle = "#ffffffcc"; g.fillRect(p.x, p.y, 1.04, 1.04); }
  }
  if (!open && crack.length) {
    const n = Math.round(crackShown);
    for (let i = 0; i < n; i++) {
      const { x, y } = crack[i];
      g.fillStyle = crackColor(x, y); g.fillRect(x, y, 1.04, 1.04);
    }
  }

  if (fx) {
    fg.setTransform(1, 0, 0, 1, 0, 0); fg.clearRect(0, 0, fx.width, fx.height);
    for (const b of bodies) {
      fg.setTransform(dpr, 0, 0, dpr, b.x * dpr, b.y * dpr); fg.rotate(b.a); fg.globalAlpha = Math.min(b.life, 1);
      for (const [x, y, c] of b.cells) { fg.fillStyle = c; fg.fillRect(x * b.size, y * b.size, b.size + .3, b.size + .3); }
    }
    if (!bodies.length) { fx.remove(); fx = null; }
  }
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
})();
             
