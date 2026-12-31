/* 293 dots. One dot is one answer in the test set. The canvas covers only its own box, so a dot can never cross the text. */
const calm = matchMedia('(prefers-reduced-motion: reduce)');
function seeded(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
class Piles {
  constructor(root, total, wrong) {
    this.root = root; this.c = root.querySelector('canvas'); this.g = this.c.getContext('2d'); this.floor = root.querySelectorAll('.floor span');
    const rnd = seeded(7);
    this.dots = Array.from({ length: total }, (_, i) => ({ wrong: i >= total - wrong, u: rnd(), v: rnd(), seed: rnd(), x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, wait: 0, tick: 0, to: 0, a: 1, at: 1 }));
    this.sorted = false; this.line = null; this.on = false;
    new ResizeObserver(() => this.fit()).observe(this.c);
    this.fit();
  }
  fit() {
    const b = this.c.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    if (!b.width || b.width === this.w && b.height === this.h) return;
    this.w = b.width; this.h = b.height; this.c.width = Math.round(b.width * d); this.c.height = Math.round(b.height * d); this.g.setTransform(d, 0, 0, d, 0, 0);
    const col = [...this.floor].map(e => { const r = e.getBoundingClientRect(); return { x: r.left - b.left, w: r.width }; });
    const good = this.dots.filter(d => !d.wrong), bad = this.dots.filter(d => d.wrong);
    const cols = (w, s) => Math.max(1, Math.floor((w - s / 2) / s)), tall = (n, w, s) => (Math.ceil(n / cols(w, s)) - 1) * s * .866 + s;
    let s = 40; while (s > 4 && (tall(good.length, col[0].w, s) > this.h || tall(bad.length, col[1].w, s) > this.h)) s -= .1;
    this.r = s * .43;
    [[good, col[0]], [bad, col[1]]].forEach(([set, k]) => { const n = cols(k.w, s); set.forEach((d, i) => { const row = Math.floor(i / n); d.tx = k.x + s / 2 + (i % n) * s + (row % 2 ? s / 2 : 0); d.ty = this.h - s / 2 - row * s * .866; }); });
    for (const d of this.dots) { if (this.sorted) { d.x = d.tx; d.y = d.ty; } else { d.x = this.r + d.u * (this.w - 2 * this.r); d.y = this.r + d.v * (this.h - 2 * this.r); } d.vx = d.vy = 0; }
    this.draw();
  }
  finish(tick) { this.sorted = true; this.line = null; for (const d of this.dots) { d.x = d.tx; d.y = d.ty; d.vx = d.vy = d.wait = 0; d.tick = d.to = tick ? 1 : 0; d.a = d.at; } this.draw(); }
  sort() { this.sorted = true; for (const d of this.dots) d.wait = d.seed * .3; this.wake(); }
  /* Only the line moves. Every tick stays where it is. */
  pass() { if (this.dots.some(d => d.tick < 1 || d.at < 1)) return this.sweep(); if (calm.matches) return; this.line = 0; this.wake(); }
  sweep() { for (const d of this.dots) { d.to = d.tick = 0; d.at = 1; } if (calm.matches) return this.finish(true); this.line = 0; this.wake(); }
  unknown() { this.line = null; for (const d of this.dots) { d.to = 0; d.at = .3; } calm.matches ? this.finish(false) : this.wake(); }
  wake() { if (!this.on) { this.on = true; this.t = performance.now(); requestAnimationFrame(t => this.step(t)); } }
  step(t) {
    let dt = Math.min(.1, Math.max(0, (t - this.t) / 1000)), busy = false; this.t = t;
    for (const d of this.dots) {
      if (d.wait > 0) { d.wait -= dt; busy = true; continue; }
      const k = 80 + d.seed * 40, c = 2 * Math.sqrt(k) * .86, n = Math.max(1, Math.ceil(dt / .012)), h = dt / n;
      for (let i = 0; i < n; i++) { d.vx += (k * (d.tx - d.x) - c * d.vx) * h; d.vy += (k * (d.ty - d.y) - c * d.vy) * h; d.x += d.vx * h; d.y += d.vy * h; }
      if (Math.abs(d.tx - d.x) + Math.abs(d.ty - d.y) + (Math.abs(d.vx) + Math.abs(d.vy)) * .05 > .2) busy = true; else { d.x = d.tx; d.y = d.ty; d.vx = d.vy = 0; }
      for (const [p, q, v] of [['tick', 'to', 16], ['a', 'at', 9]]) if (Math.abs(d[q] - d[p]) > .01) { d[p] += (d[q] - d[p]) * Math.min(1, dt * v); busy = true; } else d[p] = d[q];
    }
    if (this.line !== null) { busy = true; this.line += dt / .95 * this.w; for (const d of this.dots) if (d.x < this.line) d.to = 1; if (this.line > this.w) { this.line = null; for (const d of this.dots) d.to = 1; } }
    this.draw(); if (busy) requestAnimationFrame(t => this.step(t)); else this.on = false;
  }
  draw() {
    const g = this.g, r = this.r; g.clearRect(0, 0, this.w, this.h); g.lineCap = g.lineJoin = 'round';
    for (const { x, y, wrong, tick, a } of this.dots) {
      g.globalAlpha = a; g.beginPath();
      if (wrong) { const w = Math.max(1.5, r * .34); g.arc(x, y, r - w / 2, 0, 7); g.lineWidth = w; g.strokeStyle = '#FFC83D'; g.stroke(); } else { g.arc(x, y, r, 0, 7); g.fillStyle = '#DDE3FF'; g.fill(); }
      if (tick > .02) { const q = r * (wrong ? .38 : .5) * tick; g.globalAlpha = 1; g.strokeStyle = wrong ? '#fff' : '#1B2A8C'; g.lineWidth = Math.max(1.2, r * .2); g.beginPath(); g.moveTo(x - q, y + q * .1); g.lineTo(x - q * .2, y + q * .8); g.lineTo(x + q, y - q * .8); g.stroke(); }
    }
    g.globalAlpha = 1; if (this.line !== null) { g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(this.line, 0); g.lineTo(this.line, this.h); g.stroke(); }
  }
}
