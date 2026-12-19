// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// commerce: icons of this catalogue category (catalog.mjs), drawn by the rules in GUIDE.md.
// To draw: basket store package wallet credit-card banknote coins coin piggy-bank receipt invoice tag tags badge-percent barcode currency-dollar currency-euro currency-yuan calculator briefcase landmark
import { n, P, S, D, cup, arch, heart, pin, cloud, hill, flagCloth, star, gear, speaker, shell, line, solid } from '../parts.mjs';
import { clearOf, gapOf, counterOf, slash, badge, enclose } from '../kit.mjs';
import { off, offFill, notched } from '../variants.mjs';
import { tidy } from '../tidy.mjs';
import { flatten } from '../ends.mjs';

/**
 * Where a line from p toward q (and on past q) first meets the centre line of the path d: the
 * end of a line placed on a rounded corner or a curved edge of the stroke it ends on.
 */
export function hit(d, p, q) {
  const ux = q[0] - p[0], uy = q[1] - p[1];
  let best = q, bt = Infinity;
  for (const P of flatten(d)) for (let k = 1; k < P.length; k++) {
    const [ax, ay] = P[k - 1], ex = P[k][0] - ax, ey = P[k][1] - ay, den = ux * ey - uy * ex;
    if (Math.abs(den) < 1e-12) continue;
    const t = ((ax - p[0]) * ey - (ay - p[1]) * ex) / den, v = ((ax - p[0]) * uy - (ay - p[1]) * ux) / den;
    if (t > 1e-9 && v >= 0 && v <= 1 && t < bt) { bt = t; best = [p[0] + ux * t, p[1] + uy * t]; }
  }
  return best;
}

