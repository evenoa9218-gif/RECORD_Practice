// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// interface: icons of this catalogue category (catalog.mjs), drawn by the rules in GUIDE.md.
// To draw: check x plus minus filter sort star-half sparkles pin link-2 unlink paperclip circle-alert circle-help circle-minus triangle-alert ban checkbox toggle menu more-horizontal more-vertical maximize minimize zoom-in zoom-out loader command option cursor pointer mouse-pointer-click hand-grab
import { n, P, S, D, heelThumb, cup, arch, heart, pin, cloud, hill, flagCloth, star, gear, speaker, shell, line, solid } from '../parts.mjs';
import { slash, badge, enclose, counterOf } from '../kit.mjs';
import { off, offFill, notched } from '../variants.mjs';
import SHAPES, { ngon } from './shapes.mjs';
import { tidied } from '../tidy.mjs';

// The marks of the circled icons in icons.mjs (circle-check, circle-plus, circle-x), so the
// standalone marks and the ones in boxes and lenses have the same shape.
const CHECK = [[7.2, 12.4], [10.57, 15.77], [16.79, 8.94]];
// circle-check: the check is shrunk about (12, 12.2) as the stroke grows
const checkIn = (g) => { const k = 1 - 0.2 * (g.s - 2); return CHECK.map(([x, y]) => [12 + (x - 12) * k, 12.2 + (y - 12.2) * k]); };
// circle-plus: the arm half-length (centre line)
const plusK = (g) => 5.5 - 0.8 * (g.s - 2);
// The outer radius of the circle key shape: the ring of every circled icon.
const RING = 10.75;
// the search lens (icons.mjs search)
const LENS = { R: 9, c: 11 };
const lens = (g) => {
  const { R, c } = LENS, k = (R - g.h) / Math.SQRT2;
  return [shell(g.ring(c, c, R), { n: 'lens', role: S }), line(g.seg(c + k, c + k, 22 - g.h, 22 - g.h), { n: 'handle', role: S })];
};
// a mark inside the lens keeps the counter clear of the lens (2 at regular, 1.75 at the heavier weights)
const lensMark = (g) => LENS.R - g.s - counterOf(g.s) - g.h;

// link-2: the link's halves on the diagonal, long enough that their round ends reach the live area
// unlink: the link's halves pulled apart
const UNLINK = { len: 22, ht: 14, ex: -2.5 };
const LINK2 = { len: 25.2, ht: 14.2, ex: -2.4 };
// A rounded polygon whose rounded corners reach the given outer points: the vertices are pushed
// out along the corner bisectors by what the rounding takes back (as parts.mjs star does).
function pointy(g, pts, radii) {
  const N = pts.length, out = [];
  for (let i = 0; i < N; i++) {
    const p = pts[i], a = pts[(i + N - 1) % N], b = pts[(i + 1) % N];
    const u = [a[0] - p[0], a[1] - p[1]], v = [b[0] - p[0], b[1] - p[1]], lu = Math.hypot(...u), lv = Math.hypot(...v);
    const bis = [u[0] / lu + v[0] / lv, u[1] / lu + v[1] / lv], lb = Math.hypot(...bis);
    const half = Math.acos(Math.max(-1, Math.min(1, (u[0] * v[0] + u[1] * v[1]) / (lu * lv)))) / 2;
    // only convex corners are pushed out; the point is placed by its outer edge
    const push = radii[i] ? radii[i] * (1 / Math.sin(half) - 1) - g.h : 0;
    out.push(lb < 1e-6 ? p : [p[0] - (bis[0] / lb) * push, p[1] - (bis[1] / lb) * push]);
  }
  return out;
}
// Four-point sparkle about (cx, cy): its points reach R (outer edge; for a solid, its own edge),
// k is the waist. The rounding of a sharp point takes some length back, so the points are
// drawn out until the rounded outline reaches R.
function sparkle(g, cx, cy, R, { k = 0.36, tip = 0.9, waist = 0.5, solidForm = false } = {}) {
  const h = solidForm ? 0 : g.h, radii = Array.from({ length: 8 }, (_, i) => (i % 2 ? waist : tip));
  const path = (Rv) => g.polygon(Array.from({ length: 8 }, (_, i) => {
    const a = ((-90 + i * 45) * Math.PI) / 180, r = i % 2 ? R * k : Rv;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  }), radii);
  let Rv = R;
  for (let j = 0; j < 8; j++) Rv += R - (cy - least(path(Rv), 1) + h);
  return path(Rv);
}
// The least x (axis 0) or y (axis 1) of a centre line made of lines and cubic curves, sampled.
function least(d, axis) {
  const t = d.match(/[MLCZ]|-?[\d.]+/g); let i = 0, x = 0, y = 0, c = '', m = Infinity;
  while (i < t.length) {
    if (/[MLCZ]/.test(t[i])) c = t[i++];
    if (c === 'Z') continue;
    if (c === 'C') {
      const q = [x, y, +t[i], +t[i + 1], +t[i + 2], +t[i + 3], +t[i + 4], +t[i + 5]]; i += 6;
      for (let k = 0; k <= 20; k++) { const u = k / 20, v = 1 - u; m = Math.min(m, v ** 3 * q[axis] + 3 * v * v * u * q[2 + axis] + 3 * v * u * u * q[4 + axis] + u ** 3 * q[6 + axis]); }
      x = q[6]; y = q[7];
    } else { x = +t[i]; y = +t[i + 1]; i += 2; m = Math.min(m, axis ? y : x); }
  }
  return m;
}
// The kite of a pointer: tip at T, length L along the diagonal, notch and wings by ratio.
function kite(g, T, L) {
  const u = Math.SQRT1_2, q = (a, b) => [T[0] + (a * u - b * u) * L, T[1] + (a * u + b * u) * L];
  // along the axis a, across b (positive b to the lower left)
  const pts = [[0, 0], [0.98, -0.42], [0.72, 0], [0.98, 0.42]].map(([a, b]) => q(a, b));
  return g.polygon(pts, [1.1, 1.1, 0.4, 1.1]);
}
// A hand seen from the back, as one closed outline: fingers side by side (x edges xs, each
// topped by a half circle, its top at the outer y of tops), and below them a round palm: as in
// most hand icons (Tabler, Phosphor, Lucide) a wide heel runs on into the thumb, which leans up
// and out from the first finger's root to the left margin (people.mjs hand draws the same).
// Between two fingers the outline has no gap: a short slit line (a detail) runs down from the
// lower finger top.
// fill: the ink between the two slits (a finger) stays one stroke wide. At heavy strokes the slits
// get narrower than a stroke (round-ended slots, same length), as gaps between fingers.
// o: the palm's lower right radius R, the heel (radius Rh, centre x Cx), where the thumb's tip
// (height Ty) and its root on the first finger (J) are. A hand with a curled fist (pointer,
// hand-tap) has a smaller heel set further left, so (as in Tabler) the thumb's lower edge drops
// steeply (about 55°) into a round, deep palm instead of cutting its corner off at 45°.
function hand(g, xs, tops, slit, fill = false, { R = 7.7, Rh = 8.25, Cx = 12.5, Ty = 11.5, J = 14 } = {}) {
  const { h } = g, rt = 1.5, b = 23 - h, xr = xs[xs.length - 1];
  const ht = heelThumb([Cx, b - Rh], Rh, [1 + h + rt, Ty], rt, [xs[0], J], 0.75);
  const ys = tops.map((t, i) => t + h + (xs[i + 1] - xs[i]) / 2);
  let d = `M${n(ht.start[0])} ${n(ht.start[1])}`;
  ys.forEach((y, i) => { const r = n((xs[i + 1] - xs[i]) / 2); d += `V${n(y)}A${r} ${r} 0 0 1 ${n(xs[i + 1])} ${n(y)}`; });
  d += `V${n(b - R)}A${R} ${R} 0 0 1 ${n(xr - R)} ${n(b)}H${n(Cx)}${ht.d}Z`;
  const w = fill ? Math.min(g.s, xs[2] - xs[1] - g.s) : g.s;
  const slits = ys.slice(1).map((y, i) => (w < g.s
    ? g.area(xs[i + 1] - w / 2, Math.max(y, ys[i]) - h, w, slit - Math.max(y, ys[i]) + g.s, w / 2)
    : g.seg(xs[i + 1], Math.max(y, ys[i]), xs[i + 1], slit)));
  return { d, slits: slits.join(''), solid: w < g.s };
}
// The palm and thumb of pointer and hand-tap (see hand).
const FIST = { R: 7.5, Rh: 6.6, Cx: 13, Ty: 11, J: 14 };
// The two halves of the link (icons.mjs link) in local coordinates, mapped by f.
function linkHalves(g, f, { len = 22, ht = 14, ex = null } = {}) {
  const { h } = g, y0 = -ht / 2 + h, y1 = ht / 2 - h, r = (y1 - y0) / 2, lx = -len / 2 + h + r, e = ex ?? 10.25 - 12 - (g.s - 2) * 0.5;
  const p = (x, y) => { const [X, Y] = f(x, y); return `${n(X)} ${n(Y)}`; };
  return {
    left: `M${p(e, y0)}L${p(lx, y0)}A${n(r)} ${n(r)} 0 0 0 ${p(lx, y1)}L${p(e, y1)}`,
    right: `M${p(-e, y0)}L${p(-lx, y0)}A${n(r)} ${n(r)} 0 0 1 ${p(-lx, y1)}L${p(-e, y1)}`,
    r, y0, y1, lx, e
  };
}

// The seal of badge-verified (security.mjs): sixteen corners, the eight points and the inner
// corners rounded.
function seal(g) {
  const { h } = g, Ro = 11.55 - h, Ri = 9 - h, pts = [];
  for (let i = 0; i < 16; i++) { const a = ((i * 22.5 - 90) * Math.PI) / 180, r = i % 2 ? Ri : Ro; pts.push([12 + r * Math.cos(a), 12 + r * Math.sin(a)]); }
  return g.polygon(pts, pts.map((_, i) => (i % 2 ? 1.6 : 1.8)));
}
// The octagon of shapes.mjs: flat sides on 1 and 23.
const octagon = (g) => ngon(g, 8, 11 / Math.cos(Math.PI / 8), 12, 12, -67.5, 2.5);
// The diamond of shapes.mjs: its rounded points reach 1 and 23.
const DIA = 12.45;
const DIAMOND = (g) => ngon(g, 4, DIA, 12, 12, -90, 3.5);
// How far from the centre, along an axis, a mark of radius rho may reach in the diamond and keep
// the counter clear of its inner edges.
const diaIn = (g, rho) => DIA - Math.SQRT2 * (g.s + rho + counterOf(g.s));
// The marks of circle-plus and circle-x (icons.mjs), for the same marks in other outlines.
const plusMark = (g, k = plusK(g)) => g.seg(12, 12 - k, 12, 12 + k) + g.seg(12 - k, 12, 12 + k, 12);
const xMark = (g) => { const k = 4 - 0.6 * (g.s - 2); return g.seg(12 - k, 12 - k, 12 + k, 12 + k) + g.seg(12 + k, 12 - k, 12 - k, 12 + k); };
// In a seal (inside its eight points) i sits shorter: the dot lower, the stem shorter.
function infoMark(g, ctx, on) {
  const d = g.s - 2, k = 1 - d * 0.27, r = g.dr * k, y0 = 12.25 + d * 1.5, top = y0 - g.h;
  const cy0 = 8.1 + d * 1.2, cy = ctx?.variant === 'fill' ? Math.min(cy0, top - g.s - r) : cy0;
  return [solid(g.dot(12, cy, k), { n: 'dot', role: P, on }), line(g.seg(12, y0, 12, 16.75 - d * 1.4), { n: 'stem', role: P, on })];
}
// A seal's marks stay clear of its inner corners: shorter arms than in a circle.
const sealK = (g) => plusK(g) - 0.65 - Math.max(0, g.s - 2);
// A circled icon's layers with its ring swapped for another outline d, named nm.
const reshell = (L, d, nm) => L.map((l) => (l.n === 'ring' ? { ...l, d, n: nm } : l.on === 'ring' ? { ...l, on: nm } : l));
// In a square (checkbox's box) the marks keep the counter clear of the sides.
const BOX = (g) => g.box(2, 2, 20, 20, 5);
const plusSq = (g) => 10 - g.s - counterOf(g.s) - g.h;
// The selected dot of a radio button: solid, its meaning is a filled choice (as star-half's half).
// In the fill the dot is the disc's own ink, set off by a ring cut round it.
const radioDot = (g) => 3.25 + (g.s - 2) * 0.5;
function radio(g, ctx, on) {
  const r = radioDot(g);
  return ctx?.variant === 'fill'
    ? [line(g.circ(12, 12, n(r + g.h)), { n: 'hole', role: P, on })]
    : [solid(g.circ(12, 12, n(r)), { n: 'dot', role: P, on })];
}

