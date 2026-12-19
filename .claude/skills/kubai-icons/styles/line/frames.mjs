// Filmstrips of every hover and state-change motion, and two checks on every frame: no ink outside
// 0..24 (reach), and no line end pushed through another stroke that it did not poke at rest
// (poke, GUIDE.md §3.1).
// Bundled into frames.html by build.mjs; check.mjs screenshots it.
import { render } from './kit.mjs';
import { ALL } from './icons.mjs';
import { attach } from './motion.mjs';

const N = 10, SIZE = 48;
const only = globalThis.FRAMES_ONLY ?? new URLSearchParams(location.search).get('only');
const base = only ? only.split(',') : Object.keys(ALL).filter((n) => ALL[n].fx);
// hover motions, then the motions that play when a state is switched to (enter)
const jobs = [...base.map((n) => [n, ALL[n].fx, n]), ...base.filter((n) => ALL[n].enter).map((n) => [n, ALL[n].enter, `${n} · 切换到`])];
const variant = new URLSearchParams(location.search).get('variant') || 'outline';
const weight = new URLSearchParams(location.search).get('weight') || 'bold';
// Results already measured on this page ({ reach, poke }): the strips are then only drawn and
// labelled from them, which keeps a screenshot of a long page quick.
const known = globalThis.FRAMES_KNOWN;
let uid = 0;
const report = [], pokes = [];
// The open ends of stroked lines that, in this frame, reach more than POKE past a stroke of another
// element that they end in, as 'a>b' pairs of element indices (masked or faded parts left out).
const POKE = 0.3;
const segDist = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L)); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };
const polyDist = (p, P) => { let b = Infinity; for (let k = 1; k < P.length; k++) b = Math.min(b, segDist(p, P[k - 1], P[k])); return b; };
function poked(svg, limit = POKE) {
  const box = svg.getBoundingClientRect(), u = 24 / box.width, subs = [];
  let h = 0;
  [...svg.querySelectorAll('path')].forEach((p, ei) => {
    if (p.closest('mask') || p.closest('defs') || p.closest('clipPath')) return;
    let op = 1, masked = false;
    for (let e = p; e && e !== svg; e = e.parentElement) { op *= e.hasAttribute('opacity') ? +e.getAttribute('opacity') : 1; if (e.hasAttribute('mask') || e.hasAttribute('clip-path')) masked = true; }
    const stroke = p.getAttribute('stroke');
    if (op < 0.05 || !stroke || stroke === 'none') return;
    for (const d of (p.getAttribute('d') || '').split(/(?=[Mm])/)) {
      if (!d.trim()) continue;
      const q = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      q.setAttribute('d', d); p.parentNode.appendChild(q);
      const M = q.getScreenCTM(), L = q.getTotalLength(), K = Math.max(2, Math.ceil(L / 0.25)), pts = [];
      h = Math.max(h, ((+p.getAttribute('stroke-width') || 0) / 2) * Math.hypot(M.a, M.b) * u);
      for (let i = 0; i <= K; i++) { const r = q.getPointAtLength((L * i) / K); pts.push([(M.a * r.x + M.c * r.y + M.e - box.left) * u, (M.b * r.x + M.d * r.y + M.f - box.top) * u]); }
      q.remove();
      subs.push({ ei, pts, masked, closed: /[Zz]\s*$/.test(d) || Math.hypot(pts[0][0] - pts.at(-1)[0], pts[0][1] - pts.at(-1)[1]) < 1e-3 });
    }
  });
  const found = new Set();
  for (const A of subs) {
    if (A.closed || A.masked || A.pts.length < 3) continue;
    for (const P of [A.pts, [...A.pts].reverse()]) {
      const [p, q] = P, ul = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1, tip = [p[0] + ((p[0] - q[0]) / ul) * h, p[1] + ((p[1] - q[1]) / ul) * h];
      let back = P.at(-1), acc = 0;
      for (let k = 1; k < P.length; k++) { acc += Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]); if (acc >= 2 * h) { back = P[k]; break; } }
      for (const B of subs) {
        if (B.masked || B.ei === A.ei || polyDist(p, B.pts) >= h || polyDist(back, B.pts) < h) continue;
        if (polyDist(tip, B.pts) - h > limit) found.add(`${A.ei}>${B.ei}`);
      }
    }
  }
  return found;
}
const host = document.getElementById('strips');
for (const [name, fx, title] of jobs) {
  const icon = ALL[name], row = document.createElement('div');
  row.className = 'row';
  row.innerHTML = `<b>${title}</b>`;
  host.appendChild(row);
  const probe = document.createElement('div');
  probe.innerHTML = render(icon, { motion: true, id: `p${uid++}`, size: SIZE, variant, weight });
  const len = attach(probe.firstChild, fx).length;
  let worst = 0, rest = null, poke = null;
  for (let k = 0; k < N; k++) {
    const t = (len * k) / (N - 1) * 0.98, cell = document.createElement('div');
    cell.className = 'cell';
    cell.innerHTML = render(icon, { motion: true, id: `f${uid++}`, size: SIZE, variant, weight, color: '#1E2235' });
    row.appendChild(cell);
    const svg = cell.firstChild, m = attach(svg, fx);
    m.at(t);
    if (known) continue;
    // poke: compared with the first frame, at rest
    // at rest, ends already close to the limit count too, so sampling noise in a turned or moved
    // frame is not taken for a new poke
    const ends = poked(svg, rest ? POKE : POKE / 2);
    if (!rest) rest = ends;
    else if (!poke && [...ends].some((e) => !rest.has(e))) poke = Math.round(t);
    // reach: ink outside the canvas, in 16-grid units
    const box = svg.getBoundingClientRect(), u = 24 / box.width;
    for (const p of svg.querySelectorAll('path')) {
      if (p.closest('mask') || p.closest('defs')) continue;
      // a part faded out (a plane that has flown off) is not ink
      let op = 1; for (let e = p; e && e !== svg; e = e.parentElement) op *= e.hasAttribute('opacity') ? +e.getAttribute('opacity') : 1;
      if (op < 0.05) continue;
      const M = p.getScreenCTM(), L = p.getTotalLength(), stroked = p.getAttribute('stroke') && p.getAttribute('stroke') !== 'none';
      const half = stroked ? ((+p.getAttribute('stroke-width') || 0) / 2) * Math.hypot(M.a, M.b) * u : 0;
      for (let i = 0; i <= 80; i++) {
        const q = p.getPointAtLength((L * i) / 80), x = (M.a * q.x + M.c * q.y + M.e - box.left) * u, y = (M.b * q.x + M.d * q.y + M.f - box.top) * u;
        worst = Math.max(worst, -x + half, x + half - 24, -y + half, y + half - 24);
      }
    }
  }
  if (known) {
    worst = (known.reach.find((r) => r.name === title) || { out: 0 }).out;
    poke = (known.poke.find((r) => r.name === title) || { at: null }).at;
  }
  const tag = document.createElement('span');
  tag.className = worst > 0.02 ? 'bad' : 'ok';
  tag.textContent = `${Math.round(len)}ms${worst > 0.02 ? ` · 超出 ${worst.toFixed(2)}` : ''}`;
  row.appendChild(tag);
  if (worst > 0.02) report.push({ name: title, out: +worst.toFixed(2) });
  if (poke != null) { pokes.push({ name: title, at: poke }); tag.className = 'bad'; tag.textContent += ` · ${poke}ms 端点穿出`; }
}
document.getElementById('out').textContent = JSON.stringify({ reach: report, poke: pokes });
