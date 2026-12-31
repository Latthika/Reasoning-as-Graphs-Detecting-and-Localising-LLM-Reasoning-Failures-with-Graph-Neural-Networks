const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)];

/* First screen: jumbled for a moment, sorted, then the network's mark. About three seconds in all. */
const hero = new Piles($('#heroPiles'), 293, 75);
if (calm.matches) hero.finish(true); else { setTimeout(() => hero.sort(), 350); setTimeout(() => hero.sweep(), 1650); }

/* One wrong answer. The links add themselves once: 6, then 7, then 21. After that the switches are the visitor's. */
const graph = $('#graph'), size = { next: 6, similar: 1, shared: 14 }, sw = $$('#switches button');
function links() {
  let n = 0;
  sw.forEach(b => { const on = b.getAttribute('aria-checked') === 'true'; $('.links.' + b.dataset.k, graph).classList.toggle('off', !on); if (on) n += size[b.dataset.k]; });
  $('#count').innerHTML = `<b>${n}</b> ${n === 1 ? 'link' : 'links'}`; $('#full').classList.toggle('now', n === 21);
}
const turn = (b, on) => { b.setAttribute('aria-checked', on); links(); };
let timers = [];
function stop() { timers.forEach(clearTimeout); timers = []; }
sw.forEach(b => b.onclick = () => { stop(); seen.disconnect(); $('#count').setAttribute('aria-live', 'polite'); turn(b, b.getAttribute('aria-checked') !== 'true'); });
const seen = new IntersectionObserver(e => { if (!e.some(x => x.isIntersecting)) return; seen.disconnect(); timers = sw.map((b, i) => setTimeout(turn, 200 + i * 1100, b, true)); }, { threshold: .55 });
sw.forEach(b => b.setAttribute('aria-checked', calm.matches)); links();
if (!calm.matches) seen.observe(graph);

/* Steps and dots point at each other. When the graph sits below the list, the steps are plain text and the step's words show under the graph. */
let pinned = null;
const stacked = matchMedia('(max-width: 900px)'), rows = $$('#steps .step');
function show(n) {
  graph.classList.toggle('picked', !!n);
  $$('.node', graph).forEach(e => e.classList.toggle('on', e.dataset.n == n));
  rows.forEach(e => { e.classList.toggle('on', !stacked.matches && e.dataset.n == n); if (!stacked.matches) e.setAttribute('aria-pressed', e.dataset.n == pinned); });
  $$('.link', graph).forEach(e => e.classList.toggle('touch', e.dataset.a == n || e.dataset.b == n));
  const r = $('#read'); r.hidden = !(n && stacked.matches); if (n) r.textContent = `Step ${n}: ` + $(`#steps [data-n="${n}"]>span`).textContent;
}
function mode() { rows.forEach(e => { if (stacked.matches) ['role', 'tabindex', 'aria-pressed'].forEach(a => e.removeAttribute(a)); else { e.setAttribute('role', 'button'); e.tabIndex = 0; } }); show(pinned); }
mode(); stacked.addEventListener('change', mode);
const pick = n => { pinned = pinned === n ? null : n; show(pinned); };
[...rows, ...$$('.node', graph)].forEach(e => {
  const n = e.dataset.n, row = e.classList.contains('step'), live = () => !(row && stacked.matches);
  e.addEventListener('pointerenter', v => v.pointerType === 'mouse' && live() && show(n)); e.addEventListener('pointerleave', v => v.pointerType === 'mouse' && live() && show(pinned));
  e.addEventListener('click', () => live() && pick(n));
  if (!row) return;
  e.addEventListener('focus', () => live() && e.matches(':focus-visible') && show(n)); e.addEventListener('blur', () => live() && show(pinned));
  e.addEventListener('keydown', v => { if (live() && (v.key === 'Enter' || v.key === ' ')) { v.preventDefault(); pick(n); } });
});

/* Beat the network */
const play = new Piles($('#playPiles'), 293, 75);
function use(m, now) {
  $$('#pick button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m));
  $$('.res').forEach(e => e.classList.toggle('now', e.dataset.m === m));
  if (now) play.finish(true); else if (m === 'eight') play.unknown(); else play.pass();
  $('#faded').classList.toggle('now', m === 'eight');
}
$$('#pick button').forEach(b => b.onclick = () => use(b.dataset.m));
use('all', true);
$('#share').oninput = e => {
  const v = +e.target.value; $('#splitBar').style.width = 100 - v + '%';
  $('#shareText').textContent = `At ${v.toFixed(1)}% wrong, doing nothing scores ${(100 - v).toFixed(1)}%.`;
};
window.piles = { hero, play }; // used by the tests