// Bases drawn in icons.mjs (bookmark, flag, star), repeated here with the same drawing for their
// variants made by rule; set files cannot import icons.mjs, which imports them.
const BOOKMARK = {
  name: 'bookmark', label: '书签', key: 'portrait', fit: 'y',
  plan: '主体：书签带，底部 V 形缺口，缺口顶点是尖的；两条尾巴的外角倒圆',
  weights: { [P]: 1 },
  draw(g) {
    const { h } = g, x0 = 4 + h, x1 = 20 - h, y0 = 1 + h, yb = 23 - h, c = 3.75 - h, w = 4.1, dep = 3.9 + h * 0.4;
    return [shell(g.polygon([[x0, y0], [x1, y0], [x1, yb], [12 + w, yb], [12, yb - dep], [12 - w, yb], [x0, yb]], [c, c, 1.5, 0.7, 0, 0.7, 1.5]), { n: 'bookmark', role: P })];
  }
};
const FLAG = {
  name: 'flag', anchor: 'base', label: '标记', key: 'square',
  plan: '主体：旗面（燕尾缺口）；辅助：旗杆（一条线，占一成）',
  weights: { [P]: 0.89, [S]: 0.11 },
  draw(g) { return [line(g.span(4, 2, 4, 22), { n: 'pole', role: S }), shell(flagCloth(g), { n: 'cloth', role: P })]; },
  allow: { keyline: '旗杆立在左侧 4 处，旗面向右展开' }
};
const STAR = {
  name: 'star', nudge: [0, -0.6], label: '收藏', key: 'circle',
  plan: '主体：五角星，一个闭合形',
  weights: { [P]: 1 },
  draw(g) { return [shell(star(g), { n: 'star', role: P })]; }
};
const SLASHED = { sliver: '斜线的间隙以 45° 切过外形，切口两侧是斜角，与线性变体的斜线一致；不是夹出来的碎块' };
// Marks in the bookmark's ribbon: centred above the notch, the counter clear of the sides.
const RIB = 10;
const ribbonK = (g) => 8 - g.s - g.h - counterOf(g.s);

// The ticket of travel.mjs (rounded box, a half-round bite in each short side) and its
// perforation, repeated here for its variants; set files cannot import one another's bases.
function ticketPath(g, { x0 = 1, x1 = 23, y0 = 4, y1 = 20, c = 3.5, rn = 3 } = {}) {
  const { h } = g, a = x0 + h, b = x1 - h, t = y0 + h, u = y1 - h, r = c - h, m = (y0 + y1) / 2;
  return `M${n(a + r)} ${n(t)}H${n(b - r)}A${n(r)} ${n(r)} 0 0 1 ${n(b)} ${n(t + r)}V${n(m - rn)}A${n(rn)} ${n(rn)} 0 0 0 ${n(b)} ${n(m + rn)}V${n(u - r)}A${n(r)} ${n(r)} 0 0 1 ${n(b - r)} ${n(u)}H${n(a + r)}A${n(r)} ${n(r)} 0 0 1 ${n(a)} ${n(u - r)}V${n(m + rn)}A${n(rn)} ${n(rn)} 0 0 0 ${n(a)} ${n(m - rn)}V${n(t + r)}A${n(r)} ${n(r)} 0 0 1 ${n(a + r)} ${n(t)}Z`;
}
const perforation = (g, x, y0, y1) => { const t = y0 + g.h, u = y1 - g.h, m = (y0 + y1) / 2; return g.seg(x, t, x, t + 2) + g.seg(x, m - 0.5, x, m + 0.5) + g.seg(x, u - 2, x, u); };
const perforationFill = (g, x, y0, y1) => {
  const { s, h } = g, p = (y1 - y0 - 2 * s) / 3, a = y0 + p, b = a + s, c = b + p, d = c + s;
  return g.seg(x, y0 - h, x, a - h) + g.seg(x, b + h, x, c - h) + g.seg(x, d + h, x, y1 + h);
};
const TICKET = {
  name: 'ticket', label: '票', key: 'landscape', fit: 'x',
  plan: '主体：票面（两侧半圆缺口）；细节：虚线撕口（三段短线）',
  weights: { [P]: 0.88, [D]: 0.12 },
  draw(g, ctx) { return [shell(ticketPath(g), { n: 'ticket', role: P }), line((ctx?.variant === 'fill' ? perforationFill : perforation)(g, 16, 4, 20), { n: 'perf', role: D, on: 'ticket' })]; }
};
// The lasso of tools.mjs: a loop open at the lower left, a knot and the rope's tail.
function lassoParts(g, end = 118) {
  const { h } = g, cx = 12, cy = 9.45, rx = 11 - h, ry = 7.7 - h, at = (deg) => [cx + rx * Math.cos((deg * Math.PI) / 180), cy + ry * Math.sin((deg * Math.PI) / 180)];
  const p0 = at(152), p1 = at(end), k = [5.05, 15.95], R = 2.5;
  return [
    line(`M${g.pt(...p0)}A${n(rx)} ${n(ry)} 0 ${(end - 152 + 360) % 360 > 180 ? 1 : 0} 1 ${g.pt(...p1)}`, { n: 'loop', role: P, part: 'rope' }),
    shell(g.ring(k[0], k[1], R), { n: 'knot', role: P, part: 'rope' }),
    line(`M${k[0]} ${n(k[1] + R - h)}Q${k[0]} 20.8 ${n(k[0] + 2.85)} ${n(23 - h)}`, { n: 'tail', role: P, part: 'rope' })
  ];
}
// In the fill an arrowhead knocked out of a shape leaves thin wedges of ink between its legs and
// the shaft: the head is knocked out whole, as a triangle squared off half a stroke behind the
// leg ends (as arrows.mjs does for its enclosed arrows).
function headFill(g, [a, t, b], on) {
  const u = [(a[0] + b[0]) / 2 - t[0], (a[1] + b[1]) / 2 - t[1]], l = Math.hypot(...u), k = g.h, bx = u[0] / l, by = u[1] / l;
  return solid(g.pl([t, a, [a[0] + bx * k, a[1] + by * k], [b[0] + bx * k, b[1] + by * k], b], true), { n: 'head', role: P, on, only: 'fill' });
}
// The corners of a dashed rounded box (outer edge x, y, w, hh, corner c): four quarter arcs.
function boxCorners(g, x, y, w, hh, c) {
  const { h } = g, a = x + h, b = x + w - h, t = y + h, u = y + hh - h, r = n(c - h);
  const q = (x0, y0, x1, y1) => `M${n(x0)} ${n(y0)}A${r} ${r} 0 0 1 ${n(x1)} ${n(y1)}`;
  return q(a, t + r, a + r, t) + q(b - r, t, b, t + r) + q(b, u - r, b - r, u) + q(a + r, u, a, u - r);
}
// replace: the found text (a dashed box, top right) and the arrow that carries it down to the
// left, into the box that replaces it; dx, dy move it with the rest of the drawing.
function replaceArrow(g, dx = 0, dy = 0) {
  const t = [7 + dx, 10.5 + dy], L = 3;
  return { d: `M${10.5 + dx} ${4 + dy}H${10 + dx}A3 3 0 0 0 ${7 + dx} ${7 + dy}V${t[1]}` + g.pl([[t[0] - L, t[1] - L], t, [t[0] + L, t[1] - L]]), head: [[t[0] - L, t[1] - L], t, [t[0] + L, t[1] - L]] };
}

// The ampersand of Lucide on its 24 grid (lines, cubics and circular arcs), scaled by k about the
// centre so its stroke keeps one width: the right arm, the bowl, the top loop and the leg.
function ampersand(k, [dx, dy] = [0, 0]) {
  const p = (x, y) => `${n(12 + dx + (x - 12) * k)} ${n(12 + dy + (y - 12) * k)}`;
  return `M${p(17.5, 12)}C${p(17.5, 16.4)} ${p(13.9, 20)} ${p(9.5, 20)}A${n(4.5 * k)} ${n(4.5 * k)} 0 0 1 ${p(5, 15.5)}`
    + `C${p(5, 9.5)} ${p(13, 11.5)} ${p(13, 7)}A${n(3 * k)} ${n(3 * k)} 0 1 0 ${p(7, 7)}C${p(7, 10)} ${p(9.5, 15.5)} ${p(19, 20)}`;
}
// The two points where circles [x, y, r] cross, the one on the upper right first.
function crossings([x1, y1, r1], [x2, y2, r2]) {
  const dx = x2 - x1, dy = y2 - y1, D = Math.hypot(dx, dy), a = (r1 * r1 - r2 * r2 + D * D) / (2 * D), hh = Math.sqrt(Math.max(r1 * r1 - a * a, 0));
  const mx = x1 + (a * dx) / D, my = y1 + (a * dy) / D, P1 = [mx + (hh * dy) / D, my - (hh * dx) / D], P2 = [mx - (hh * dy) / D, my + (hh * dx) / D];
  return P1[0] - P1[1] > P2[0] - P2[1] ? [P1, P2] : [P2, P1];
}
// One blade of a pinwheel: an S through the centre made of two half circles, from the rim at
// angle deg to the opposite rim (radius R by centre line).
function blade(g, deg, R) {
  const a = (deg * Math.PI) / 180, u = [Math.cos(a), Math.sin(a)], r = n(R / 2);
  const p = (k) => `${n(12 + k * R * u[0])} ${n(12 + k * R * u[1])}`;
  return `M${p(1)}A${r} ${r} 0 0 1 ${p(0)}A${r} ${r} 0 0 0 ${p(-1)}`;
}