// A price tag whose outer square is x0..x0+S, y0..y0+S: square corner with the hole at the top
// left, the body running down to the right (centre line of the outline).
function tagShape(g, x0, y0, S) {
  const { h } = g, q = h * Math.SQRT2, k1 = x0 + S / 2 - y0, K2 = x0 + y0 + 1.5 * S, k3 = y0 - x0 + S / 2;
  const pts = [
    [x0 + h, y0 + h],
    [k1 - q + y0 + h, y0 + h],
    [(k1 + K2) / 2 - q, (K2 - k1) / 2],
    [(K2 - k3) / 2, (k3 + K2) / 2 - q],
    [x0 + h, k3 - q + x0 + h]
  ];
  return g.polygon(pts, [3.25 - h, 1.3, 3.75 - h, 3.75 - h, 1.3]);
}
// The tag's outer square: its two far corners are rounded, so it is drawn out by what they take.
const TAG = 23.55;
// The hole of a tag: a dot that keeps the counter clear of the square corner at every weight.
const tagHole = (g, x0, y0) => { const o = g.s + counterOf(g.s) + g.dr + 0.5; return g.dot(x0 + o, y0 + o); };
// Fill variant of two stacked tags: where the clear band round the front tag crosses the back
// tag's edge at a shallow angle, the back would end in a sharp scrap. roundTip() gives that end a
// round cap instead: a circle of radius r touching both edges, and everything past it is cut.
// The outlines are polylines of the paths moved out by w (the outer edge, or the band's edge).
function outlineOf(d, w) {
  const t = d.match(/[MLCZ]|-?\d*\.?\d+/g), pts = [];
  let i = 0, x = 0, y = 0;
  const to = (px, py) => { const [ax, ay] = pts.length ? pts[pts.length - 1] : [x, y], k = Math.max(1, Math.ceil(Math.hypot(px - ax, py - ay) / 0.05)); for (let j = 1; j <= k; j++) pts.push([ax + ((px - ax) * j) / k, ay + ((py - ay) * j) / k]); };
  while (i < t.length) {
    const c = t[i++];
    if (c === 'M') { x = +t[i++]; y = +t[i++]; pts.push([x, y]); }
    else if (c === 'L') { x = +t[i++]; y = +t[i++]; to(x, y); }
    else if (c === 'C') {
      const a = t.slice(i, i + 6).map(Number); i += 6;
      for (let k = 1; k <= 24; k++) { const u = k / 24, v = 1 - u; to(v * v * v * x + 3 * v * v * u * a[0] + 3 * v * u * u * a[2] + u * u * u * a[4], v * v * v * y + 3 * v * v * u * a[1] + 3 * v * u * u * a[3] + u * u * u * a[5]); }
      x = a[4]; y = a[5];
    }
  }
  const N = pts.length;
  // clockwise path: the outward normal of a step (dx, dy) is (dy, -dx)
  return pts.map((p, k) => {
    const [ax, ay] = pts[(k - 1 + N) % N], [bx, by] = pts[(k + 1) % N], l = Math.hypot(bx - ax, by - ay) || 1;
    return [p[0] + ((by - ay) / l) * w, p[1] - ((bx - ax) / l) * w];
  });
}
const insideOf = ([px, py], P) => {
  let w = false;
  for (let k = 0, j = P.length - 1; k < P.length; j = k++) {
    const [ax, ay] = P[j], [bx, by] = P[k];
    if ((ay > py) !== (by > py) && px < ax + ((py - ay) * (bx - ax)) / (by - ay)) w = !w;
  }
  return w;
};
const nearestOf = (p, P) => P.reduce((b, q) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); return d < b.d ? { d, q } : b; }, { d: Infinity, q: null });
/** The cut that rounds the end of `body` (outer edge polyline) against `band` near the point `at`. */
function roundTip(body, band, at, r, s) {
  // the end: the edge point outside the band nearest to the band, around `at`
  const N = body.length, out = body.map((p) => !insideOf(p, band));
  let tip = -1, best = Infinity;
  body.forEach((p, k) => { if (!out[k]) return; const d = Math.hypot(p[0] - at[0], p[1] - at[1]); if (d < 4 && nearestOf(p, band).d < best) { best = nearestOf(p, band).d; tip = k; } });
  if (tip < 0) return '';
  // walk back from the end along the edge, staying outside the band, until a circle of radius r
  // touching the edge there clears the band
  let dir = 0;
  for (let j = 1; !dir && j < N; j++) dir = !out[(tip + j) % N] ? -1 : !out[(tip - j + N) % N] ? 1 : 0;
  for (let j = 1; j < N; j++) {
    const k = (tip + dir * j + N) % N, P = body[k], Q = body[(k + dir + N) % N], l = Math.hypot(Q[0] - P[0], Q[1] - P[1]) || 1;
    // inward normal (the body is clockwise, so inward is to the right of the walk when dir = 1)
    const nx = (-dir * (Q[1] - P[1])) / l, ny = (dir * (Q[0] - P[0])) / l, C = [P[0] + nx * r, P[1] + ny * r];
    if (insideOf(C, band)) continue;
    const m = nearestOf(C, band);
    if (m.d < r) continue;
    const T1 = P, T2 = m.q, E = body[tip], o = (T) => [T[0] + ((T[0] - C[0]) / r) * s, T[1] + ((T[1] - C[1]) / r) * s];
    const u = [E[0] - C[0], E[1] - C[1]], lu = Math.hypot(...u), far = [C[0] + (u[0] / lu) * (lu + 2 * s), C[1] + (u[1] / lu) * (lu + 2 * s)];
    // the arc from T2 to T1 round the side facing the end
    const ang = (q) => Math.atan2(q[1] - C[1], q[0] - C[0]), w = (a) => ((a % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    const e = w(ang(T1) - ang(T2)), em = w(Math.atan2(u[1], u[0]) - ang(T2)), sw = em < e ? 1 : 0;
    const pt = (q) => `${n(q[0])} ${n(q[1])}`;
    return `M${pt(T1)}L${pt(o(T1))}L${pt(far)}L${pt(o(T2))}L${pt(T2)}A${n(r)} ${n(r)} 0 0 ${sw} ${pt(T1)}Z`;
  }
  return '';
}
// One coin: a rim and an inner ring at half its size, smaller at heavy strokes so the counter
// between them stays open.
const coin = (g, cx, cy, R, n0, o = {}) => [
  shell(g.ring(cx, cy, R), { n: n0, role: o.role ?? P, ...o }),
  shell(g.ring(cx, cy, Math.min(R / 2, R - g.s - counterOf(g.s))), { n: `${n0}-in`, role: D, on: n0, part: o.part })
];
// What shows of a disc (centre b, radius rb) behind another (centre f, radius rf): a crescent
// whose two tips are rounded with radius t, so no sharp scrap is left at the tips (fill variant).
function crescentOf(b, rb, f, rf, t) {
  const d = Math.hypot(f[0] - b[0], f[1] - b[1]), u = [(b[0] - f[0]) / d, (b[1] - f[1]) / d], v = [-u[1], u[0]];
  // centres of the tip circles: rb - t from b, rf + t from f
  const A = rf + t, B = rb - t, p = (A * A - B * B + d * d) / (2 * d), q = Math.sqrt(A * A - p * p);
  const C = [1, -1].map((k) => [f[0] + p * u[0] + k * q * v[0], f[1] + p * u[1] + k * q * v[1]]);
  const on = (o, c, r) => { const L = Math.hypot(c[0] - o[0], c[1] - o[1]); return [o[0] + ((c[0] - o[0]) * r) / L, o[1] + ((c[1] - o[1]) * r) / L]; };
  const [Tb1, Tb2] = C.map((c) => on(b, c, rb)), [Tf1, Tf2] = C.map((c) => on(f, c, rf));
  // arc flags for going round centre o from p0 to p1 through the point m
  const ang = (o, q0) => Math.atan2(q0[1] - o[1], q0[0] - o[0]), w = (a) => ((a % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  const flags = (o, p0, p1, m) => {
    const e = w(ang(o, p1) - ang(o, p0)), em = w(ang(o, m) - ang(o, p0));
    return em < e ? [e > Math.PI ? 1 : 0, 1] : [2 * Math.PI - e > Math.PI ? 1 : 0, 0];
  };
  const arc = (o, r, p0, p1, m) => { const [lg, sw] = flags(o, p0, p1, m); return `A${n(r)} ${n(r)} 0 ${lg} ${sw} ${n(p1[0])} ${n(p1[1])}`; };
  const far = [b[0] + rb * u[0], b[1] + rb * u[1]], near = [f[0] + rf * u[0], f[1] + rf * u[1]];
  const tip = (c, q0, q1) => { const a = [q0[0] + q1[0] - 2 * c[0], q0[1] + q1[1] - 2 * c[1]], L = Math.hypot(...a); return [c[0] + (a[0] * t) / L, c[1] + (a[1] * t) / L]; };
  return `M${n(Tb1[0])} ${n(Tb1[1])}` + arc(b, rb, Tb1, Tb2, far) + arc(C[1], t, Tb2, Tf2, tip(C[1], Tb2, Tf2)) +
    arc(f, rf, Tf2, Tf1, near) + arc(C[0], t, Tf1, Tb1, tip(C[0], Tf1, Tb1)) + 'Z';
}
// Seal with eight rounded points (a badge): outer points at Ro, inner corners at Ri (outer edges),
// as badge-verified's seal in interface.mjs.
function seal(g, Ro = 11.55, Ri = 9) {
  const pts = [], ro = Ro - g.h, ri = Ri - g.h;
  for (let i = 0; i < 16; i++) {
    const a = ((i * 22.5 - 90) * Math.PI) / 180, r = i % 2 ? ri : ro;
    pts.push([12 + r * Math.cos(a), 12 + r * Math.sin(a)]);
  }
  return g.polygon(pts, pts.map((_, i) => (i % 2 ? 1.6 : 2)));
}

// The letters A and D of ad, centre lines, in the box of hd's letters H and D (media.mjs): the A
// as wide as the H, its crossbar low so the counter stays open, the D as hd's. In the fill they
// are knock-outs sized as hd's (the A a little wider below the heaviest weights), the A one solid
// shape with a straight notch between its legs: a counter above the crossbar would leave a
// scrap of ink between two knock-outs.
function adLetters(g, fill) {
  const { s, h } = g, e = Math.max(0, s - 2);
  if (!fill) {
    const t = 8.5 + e, b = 24 - t, rx = 3 - e, yc = Math.floor(b - Math.max(2, s));
    const at = (y) => 2 * ((y - t) / (b - t));
    return `M7 ${n(b)}L9 ${n(t)}L11 ${n(b)}M${n(9 - at(yc))} ${n(yc)}H${n(9 + at(yc))}` + `M14 ${n(t)}H14.5A${n(rx)} ${n(12 - t)} 0 0 1 14.5 ${n(b)}H14Z`;
  }
  const c = Math.max(2, 0.75 * s + 0.1), gap = 0.75 * s + 0.1, Hh = 7, rx = s > 2 ? 2.5 : 3, rc = 0.8 * s;
  const ca = c + Math.max(0, 1 - 2 * e), wA = ca + 2 * s, wD = s + rc + rx, x0 = 12 - (wA + gap + wD) / 2;
  const a = x0 + h, bb = a + ca + s, d = bb + s + gap, t = 12 - Hh / 2, u = 12 + Hh / 2;
  // the A as one solid knock-out: outer edges half a stroke out from the centre lines, a notch
  // of ink between the legs below where the crossbar would be, more than a stroke wide
  const xl = a - h, xr = bb + h, top = t - h, bot = u + h, m = (xl + xr) / 2, wn = 0.8 * s + 0.2, yn = bot - 0.3 * (bot - top);
  const A = g.polygon([[xl, bot], [m, top], [xr, bot], [m + wn / 2, bot], [m + wn / 2, yn], [m - wn / 2, yn], [m - wn / 2, bot]], [0.5, 0.8, 0.5, 0, 0, 0, 0]);
  return { A, D: g.rr(d, t, rc + rx, Hh, [rc, rx, rx, rc]) };
}
// The shopping cart and the shopping bag of icons.mjs, as bases for the variants drawn here
// (icons.mjs keeps the icons themselves).
const CART = {
  label: '购物车', key: 'square',
  plan: '主体：车筐（上沿和右沿，落在车架底杆上）；辅助：车架（把手、立杆、底杆）；细节：两个轮子（实心，太小画不出圆环）',
  weights: { [P]: 0.4, [S]: 0.42, [D]: 0.18 },
  draw(g) {
    const { h } = g, fx = 5, bot = 16 - (g.s - 2) * 0.3, top = 5 + h, xr = 22 - h, c = 3 - h;
    return [
      line(`M${n(2 + h)} ${n(2 + h)}H${n(fx - 1.5)}A1.5 1.5 0 0 1 ${n(fx)} ${n(3.5 + h)}V${n(bot - 1.9)}A1.9 1.9 0 0 0 ${n(fx + 1.9)} ${n(bot)}H${n(xr)}`, { n: 'frame', role: S }),
      line(`M${n(fx)} ${n(top)}H${n(xr - c)}A${n(c)} ${n(c)} 0 0 1 ${n(xr)} ${n(top + c)}V${n(bot)}`, { n: 'basket', role: P, only: 'outline' }),
      shell(g.rr(fx, top, xr - fx, bot - top, [0, c, 0, 0]), { n: 'basket', role: P, only: 'fill' }),
      solid(g.circ(8, 20.25, 1.75), { n: 'w1', role: D }),
      solid(g.circ(18.6, 20.25, 1.75), { n: 'w2', role: D })
    ];
  },
  fx: { t: 'keys', on: 'all', x: [1, -0.4] }
};
const BAG = {
  anchor: 'base',
  label: '购物袋', key: 'portrait',
  light: [],
  plan: '主体：袋身；辅助：提手',
  weights: { [P]: 0.78, [S]: 0.22 },
  draw(g) {
    const { h } = g, by = 8;
    return [line(arch(7 + h, 17 - h, 1 + h, by + h), { n: 'handle', role: S }), shell(g.box(3, by, 18, 15, 4.25), { n: 'bag', role: P })];
  },
  fx: { t: 'wiggle', on: 'all', o: [12, 1], deg: 7, hz: 2.4 }
};
// A convex polygon given by its outer edge, moved in by h to its centre line.
function inset(pts, h) {
  const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cy = pts.reduce((a, p) => a + p[1], 0) / pts.length;
  const edges = pts.map((p, i) => {
    const q = pts[(i + 1) % pts.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]);
    let nx = (q[1] - p[1]) / L, ny = (p[0] - q[0]) / L;
    if ((cx - p[0]) * nx + (cy - p[1]) * ny < 0) { nx = -nx; ny = -ny; }
    return [p[0] + nx * h, p[1] + ny * h, q[0] - p[0], q[1] - p[1]];
  });
  return edges.map((e, i) => {
    const [x1, y1, dx1, dy1] = edges[(i - 1 + edges.length) % edges.length], [x2, y2, dx2, dy2] = e;
    const t = ((x2 - x1) * dy2 - (y2 - y1) * dx2) / (dx1 * dy2 - dy1 * dx2);
    return [x1 + dx1 * t, y1 + dy1 * t];
  });
}
// Any simple polygon given by its outer edge, moved in by h to its centre line: each edge moves
// in along its normal (by the winding of the points) and meets its neighbours.
function inward(pts, h) {
  const N = pts.length, A = pts.reduce((a, p, i) => { const q = pts[(i + 1) % N]; return a + p[0] * q[1] - q[0] * p[1]; }, 0), k = A > 0 ? 1 : -1;
  const E = pts.map((p, i) => {
    const q = pts[(i + 1) % N], L = Math.hypot(q[0] - p[0], q[1] - p[1]);
    return [p[0] - ((q[1] - p[1]) / L) * k * h, p[1] + ((q[0] - p[0]) / L) * k * h, q[0] - p[0], q[1] - p[1]];
  });
  return E.map((e, i) => {
    const [x1, y1, dx1, dy1] = E[(i - 1 + N) % N], [x2, y2, dx2, dy2] = e, den = dx1 * dy2 - dy1 * dx2;
    if (Math.abs(den) < 1e-9) return [x2, y2];
    const t = ((x2 - x1) * dy2 - (y2 - y1) * dx2) / den;
    return [x1 + dx1 * t, y1 + dy1 * t];
  });
}

// The yuan sign; its arms start at x0 (centre line) and meet above the stem.
function yuanSign(g, x0) {
  const { h } = g, b = Math.min(6, x0 + 1);
  return [
    // the stem starts on the upper bar's centre line, under the arms' meeting point
    line(g.pl([[x0, 3.5 + h], [12, 12.5], [24 - x0, 3.5 + h]]) + g.seg(12, 13, 12, 21.5 - h), { n: 'y', role: P }),
    line(g.seg(b, 13, 24 - b, 13) + g.seg(b, 17, 24 - b, 17), { n: 'bars', role: P })
  ];
}
// The top and right edges of the note or card behind banknotes and credit-cards (centre line).
const back = (g) => { const { h } = g, c = 3 - h; return `M4 ${n(2 + h)}H${n(23 - h - c)}A${n(c)} ${n(c)} 0 0 1 ${n(23 - h)} ${n(2 + h + c)}V17`; };

const SLASHED = { sliver:'斜线的间隙以 45° 切过外形，切口两侧是斜角，与线性变体的斜线一致；不是夹出来的碎块' };
const plus = { t: 'rotate', on: ['badge'], deg: 90, oBadge: true }, drawBadge = { t: 'draw', on: ['badge'] };

const COMMERCE = {
  basket: {
    anchor: 'base',
    label: '购物篮', key: 'landscape',
    plan: '主体：篮身（上宽下窄，斜边是篮子需要的）和篮沿（宽出篮身）；辅助：两侧斜向上的提手（不相连，与购物袋、锁的拱形提手区分开）；细节：两条竖向篮条（上下接到篮沿和篮底）',
    weights: { [P]: 0.6, [S]: 0.16, [D]: 0.24 },
    draw(g, ctx) {
      const { s, h } = g, rim = 10, yb = 21 - h;
      // fill: the slats hang from the rim and stop one stroke above the bottom; at heavy strokes
      // they move apart so the ink between them stays one stroke wide
      const fill = ctx?.variant === 'fill', xs = fill ? Math.max(3, s) : 3, ys = fill ? 21 - 1.5 * s : yb;
      return [
        line(g.seg(4.5, rim, 8.5, 3 + h) + g.seg(19.5, rim, 15.5, 3 + h), { n: 'handle', role: S }),
        shell(g.polygon([[3, rim], [21, rim], [19, yb], [5, yb]], [0, 0, 2.5 - h * 0.5, 2.5 - h * 0.5]), { n: 'body', role: P }),
        line(g.seg(12 - xs, rim, 12 - xs, ys) + g.seg(12 + xs, rim, 12 + xs, ys), { n: 'slats', role: D, on: 'body' }),
        line(g.span(1, rim, 23, rim), { n: 'rim', role: P })
      ];
    },
    // 提起篮子：篮子晃一晃
    fx: { t: 'wiggle', on: 'all', o: [12, 3], deg: 6, hz: 2.4 }
  },
  store: {
    anchor: 'base',
    label: '商店', key: 'square',
    plan: '主体：遮阳篷（下沿是三个半圆）；辅助：店身（两侧墙和地面）；细节：门',
    weights: { [P]: 0.54, [S]: 0.28, [D]: 0.18 },
    draw(g, ctx) {
      const { h } = g, x0 = 2 + h, x1 = 22 - h, top = 2 + h, base = 8, w = (x1 - x0) / 3, r = w / 2, yb = 22 - h, c = 4 - h;
      let awn = `M${n(x0)} ${base}V${n(top + 2)}A2 2 0 0 1 ${n(x0 + 2)} ${n(top)}H${n(x1 - 2)}A2 2 0 0 1 ${n(x1)} ${n(top + 2)}V${base}`;
      for (let i = 0; i < 3; i++) awn += `A${n(r)} ${n(r)} 0 0 1 ${n(x1 - (i + 1) * w)} ${base}`;
      const wl = 5, wr = 19, wy = base + Math.sqrt(r * r - (x0 + r - wl) ** 2), dy = Math.max(16.5, base + r + h + gapOf(g.s) + g.s + 3);
      return [
        line(cup(wl, wy, wr, yb, c), { n: 'body', role: S, only: 'outline' }),
        shell(g.rr(wl, wy, wr - wl, yb - wy, [0, 0, c, c]), { n: 'body', role: S, only: 'fill' }),
        // in the fill variant a clear band keeps the scallops from running into the filled shop
        shell(awn + 'Z', { n: 'awning', role: P, occ: ctx?.variant === 'fill' }),
        line(`M10 ${n(yb)}V16.5A2 2 0 0 1 14 16.5V${n(yb)}`, { n: 'door', role: D, on: 'body', only: 'outline' }),
        // the doorway keeps one stroke below the clear band of the middle scallop and runs out
        // through the ground
        solid(`M9 ${n(yb + g.s)}V${n(dy)}A3 3 0 0 1 15 ${n(dy)}V${n(yb + g.s)}Z`, { n: 'door', role: D, on: 'body', only: 'fill' })
      ];
    },
    // Open for business: the awning folds up about its top edge and lets down again; its height
    // narrows with the fold while the stroke keeps its width (GUIDE.md §5.1).
    fx: { t: 'keys', on: ['awning'], o: [12, 2], gy: [0.78, 1.06] }
  },
  package: {
    label: '包裹', key: 'square',
    ends: 'in',
    plan: '主体：箱子的外轮廓（六边形，斜边是箱子透视需要的）；辅助：顶面和两个侧面的分界线（Y 形）',
    weights: { [P]: 0.62, [S]: 0.38 },
    draw(g, ctx) {
      const { h } = g, xl = 2 + h, xr = 22 - h, yt = 2.7, yb = 21.3, d = (yb - yt) / 4, cy = yt + 2 * d;
      const box = shell(g.polygon([[12, yt], [xr, yt + d], [xr, yb - d], [12, yb], [xl, yb - d], [xl, yt + d]], [1.4, 1.2, 1.2, 1.4, 1.2, 1.2]), { n: 'box', role: P });
      // outline: the edges end on the rounded corners' centre line, not at the sharp vertices
      const [L, R, B] = [[xl, yt + d], [xr, yt + d], [12, yb]].map((q) => hit(box.d, [12, cy], q));
      if (ctx?.variant !== 'fill') return [box, line(g.pl([L, [12, cy], R]) + g.seg(12, cy, ...B), { n: 'edges', role: S, on: 'box' })];
      // fill: the edges stop one stroke short of the corners (ends: 'in'; cut out through a
      // corner they would leave sharp slivers on both sides); the upright edge is a line of its
      // own so each of the three ends can move
      return [
        box,
        line(g.pl([[xl, yt + d], [12, cy], [xr, yt + d]]), { n: 'edges', role: S, on: 'box' }),
        line(g.seg(12, cy, 12, yb), { n: 'edges-v', role: S, on: 'box', part: 'edges' })
      ];
    },
    // 包裹送达：落地弹一下
    fx: { t: 'bounce', on: 'all', o: [12, 22], amp: 1.1 }
  },
  wallet: {
    label: '钱包', key: 'landscape',
    ends: 'out',
    plan: '主体：钱包；辅助：右上角的搭扣（从上沿垂下）；细节：扣子（实心点）',
    weights: { [P]: 0.74, [S]: 0.22, [D]: 0.04 },
    draw(g, ctx) {
      const { h } = g, top = 3 + h, xr = 23 - h, r = Math.min(1, 1 - (g.s - 2) * 0.25);
      // fill: the flap cuts its corner off the body; the dot sits in the middle of that piece,
      // one stroke from the flap and from the outer edge
      const dx = ctx?.variant === 'fill' ? (14 + h + 23) / 2 : (14 + h + 23 - g.s) / 2;
      return [
        shell(g.box(1, 3, 22, 18, 4.25), { n: 'body', role: P }),
        line(`M14 ${n(top)}V11A3 3 0 0 0 17 14H${n(xr)}`, { n: 'flap', role: S, on: 'body' }),
        // the dot keeps clear of the flap and the wall as the stroke grows
        solid(g.circ(dx, 9, r), { n: 'dot', role: D, on: 'body' })
      ];
    },
    // 按下扣子：扣子缩下去再弹起
    fx: { t: 'keys', on: ['dot'], o: [18, 9], s: [0.4, 1.25] }
  },
  'credit-card': {
    label: '银行卡', key: 'landscape',
    plan: '主体：卡片；细节：磁条（横贯卡面）和卡号（短线）',
    weights: { [P]: 0.7, [D]: 0.3 },
    draw(g, ctx) {
      const { s, h } = g;
      // fill: the stripe cuts the card across; the number keeps one stroke below it
      // outline: the number keeps the counter clear of the card's inner edges as the stroke grows
      const x0 = Math.max(6, 1 + 1.5 * s + counterOf(s)), y = ctx?.variant === 'fill' ? Math.max(16, 8 + 2 * s) : Math.min(16, 21 - 1.5 * s - counterOf(s));
      return [
        shell(g.box(1, 3, 22, 18, 4.25), { n: 'card', role: P }),
        line(g.seg(1 + h, 8, 23 - h, 8), { n: 'stripe', role: D, on: 'card', ends: 'out' }),
        line(g.seg(x0, y, 11, y), { n: 'number', role: D, on: 'card' })
      ];
    },
    // 刷卡：卡片向一侧划过再回来
    fx: { t: 'keys', on: 'all', x: [-1, 0.3] }
  },
  banknote: {
    label: '纸币', key: 'landscape', fit: 'x',
    plan: '主体：纸币；细节：中间的圆环和两侧的圆点',
    weights: { [P]: 0.74, [D]: 0.26 },
    draw(g, ctx) {
      const { s } = g;
      // fill: the ring is a round hole; each dot sits about halfway between it and the edge, one
      // stroke from both up to the heaviest weight. Outline: the dots keep the counter clear of
      // the note's inner edge.
      const dx = ctx?.variant === 'fill' ? 5 : 1 + s + counterOf(s) + 1;
      return [
        shell(g.box(1, 4, 22, 16, 3), { n: 'note', role: P }),
        shell(g.ring(12, 12, 3.25), { n: 'ring', role: D, on: 'note' }),
        solid(g.circ(dx, 12, 1) + g.circ(24 - dx, 12, 1), { n: 'dots', role: D, on: 'note' })
      ];
    },
    // 数钱：纸币抖动一下
    fx: { t: 'keys', on: 'all', y: [-1, 0.3], r: [-4, 2] }
  },
  coins: {
    label: '硬币堆', key: 'live',
    plan: '主体：前面的硬币（外圈）；辅助：后面的硬币（被挡住一部分）；细节：前面硬币的内圈。硬币和“硬币”图标相同：外圈加一半大小的内圈',
    weights: { [P]: 0.52, [S]: 0.26, [D]: 0.22 },
    draw(g, ctx) {
      // fill: what shows of the back coin past the front one and its clear band, with round tips
      const back = ctx?.variant === 'fill'
        ? solid(crescentOf([15.3, 8.7], 7.7, [9.25, 14.75], 8.25 + gapOf(g.s), g.h), { n: 'back', role: S })
        : shell(g.ring(15.3, 8.7, 7.7), { n: 'back', role: S });
      return [
        back,
        ...coin(g, 9.25, 14.75, 8.25, 'front', { occ: true, part: 'front' })
      ];
    },
    // 硬币一枚接一枚跳起
    fx: { t: 'bounce', on: [['back'], ['front', 'front-in']], by: true, o: [12, 23], amp: 0.7 }
  },
  coin: {
    label: '硬币', key: 'circle',
    plan: '主体：硬币外圈；细节：一半大小的内圈',
    weights: { [P]: 0.68, [D]: 0.32 },
    draw(g) { return coin(g, 12, 12, 10.75, 'coin'); },
    // 抛硬币：硬币跳起再落下（线性图标不做三维翻转，GUIDE.md §5）
    fx: { t: 'bounce', on: 'all', o: [12, 23], amp: 0.8 }
  },
  'piggy-bank': {
    anchor: 'base',
    label: '存钱罐', key: 'landscape',
    plan: '主体：猪身；辅助：鼻子、耳朵和两条腿；细节：投币口',
    weights: { [P]: 0.66, [S]: 0.25, [D]: 0.09 },
    draw(g) {
      const { h } = g, body = g.box(2, 4, 17, 15, 5.5), x = 19 - h;
      // the snout and the legs end on the body's centre line
      const leg = (x) => g.seg(...hit(body, [x, 21 - h], [x, 12]), x, 21 - h);
      return [
        line(g.pl([hit(body, [7.5, 12], [7.5, 0]), [9.5, 1 + h], hit(body, [12, 12], [12, 0])]), { n: 'ear', role: S }),
        line(`M${n(x)} 10H${n(23 - h)}V14H${n(x)}`, { n: 'snout', role: S }),
        line(leg(7) + leg(14), { n: 'legs', role: S }),
        shell(body, { n: 'body', role: P }),
        line(g.seg(9, Math.max(9, 4 + 1.5 * g.s + counterOf(g.s)), 13, Math.max(9, 4 + 1.5 * g.s + counterOf(g.s))), { n: 'slot', role: D, on: 'body' })
      ];
    },
    // 投币：存钱罐晃一晃
    fx: { t: 'wiggle', on: 'all', o: [12, 21], deg: 6, hz: 2.6 },
    allow: { keyline: '耳朵高出横向参考线一点；猪身偏左，左边留出 1 让重心居中' }
  },
  receipt: {
    label: '小票', key: 'portrait',
    plan: '主体：小票（下沿是锯齿，斜边是撕口需要的）；细节：三行字（末行短）',
    weights: { [P]: 0.74, [D]: 0.26 },
    draw(g, ctx) {
      const { s, h } = g, x0 = 3 + h, x1 = 21 - h, top = 1 + h, yb = 23 - h, yv = yb - 2.4, w = (x1 - x0) / 6;
      const pts = [[x0, top], [x1, top]];
      for (let i = 0; i <= 6; i++) pts.push([x1 - i * w, i % 2 ? yv : yb]);
      const a = 3 + s + 2 + h, b = 21 - s - 2 - h;
      // fill: at heavy strokes the lines move apart so the ink between them stays one stroke
      const d = ctx?.variant === 'fill' ? Math.max(4, 2 * s) : 4;
      return [
        shell(g.polygon(pts, [4.25 - h, 4.25 - h, ...pts.slice(2).map((_, i) => (i % 2 ? 0.5 : 0.8))]), { n: 'paper', role: P }),
        line(g.seg(a, 11 - d, b, 11 - d), { n: 'l1', role: D, on: 'paper' }),
        line(g.seg(a, 11, b, 11), { n: 'l2', role: D, on: 'paper' }),
        line(g.seg(a, 11 + d, a + (b - a) * 0.55, 11 + d), { n: 'l3', role: D, on: 'paper' })
      ];
    },
    // 打印小票：纸从上面长出来
    fx: { t: 'keys', on: 'all', o: [12, 1], sy: [0.7, 1.04] }
  },
  invoice: {
    label: '发票', key: 'portrait',
    plan: '主体：纸页；细节：抬头（短）、一行明细、右对齐的合计（短）',
    weights: { [P]: 0.76, [D]: 0.24 },
    draw(g, ctx) {
      const { s, h } = g, a = 3 + s + 2 + h, b = 21 - s - 2 - h;
      // fill: at heavy strokes the lines move apart so the ink between them stays one stroke
      const d = ctx?.variant === 'fill' ? Math.max(4, 2 * s) : 4;
      return [
        shell(g.box(3, 1, 18, 22, 4.25), { n: 'page', role: P }),
        line(g.seg(a, 12 - d, a + (b - a) * 0.5, 12 - d), { n: 'l1', role: D, on: 'page' }),
        line(g.seg(a, 12, b, 12), { n: 'l2', role: D, on: 'page' }),
        line(g.seg(b - (b - a) * 0.5, 12 + d, b, 12 + d), { n: 'l3', role: D, on: 'page' })
      ];
    },
    fx: { t: 'draw', on: ['l1', 'l2', 'l3'] }
  },
  tag: {
    label: '标签', key: 'live',
    plan: '主体：价签（左上是直角，右下斜着收拢）；细节：挂孔（实心点）',
    weights: { [P]: 0.92, [D]: 0.08 },
    draw(g) {
      return [shell(tagShape(g, 1, 1, TAG), { n: 'tag', role: P }), solid(tagHole(g, 1, 1), { n: 'hole', role: D, on: 'tag' })];
    },
    // 价签挂在挂孔上摆动
    fx: { t: 'wiggle', on: 'all', o: [7, 7], deg: 9, hz: 2.4 }
  },
  tags: {
    label: '多个标签', key: 'live',
    plan: '主体：前面的价签（与“标签”同形，缩小）；辅助：后面的价签（被挡住）；细节：挂孔',
    weights: { [P]: 0.6, [S]: 0.34, [D]: 0.06 },
    draw(g, ctx) {
      const { s, h } = g, fill = ctx?.variant === 'fill';
      // fill: what shows of the back above the front is at least a stroke tall (the front sits a
      // little lower and smaller at heavy strokes), and both ends of it are rounded (roundTip);
      // the hole carries that cut, so it moves with the front
      const dy = fill ? Math.max(0, 1.5 * s - 3.25) : 0, back = tagShape(g, 5, 1, TAG - 4), front = tagShape(g, 1, 5 + dy, TAG - 4 - dy);
      let tip = {};
      if (fill) {
        const body = outlineOf(back, h), band = outlineOf(front, h + gapOf(s)), r = 0.45 * s;
        tip = { cutD: roundTip(body, band, [20.25, 14.2], r, s) + roundTip(body, band, [5.95, 3.2], r, s) };
      }
      return [
        shell(back, { n: 'back', role: S }),
        shell(front, { n: 'front', role: P, occ: true, part: 'front' }),
        solid(tagHole(g, 1, 5 + dy), { n: 'hole', role: D, on: 'front', part: 'front', ...tip })
      ];
    },
    fx: [{ t: 'wiggle', on: ['front', 'hole'], o: [6.5, 11.9], deg: 8, hz: 2.4 }, { t: 'wiggle', on: ['back'], o: [11.9, 6.5], deg: 6, hz: 2.4, delay: 80 }]
  },
  'badge-percent': {
    label: '折扣', key: 'circle',
    light: ['pct', 'pdots'],
    plan: '主体：百分号（说明是折扣，墨少但层级最高）；辅助：八个圆角的徽章',
    weights: { [P]: 0.25, [S]: 0.75 },
    draw(g, ctx) {
      const { s } = g, k = 0.85 - (s - 2) * 0.3;
      // fill: the dots move out along the diagonal to keep one stroke from the slash
      const a = ctx?.variant === 'fill' ? Math.max(3.1, (1.5 * s + g.dr * k) / Math.SQRT2) : 3.1 - (s - 2) * 0.6;
      return [
        shell(seal(g), { n: 'seal', role: S }),
        line(g.seg(8.6 + (s - 2), 15.4 - (s - 2), 15.4 - (s - 2), 8.6 + (s - 2)), { n: 'pct', role: P, on: 'seal' }),
        solid(g.dot(12 - a, 12 - a, k) + g.dot(12 + a, 12 + a, k), { n: 'pdots', role: P, on: 'seal' })
      ];
    },
    // 徽章转过八分之一圈，正好转回原样
    fx: { t: 'rotate', on: ['seal'], deg: 45, o: [12, 12] }
  },
  barcode: {
    label: '条形码', key: 'landscape', fit: 'x',
    plan: '主体：粗细不同的竖条。宽条用实心（宽 4，画成线框会合上）',
    weights: { [P]: 1 },
    draw(g) {
      const { h } = g, w = 4 + (g.s - 2) * 0.5;
      const bar = (x, i) => line(g.seg(x, 4 + h, x, 20 - h), { n: `b${i}`, role: P, vc: i });
      const wide = (cx, i) => solid(g.area(cx - w / 2, 4, w, 16, h), { n: `b${i}`, role: P, vc: i });
      return [bar(1 + h, 0), wide(7, 1), bar(12, 2), wide(17, 3), bar(23 - h, 4)];
    },
    // 扫码：从左到右依次亮起
    fx: { t: 'variable', on: ['b0', 'b1', 'b2', 'b3', 'b4'], mode: 'iterative', step: 120 }
  },
  'currency-dollar': {
    label: '美元', key: 'portrait', fit: 'y',
    plan: '主体：字母 S（直线加两段半圆）和竖线。与欧元、人民币同一套字形：字高 18（y 3..21），竖线上下各伸出 2',
    weights: { [P]: 1 },
    draw(g) {
      return [
        line('M19 4H9A4 4 0 0 0 9 12H15A4 4 0 0 1 15 20H5', { n: 's', role: P }),
        line(g.span(12, 1, 12, 23), { n: 'bar', role: P })
      ];
    },
    fx: { t: 'draw', on: ['s', 'bar'] }
  },
  'currency-euro': {
    nudge: [0.5, 0],
    label: '欧元', key: 'portrait', fit: 'y',
    plan: '主体：字母 C（一段圆弧）和两条横线。与美元、人民币同一套字形：字高 18（y 3..21）。横线伸在左侧，整体右移 0.5',
    weights: { [P]: 1 },
    draw(g) {
      return [
        line(g.arc(14.5, 12, 9 - g.h, 45, 315), { n: 'c', role: P }),
        line(g.seg(4, 10, 15, 10) + g.seg(4, 14, 13.5, 14), { n: 'bars', role: P })
      ];
    },
    fx: { t: 'draw', on: ['c', 'bars'] },
    allow: { keyline: '字高 18，与美元的 S 同高' }
  },
  'currency-yuan': {
    nudge: [0, 0.5],
    label: '人民币', key: 'portrait', fit: 'y',
    plan: '主体：两条斜线交于中线，下接竖线，两条横线。与美元、欧元同一套字形：字高 18。上方两条斜线张开，分量偏上，斜线和竖线下移 0.5',
    weights: { [P]: 1 },
    draw(g) { return yuanSign(g, 3.5); },
    fx: { t: 'draw', on: ['y', 'bars'] },
    allow: { keyline: '字高 18，与美元的 S 同高' }
  },
  calculator: {
    label: '计算器', key: 'portrait',
    plan: '主体：机身；细节：显示屏（一条线）和两排按键（实心点）',
    weights: { [P]: 0.74, [D]: 0.26 },
    draw(g, ctx) {
      const { s, h } = g, e = 3 + s + counterOf(s) + h, r = Math.min(g.dr * 0.7, 1), keys = [];
      // fill: the keys are holes, kept one stroke apart (wider rows and columns at heavy strokes)
      const fill = ctx?.variant === 'fill', d = fill ? Math.max(4 - (s - 2) * 0.5, 2 * r + s) : 4 - (s - 2) * 0.5;
      const v = fill ? Math.max(2, r + s / 2) : 2;
      [15 - v, 15 + v].forEach((y, j) => [-1, 0, 1].forEach((k, i) => keys.push(solid(g.circ(12 + k * d, y, r), { n: `k${j * 3 + i}`, role: D, on: 'body' }))));
      return [shell(g.box(3, 1, 18, 22, 4.25), { n: 'body', role: P }), line(g.seg(e, 7, 24 - e, 7), { n: 'screen', role: D, on: 'body' }), ...keys];
    },
    // 按键依次按下
    fx: { t: 'variable', on: ['k0', 'k1', 'k2', 'k3', 'k4', 'k5'], mode: 'iterative', step: 110 }
  },
  briefcase: {
    anchor: 'base',
    label: '公文包', key: 'square',
    ends: 'out',
    plan: '主体：箱体（20×15，高是宽的四分之三，不压扁）；辅助：提手；细节：箱盖下沿的一道接缝',
    weights: { [P]: 0.64, [S]: 0.11, [D]: 0.25 },
    draw(g) {
      const { h } = g;
      return [
        // the handle's legs end on the case's top centre line
        line(`M9 ${n(7 + h)}V${n(4 + h)}A2 2 0 0 1 11 ${n(2 + h)}H13A2 2 0 0 1 15 ${n(4 + h)}V${n(7 + h)}`, { n: 'handle', role: S }),
        shell(g.box(2, 7, 20, 15, 4), { n: 'case', role: P }),
        line(g.seg(2 + h, 13, 22 - h, 13), { n: 'seam', role: D, on: 'case' })
      ];
    },
    fx: { t: 'wiggle', on: 'all', o: [12, 2], deg: 7, hz: 2.4 }
  },

  landmark: {
    anchor: 'base',
    label: '银行', key: 'square',
    plan: '主体：三角山花和底座；辅助：四根柱子。四根柱子墨量略多于山花和底座，但层级靠后',
    weights: { [P]: 0.47, [S]: 0.53 },
    draw(g) {
      const { h } = g, yr = 9, yb = 22 - h;
      return [
        shell(g.polygon([[2.5 + h, yr], [12, 2 + h * 0.6], [21.5 - h, yr]], [0.9, 1.6, 0.9]), { n: 'roof', role: P }),
        ...[6, 10, 14, 18].map((x, i) => line(g.seg(x, yb, x, yr), { n: `c${i}`, role: S })),
        line(g.span(2, yb, 22, yb), { n: 'base', role: P })
      ];
    },
    // The building is one whole: it makes a small hop and lands back on its base.
    fx: { t: 'bounce', on: 'all', o: [12, 22], amp: 1 }
  },
  percent: {
    label: '百分比', key: 'square',
    light: [],
    plan: '主体：百分号（斜线和左上、右下两个小圆环，一个符号不分主次）',
    weights: { [P]: 1 },
    draw(g) {
      return [
        line(g.span(4, 20, 20, 4), { n: 'bar', role: P }),
        shell(g.ring(5.5, 5.5, 3.5), { n: 'r0', role: P }),
        shell(g.ring(18.5, 18.5, 3.5), { n: 'r1', role: P })
      ];
    },
    fx: [{ t: 'draw', on: ['bar'] }, { t: 'keys', on: ['r0'], o: [5.5, 5.5], s: [1.2], ms: 240 }, { t: 'keys', on: ['r1'], o: [18.5, 18.5], s: [1.2], ms: 320 }]
  },
  'currency-pound': {
    label: '英镑', key: 'portrait', fit: 'y',
    plan: '主体：竖笔上接弯钩，一条横笔和底边。与美元、欧元、人民币同一套字形：字高 19（y 2..21），宽 17',
    weights: { [P]: 1 },
    draw(g) {
      const { h } = g;
      return [
        line(g.arc(14.5, 7.5, 4.5, 180, 370) + g.seg(10, 7.5, 10, 21 - h), { n: 'stem', role: P }),
        line(g.seg(5.5, 13, 15.5, 13), { n: 'cross', role: P }),
        line(g.span(3.5, 21 - h, 20.5, 21 - h), { n: 'base', role: P })
      ];
    },
    fx: { t: 'draw', on: ['stem', 'cross', 'base'] },
    allow: { keyline: '字高 19，与美元的 S 相近；字形本身窄，宽 17' }
  },
  'currency-rupee': {
    nudge: [0, 1],
    label: '卢比', key: 'portrait', fit: 'y',
    plan: '主体：两条横笔、半圆的碗和斜向右下的腿。与美元同一套字形：字高 18，宽 16。横笔和碗在上，整体下移 1',
    weights: { [P]: 1 },
    draw(g) {
      const { h } = g;
      return [
        line(g.seg(4 + h, 5, 20 - h, 5) + g.seg(4 + h, 9, 20 - h, 9), { n: 'bars', role: P }),
        line(`M10 5A4 4 0 0 1 10 13H${n(4 + h)}L18.5 ${n(22 - h)}`, { n: 'bowl', role: P })
      ];
    },
    fx: { t: 'draw', on: ['bars', 'bowl'] },
    allow: { keyline: '字高 18，与美元的 S 同高；字形本身窄，宽 16', size: '货币符号的笔画稀疏，凸包比外框小得多；再放宽字形会变形' }
  },
  'currency-ruble': {
    nudge: [0, 1],
    label: '卢布', key: 'portrait', fit: 'y',
    plan: '主体：竖笔、上方的碗（下沿向左伸出成横笔）和下方一条横笔。与美元同一套字形：字高 18，宽 16。碗在上，整体下移 1',
    weights: { [P]: 1 },
    draw(g) {
      const { h } = g;
      return [
        line(`M${n(4 + h)} 13H14.5A4.5 4.5 0 0 0 14.5 4H9V${n(22 - h)}`, { n: 'p', role: P }),
        line(g.seg(4 + h, 17, 17, 17), { n: 'bar', role: P })
      ];
    },
    fx: { t: 'draw', on: ['p', 'bar'] },
    allow: { keyline: '字高 18，与美元的 S 同高；字形本身窄，宽 16', size: '货币符号的笔画稀疏，凸包比外框小得多；再放宽字形会变形' }
  },
  'currency-bitcoin': {
    nudge: [1, 0],
    label: '比特币', key: 'portrait', fit: 'y',
    plan: '主体：字母 B（竖笔和上下两个碗）和上下各两根短竖。与美元同一套字形：B 高 14，短竖伸到 y 2..22。横笔伸在左侧，整体右移 1',
    weights: { [P]: 1 },
    draw(g) {
      const { h } = g;
      return [
        line(`M5 5H14.5A3.5 3.5 0 0 1 14.5 12H8M8 12H15.5A3.5 3.5 0 0 1 15.5 19H5M8 5V19`, { n: 'b', role: P }),
        line(g.span(10, 2, 10, 5 + h) + g.span(14, 2, 14, 5 + h) + g.span(10, 19 - h, 10, 22) + g.span(14, 19 - h, 14, 22), { n: 'ticks', role: P })
      ];
    },
    fx: { t: 'draw', on: ['b', 'ticks'] },
    allow: { keyline: '字形本身窄，宽 16，与美元相近' }
  },
  'currency-won': {
    label: '韩元', key: 'portrait', fit: 'y',
    plan: '主体：字母 W 和两条横笔。字高 18，W 比其他字形宽',
    weights: { [P]: 1 },
    draw(g) {
      // The bars run past the W's outer strokes: their ends sit a full stroke beyond the outer
      // edge of the W's first stroke where the upper bar crosses it, at every weight.
      const { h, s } = g, dy = 18 - g.s, k = Math.hypot(4, dy) / dy, x = Math.max(1 + h, 4 + (4 * (10 - 3 - h)) / dy - (h + s) * k);
      return [
        line(g.pl([[4, 3 + h], [8, 21 - h], [12, 8], [16, 21 - h], [20, 3 + h]]), { n: 'w', role: P }),
        line(g.seg(x, 10, 24 - x, 10) + g.seg(x, 14, 24 - x, 14), { n: 'bars', role: P })
      ];
    },
    fx: { t: 'draw', on: ['w', 'bars'] },
    allow: { keyline: '字高 18，与美元的 S 同高' }
  },
  'currency-cent': {
    label: '美分', key: 'portrait', fit: 'y',
    plan: '主体：开口向右的 c 和穿过它的竖笔。竖笔伸到 y 1..23，c 比大写字母小一些',
    weights: { [P]: 1 },
    draw(g) {
      return [line(g.arc(13, 12, 7.5, 42, 318), { n: 'c', role: P }), line(g.span(12, 1, 12, 23), { n: 'bar', role: P })];
    },
    fx: { t: 'draw', on: ['c', 'bar'] },
    allow: { keyline: '小写字母，宽约 14.5', size: '小写的 c 加一竖，比大写字母小一号，凸包到不了 16' }
  },
  'qr-code': {
    label: '二维码', key: 'square',
    plan: '主体：三个定位框（左上、右上、左下）；细节：右下角的三个小方块（实心，太小画不出线框）',
    weights: { [P]: 0.84, [D]: 0.16 },
    draw(g) {
      return [
        ...[[2, 2], [14, 2], [2, 14]].map(([x, y], i) => shell(g.box(x, y, 8, 8, 2), { n: `f${i}`, role: P })),
        ...[[14, 14], [19, 14], [14, 19], [19, 19]].filter((_, i) => i !== 1).map(([x, y], i) => solid(g.area(x, y, 3, 3, 0.6), { n: `b${i}`, role: D, vc: i }))
      ];
    },
    fx: { t: 'variable', on: ['b0', 'b1', 'b2'], mode: 'iterative', step: 130 }
  },
  banknotes: {
    label: '一叠纸币', key: 'live', fit: 'x',
    plan: '主体：前面的纸币（同纸币，窄一些）；辅助：后面纸币露出的上沿和右沿；细节：前面纸币中间的圆环',
    weights: { [P]: 0.55, [S]: 0.33, [D]: 0.12 },
    draw(g) {
      return [
        line(back(g), { n: 'back', role: S }),
        shell(g.box(1, 6, 18, 15, 3), { n: 'note', role: P }),
        shell(g.ring(10, 13.5, 3), { n: 'ring', role: D, on: 'note' })
      ];
    },
    // 数钱：前面的纸币抽出来再放回
    fx: { t: 'keys', on: ['note', 'ring'], x: [-0.9, 0.3], y: [0.6, 0], ms: 320 }
  },
  gem: {
    nudge: [0, 1],
    label: '宝石', key: 'live', fit: 'x',
    ends: 'in',
    plan: '主体：宝石外形（上平下尖，斜边是宝石需要的）；细节：腰线，和从台面两端经腰线收到底尖的两条刻面线（常见的明亮式切工）。面性中只留腰线，刻面线在底尖会夹出细角。上宽下尖，整体下移 1',
    weights: { [P]: 0.5, [D]: 0.5 },
    draw(g) {
      const { h } = g, T = inset([[6, 2], [18, 2], [23.4, 9], [12, 24.5], [0.6, 9]], h), gem = g.polygon(T, [1, 1, 1, 1.5, 1]);
      // the girdle ends on the rounded side corners' centre line; each facet line runs from the
      // table down through the girdle into the point, where it joins the outline
      const [L, R] = [[1, 9], [23, 9]].map((q) => hit(gem, [12, 9], q)), foot = hit(gem, [12, 12], [12, 24]);
      return [
        shell(gem, { n: 'gem', role: P }),
        line(g.seg(L[0], 9, R[0], 9), { n: 'girdle', role: D, on: 'gem' }),
        line(g.pl([[10, 2 + h], [8, 9], foot]) + g.pl([[14, 2 + h], [16, 9], foot]), { n: 'facets', role: D, on: 'gem', only: 'outline' })
      ];
    },
    // 宝石转过一点，闪一下
    fx: { t: 'keys', on: 'all', o: [12, 12], r: [-8, 4], s: [1.04] }
  },
  'credit-cards': {
    label: '多张银行卡', key: 'live', fit: 'x',
    allow: { sliver: '最粗一档的面性里，前卡的间隙在后卡右沿切出一小段，它是后卡边的一部分，不是碎块' },
    ends: 'out',
    plan: '主体：前面的银行卡（与银行卡同样比例，带磁条）；辅助：后面一张同样大小的卡，向右上错开，被前面的卡挡住的部分切掉，露出上沿、右沿和两个圆角，读作两张叠放的卡；细节：磁条',
    weights: { [P]: 0.55, [S]: 0.3, [D]: 0.15 },
    draw(g) {
      const { h } = g;
      return [
        shell(g.box(6, 1, 17, 13, 3.5), { n: 'back', role: S }),
        shell(g.box(1, 9, 17, 13, 3.5), { n: 'card', role: P, occ: true }),
        line(g.seg(1 + h, 14, 18 - h, 14), { n: 'stripe', role: D, on: 'card' })
      ];
    },
    fx: { t: 'keys', on: ['card', 'stripe'], x: [-0.9, 0.3], y: [0.6, 0], ms: 320 }
  },
  'currency-franc': {
    label: '法郎', key: 'portrait', fit: 'y',
    plan: '主体：字母 F（竖笔和两条横笔）和穿过竖笔下部的一条短横。与美元同一套字形：字高 18',
    weights: { [P]: 1 },
    draw(g) {
      const { h } = g;
      return [
        line(`M20 4H9V${n(21 - h)}M9 11H18`, { n: 'f', role: P }),
        line(g.seg(4 + h, 16, 15, 16), { n: 'bar', role: P })
      ];
    },
    fx: { t: 'draw', on: ['f', 'bar'] },
    allow: { keyline: '字高 18，与美元的 S 同高；字形本身窄，宽 17', size: '货币符号的笔画稀疏，凸包比外框小得多；再放宽字形会变形' }
  },
  atm: {
    label: '取款机', key: 'live', fit: 'x',
    plan: '主体：机身（横向）；辅助：从下方吐出的纸币；细节：机身上的出钞口（横线）',
    weights: { [P]: 0.56, [S]: 0.32, [D]: 0.12 },
    draw(g) {
      return [
        shell(g.box(1, 2, 22, 12, 3.5), { n: 'body', role: P }),
        // the slot keeps the counter clear of the body's sides as the stroke grows
        line(g.seg(Math.max(6, 1 + 1.5 * g.s + counterOf(g.s)), 8, 24 - Math.max(6, 1 + 1.5 * g.s + counterOf(g.s)), 8), { n: 'slot', role: D, on: 'body' }),
        shell(g.box(6, 16, 12, 7, 2), { n: 'bill', role: S })
      ];
    },
    // 吐钞：纸币向下伸出再收回
    fx: { t: 'keys', on: ['bill'], y: [0.8, -0.2], ms: 300 }
  },
  'pos-terminal': {
    label: '刷卡机', key: 'portrait',
    plan: '主体：机身（同计算器：一条显示屏线和一排按键）；辅助：从顶部插进去的银行卡（被机身挡住下半）；细节：显示屏和按键',
    weights: { [P]: 0.62, [S]: 0.14, [D]: 0.24 },
    draw(g, ctx) {
      const { s, h } = g, e = 3 + s + counterOf(s) + h, r = Math.min(g.dr * 0.7, 1);
      const d = ctx?.variant === 'fill' ? Math.max(4 - (s - 2) * 0.5, 2 * r + s) : 4 - (s - 2) * 0.5;
      return [
        shell(g.box(8, 1, 8, 10, 1.75), { n: 'card', role: S }),
        shell(g.box(3, 7, 18, 16, 4.25), { n: 'body', role: P, occ: true, part: 'body' }),
        line(g.seg(e, 12, 24 - e, 12), { n: 'screen', role: D, on: 'body', part: 'body' }),
        ...[-1, 0, 1].map((k, i) => solid(g.circ(12 + k * d, 17, r), { n: `k${i}`, role: D, on: 'body', part: 'body' }))
      ];
    },
    // 插卡：卡片往下按一下，按键依次亮起
    fx: [{ t: 'keys', on: ['card'], y: [1.2, -0.2], ms: 260 }, { t: 'variable', on: ['k0', 'k1', 'k2'], mode: 'iterative', step: 120 }]
  },
  safe: {
    anchor: 'base',
    label: '保险箱', key: 'square',
    plan: '主体：箱体；辅助：两只脚；细节：密码盘（圆环）和把手（竖线）',
    weights: { [P]: 0.62, [S]: 0.08, [D]: 0.3 },
    draw(g, ctx) {
      // fill: the handle moves right at heavy strokes, so the ink between it and the dial stays a stroke wide
      const { h, s } = g, x = ctx?.variant === 'fill' ? Math.max(17, 14.5 + 1.5 * s) : Math.min(17, 22 - 1.5 * s - counterOf(s));
      return [
        shell(g.box(2, 2, 20, 18, 4), { n: 'body', role: P }),
        line(g.seg(6, 20 - h, 6, 22 - h) + g.seg(18, 20 - h, 18, 22 - h), { n: 'feet', role: S }),
        shell(g.ring(10, 11, 3.5), { n: 'dial', role: D, on: 'body' }),
        line(g.seg(x, 8.5, x, 13.5), { n: 'handle', role: D, on: 'body' })
      ];
    },
    // The handle turns a quarter to unlock the door and springs back.
    fx: { t: 'keys', on: ['handle'], o: [17, 11], r: [90, 80], ms: 420 }
  },
  'gift-card': {
    label: '礼品卡', key: 'landscape', fit: 'x',
    ends: 'out',
    light: ['ribbon', 'ribbon-h'],
    plan: '主体：卡片（同银行卡）；细节：十字丝带（一竖一横，横贯卡面）',
    weights: { [P]: 0.66, [D]: 0.34 },
    draw(g) {
      const { h } = g;
      return [
        shell(g.box(1, 4, 22, 16, 4), { n: 'card', role: P }),
        line(g.seg(8, 4 + h, 8, 20 - h), { n: 'ribbon', role: D, on: 'card', part: 'ribbon' }),
        line(g.seg(1 + h, 12, 23 - h, 12), { n: 'ribbon-h', role: D, on: 'card', part: 'ribbon' })
      ];
    },
    fx: { t: 'draw', on: ['ribbon', 'ribbon-h'] }
  },
  'gift-bag': {
    anchor: 'base',
    label: '礼品袋', key: 'portrait',
    ends: 'out',
    light: ['bow', 'ribbon'],
    plan: '主体：袋身（同购物袋）；辅助：提手；细节：袋身上的蝴蝶结（两个半圆环）和垂下的丝带',
    weights: { [P]: 0.6, [S]: 0.16, [D]: 0.24 },
    draw(g) {
      // the bow narrows at heavy strokes to keep the counter clear of the bag's sides
      const { h } = g, by = 8, y = 15.5, r = 2 - (g.s - 2) * 0.5;
      return [
        line(arch(7 + h, 17 - h, 1 + h, by + h), { n: 'handle', role: S }),
        shell(g.box(3, by, 18, 15, 4.25), { n: 'bag', role: P }),
        line(g.seg(12, y, 12, 23 - h), { n: 'ribbon', role: D, on: 'bag' }),
        line(`M${n(12 - 2 * r)} ${y}A${r} ${r} 0 0 1 12 ${y}A${r} ${r} 0 0 1 ${n(12 + 2 * r)} ${y}`, { n: 'bow', role: D, on: 'bag', ends: 'keep' })
      ];
    },
    allow: { sliver: '蝴蝶结的两个半圆环在中心相接，夹角内侧是形状本身的细处，不是镂空切出来的' },
    fx: { t: 'wiggle', on: 'all', o: [12, 1], deg: 7, hz: 2.4 }
  },
  scale: {
    anchor: 'base',
    label: '天平', key: 'live', fit: 'x',
    plan: '主体：横梁、立柱和底座（连成一体）；辅助：两侧挂着的秤盘（吊线和半圆的盘）。两只秤盘的墨量多于立柱，但层级靠后',
    weights: { [P]: 0.36, [S]: 0.64 },
    draw(g) {
      // the pans hang from the beam's ends, their outer edges on the live area at every weight
      const { h } = g, px = 4 + h, pan = (x, nm) => line(g.pl([[x - 3, 13], [x, 4], [x + 3, 13]]) + `M${n(x - 3)} 13A3 3 0 0 0 ${n(x + 3)} 13Z`, { n: nm, role: S });
      return [
        line(g.seg(12, 4, 12, 22 - h) + g.span(7, 22 - h, 17, 22 - h), { n: 'stand', role: P }),
        line(g.seg(px, 4, 24 - px, 4), { n: 'beam', role: P }),
        pan(px, 'panL'), pan(24 - px, 'panR')
      ];
    },
    // Weighing: the beam tips about the top of the post and settles level; each pan stays upright
    // and moves with the end it hangs from (7 · sin 7° ≈ 0.85), left down and right up.
    fx: [
      { t: 'keys', on: ['beam'], o: [12, 4], r: [-7, 3, 0], ms: 620 },
      { t: 'keys', on: ['panL'], y: [0.85, -0.37, 0], ms: 620 },
      { t: 'keys', on: ['panR'], y: [-0.85, 0.37, 0], ms: 620 }
    ]
  }
};

const cart = (mark, label) => notched(badge(CART, mark, { label, drop: ['w2'] }));
// The card with a badge or a slash: the number would come within a stroke of the notch (in
// fill) or of the slash, so it is left out there; in the fill of a badge the stripe moves down
// until the notch meets it at a steep angle, so no thin wedge is left between them.
const noNumber = { ...COMMERCE['credit-card'], draw: (g, ctx) => COMMERCE['credit-card'].draw(g, ctx).filter((l) => l.n !== 'number') };
const card = (mark, label) => notched(badge(COMMERCE['credit-card'], mark, { label }), (L, g, { y, R }) => L.filter((l) => l.n !== 'number').map((l) => {
  if (l.n !== 'stripe') return l;
  const sy = y - R + 2.5 + g.h;
  return { ...l, d: g.seg(1 + g.h, sy, 23 - g.h, sy) };
}));
// The card with a badge, line variants: the badge's cut ends the card's right side a little past
// the stripe, where it would show as a nub under the stripe's end; it ends on the stripe instead.
const cardSide = (v) => ({
  ...v,
  draw(g, ctx) {
    const L = v.draw(g, ctx), stripe = L.find((l) => l.n === 'stripe');
    if (ctx?.variant === 'fill' || !stripe) return L;
    const xr = 23 - g.h, [, , , sx, sy] = stripe.d.match(/M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)/).map(Number);
    return L.map((l) => {
      if (l.n !== 'card' || Math.abs(sx - xr) > 1e-3) return l;
      const m = l.d.match(/([\d.]+) ([\d.]+)$/);
      if (!m || Math.abs(+m[1] - xr) > 1e-3 || +m[2] <= sy || +m[2] - sy > g.s) return l;
      // the last segment runs down the right side: end it at the stripe's height
      return { ...l, d: l.d.replace(/([\d.]+) ([\d.]+)$/, `${n(xr)} ${n(sy)}`) };
    });
  }
});
// The yuan inside a circle: its arms open less, so their ends keep clear of the ring; in the fill
// it keeps its lower bar, so no scrap of ink is left between the bars and the arms.
const yuan = { ...COMMERCE['currency-yuan'], draw: (g, ctx) => yuanSign(g, 5.5).map((l) => (ctx?.variant === 'fill' && l.n === 'bars' ? { ...l, d: g.seg(6.5, 17, 17.5, 17) } : l)) };
// The invoice with a badge, fill: the middle line would come within a stroke of the notch, so
// the fill keeps the heading line only (as file-x in icons.mjs).
const invoice = (mark, label) => notched(badge(COMMERCE.invoice, mark, { label, drop: ['l3'] }), (L) => L.filter((l) => l.n !== 'l2'));

// Clothing and accessories, then the shop counter, packing and money.
const WEAR = {
  ad: {
    label: '广告', key: 'landscape',
    light: ['a1', 'a2', 'd'],
    plan: '主体：框里的字母 AD（说明含义，与高清的字母同高同宽）；辅助：画框（与高清、字幕相同）。容器加符号，字母是关键部件，墨少但层级最高',
    weights: { [P]: 0.4, [S]: 0.6 },
    draw(g, ctx) {
      // each stroke of the letters is its own layer, in writing order: the A's legs, its bar, the
      // D (the fill's A is one solid knock-out, so it has no separate bar)
      const fill = ctx?.variant === 'fill';
      const L = fill
        ? ((F) => [solid(F.A, { n: 'a1', role: P, on: 'frame', part: 'letters' }), line(F.D, { n: 'd', role: P, on: 'frame', part: 'letters' })])(adLetters(g, true))
        : adLetters(g, false).split(/(?=M)/).map((p, i) => line(p, { n: ['a1', 'a2', 'd'][i], role: P, on: 'frame', part: 'letters' }));
      return [shell(g.box(1, 3, 22, 18, 4.25), { n: 'frame', role: S }), ...L];
    },
    // The letters are written in stroke by stroke (as hd).
    fx: { t: 'draw', on: ['a1', 'a2', 'd'], stagger: 200 }
  },
  'wallet-cards': {
    label: '卡包', key: 'square',
    ends: 'out',
    plan: '主体：卡包（方形的圆角方块，不压扁）；辅助：上部插着的卡片的上沿（一条横线）和卡位的口（中间下凹的横线），两条线都接到卡包两侧。两条横线贯穿整个宽度，墨量约占四成',
    weights: { [P]: 0.6, [S]: 0.4 },
    draw(g) {
      const { h } = g, xl = 2 + h, xr = 22 - h;
      return [
        shell(g.box(2, 2, 20, 20, 4.5), { n: 'body', role: P }),
        line(g.seg(xl, 8, xr, 8), { n: 'card', role: S, on: 'body' }),
        // the pocket's mouth dips in the middle, where a thumb pulls a card out
        line(`M${n(xl)} 13H8C9.75 13 10.25 15.5 12 15.5C13.75 15.5 14.25 13 16 13H${n(xr)}`, { n: 'pocket', role: S, on: 'body' })
      ];
    },
    // A card is pulled up out of the pocket and slides back in.
    fx: { t: 'keys', on: ['card'], y: [-2, 0.2], ms: 340 }
  },
  'briefcase-business': {
    anchor: 'base',
    label: '商务公文包', key: 'square',
    ends: 'out',
    plan: '主体：箱体和提手（同公文包，提手是箱子的一部分）；细节：接缝和接缝上的锁扣（线框的小圆角矩形，接缝从两侧连到锁扣上）',
    weights: { [P]: 0.7, [D]: 0.3 },
    draw(g, ctx) {
      // The latch sits on the seam and grows a little with the stroke, so it stays open and clear
      // of the case's top and bottom at every weight. In the line variants the seam runs from the
      // case's sides to the latch's sides; in the fill it is cut through whole.
      const { h, s } = g, H = 2.5 + 1.25 * s, y0 = Math.max(11, 7 + s + counterOf(s));
      const L = COMMERCE.briefcase.draw(g, ctx).map((l) => (l.n === 'seam' && ctx?.variant !== 'fill' ? { ...l, d: g.seg(2 + h, 13, 9 + h, 13) + g.seg(15 - h, 13, 22 - h, 13) } : l.n === 'handle' ? { ...l, role: P } : l));
      return [...L, shell(g.box(9, y0, 6, H, 1.5), { n: 'latch', role: D, on: 'case' })];
    },
    // The case is carried by its handle and swings, as the briefcase does.
    fx: { t: 'wiggle', on: 'all', o: [12, 2], deg: 7, hz: 2.4 }
  },
  'currency-lira': {
    nudge: [1, -1],
    label: '里拉', key: 'portrait', fit: 'y',
    plan: '主体：竖笔（下端向右弯起成碗）和两条斜着穿过竖笔的短横（土耳其里拉 ₺）。竖笔高 21，比美元的 S 高。分量在左下，整体向右上移 1',
    weights: { [P]: 1 },
    draw(g) {
      return [
        line(`M9 ${n(1 + g.h)}V20H11.5A7.5 7.5 0 0 0 19 12.5`, { n: 'l', role: P }),
        line(g.seg(5, 10.5, 14, 7) + g.seg(5, 15, 14, 11.5), { n: 'bars', role: P })
      ];
    },
    // The sign is written on, the stem and bowl and then the two bars.
    fx: { t: 'draw', on: ['l', 'bars'] },
    allow: { keyline: '竖笔高 21；字形本身窄，宽 16', size: '货币符号的笔画稀疏，凸包比外框小得多；再放宽字形会变形' }
  },
  // Beauty (美业): the products a salon's service tabs show.
  lipstick: {
    anchor: 'base',
    label: '口红', key: 'portrait', fit: 'y',
    plan: '主体：管身（下部的圆角方块）；辅助：斜顶的膏体（下端藏在管身后面，悬停时升起）',
    weights: { [P]: 0.6, [S]: 0.4 },
    draw(g) {
      // the slanted face ends in a short flat top, so the tip keeps its height at every weight
      const { h } = g;
      return [
        shell(g.polygon(inset([[7, 8], [14.5, 1], [17, 1], [17, 22], [7, 22]], h), [0.8, 0.8, 1.25, 0, 0]), { n: 'bullet', role: S }),
        shell(g.box(4, 13, 16, 10, 3.5), { n: 'tube', role: P, occ: true })
      ];
    },
    // 旋出口红: the bullet rises out of the tube and sinks back
    fx: { t: 'keys', on: ['bullet'], y: [-1, -1], ms: 520 }
  },
  'nail-polish': {
    anchor: 'base',
    label: '指甲油', key: 'portrait', fit: 'y',
    plan: '主体：瓶身（矮而宽的圆角方块）；辅助：瓶盖（细高的圆角长条，与瓶身隔开）和只在悬停时露出的刷杆',
    weights: { [P]: 0.6, [S]: 0.4 },
    light: ['cap', 'brush'],
    draw(g) {
      const { h } = g;
      return [
        // the brush hangs from the cap's lower edge into the bottle, hidden at rest
        line(g.seg(12, 10 - h, 12, 19), { n: 'brush', role: S, ghost: true }),
        shell(g.box(4, 12, 16, 11, 3.5), { n: 'bottle', role: P, occ: true }),
        shell(g.box(8, 1, 8, 9, 2), { n: 'cap', role: S })
      ];
    },
    // 打开: the cap lifts off with its brush and goes back on
    fx: [{ t: 'keys', on: ['cap', 'brush'], y: [-1, -1], ms: 560 }, { t: 'keys', on: ['brush'], ghost: true, a: [1, 1], ms: 560 }]
  },
  perfume: {
    anchor: 'base',
    label: '香水', key: 'portrait',
    plan: '主体：瓶身（宽的圆角方块）；辅助：瓶颈和瓶顶的喷头（喷头右边伸出短喷嘴，瓶颈连着瓶身和喷头）。静止时没有水雾，与喷漆区分开；悬停时喷头按下，水雾从喷嘴散出',
    weights: { [P]: 0.72, [S]: 0.28 },
    light: ['mist'],
    draw(g) {
      const { h } = g;
      return [
        line(g.seg(12, 5 - h, 12, 10 + h), { n: 'neck', role: S }),
        line(g.seg(15 - h, 3, 17, 3), { n: 'nozzle', role: S }),
        shell(g.box(8, 1, 7, 4, 1.5), { n: 'head', role: S }),
        shell(g.box(3, 10, 18, 13, 4), { n: 'bottle', role: P }),
        solid(g.dot(20.8, 1.6, 0.8) + g.dot(21.4, 5, 0.8), { n: 'mist', role: S, ghost: true })
      ];
    },
    // 喷香水: the head is pressed and the mist comes out of the nozzle
    fx: [{ t: 'keys', on: ['head', 'nozzle'], y: [0.5, 0], ms: 300 }, { t: 'keys', on: ['mist'], ghost: true, a: [1, 1], ms: 420 }]
  }};

export default {
  ...COMMERCE,
  // the front card cuts the back one: tidy takes the short hooks the cut leaves at its corners
  'credit-cards': tidy(COMMERCE['credit-cards']),
  'shopping-cart-plus': { ...tidy(cart('plus', '加入购物车')), fx: plus },
  'shopping-cart-minus': { ...tidy(cart('minus', '移出购物车')), fx: drawBadge },
  'shopping-cart-check': { ...tidy(cart('check', '已加入购物车')), fx: drawBadge },
  'shopping-bag-plus': { ...tidy(notched(badge(BAG, 'plus', { label: '加入购物袋' }))), fx: plus },
  'shopping-bag-check': { ...tidy(notched(badge(BAG, 'check', { label: '已购买' }))), fx: drawBadge },
  'invoice-check': { ...tidy(invoice('check', '已付款')), fx: drawBadge },
  'invoice-x': { ...tidy(invoice('x', '作废发票')), fx: plus },
  'credit-card-plus': { ...cardSide(tidy(card('plus', '添加银行卡'))), fx: plus },
  'credit-card-check': { ...cardSide(tidy(card('check', '支付成功'))), fx: drawBadge },
  'credit-card-x': { ...cardSide(tidy(card('x', '支付失败'))), fx: plus },
  'credit-card-off': off({ ...offFill(slash(noNumber, { label: '停用银行卡' })), allow: SLASHED }, 'credit-card', { t: 'keys', on: ['card', 'stripe'], o: [12, 12], s: [0.92], ms: 240 }),
  'circle-yuan': { ...enclose(yuan, 'circle', { label: '人民币（圆形）', k: 0.56 }), allow: { sliver: '两条斜笔在中线相交，夹角内侧是字形本身的细处，不是镂空切出来的' }, fx: { t: 'draw', on: ['y', 'bars'] } },
  ...WEAR
};
