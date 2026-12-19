// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// Lines that poke through (GUIDE.md §3.1). Where a line ends on another stroke (a handle on a
// case, a seam on a box, shoulders on a card's edge), its round cap stays within that stroke: the
// end lies on the stroke's centre line or before it, never past it, at every weight.
//
// pokes(icon, s) measures the outline variant's geometry at rest: for each open end of a line
// that comes to another stroke from outside and ends in it, how far its round cap reaches past
// that stroke's far edge.
import { layersOf } from './kit.mjs';
import { flatten, distance } from './ends.mjs';

/** A cap reaching further than this past a stroke's far edge pokes through. */
export const POKE = 0.12;

const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const unit = (v) => { const L = Math.hypot(v[0], v[1]) || 1; return [v[0] / L, v[1] / L]; };
// the point a length L back along the polyline from its first point (or its last point)
function walk(P, L) {
  for (let k = 1; k < P.length; k++) {
    const d = Math.hypot(...sub(P[k], P[k - 1]));
    if (d >= L) { const t = L / d; return [P[k - 1][0] + (P[k][0] - P[k - 1][0]) * t, P[k - 1][1] + (P[k][1] - P[k - 1][1]) * t]; }
    L -= d;
  }
  return P.at(-1);
}

// the ends of a polyline and its sharp corners (a turn of more than 30°)
function corners(P) {
  const out = [P[0], P.at(-1)];
  for (let k = 1; k < P.length - 1; k++) {
    const a = unit(sub(P[k], P[k - 1])), b = unit(sub(P[k + 1], P[k]));
    if (a[0] * b[0] + a[1] * b[1] < Math.cos(Math.PI / 6)) out.push(P[k]);
  }
  return out;
}

export function pokes(icon, s, variant = 'outline') {
  const h = s / 2, out = [];
  // parts that cut what is behind them, and transformed parts, are left out
  const L = layersOf(icon, s, variant).filter((l) => !l.tf && !l.ghost && (l.k === 'line' || l.k === 'shell'));
  const cuts = (l) => l.gap || l.occ || l.cutD || l.cut;
  const polys = L.map((l) => ({ l, P: flatten(l.d) }));
  polys.forEach(({ l, P }, i) => {
    if (l.k !== 'line') return;
    P.forEach((poly, j) => {
      if (poly.length < 2 || Math.hypot(...sub(poly[0], poly.at(-1))) < 1e-6) return;
      for (const [p, q, back] of [[poly[0], poly[1], walk(poly, s)], [poly.at(-1), poly.at(-2), walk([...poly].reverse(), s)]]) {
        const tip = (() => { const u = unit(sub(p, q)); return [p[0] + u[0] * h, p[1] + u[1] * h]; })();
        polys.forEach(({ l: m, P: Q }, k) => {
          if (cuts(m) || cuts(l)) return;
          const others = k === i ? Q.filter((_, jj) => jj !== j) : Q;
          // the line ends in the stroke, coming to it from outside (not a stroke it runs across,
          // as the two bars of a small plus)
          if (!others.length || distance(p, others) >= h || distance(back, others) < h) return;
          // a joint: the line ends on the other's end or on a sharp corner of it, inside its join
          if (others.some((O) => corners(O).some((c) => Math.hypot(...sub(c, p)) < 0.05))) return;
          const over = distance(tip, others) - h;
          if (over > POKE) out.push({ a: l.n, b: m.n, over: +over.toFixed(2), at: p.map((v) => +v.toFixed(1)) });
        });
      }
    });
  });
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { ALL } = await import('./icons.mjs');
  const names = process.argv[2] ? process.argv[2].split(',') : Object.keys(ALL);
  const strokes = process.argv[3] ? process.argv[3].split(',').map(Number) : [1.5, 2, 2.5];
  for (const n of names) for (const s of strokes) for (const f of pokes(ALL[n], s)) {
    console.log(`${n} s${s}: ${f.a} pokes ${f.over} past ${f.b} at ${f.at.join(', ')}`);
  }
}