const SET = {
  check: {
    label: '对勾', key: 'square', fit: 'x',
    plan: '主体：对勾，与“完成”圆圈里的对勾同形，放大到方形参考线的宽度',
    weights: { [P]: 1 },
    allow: { size: '对勾是一笔折线，凸包是细长的三角形，撑满方框宽度也到不了 16' },
    draw(g) {
      const k = (20 - g.s) / 9.59;
      return [line(g.pl(CHECK.map(([x, y]) => [12 + (x - 12) * k, 11.7 + (y - 12.355) * k])), { n: 'check', role: P })];
    },
    fx: { t: 'draw', on: ['check'] }
  },
  x: {
    label: '叉号', key: 'square',
    plan: '主体：叉号，与“关闭”圆圈里的叉号同形。斜线比横竖线显长，外框约 16，臂长与加号相同',
    weights: { [P]: 1 },
    draw(g) { const k = 8.1 - g.h; return [line(g.seg(12 - k, 12 - k, 12 + k, 12 + k) + g.seg(12 + k, 12 - k, 12 - k, 12 + k), { n: 'x', role: P })]; },
    fx: { t: 'rotate', on: ['x'], deg: 90, o: [12, 12] },
    allow: { keyline: '叉号是两条斜线，填满方框会比加号显得大，外框约 16' }
  },
  plus: {
    label: '加号', key: 'live',
    plan: '主体：加号，与“添加”圆圈里的加号同形。两条线的凸包有四个空角，臂伸到可用区域的边上才显得和方块一样大',
    weights: { [P]: 1 },
    draw(g) { return [line(g.span(12, 1, 12, 23) + g.span(1, 12, 23, 12), { n: 'plus', role: P })]; },
    fx: { t: 'rotate', on: ['plus'], deg: 90, o: [12, 12] }
  },
  minus: {
    label: '减号', key: 'live', fit: 'x',
    plan: '主体：减号，与加号的横线同长',
    weights: { [P]: 1 },
    allow: { size: '减号本身是一条线' },
    draw(g) { return [line(g.span(1, 12, 23, 12), { n: 'minus', role: P })]; },
    fx: { t: 'keys', on: ['minus'], o: [12, 12], sx: [0.55], ms: 260 }
  },
  filter: {
    nudge: [0, 1],
    label: '筛选', key: 'square', fit: 'x',
    plan: '主体：三条逐行变短的横线，行距 8。上宽下窄，分量在上，整体下移 1',
    weights: { [P]: 1 },
    draw(g) { return [[5, 2, 22], [13, 5, 19], [21, 8, 16]].map(([y, a, b], i) => line(g.span(a, y, b, y), { n: `l${i}`, role: P })); },
    // 筛选: the lines draw in toward the middle, as a list is narrowed down
    fx: { t: 'keys', on: ['l0', 'l1', 'l2'], by: true, o: [12, 13], sx: [0.6], stagger: 80, ms: 240 }
  },
  sort: {
    label: '排序', key: 'square',
    light: [],
    plan: '主体：向上和向下两个箭头并排，箭头头部 45°，比下载的箭头小一号（两个头部要错开）',
    weights: { [P]: 1 },
    draw(g) {
      const { h } = g, L = 4, t = 2 + h, b = 22 - h;
      return [
        line(g.seg(7, t, 7, b) + g.pl([[7 - L, t + L], [7, t], [7 + L, t + L]]), { n: 'up', role: P }),
        line(g.seg(17, b, 17, t) + g.pl([[17 - L, b - L], [17, b], [17 + L, b - L]]), { n: 'down', role: P })
      ];
    },
    fx: [{ t: 'keys', on: ['up'], y: [-1.4, 0.3] }, { t: 'keys', on: ['down'], y: [1.4, -0.3] }]
  },
  'star-half': {
    nudge: [0, -0.6],
    label: '半星评分', key: 'circle',
    plan: '主体：五角星轮廓（与收藏同形），左半实心。实心是这个图标的含义（半颗星），不是细节',
    weights: { [P]: 1 },
    draw(g) {
      // the left half of the star's centre line, filled: the outline covers its edge
      const cy = 12.3, R = 10.2, k = 0.5, tip = 1.1, Rc = R - g.h + tip * (1 / Math.sin(Math.PI / 10) - 1), pts = [];
      for (const i of [5, 6, 7, 8, 9, 10]) {
        const a = ((-90 + i * 36) * Math.PI) / 180, rr = i % 2 ? Rc * k : Rc;
        pts.push([12 + rr * Math.cos(a), cy + rr * Math.sin(a)]);
      }
      // the top point is cut where its rounded tip crosses the middle
      pts[5] = [12, cy - Rc + tip * (1 / Math.sin(Math.PI / 10) - 1)];
      return [
        solid(g.polygon(pts, [0, tip, 0.9, tip, 0.9, 0]), { n: 'half', role: P, part: 'star' }),
        line(star(g), { n: 'star', role: P, part: 'star' })
      ];
    },
    fx: { t: 'keys', on: 'all', o: [12, 12.3], s: [0.84, 1.08] }
  },
  sparkles: {
    label: '智能生成', key: 'live',
    plan: '主体：大的四角星；辅助：右上的小四角星（实心：太小，画成线框内部会闭合）。小星是实心，墨量只占一成',
    weights: { [P]: 0.9, [S]: 0.1 },
    draw(g) {
      return [
        shell(sparkle(g, 10.9, 13.1, 9.9), { n: 'big', role: P }),
        solid(sparkle(g, 19.7, 4.3, 3.3, { k: 0.42, tip: 0.35, waist: 0.2, solidForm: true }), { n: 'small', role: S })
      ];
    },
    fx: [{ t: 'keys', on: ['big'], o: [10.9, 13.1], s: [0.82, 1.05] }, { t: 'keys', on: ['small'], o: [19.7, 4.3], s: [1.3, 0.6], ms: 380 }]
  },
  pin: {
    label: '固定', key: 'portrait',
    plan: '主体：图钉的帽、颈和底座（一个闭合形）；辅助：钉针。钉针只是一条短线，占不到一成；帽比底座窄，分量才不至于偏上',
    weights: { [P]: 0.93, [S]: 0.07 },
    draw(g) {
      const { h } = g, t = 1 + h, cl = 6 + h, cr = 18 - h, cb = 7, nl = 9, nr = 15, fy = 11, fl = 3 + h, fr = 21 - h, fb = 18 - h, fs = 15;
      return [
        line(g.seg(12, fb, 12, 23 - h), { n: 'needle', role: S }),
        shell(g.polygon([[cl, t], [cr, t], [cr, cb], [nr, cb], [nr, fy], [fr, fs], [fr, fb], [fl, fb], [fl, fs], [nl, fy], [nl, cb], [cl, cb]],
          [1.25, 1.25, 0.75, 0, 0, 1.2, 1, 1, 1.2, 0, 0, 0.75]), { n: 'head', role: P })
      ];
    },
    // 固定: the pin is lifted, then pressed in
    fx: { t: 'keys', on: 'all', y: [-1, 0.6] }
  },
  'link-2': {
    label: '链接 2', key: 'live',
    light: [], // one object (GUIDE.md §4.2): no part of it changes tone
    plan: '主体：两个链环（与链接同形，转 45°）；辅助：连接杆',
    weights: { [P]: 0.8, [S]: 0.2 },
    draw(g) {
      // the link of icons.mjs turned to the diagonal, sized so it spans the live area
      const u = Math.SQRT1_2, f = (x, y) => [12 + x * u + y * u, 12 - x * u + y * u];
      const L = linkHalves(g, f, LINK2);
      const [a, b] = [f(-5, 0), f(5, 0)];
      return [line(L.left, { n: 'left', role: P }), line(L.right, { n: 'right', role: P }), line(g.seg(a[0], a[1], b[0], b[1]), { n: 'bar', role: S })];
    },
    area: (g) => {
      const u = Math.SQRT1_2, f = (x, y) => [12 + x * u + y * u, 12 - x * u + y * u];
      const L = linkHalves(g, f, LINK2), x0 = L.lx - L.r;
      return [
        { n: 'left', d: g.polygon([[x0, L.y0], [L.e, L.y0], [L.e, L.y1], [x0, L.y1]].map(([x, y]) => f(x, y)), [L.r, 0, 0, L.r]) },
        { n: 'right', d: g.polygon([[-L.e, L.y0], [-x0, L.y0], [-x0, L.y1], [-L.e, L.y1]].map(([x, y]) => f(x, y)), [0, L.r, L.r, 0]) }
      ];
    },
    fx: [{ t: 'keys', on: ['left'], x: [-0.7, 0.15], y: [0.7, -0.15] }, { t: 'keys', on: ['right'], x: [0.7, -0.15], y: [-0.7, 0.15] }]
  },
  unlink: {
    label: '取消链接', key: 'landscape', fit: 'x',
    plan: '主体：链接的两个链环，拉开、去掉连接杆；辅助：上下两道断开的短线（两条短线，占一成多）',
    weights: { [P]: 0.88, [S]: 0.12 },
    draw(g) {
      const L = linkHalves(g, (x, y) => [12 + x, 12 + y], UNLINK);
      return [
        line(L.left, { n: 'left', role: P }),
        line(L.right, { n: 'right', role: P }),
        line(g.span(12, 1, 12, 4.5) + g.span(12, 19.5, 12, 23), { n: 'break', role: S })
      ];
    },
    area: (g) => {
      const L = linkHalves(g, (x, y) => [12 + x, 12 + y], UNLINK), x0 = 12 + L.lx - L.r, e = 12 + L.e;
      return [{ n: 'left', d: g.rr(x0, 12 + L.y0, e - x0, L.y1 - L.y0, [L.r, 0, 0, L.r]) }, { n: 'right', d: g.rr(24 - e, 12 + L.y0, e - x0, L.y1 - L.y0, [0, L.r, L.r, 0]) }];
    },
    fx: [{ t: 'keys', on: ['left'], x: [-0.9, 0.2] }, { t: 'keys', on: ['right'], x: [0.9, -0.2] }, { t: 'keys', on: ['break'], o: [12, 12], sy: [1.08, 1] }],
    swap: 'link'
  },
  paperclip: {
    label: '附件', key: 'portrait', fit: 'y',
    plan: '主体：回形针（四条竖线和三段半圆连成一笔，线距 5、4、5）',
    weights: { [P]: 1 },
    draw(g) {
      const { h } = g, by = 15, top = 1 + h + 4.5, bot = 23 - h;
      // outer loop round the bottom (radius to the outer edge), top loop, inner loop
      const Rb = bot - by;
      return [line(`M14 8.5V${by}A2 2 0 0 1 10 ${by}V${n(top)}A4.5 4.5 0 0 1 19 ${n(top)}V${by}A${n(Rb)} ${n(Rb)} 0 0 1 ${n(19 - 2 * Rb)} ${by}V${n(top - 0.5)}`, { n: 'clip', role: P })];
    },
    fx: { t: 'keys', on: 'all', y: [1, -0.3] }
  },
  'circle-alert': {
    label: '提醒', key: 'circle',
    plan: '主体：感叹号（竖和点，与信息的 i 上下对调）；辅助：外圈',
    weights: { [P]: 0.18, [S]: 0.82 },
    draw(g, ctx) {
      const d = g.s - 2, k = 1 - d * 0.27, y0 = 6.25 + d, y1 = 12.75 - d * 1.5, yd = 17 - d * 1.5;
      // fill: the stem and the dot (two holes) keep one stroke apart; they move apart evenly
      const e = ctx?.variant === 'fill' ? Math.max(0, g.s - (yd - g.dr * k - y1 - g.h)) / 2 : 0;
      return [
        shell(g.ring(12, 12, RING), { n: 'ring', role: S }),
        line(g.seg(12, y0 - e, 12, y1 - e), { n: 'stem', role: P, on: 'ring' }),
        solid(g.dot(12, yd + e, k), { n: 'dot', role: P, on: 'ring' })
      ];
    },
    fx: { t: 'shake', on: ['stem', 'dot'], x: 0.8 }
  },
  'circle-help': {
    label: '帮助', key: 'circle',
    plan: '主体：问号（四分之三圆的钩、短竖和点）；辅助：外圈。问号上下各离外圈内缘 2，与信息的 i 同高',
    weights: { [P]: 0.24, [S]: 0.76 },
    draw(g, ctx) {
      const { s, h } = g, d = s - 2, C = g.clear, room = 12 - RING + s + counterOf(s);
      let top = room + 0.1, bottom = 24 - room, rh = 2.75 - d * 0.4, a0 = 195, gap = C;
      const r = g.dr * (1 - d * 0.27);
      if (ctx?.variant === 'fill') {
        // Fill: the stem and the dot (two holes) keep one stroke apart, and the ink inside the
        // hook stays one stroke across with its neck (between the hook's end and the stem) at
        // least 0.85 of a stroke: at heavy strokes the hook keeps its size and ends a little
        // higher. The question mark stays centred where it was.
        const L = bottom - 2 * r - C - h - (top + h + 2 * rh), mid = (top + bottom) / 2;
        rh = Math.max(rh, s); gap = Math.max(C, s);
        a0 = Math.max(a0, 90 + (2 * Math.asin(Math.min(1, (1.85 * s) / (2 * rh))) * 180) / Math.PI);
        const T = h + 2 * rh + L + h + gap + 2 * r;
        top = mid - T / 2; bottom = mid + T / 2;
      }
      const cy = bottom - r, stemEnd = cy - r - gap - h, hy = top + h + rh;
      return [
        shell(g.ring(12, 12, RING), { n: 'ring', role: S }),
        line(g.arc(12, hy, rh, a0, 450) + `V${n(stemEnd)}`, { n: 'hook', role: P, on: 'ring' }),
        solid(g.circ(12, cy, n(r)), { n: 'dot', role: P, on: 'ring' })
      ];
    },
    fx: { t: 'wiggle', on: ['hook', 'dot'], o: [12, 17], deg: 12, hz: 2.4 }
  },
  'circle-minus': {
    label: '移除', key: 'circle',
    plan: '主体：减号（与添加的加号横线同长）；辅助：外圈',
    weights: { [P]: 0.17, [S]: 0.83 },
    draw(g) { const k = plusK(g); return [shell(g.ring(12, 12, RING), { n: 'ring', role: S }), line(g.seg(12 - k, 12, 12 + k, 12), { n: 'minus', role: P, on: 'ring' })]; },
    fx: { t: 'draw', on: ['minus'] }
  },
  'triangle-alert': {
    label: '警告', key: 'live', fit: 'x',
    plan: '主体：感叹号（竖和点）；辅助：圆角三角形。三角形按重心上移，底边在 21；感叹号放在三角形内部空间的中间',
    weights: { [P]: 0.14, [S]: 0.86 },
    allow: { primary: '三角形内部窄，感叹号只能这么大，约占一成半；层级仍是最高' },
    draw(g, ctx) {
      const { s, h } = g, d = s - 2, C = g.clear, base = 21 - h, rc = 2.5;
      // vertices placed so the rounded outline reaches x 1..23, top 1, base 21 (outer edges)
      let ya = 0, xr = 23;
      for (let k = 0; k < 20; k++) {
        const al = Math.atan2(base - ya, xr - 12);
        xr = 23 - h - rc + rc / Math.tan(al / 2);
        ya = 1 + h + rc - rc / Math.sin(Math.PI / 2 - al);
      }
      const tri = [[12, ya], [xr, base], [24 - xr, base]];
      const r = g.dr * (1 - d * 0.27);
      // fill: the stem and the dot (two holes) keep one stroke apart: the dot moves down, keeping
      // one stroke above the base outside; the stem's end moves up for whatever is left
      const need = ctx?.variant === 'fill' ? Math.max(0, s - C) : 0, e = Math.min(need, C), y0 = 21 - s - counterOf(s) - r;
      const cy = y0 + e, stemEnd = y0 - r - C - h - (need - e);
      return [
        shell(g.polygon(tri, [rc, rc, rc]), { n: 'tri', role: S }),
        line(g.seg(12, 8 + d * 1.8, 12, stemEnd), { n: 'stem', role: P, on: 'tri' }),
        solid(g.circ(12, cy, n(r)), { n: 'dot', role: P, on: 'tri' })
      ];
    },
    fx: { t: 'shake', on: ['stem', 'dot'], x: 0.8 }
  },
  ban: {
    label: '禁止', key: 'circle',
    ends: 'in',
    light: [], // one sign: no part of it changes tone
    plan: '主体：圆环和从左上到右下的斜杠（一个禁止标志，斜杠两端接到圆环）',
    weights: { [P]: 1 },
    draw(g) { const k = (RING - g.h) / Math.SQRT2; return [shell(g.ring(12, 12, RING), { n: 'ring', role: P }), line(g.seg(12 - k, 12 - k, 12 + k, 12 + k), { n: 'bar', role: P, on: 'ring' })]; },
    fx: { t: 'draw', on: ['bar'] }
  },
  checkbox: {
    label: '复选框', key: 'square',
    plan: '主体：对勾（与完成的对勾同形同大）；辅助：方框（与日历同框）',
    weights: { [P]: 0.22, [S]: 0.78 },
    draw(g) { return [shell(BOX(g), { n: 'box', role: S }), line(g.pl(checkIn(g)), { n: 'check', role: P, on: 'box' })]; },
    fx: { t: 'draw', on: ['check'] },
    swap: 'toggle'
  },
  toggle: {
    label: '切换开关', key: 'landscape', fit: 'x',
    plan: '主体：滑钮（圆环，位置表示开）；辅助：胶囊形外框。滑钮与外框右端同心，随字重缩小，留出间距',
    weights: { [P]: 0.25, [S]: 0.75 },
    draw(g) { return [shell(g.box(1, 4, 22, 16, 8), { n: 'track', role: S }), shell(g.ring(15, 12, 4 - (g.s - 2) * 0.5), { n: 'knob', role: P, on: 'track' })]; },
    // 切换: the knob slides to off and springs back on
    fx: { t: 'keys', on: ['knob'], x: [-6, -6, 0] },
    swap: 'checkbox'
  },
  menu: {
    label: '菜单', key: 'square', fit: 'x',
    plan: '主体：三条等长横线，行距与列表相同（7）',
    weights: { [P]: 1 },
    draw(g) { return [5, 12, 19].map((y, i) => line(g.span(2, y, 22, y), { n: `l${i}`, role: P })); },
    // 展开菜单: the outer lines part and come back
    fx: [{ t: 'keys', on: ['l0'], y: [-1.2, 0.2] }, { t: 'keys', on: ['l2'], y: [1.2, -0.2] }]
  },
  'more-horizontal': {
    label: '更多', key: 'square', fit: 'x',
    plan: '主体：三个实心圆点（圆点太小，画不出线框）',
    weights: { [P]: 1 },
    allow: { size: '一排三个圆点' },
    draw(g) { return [4, 12, 20].map((x, i) => solid(g.dot(x, 12, 1.25), { n: `d${i}`, role: P, vc: i })); },
    fx: { t: 'variable', on: ['d0', 'd1', 'd2'], mode: 'iterative' }
  },
  'more-vertical': {
    label: '更多操作', key: 'square', fit: 'y',
    plan: '主体：三个实心圆点，竖排',
    weights: { [P]: 1 },
    allow: { size: '一列三个圆点' },
    draw(g) { return [4, 12, 20].map((y, i) => solid(g.dot(12, y, 1.25), { n: `d${i}`, role: P, vc: i })); },
    fx: { t: 'variable', on: ['d0', 'd1', 'd2'], mode: 'iterative' }
  },
  maximize: {
    label: '全屏', key: 'square',
    light: [],
    plan: '主体：指向左上和右下的两个箭头（头部是贴着方框角的直角，45° 的箭头头部）',
    weights: { [P]: 1 },
    draw(g) {
      const { h } = g, a = 2 + h, b = 22 - h, L = 7;
      return [
        line(g.pl([[a + L, a], [a, a], [a, a + L]]) + g.seg(a, a, 10.25, 10.25), { n: 'tl', role: P }),
        line(g.pl([[b - L, b], [b, b], [b, b - L]]) + g.seg(b, b, 13.75, 13.75), { n: 'br', role: P })
      ];
    },
    fx: [{ t: 'keys', on: ['tl'], x: [-0.9, 0.2], y: [-0.9, 0.2] }, { t: 'keys', on: ['br'], x: [0.9, -0.2], y: [0.9, -0.2] }],
    swap: 'minimize'
  },
  minimize: {
    label: '退出全屏', key: 'square',
    light: [],
    plan: '主体：从两角指向中间的两个箭头（与全屏同样的头部）',
    weights: { [P]: 1 },
    draw(g) {
      const { h } = g, a = 2 + h, b = 22 - h, L = 7, p = 10, q = 14;
      return [
        line(g.pl([[p - L, p], [p, p], [p, p - L]]) + g.seg(p, p, a, a), { n: 'tl', role: P }),
        line(g.pl([[q + L, q], [q, q], [q, q + L]]) + g.seg(q, q, b, b), { n: 'br', role: P })
      ];
    },
    fx: [{ t: 'keys', on: ['tl'], x: [0.9, -0.2], y: [0.9, -0.2] }, { t: 'keys', on: ['br'], x: [-0.9, 0.2], y: [-0.9, 0.2] }],
    swap: 'maximize'
  },
  'zoom-in': {
    label: '放大', key: 'square',
    light: ['plus'],
    plan: '主体：镜片里的加号；辅助：放大镜（与搜索同形）。加号离镜片内缘 2，居中在镜片圆心 (11, 11)，落在整像素上',
    weights: { [P]: 0.2, [S]: 0.8 },
    draw(g) { const { c } = LENS, k = lensMark(g); return [...lens(g), line(g.seg(c, c - k, c, c + k) + g.seg(c - k, c, c + k, c), { n: 'plus', role: P, on: 'lens' })]; },
    // 放大: the whole magnifier grows, so the lens never grows into its handle
    fx: { t: 'keys', on: 'all', o: [12, 12], s: [1.08, 0.99] },
    swap: 'zoom-out'
  },
  'zoom-out': {
    label: '缩小', key: 'square',
    light: ['minus'],
    plan: '主体：镜片里的减号；辅助：放大镜（与搜索同形）',
    weights: { [P]: 0.12, [S]: 0.88 },
    draw(g) { const { c } = LENS, k = lensMark(g); return [...lens(g), line(g.seg(c - k, c, c + k, c), { n: 'minus', role: P, on: 'lens' })]; },
    fx: { t: 'keys', on: ['lens', 'minus'], o: [11, 11], s: [0.86, 1.02] },
    swap: 'zoom-in',
    allow: { primary: '镜片里只有一条短横线，墨量本来就少；层级仍是最高' }
  },
  loader: {
    label: '加载', key: 'circle',
    plan: '主体：八道放射短线（与晴的光芒同样的线头），依次点亮表示进行中',
    weights: { [P]: 1 },
    draw(g) {
      return Array.from({ length: 8 }, (_, i) => {
        const a = ((-90 + i * 45) * Math.PI) / 180, c = Math.cos(a), s0 = Math.sin(a);
        return line(g.span(12 + 4.75 * c, 12 + 4.75 * s0, 12 + RING * c, 12 + RING * s0), { n: `r${i}`, role: P, vc: i });
      });
    },
    fx: { t: 'variable', on: ['r0', 'r1', 'r2', 'r3', 'r4', 'r5', 'r6', 'r7'], mode: 'iterative', step: 90 }
  },
  command: {
    label: '命令键', key: 'square',
    plan: '主体：⌘ 符号（四条直线围成中间的方块，四角各一个四分之三圆的环），一笔画成',
    weights: { [P]: 1 },
    draw(g) {
      const a = 9, b = 15, r = (a - 2 - g.h) / 2, lo = a - r, hi = b + r, R = n(r);
      return [line(`M${b} ${n(lo)}V${n(hi)}A${R} ${R} 0 1 0 ${n(hi)} ${b}H${n(lo)}A${R} ${R} 0 1 0 ${a} ${n(hi)}V${n(lo)}A${R} ${R} 0 1 0 ${n(lo)} ${a}H${n(hi)}A${R} ${R} 0 1 0 ${b} ${n(lo)}`, { n: 'cmd', role: P })];
    },
    // 按下按键
    fx: { t: 'keys', on: 'all', o: [12, 12], s: [0.86], ms: 200 }
  },
  option: {
    nudge: [0, 1],
    label: 'Option 键', key: 'square',
    plan: '主体：⌥ 符号的折线（上横、斜线、下横）；辅助：右上的短横。上面两段横线，分量在上，整体下移 1',
    weights: { [P]: 0.8, [S]: 0.2 },
    draw(g) {
      const { h } = g, t = 3 + h, b = 23 - h;
      return [line(g.pl([[2 + h, t], [9, t], [15, b], [22 - h, b]]), { n: 'path', role: P }), line(g.span(14, t, 22, t), { n: 'bar', role: S })];
    },
    fx: { t: 'draw', on: ['path', 'bar'] }
  },
  cursor: {
    nudge: [0.6, 0.6],
    label: '指针', key: 'square',
    plan: '主体：箭头形指针（尖朝左上，尾部内凹）。分量在尖的一侧，整体向右下移 0.6',
    weights: { [P]: 1 },
    allow: { size: '指针是尖头的箭头，凸包是三角形，撑满方框也到不了 16' },
    draw(g) { return [shell(kite(g, [1.55 + g.h, 1.55 + g.h], 24 - g.s), { n: 'arrow', role: P })]; },
    // 指向: the pointer moves toward its tip and back
    fx: { t: 'keys', on: 'all', x: [-1.1, 0.3], y: [-1.1, 0.3] }
  },
  pointer: {
    label: '手型', key: 'live', fit: 'y',
    plan: '主体：手（竖起的食指、三个蜷起的手指、拇指和手掌，一个闭合形，手指都是 3 宽，蜷起的指节从左到右依次降低）；细节：手指之间的三道短线',
    weights: { [P]: 0.84, [D]: 0.16 },
    draw(g, ctx) {
      const H = hand(g, [9, 12, 15, 18, 21], [1, 6.25, 7.25, 8.25], 13, ctx?.variant === 'fill', FIST);
      return [shell(H.d, { n: 'hand', role: P }), (H.solid ? solid : line)(H.slits, { n: 'slits', role: D, on: 'hand' })];
    },
    // 点按: the finger taps down and comes back
    fx: { t: 'keys', on: 'all', o: [12, 22], s: [0.9], y: [0.4], ms: 200 }
  },
  'mouse-pointer-click': {
    label: '点击', key: 'live',
    nudge: [-0.35, -0.35],
    allow: { size: '指针是三角形，三道短线在尖外，凸包差一点到 16' },
    plan: '主体：指针（与指针同形，缩小，尖在左上）；辅助：尖外三道短线表示点击。分量在指针一侧，整体向左上移 0.35',
    weights: { [P]: 0.72, [S]: 0.28 },
    draw(g) {
      const T = 9, r0 = 4.75, r1 = T - 1 - g.h;
      const ray = (deg) => { const a = (deg * Math.PI) / 180, c = Math.cos(a), s0 = Math.sin(a); return g.seg(T + r0 * c, T + r0 * s0, T + r1 * c, T + r1 * s0); };
      return [shell(kite(g, [T + 0.25, T + 0.25], 17.1 - g.s), { n: 'arrow', role: P }), line(ray(-90) + ray(-135) + ray(180), { n: 'rays', role: S })];
    },
    // 点击: the pointer presses in and the rays flash out
    fx: [{ t: 'keys', on: ['arrow'], o: [11, 11], s: [0.88], ms: 180 }, { t: 'keys', on: ['rays'], o: [9, 9], s: [0.75, 1.08], ms: 260 }]
  },
  'hand-grab': {
    label: '抓取', key: 'live', fit: 'y',
    plan: '主体：张开的手（三个手指、拇指和手掌，一个闭合形）；细节：手指之间的两道短线（手指伸直，缝更长，占近两成）',
    weights: { [P]: 0.82, [D]: 0.18 },
    draw(g, ctx) {
      const H = hand(g, [8, 12, 16, 20], [3.2, 1, 3.2], 12.5, ctx?.variant === 'fill');
      return [shell(H.d, { n: 'hand', role: P }), (H.solid ? solid : line)(H.slits, { n: 'slits', role: D, on: 'hand' })];
    },
    // 抓取: the hand closes a little and lets go
    fx: { t: 'keys', on: 'all', o: [12, 22], sy: [0.86], sx: [0.95], ms: 220 }
  },
  'circle-dot': {
    label: '单选', key: 'circle',
    light: ['dot'],
    plan: '主体：选中点（实心，含义就是选中填满）；辅助：外圈。点随字重变大，离外圈至少 4',
    weights: { [P]: 0.2, [S]: 0.8 },
    draw(g, ctx) { return [shell(g.ring(12, 12, RING), { n: 'ring', role: S }), ...radio(g, ctx, 'ring')]; },
    // 选中: the dot shrinks and pops back in
    fx: { t: 'keys', on: ['dot', 'hole'], o: [12, 12], s: [0.35, 1.12], ms: 300 }
  },
  'circle-ellipsis': {
    label: '更多（圆形）', key: 'circle',
    plan: '主体：三个实心圆点（与更多同排）；辅助：外圈。圆点离外圈内缘至少 2、彼此至少 1.5，粗字重下不再变大',
    weights: { [P]: 0.17, [S]: 0.83 },
    draw(g, ctx) {
      const r = Math.min(g.dr, 1.6), sp0 = 5.1 - Math.max(0, g.s - 2) * 0.6;
      // fill: the dots are holes; one stroke of ink stays between them
      const sp = ctx?.variant === 'fill' ? Math.max(sp0, g.s + 2 * r) : sp0;
      return [shell(g.ring(12, 12, RING), { n: 'ring', role: S }), ...[-1, 0, 1].map((k, i) => solid(g.circ(12 + k * sp, 12, n(r)), { n: `d${i}`, role: P, on: 'ring', vc: i }))];
    },
    fx: { t: 'variable', on: ['d0', 'd1', 'd2'], mode: 'iterative' }
  },
  'plus-square': {
    label: '新增', key: 'square',
    plan: '主体：加号；辅助：方框（与复选框同框）。加号离方框内缘 2，比圆圈里的短一点',
    weights: { [P]: 0.21, [S]: 0.79 },
    draw(g) { return [shell(BOX(g), { n: 'box', role: S }), line(plusMark(g, plusSq(g)), { n: 'plus', role: P, on: 'box' })]; },
    fx: { t: 'rotate', on: ['plus'], deg: 90, o: [12, 12] }
  },
  'square-minus': {
    label: '移除（方形）', key: 'square',
    plan: '主体：减号（与新增的横线同长）；辅助：方框',
    weights: { [P]: 0.15, [S]: 0.85 },
    draw(g) { const k = plusSq(g); return [shell(BOX(g), { n: 'box', role: S }), line(g.seg(12 - k, 12, 12 + k, 12), { n: 'minus', role: P, on: 'box' })]; },
    fx: { t: 'draw', on: ['minus'] }
  },
  'square-x': {
    label: '关闭（方形）', key: 'square',
    plan: '主体：叉号（与关闭圆圈里的同大）；辅助：方框',
    weights: { [P]: 0.25, [S]: 0.75 },
    draw(g) { return [shell(BOX(g), { n: 'box', role: S }), line(xMark(g), { n: 'x', role: P, on: 'box' })]; },
    fx: { t: 'rotate', on: ['x'], deg: 90, o: [12, 12] }
  },
  'square-dot': {
    label: '选中（方形）', key: 'square',
    light: ['dot'],
    plan: '主体：选中点（与单选同大，实心）；辅助：方框',
    weights: { [P]: 0.2, [S]: 0.8 },
    draw(g, ctx) { return [shell(BOX(g), { n: 'box', role: S }), ...radio(g, ctx, 'box')]; },
    fx: { t: 'keys', on: ['dot', 'hole'], o: [12, 12], s: [0.35, 1.12], ms: 300 }
  },
  badge: {
    label: '认证', key: 'circle',
    plan: '主体：花边徽章（与认证徽章同形，八个圆角尖）',
    weights: { [P]: 1 },
    draw(g) { return [shell(seal(g), { n: 'seal', role: P })]; },
    // 徽章转过八分之一圈，正好转回原样
    fx: [{ t: 'rotate', on: 'all', deg: 45 }, { t: 'keys', on: 'all', o: [12, 12], s: [0.9, 1.04] }]
  },
  'badge-plus': {
    label: '添加徽章', key: 'circle',
    plan: '主体：加号（避开徽章的内角，比添加的加号短一点）；辅助：花边徽章',
    weights: { [P]: 0.25, [S]: 0.75 },
    draw(g) { return [shell(seal(g), { n: 'seal', role: S }), line(plusMark(g, sealK(g)), { n: 'plus', role: P, on: 'seal' })]; },
    fx: [{ t: 'rotate', on: ['seal'], deg: 45 }, { t: 'rotate', on: ['plus'], deg: 90, o: [12, 12] }]
  },
  'badge-minus': {
    label: '移除徽章', key: 'circle',
    plan: '主体：减号（与添加徽章的横线同长）；辅助：花边徽章',
    weights: { [P]: 0.16, [S]: 0.84 },
    draw(g) { const k = sealK(g); return [shell(seal(g), { n: 'seal', role: S }), line(g.seg(12 - k, 12, 12 + k, 12), { n: 'minus', role: P, on: 'seal' })]; },
    fx: [{ t: 'rotate', on: ['seal'], deg: 45 }, { t: 'draw', on: ['minus'] }]
  },
  'badge-info': {
    label: '徽章信息', key: 'circle',
    plan: '主体：字母 i（与信息同形，避开徽章的内角，比信息的矮一点）；辅助：花边徽章',
    weights: { [P]: 0.15, [S]: 0.85 },
    allow: { primary: '徽章的内角收进来，i 只能这么大，约占一成半；层级仍是最高' },
    draw(g, ctx) { return [shell(seal(g), { n: 'seal', role: S }), ...infoMark(g, ctx, 'seal')]; },
    fx: [{ t: 'rotate', on: ['seal'], deg: 45 }, { t: 'bounce', on: ['dot', 'stem'], by: true, amp: 1.1, o: [12, 17.5] }]
  },
  'octagon-alert': {
    label: '错误', key: 'circle',
    plan: '主体：感叹号（与提醒同形）；辅助：八边形（与八边形同形，像停止标志）',
    weights: { [P]: 0.17, [S]: 0.83 },
    draw(g, ctx) { return reshell(SET['circle-alert'].draw(g, ctx), octagon(g), 'oct'); },
    fx: { t: 'shake', on: ['stem', 'dot'], x: 0.8 }
  },
  'octagon-x': {
    label: '停止', key: 'circle',
    plan: '主体：叉号（与关闭的叉号同大）；辅助：八边形',
    weights: { [P]: 0.27, [S]: 0.73 },
    draw(g) { return [shell(octagon(g), { n: 'oct', role: S }), line(xMark(g), { n: 'x', role: P, on: 'oct' })]; },
    fx: { t: 'rotate', on: ['x'], deg: 90, o: [12, 12] }
  },
  'octagon-minus': {
    label: '禁止通行', key: 'circle',
    plan: '主体：减号（与移除的减号同长）；辅助：八边形',
    weights: { [P]: 0.16, [S]: 0.84 },
    draw(g) { const k = plusK(g); return [shell(octagon(g), { n: 'oct', role: S }), line(g.seg(12 - k, 12, 12 + k, 12), { n: 'minus', role: P, on: 'oct' })]; },
    fx: { t: 'draw', on: ['minus'] }
  },
  'octagon-pause': {
    label: '暂停标志', key: 'circle',
    plan: '主体：两根暂停竖条（线条，与圆形暂停的竖条同高，间隔 2）；辅助：八边形',
    weights: { [P]: 0.22, [S]: 0.78 },
    draw(g, ctx) {
      // fill: the bars move apart so a stroke of octagon stays between their holes
      const d = ctx?.variant === 'fill' ? Math.max(2, g.s) : 2;
      return [shell(octagon(g), { n: 'oct', role: S }), line(g.seg(12 - d, 8, 12 - d, 16), { n: 'p1', role: P, on: 'oct' }), line(g.seg(12 + d, 8, 12 + d, 16), { n: 'p2', role: P, on: 'oct' })];
    },
    // 暂停: the two bars press down in turn, as circle-pause
    fx: { t: 'keys', on: [['p1'], ['p2']], by: true, sy: [0.8], o: [12, 12], ms: 420 }
  },

  'toggle-left': {
    label: '开关（关）', key: 'landscape', fit: 'x',
    plan: '主体：滑钮（圆环，在左表示关）；辅助：胶囊形外框。与切换开关同形，滑钮在左端',
    weights: { [P]: 0.25, [S]: 0.75 },
    draw(g) { return [shell(g.box(1, 4, 22, 16, 8), { n: 'track', role: S }), shell(g.ring(9, 12, 4 - (g.s - 2) * 0.5), { n: 'knob', role: P, on: 'track' })]; },
    // 打开: the knob slides to on and springs back off
    fx: { t: 'keys', on: ['knob'], x: [6, 6, 0] },
    swap: 'toggle'
  },
  'loader-circle': {
    label: '加载中', key: 'circle',
    plan: '主体：缺一段的圆弧（与圆形同大，缺口 60° 在右上），转动表示进行中',
    weights: { [P]: 1 },
    draw(g) { return [line(g.arc(12, 12, RING - g.h, -15, 285), { n: 'arc', role: P })]; },
    fx: { t: 'rotate', on: 'all', deg: 360, o: [12, 12] }
  },
  'check-check': {
    label: '已读', key: 'square', fit: 'x',
    light: [],
    plan: '主体：两个并排的对勾（与对勾同形）。后一个的短边收短，离前一个的长边留出间距',
    weights: { [P]: 1 },
    allow: { size: '两个对勾是两笔折线，排成一行，凸包本来就扁' },
    draw(g) {
      const { h } = g, k = 1.15, B1 = [2 + h + 3.3 * k, 16], C1 = [B1[0] + 6.1 * k, B1[1] - 6.7 * k];
      const dx = 22 - h - C1[0], B2 = [B1[0] + dx, B1[1]];
      // the second check's short arm stops a stroke and a clear gap from the first one's long arm
      const nx = 6.7 / Math.hypot(6.1, 6.7), t = Math.max(0, (dx * nx - g.s - g.clear) / (nx + 6.1 / Math.hypot(6.1, 6.7)));
      return [
        line(g.pl([[B1[0] - 3.3 * k, B1[1] - 3.3 * k], B1, C1]), { n: 'c1', role: P }),
        line(g.pl([[B2[0] - t, B2[1] - t], B2, [C1[0] + dx, C1[1]]]), { n: 'c2', role: P })
      ];
    },
    fx: { t: 'draw', on: ['c1', 'c2'], stagger: 140 }
  },
  'search-check': {
    label: '搜索完成', key: 'square',
    light: ['check'],
    plan: '主体：镜片里的对勾（与完成的对勾同形，缩小）；辅助：放大镜（与搜索同形）',
    weights: { [P]: 0.13, [S]: 0.87 },
    allow: { primary: '镜片里放不下大的对勾，墨量本来就少；层级仍是最高' },
    draw(g) {
      const { c } = LENS, f = (lensMark(g) - 0.35) / 5.26;
      return [...lens(g), line(g.pl(CHECK.map(([x, y]) => [c + (x - 12) * f, c + 0.3 + (y - 12.2) * f])), { n: 'check', role: P, on: 'lens' })];
    },
    fx: [{ t: 'orbit', on: ['lens', 'handle', 'check'], R: 0.9 }, { t: 'draw', on: ['check'] }]
  },
  'search-x': {
    label: '清除搜索', key: 'square',
    light: ['x'],
    plan: '主体：镜片里的叉号；辅助：放大镜（与搜索同形）',
    weights: { [P]: 0.22, [S]: 0.78 },
    draw(g) {
      const { c } = LENS, k = lensMark(g) / Math.SQRT2;
      return [...lens(g), line(g.seg(c - k, c - k, c + k, c + k) + g.seg(c + k, c - k, c - k, c + k), { n: 'x', role: P, on: 'lens' })];
    },
    fx: { t: 'rotate', on: ['x'], deg: 90, o: [11, 11] }
  },
  'search-slash': {
    label: '无搜索结果', key: 'square',
    light: ['bar'],
    plan: '主体：镜片里的斜杠（与手柄垂直）；辅助：放大镜（与搜索同形）',
    weights: { [P]: 0.1, [S]: 0.9 },
    allow: { primary: '镜片里只有一条短斜线，墨量本来就少；层级仍是最高' },
    draw(g) {
      const { c } = LENS, k = lensMark(g) / Math.SQRT2;
      return [...lens(g), line(g.seg(c + k, c - k, c - k, c + k), { n: 'bar', role: P, on: 'lens' })];
    },
    fx: [{ t: 'orbit', on: ['lens', 'handle'], R: 0.9 }, { t: 'draw', on: ['bar'] }]
  },
  funnel: {
    nudge: [0, 1],
    label: '漏斗筛选', key: 'square',
    plan: '主体：漏斗（上宽下窄的斗和竖直的颈，一个闭合形）。斗口与方形参考线同宽，颈宽 6。斗口宽，分量在上，整体下移 1',
    weights: { [P]: 1 },
    draw(g) {
      const { h } = g, t = 3 + h, b = 23 - h, neck = 12, xn = 15 - h, r = 1.5;
      // the mouth's sharp corners are drawn out sideways until their rounding reaches the keyline
      let x1 = 22 - h;
      for (let i = 0; i < 8; i++) x1 = 22 - h + r * (1 / Math.tan(Math.atan2(neck - t, x1 - xn) / 2) - 1);
      return [shell(g.polygon([[24 - x1, t], [x1, t], [xn, neck], [xn, b], [24 - xn, b], [24 - xn, neck]], [r, r, 0, 1, 1, 0]), { n: 'funnel', role: P })];
    },
    // 筛选: the funnel's mouth narrows and opens again
    fx: { t: 'keys', on: 'all', o: [12, 12], sx: [0.86, 1.03], ms: 260 }
  },
  'sliders-vertical': {
    label: '竖向调节', key: 'square',
    plan: '主体：两个滑钮；辅助：两条竖向滑轨（被滑钮切开）。调节转 90°',
    weights: { [P]: 0.7, [S]: 0.3 },
    draw(g) {
      return [
        line(g.span(6, 2, 6, 22), { n: 't1', role: S }),
        line(g.span(18, 2, 18, 22), { n: 't2', role: S }),
        shell(g.ring(6, 7.5, 4), { n: 'k1', role: P, occ: true }),
        shell(g.ring(18, 16.5, 4), { n: 'k2', role: P, occ: true })
      ];
    },
    fx: [{ t: 'keys', on: ['k1'], y: [8.5, 8.5, 0] }, { t: 'keys', on: ['k2'], y: [-8.5, -8.5, 0] }]
  },
  crosshair: {
    label: '十字准星', key: 'circle',
    plan: '主体：圆环（与圆形同大，线条，不是面）；辅助：从圆环向内的四道短线',
    weights: { [P]: 0.67, [S]: 0.33 },
    draw(g) {
      const { h } = g, a = 12 - RING + h, b = 8;
      return [
        line(g.ring(12, 12, RING), { n: 'ring', role: P }),
        line(g.seg(12, a, 12, b) + g.seg(12, 24 - a, 12, 24 - b) + g.seg(a, 12, b, 12) + g.seg(24 - a, 12, 24 - b, 12), { n: 'ticks', role: S })
      ];
    },
    // 瞄准: the ring closes in, then turns a quarter (landing on itself)
    fx: [{ t: 'keys', on: 'all', o: [12, 12], s: [0.86, 1.03], ms: 360 }, { t: 'rotate', on: 'all', deg: 90 }]
  },
  'eye-closed': {
    label: '闭眼', key: 'landscape', fit: 'x',
    light: [], // one object (GUIDE.md §4.2): lid and lashes keep one tone
    plan: '主体：闭上的眼睑（与眼睛的眼眶同半径的一段弧）；辅助：向外的四根睫毛（与眼睑相连）。四根睫毛加起来和眼睑差不多长，各占约一半',
    weights: { [P]: 0.52, [S]: 0.48 },
    draw(g) {
      const { h } = g, ch = 22 - g.s, sag = 9.5 - h, R = (ch * ch / 4 + sag * sag) / (2 * sag), top = 6.5, cy = top + sag - R;
      const lash = (deg) => { const a = (deg * Math.PI) / 180; return g.seg(12 + R * Math.sin(a), cy + R * Math.cos(a), 12 + (R + 3.5) * Math.sin(a), cy + (R + 3.5) * Math.cos(a)); };
      return [
        line(`M${n(1 + h)} ${top}A${n(R)} ${n(R)} 0 0 0 ${n(23 - h)} ${top}`, { n: 'lid', role: P }),
        line(lash(-45) + lash(-15) + lash(15) + lash(45), { n: 'lashes', role: S })
      ];
    },
    // 闭眼: the lid squeezes shut a little tighter and relaxes
    fx: { t: 'keys', on: 'all', o: [12, 6.5], sy: [0.7, 1.04], ms: 260 },
    swap: 'eye'
  },
  'flag-triangle': {
    anchor: 'base',
    label: '三角旗', key: 'square',
    plan: '主体：三角形旗面（尖角朝右）；辅助：旗杆（一条线）。三角形的分量靠近旗杆，旗杆放在 6，尖角到 22，按光学中心左右摆放。旗杆只是一条线，占一成半',
    weights: { [P]: 0.84, [S]: 0.16 },
    draw(g) {
      const { h } = g, top = 2 + h, bot = 16 - h, tip = 22 - h;
      return [line(g.span(6, 2, 6, 22), { n: 'pole', role: S }), shell(g.polygon([[6, top], [tip, (top + bot) / 2], [6, bot]], [0.75, 1.5, 0.75]), { n: 'cloth', role: P })];
    },
    fx: { t: 'keys', on: ['cloth'], o: [6, 9], sx: [0.84, 1.05, 0.96] },
    allow: { keyline: '旗杆立在左侧 6 处，三角旗面向右展开', size: '三角旗只有一面三角形和一根杆，凸包本来就窄' }
  },
  sparkle: {
    label: '闪光', key: 'live',
    plan: '主体：四角星（与智能生成的大星同形，放大到可用区域）',
    weights: { [P]: 1 },
    draw(g) { return [shell(sparkle(g, 12, 12, 11), { n: 'spark', role: P })]; },
    // 闪光: the star turns a quarter (landing on itself) as it pops
    fx: [{ t: 'rotate', on: 'all', deg: 90 }, { t: 'keys', on: 'all', o: [12, 12], s: [0.82, 1.06] }]
  },
  'hand-tap': {
    label: '轻点', key: 'live', fit: 'y',
    plan: '主体：竖起食指的手（与手型同形，食指矮一点）；辅助：指尖上方的一道弧，与指尖同心，表示点按；细节：手指之间的三道短线',
    weights: { [P]: 0.72, [S]: 0.16, [D]: 0.12 },
    draw(g, ctx) {
      // the ripple keeps its gap to the fingertip and its top on the top margin
      const r = 2 + g.s + g.clear, cy = 1 + g.h + r;
      const H = hand(g, [9, 12, 15, 18, 21], [cy - g.h - 1.5, 7.75, 8.75, 9.75], 14, ctx?.variant === 'fill', FIST);
      return [
        shell(H.d, { n: 'hand', role: P }), (H.solid ? solid : line)(H.slits, { n: 'slits', role: D, on: 'hand' }),
        line(g.arc(10.5, cy, r, 215, 325), { n: 'ripple', role: S })
      ];
    },
    // 轻点: the finger taps down and the ripple spreads
    fx: [{ t: 'keys', on: ['hand', 'slits'], o: [12, 22], s: [0.92], y: [0.4], ms: 200 }, { t: 'keys', on: ['ripple'], o: [10.5, 7.5], s: [0.8, 1.12], a: [0.4, 1], ms: 320 }]
  },
  'bookmark-plus': {
    label: '添加书签', key: 'portrait', fit: 'y',
    plan: '主体：书签带里的加号；辅助：书签（与书签同形）。符号放在缺口以上的带子中间，离两边内缘 2',
    weights: { [P]: 0.18, [S]: 0.82 },
    draw(g) { return [...BOOKMARK.draw(g).map((l) => ({ ...l, role: S })), line(g.seg(12, RIB - ribbonK(g), 12, RIB + ribbonK(g)) + g.seg(12 - ribbonK(g), RIB, 12 + ribbonK(g), RIB), { n: 'plus', role: P, on: 'bookmark' })]; },
    fx: { t: 'rotate', on: ['plus'], deg: 90, o: [12, RIB] }
  },
  'bookmark-minus': {
    label: '移除书签', key: 'portrait', fit: 'y',
    plan: '主体：书签带里的减号（与添加书签的横线同长）；辅助：书签',
    weights: { [P]: 0.1, [S]: 0.9 },
    draw(g) { const k = ribbonK(g); return [...BOOKMARK.draw(g).map((l) => ({ ...l, role: S })), line(g.seg(12 - k, RIB, 12 + k, RIB), { n: 'minus', role: P, on: 'bookmark' })]; },
    fx: { t: 'draw', on: ['minus'] },
    allow: { primary: '书签带窄，减号只能这么长，墨量本来就少；层级仍是最高' }
  },
  'bookmark-check': {
    label: '已加书签', key: 'portrait', fit: 'y',
    plan: '主体：书签带里的对勾（与完成的对勾同形，缩小）；辅助：书签',
    weights: { [P]: 0.14, [S]: 0.86 },
    draw(g) {
      const f = (2 * (8 - g.s - counterOf(g.s)) - g.s) / 9.59;
      return [...BOOKMARK.draw(g).map((l) => ({ ...l, role: S })), line(g.pl(CHECK.map(([x, y]) => [12 + (x - 12) * f, RIB + 0.3 + (y - 12.355) * f])), { n: 'check', role: P, on: 'bookmark' })];
    },
    fx: { t: 'draw', on: ['check'] },
    allow: { primary: '书签带窄，对勾只能这么大，墨量本来就少；层级仍是最高' }
  },
  'bookmark-x': {
    label: '删除书签', key: 'portrait', fit: 'y',
    plan: '主体：书签带里的叉号；辅助：书签',
    weights: { [P]: 0.15, [S]: 0.85 },
    draw(g) { const k = ribbonK(g) * 0.85; return [...BOOKMARK.draw(g).map((l) => ({ ...l, role: S })), line(g.seg(12 - k, RIB - k, 12 + k, RIB + k) + g.seg(12 + k, RIB - k, 12 - k, RIB + k), { n: 'x', role: P, on: 'bookmark' })]; },
    fx: { t: 'rotate', on: ['x'], deg: 90, o: [12, RIB] }
  },
  'circle-slash': {
    label: '无', key: 'circle',
    plan: '主体：从左下到右上的短斜线（不碰外圈，与禁止的斜杠方向相反）；辅助：外圈',
    weights: { [P]: 0.17, [S]: 0.83 },
    draw(g) { const k = plusK(g) / Math.SQRT2; return [shell(g.ring(12, 12, RING), { n: 'ring', role: S }), line(g.seg(12 - k, 12 + k, 12 + k, 12 - k), { n: 'bar', role: P, on: 'ring' })]; },
    fx: { t: 'draw', on: ['bar'] }
  },
  appearance: {
    label: '外观', key: 'circle',
    light: [], // one sign: the dark half is the meaning, not an inner detail
    plan: '主体：中间的分界线和左半边的三道横线（深色模式和浅色模式各占一半，横线代表深色的一半，保持线性）；辅助：外圈。面性中左半边实心、右半边镂空',
    weights: { [P]: 0.48, [S]: 0.52 },
    draw(g, ctx) {
      const r = RING - g.h, ri = RING - g.s;
      if (ctx?.variant === 'fill') return [shell(g.ring(12, 12, RING), { n: 'ring', role: S }), solid(`M12 ${n(12 - ri)}A${n(ri)} ${n(ri)} 0 0 1 12 ${n(12 + ri)}Z`, { n: 'half', role: P, on: 'ring' })];
      // the dark half as hatching: the divider and three lines on whole pixels, each running from
      // the divider to the ring
      const edge = (y) => 12 - Math.sqrt(r * r - (y - 12) ** 2);
      const hatch = [8, 12, 16].map((y) => g.seg(edge(y), y, 12, y)).join('');
      return [shell(g.ring(12, 12, RING), { n: 'ring', role: S }), line(g.seg(12, 12 - r, 12, 12 + r) + hatch, { n: 'half', role: P })];
    },
    // 切换外观: the disc turns a full turn, dark and light trading sides on the way
    fx: { t: 'rotate', on: 'all', deg: 360 }
  },
  delete: {
    label: '删除键', key: 'landscape', fit: 'x',
    plan: '主体：键里的叉号；辅助：向左的键形（左端是尖角，与 ⌫ 相同）。叉号放在尖角以右的方形部分中间',
    weights: { [P]: 0.22, [S]: 0.78 },
    draw(g) {
      const { h } = g, t = 4 + h, b = 20 - h, xr = 23 - h, xs = 8, cx = 14.75, k = 8 - g.s - g.h - counterOf(g.s);
      // the sharp left point is drawn out until its rounded outline reaches x 1
      const key = (tip) => g.polygon([[tip, 12], [xs, t], [xr, t], [xr, b], [xs, b]], [1.2, 1, 4 - h, 4 - h, 1]);
      let tip = 1;
      for (let i = 0; i < 6; i++) tip += 1 - (least(key(tip), 0) - h);
      return [
        shell(key(tip), { n: 'key', role: S }),
        line(g.seg(cx - k, 12 - k, cx + k, 12 + k) + g.seg(cx + k, 12 - k, cx - k, 12 + k), { n: 'x', role: P, on: 'key' })
      ];
    },
    // 退格: the key pushes left and the x turns
    fx: [{ t: 'keys', on: 'all', x: [-0.8, 0.2], ms: 220 }, { t: 'rotate', on: ['x'], deg: 90, o: [14.75, 12] }]
  },
  'circle-dot-dashed': {
    label: '进行中', key: 'circle',
    light: ['dot'],
    plan: '主体：选中点（与单选同大）；辅助：虚线圆（与虚线圆同形），表示还没完成',
    weights: { [P]: 0.22, [S]: 0.78 },
    draw(g) { return [...SHAPES['circle-dashed'].draw(g).map((l) => ({ ...l, n: 'ring', role: S })), ...radio(g)]; },
    area: (g) => [{ n: 'ring', d: g.circ(12, 12, 10.75 - g.h) }],
    fx: [{ t: 'rotate', on: ['ring'], deg: 45 }, { t: 'keys', on: ['dot'], o: [12, 12], s: [0.35, 1.12], ms: 300 }]
  },
  'square-slash': {
    label: '无（方形）', key: 'square',
    plan: '主体：从左下到右上的短斜线（与无的斜线同长）；辅助：方框',
    weights: { [P]: 0.16, [S]: 0.84 },
    draw(g) { const k = plusK(g) / Math.SQRT2; return [shell(BOX(g), { n: 'box', role: S }), line(g.seg(12 - k, 12 + k, 12 + k, 12 - k), { n: 'bar', role: P, on: 'box' })]; },
    fx: { t: 'draw', on: ['bar'] }
  },
  'diamond-plus': {
    label: '添加（菱形）', key: 'live',
    plan: '主体：加号（臂指向四个尖角，与添加的加号同大，粗字重下为避开菱形的边收短）；辅助：菱形（与菱形同形）',
    weights: { [P]: 0.24, [S]: 0.76 },
    draw(g) { return [shell(DIAMOND(g), { n: 'dia', role: S }), line(plusMark(g, Math.min(plusK(g), diaIn(g, g.h))), { n: 'plus', role: P, on: 'dia' })]; },
    fx: { t: 'rotate', on: ['plus'], deg: 90, o: [12, 12] }
  },
  'diamond-minus': {
    label: '移除（菱形）', key: 'live',
    plan: '主体：减号（与移除的减号同长）；辅助：菱形',
    weights: { [P]: 0.15, [S]: 0.85 },
    draw(g) { const k = Math.min(plusK(g), diaIn(g, g.h)); return [shell(DIAMOND(g), { n: 'dia', role: S }), line(g.seg(12 - k, 12, 12 + k, 12), { n: 'minus', role: P, on: 'dia' })]; },
    fx: { t: 'draw', on: ['minus'] }
  },
  'diamond-alert': {
    label: '提醒（菱形）', key: 'live',
    plan: '主体：感叹号（与提醒同形，上下收进菱形的尖角里，比提醒的短一点）；辅助：菱形',
    weights: { [P]: 0.16, [S]: 0.84 },
    draw(g, ctx) {
      // the stem's top and the dot reach as far into the upper and lower points as the counter
      // allows; in the fill the two holes keep a stroke of ink between them
      const d = g.s - 2, r = g.dr * (1 - d * 0.27), y0 = 12 - diaIn(g, g.h), cy = 12 + diaIn(g, r);
      const y1 = cy - r - (ctx?.variant === 'fill' ? Math.max(g.clear, g.s) : g.clear) - g.h;
      return [
        shell(DIAMOND(g), { n: 'dia', role: S }),
        line(g.seg(12, y0, 12, y1), { n: 'stem', role: P, on: 'dia' }),
        solid(g.circ(12, cy, n(r)), { n: 'dot', role: P, on: 'dia' })
      ];
    },
    fx: { t: 'shake', on: ['stem', 'dot'], x: 0.8 }
  }
};

// Variants made by rule (GUIDE.md §4.4): slashes of the bases above and in this file.
Object.assign(SET, {
  'bookmark-off': off({ ...slash(BOOKMARK, { label: '书签关闭' }), allow: SLASHED }, 'bookmark', { t: 'keys', on: ['bookmark'], o: [12, 1], sy: [0.82], ms: 260 }),
  'flag-off': off({ ...slash(FLAG, { label: '取消标记' }), allow: { ...FLAG.allow, ...SLASHED } }, 'flag', { t: 'keys', on: ['cloth'], o: [4, 8.5], sx: [0.72], ms: 260 }),
  'star-off': off({ ...slash(STAR, { label: '取消收藏' }), allow: SLASHED }, 'star', { t: 'keys', on: ['star'], o: [12, 12.3], s: [0.86], ms: 240 }),
  'star-circle': { ...enclose(STAR, 'circle', { label: '收藏（圆形）', k: 0.56 }), swap: undefined, enter: undefined, fx: [{ t: 'rotate', on: ['star'], deg: 72, o: [12, 12.17] }, { t: 'keys', on: ['star'], o: [12, 12.17], s: [0.84, 1.08] }] },
  'pin-off': off({ ...slash(SET.pin, { label: '取消固定' }), allow: SLASHED }, 'pin', { t: 'keys', on: ['head', 'needle'], y: [-1], ms: 260 })
});

// Signs and symbols.
Object.assign(SET, {
  asterisk: {
    label: '星号', key: 'square', fit: 'y',
    plan: '主体：星号（三条过中心的线，六个臂等长，相隔 60°），竖臂撑满方形参考线的高度',
    weights: { [P]: 1 },
    draw(g) {
      const k = 10 - g.h, arm = (deg) => { const a = (deg * Math.PI) / 180, c = k * Math.cos(a), s0 = k * Math.sin(a); return g.seg(12 - c, 12 - s0, 12 + c, 12 + s0); };
      return [line(arm(90) + arm(30) + arm(150), { n: 'star', role: P })];
    },
    // The asterisk spins a sixth of a turn and lands on itself.
    fx: { t: 'rotate', on: 'all', deg: 60 }
  },
  'question-mark': {
    label: '问号', key: 'portrait', fit: 'y',
    nudge: [0, 0.4],
    plan: '主体：问号（四分之三圆的钩、短竖和点，与帮助里的问号同形，放大到纵向参考线的高度）。钩在上、分量偏上，整体下移 0.4',
    weights: { [P]: 1 },
    allow: { size: '问号是窄的字符，宽度只有高度的一半多' },
    draw(g) {
      // the mark runs from the top of the hook at 1.8 down to its dot at 23
      const { h } = g, rh = 4.75, hy = 1.8 + h + rh, r = n(g.dr * 1.15), cy = 23 - r, end = cy - r - g.clear - h - 0.5;
      return [line(g.arc(12, hy, rh, 195, 450) + `V${n(end)}`, { n: 'hook', role: P }), solid(g.circ(12, cy, r), { n: 'dot', role: P })];
    },
    // The question mark tilts on its dot, as if puzzled, and rights itself.
    fx: { t: 'wiggle', on: 'all', o: [12, 20.5], deg: 12, hz: 2.4 }
  },
  'exclamation-mark': {
    label: '感叹号', key: 'portrait', fit: 'y',
    plan: '主体：感叹号（竖和点，与提醒里的感叹号同形，放大到纵向参考线的高度）',
    weights: { [P]: 1 },
    allow: { size: '感叹号是一条竖线和一个点' },
    draw(g) {
      const r = n(g.dr * 1.15), cy = 23 - r, end = cy - r - g.clear - g.h - 0.5;
      return [line(g.seg(12, 1 + g.h, 12, end), { n: 'stem', role: P }), solid(g.circ(12, cy, r), { n: 'dot', role: P })];
    },
    // The mark shakes for attention, as the alert signs do.
    fx: { t: 'shake', on: 'all', x: 0.8 }
  },
  equal: {
    label: '等号', key: 'live', fit: 'x',
    plan: '主体：两条等长横线（与减号同长），相距 8',
    weights: { [P]: 1 },
    allow: { size: '等号是两条横线，凸包本来就扁' },
    draw(g) { return [line(g.span(1, 8, 23, 8), { n: 'l0', role: P }), line(g.span(1, 16, 23, 16), { n: 'l1', role: P })]; },
    // The two strokes are written one after the other.
    fx: { t: 'draw', on: ['l0', 'l1'] }
  },
  'equal-not': {
    label: '不等号', key: 'live',
    light: [], // one sign
    plan: '主体：等号（与等号同形）和从左下到右上穿过它的斜线',
    weights: { [P]: 1 },
    draw(g) {
      return [line(g.span(1, 8, 23, 8), { n: 'l0', role: P }), line(g.span(1, 16, 23, 16), { n: 'l1', role: P }), line(g.span(7, 22.85, 17, 1.15), { n: 'bar', role: P })];
    },
    // The bar is struck through the equal sign.
    fx: { t: 'draw', on: ['bar'] }
  },
  divide: {
    label: '除号', key: 'live',
    light: [], // one sign
    plan: '主体：横线（与减号同长）和上下两个实心圆点（太小，画不出线框）',
    weights: { [P]: 1 },
    draw(g) {
      const r = n(g.dr * 1.25);
      return [line(g.span(1, 12, 23, 12), { n: 'bar', role: P }), solid(g.circ(12, 1 + r, r), { n: 'd0', role: P }), solid(g.circ(12, 23 - r, r), { n: 'd1', role: P })];
    },
    // The dots move apart from the line, the way a whole is divided, and come back.
    fx: [{ t: 'keys', on: ['d0'], y: [-0.9, 0] }, { t: 'keys', on: ['d1'], y: [0.9, 0] }]
  },
  ampersand: {
    label: '和号', key: 'portrait', fit: 'y',
    nudge: [0.45, -0.2],
    plan: '主体：& 符号，一笔写成（右臂、下方的碗、上方的小圈和右下的腿）。碗在左下，分量偏左下，整体向右上移',
    weights: { [P]: 1 },
    draw(g) { return [line(ampersand((21.45 - g.s) / 16, [0.45, -0.2]), { n: 'amp', role: P })]; },
    // The sign is written in one stroke.
    fx: { t: 'draw', on: ['amp'] }
  },
  contrast: {
    label: '对比度', key: 'circle',
    plan: '主体：右半边的半圆（一亮一暗各占一半，表示对比度）；辅助：外圈。半圆离外圈内缘 2',
    weights: { [P]: 0.32, [S]: 0.68 },
    draw(g) {
      const r = n(RING - g.s - counterOf(g.s) - g.h);
      return [shell(g.ring(12, 12, RING), { n: 'ring', role: S }), shell(`M12 ${n(12 - r)}A${r} ${r} 0 0 1 12 ${n(12 + r)}Z`, { n: 'half', role: P, on: 'ring' })];
    },
    // The light half turns a full turn about the centre, trading sides with the dark on the way.
    fx: { t: 'rotate', on: ['half'], deg: 360, o: [12, 12] }
  },
  blend: {
    label: '混合', key: 'live',
    light: [],
    plan: '主体：左上和右下两个相交的圆（直径 15，圆心相距 7√2），线性中两个圆都完整，相交处互相透出；面性中右下的圆在前，左上的圆只剩月牙，与它隔开一道间隙',
    weights: { [P]: 1 },
    draw(g, ctx) {
      const b = shell(g.ring(15.5, 15.5, 7.5), { n: 'b', role: P });
      if (ctx?.variant !== 'fill') return [shell(g.ring(8.5, 8.5, 7.5), { n: 'a', role: P }), b];
      // fill: the back circle is the crescent left beside the front one's clear band; its tips are
      // corners of its centre line, so the ink there keeps a stroke's width
      const ra = 7.5 - g.h, rb = 7.5 + g.g + g.h, [p, q] = crossings([8.5, 8.5, ra], [15.5, 15.5, rb]);
      return [shell(`M${n(p[0])} ${n(p[1])}A${n(ra)} ${n(ra)} 0 1 0 ${n(q[0])} ${n(q[1])}A${n(rb)} ${n(rb)} 0 0 1 ${n(p[0])} ${n(p[1])}Z`, { n: 'a', role: P }), b];
    },
    // The two colours flow into each other: the circles drift together and part again.
    fx: [{ t: 'keys', on: ['a'], x: [1.1, 0], y: [1.1, 0] }, { t: 'keys', on: ['b'], x: [-1.1, 0], y: [-1.1, 0] }]
  },
  'loader-pinwheel': {
    label: '风车加载', key: 'circle',
    light: ['blades'],
    plan: '主体：三片风车叶（三条过中心的 S 形，每条是两个半圆，相隔 60°）；辅助：外圈（线条，不是面）',
    weights: { [P]: 0.76, [S]: 0.24 },
    draw(g) {
      const R = RING - g.h;
      return [line(g.ring(12, 12, RING), { n: 'ring', role: S }), line(blade(g, 0, R) + blade(g, 60, R) + blade(g, 120, R), { n: 'blades', role: P })];
    },
    // The pinwheel spins a full turn about its hub.
    fx: { t: 'rotate', on: ['blades'], deg: 360, o: [12, 12] }
  },
  scaling: {
    label: '缩放', key: 'square',
    light: ['box', 'arrow'],
    plan: '主体：左下的小方块（8，被缩放的对象）和从它右上角斜向伸到外框右上角的箭头；辅助：右上角开口的外框（箭头头部放在开口里）',
    weights: { [P]: 0.42, [S]: 0.58 },
    draw(g) {
      const { h } = g, c = 5 - h, x0 = 2 + h, x1 = 22 - h, y0 = 2 + h, y1 = 22 - h, L = 4.5;
      return [
        line(`M12 ${n(y0)}H${n(x0 + c)}A${n(c)} ${n(c)} 0 0 0 ${n(x0)} ${n(y0 + c)}V${n(y1 - c)}A${n(c)} ${n(c)} 0 0 0 ${n(x0 + c)} ${n(y1)}H${n(x1 - c)}A${n(c)} ${n(c)} 0 0 0 ${n(x1)} ${n(y1 - c)}V12`, { n: 'frame', role: S }),
        shell(g.box(6, 10, 8, 8, 2), { n: 'box', role: P }),
        line(g.seg(15.5, 8.5, x1, y0) + g.pl([[x1 - L, y0], [x1, y0], [x1, y0 + L]]), { n: 'arrow', role: P })
      ];
    },
    area: (g) => [{ n: 'frame', d: BOX(g) }],
    // The box grows from its far corner toward the arrow, the arrow pulls on toward the corner, and
    // both settle: a box being scaled up. The box is reshaped, so its stroke keeps its width.
    fx: [{ t: 'keys', on: ['box'], o: [6, 18], gx: [1.32, 0.98], gy: [1.32, 0.98], ms: 320 }, { t: 'keys', on: ['arrow'], x: [0.5, 0], y: [-0.5, 0], ms: 320 }]
  }
});

// Objects and actions.
Object.assign(SET, {
  shortcut: {
    label: '快捷方式', key: 'square',
    plan: '主体：方框里从左下拐向右边的箭头（竖段、圆角、横段和头部一笔画成，与快捷方式角标相同）；辅助：方框。箭头离方框内缘 2，随字重收拢',
    weights: { [P]: 0.3, [S]: 0.7 },
    draw(g, ctx) {
      const { h, s } = g, end = 22 - s - counterOf(s) - h, c = 11, r = 3, L = 3.5, hd = [[end - L, c - L], [end, c], [end - L, c + L]];
      return [
        shell(BOX(g), { n: 'box', role: S }),
        line(`M8 ${n(end)}V${c + r}A${r} ${r} 0 0 1 ${8 + r} ${c}H${n(end)}` + g.pl(hd), { n: 'arrow', role: P, on: 'box' }),
        ...(ctx?.variant === 'fill' ? [headFill(g, hd, 'box')] : [])
      ];
    },
    // The arrow jumps the way it points, the way a shortcut takes you there, and springs back.
    fx: { t: 'keys', on: ['arrow', 'head'], x: [1.1, -0.2] }
  },
  'lasso-select': {
    label: '套索选择', key: 'live', fit: 'x',
    light: ['pointer'],
    plan: '主体：套索（与套索同形：绳圈、绳结和绳尾）；辅助：右下的指针（与指针同形，缩小），挡住绳圈的右下角。绳圈停在指针前，不留被切下的一小段',
    weights: { [P]: 0.66, [S]: 0.34 },
    draw(g) { return [...lassoParts(g, 14), shell(kite(g, [11.45, 11.45], 11), { n: 'pointer', role: S, occ: true })]; },
    // The loop is drawn round the selection while the pointer drags along it.
    fx: [{ t: 'draw', on: ['loop'] }, { t: 'keys', on: ['pointer'], x: [-0.8, 0.2], y: [-0.5, 0.1], ms: 380 }]
  },
  'mouse-pointer-ban': {
    label: '禁止点击', key: 'live',
    light: ['ring', 'bar'],
    plan: '主体：指针（与指针同形，缩小，尖在左上角）；辅助：右下的禁止标志（圆环和斜杠），在指针尾部之外，与它隔开',
    weights: { [P]: 0.56, [S]: 0.44 },
    ends: 'in',
    draw(g) {
      const k = (5.5 - g.h) / Math.SQRT2;
      return [
        shell(kite(g, [0.05 + g.h, 0.05 + g.h], 17.6), { n: 'pointer', role: P }),
        shell(g.ring(17.5, 17.5, 5.5), { n: 'ring', role: S, part: 'ban' }),
        line(g.seg(17.5 - k, 17.5 - k, 17.5 + k, 17.5 + k), { n: 'bar', role: S, on: 'ring', part: 'ban' })
      ];
    },
    // The pointer tries to click and the sign shakes it off.
    fx: [{ t: 'keys', on: ['pointer'], x: [-0.8, 0.2], y: [-0.8, 0.2], ms: 220 }, { t: 'shake', on: ['ring', 'bar'], x: 0.7 }]
  },
  replace: {
    label: '替换', key: 'square',
    light: ['arrow'],
    nudge: [1, 0],
    plan: '主体：从虚线框左侧拐下来的箭头（横段、圆角、竖段和头部一笔画成）和它指向的左下方框（替换成的内容），两者一起说明替换；辅助：右上的虚线框（找到的内容，只画四个圆角，角与角之间留出空隙）。箭头和方框都在左侧，整体右移 1',
    weights: { [P]: 0.7, [S]: 0.3 },
    draw(g) {
      return [
        line(boxCorners(g, 14, 2, 9, 9, 2.75), { n: 'found', role: S }),
        shell(g.box(3, 12, 10, 10, 2.5), { n: 'box', role: P }),
        line(replaceArrow(g, 1, -1).d, { n: 'arrow', role: P })
      ];
    },
    // The arrow carries the found text down, and the new box pops into its place.
    fx: [{ t: 'draw', on: ['arrow'] }, { t: 'from', on: ['box'], o: [8, 17], s: 0.55, delay: 300 }]
  },
  'replace-all': {
    label: '全部替换', key: 'square',
    light: ['arrow'],
    nudge: [0, -1],
    plan: '主体：从虚线框左侧拐下来的箭头（与替换同形）和下方并排的两个方框（每一处都换掉）；辅助：右上的虚线框（找到的内容）。两个方框在下，整体上移 1',
    weights: { [P]: 0.78, [S]: 0.22 },
    draw(g) {
      return [
        line(boxCorners(g, 13, 1, 9, 9, 2.75), { n: 'found', role: S }),
        shell(g.box(2, 12, 9, 9, 2.25), { n: 'b0', role: P }),
        shell(g.box(13, 12, 9, 9, 2.25), { n: 'b1', role: P }),
        line(replaceArrow(g, 0, -1).d, { n: 'arrow', role: P })
      ];
    },
    // The arrow carries the found text down, and the new boxes pop in one after the other.
    fx: [{ t: 'draw', on: ['arrow'] }, { t: 'from', on: [['b0'], ['b1']], by: true, stagger: 120, s: 0.55, o: [12, 16.5], delay: 300 }]
  },
  'pencil-sparkles': {
    label: '智能书写',
    key: 'live',
    ends: 'out',
    plan: '主体：斜放的铅笔（与编辑同形，短一些，笔尖在左下）；辅助：左上的四角星（与智能生成同形，只画一颗）；细节：笔尾一道箍',
    weights: { [P]: 0.56, [S]: 0.35, [D]: 0.09 },
    draw(g) {
      const { h } = g, L = 24.4, W2 = 7.2, tipL = 5.7, a = -Math.PI / 4, o = [3.8 + h * 0.8, 23.33 - h * 0.8];
      const Pt = ([u, v]) => [o[0] + u * Math.cos(a) - v * Math.sin(a), o[1] + u * Math.sin(a) + v * Math.cos(a)];
      const body = [[0, 0], [tipL, -W2 / 2 + h], [L - h * 1.4, -W2 / 2 + h], [L - h * 1.4, W2 / 2 - h], [tipL, W2 / 2 - h]].map(Pt);
      return [
        shell(g.polygon(body, [0.9, 0, 1.8, 1.8, 0]), { n: 'pencil', role: P }),
        line(g.pl([[L - 5.8, -W2 / 2 + h], [L - 5.8, W2 / 2 - h]].map(Pt)), { n: 'band', role: D, on: 'pencil' }),
        shell(sparkle(g, 6.4, 6.4, 5.2), { n: 'spark', role: S })
      ];
    },
    // The pencil writes and the sparkle twinkles.
    fx: [{ t: 'orbit', on: ['pencil', 'band'], R: 0.8, turns: 2 }, { t: 'keys', on: ['spark'], o: [6.4, 6.4], s: [0.75, 1.08] }]
  }});

// Hands.
Object.assign(SET, {});

export default tidied(SET);
