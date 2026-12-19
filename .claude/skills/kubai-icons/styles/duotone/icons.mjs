// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// Example icons in the two-tone solid style (双色面性). Each icon is { label, key, layers }:
//   label   the Chinese name
//   key     the key shape it fills (KEYLINES in kit.mjs): circle, square, landscape, wide,
//           portrait, tall, flat or live
//   layers  drawn in order; the light body first (tone b), then the blue accents and details
// Read the one closest to a new object before drawing it, and append new icons the same way.
import { R3, R, M, r, S, q, t, D, K, W, rr, pill, circ, body, poly, polygon, rot, L, C, Bt, badge } from './kit.mjs';

// A pen laid at 45° (the allowed slope for 编辑), nib at the bottom left. The nib's two edges run
// along the grid, so it fills the box corner exactly. from and to are distances along the pen
// from the line where the nib meets the barrel; w is its width.
const pen = (from, to, w = 3.5) => {
  const a = w * Math.SQRT1_2, u = (d) => d * Math.SQRT1_2;
  return [[2 + u(from), 14 - a - u(from)], [2 + u(to), 14 - a - u(to)], [2 + a + u(to), 14 - u(to)], [2 + a + u(from), 14 - u(from)]];
};

const f3 = (v) => +v.toFixed(3);

// An eye: two circular arcs (top and bottom) whose tips are rounded off by circles of radius rf,
// the way the heart rounds its tip, so there is no point. w x h centred on (cx, cy).
const eyeOutline = (cx, cy, w, h, rf) => {
  const a = w / 2, b = h / 2, e = ((a - rf) ** 2 - (b - rf) ** 2) / (2 * (b - rf)), R0 = b + e;
  const k = rf / (R0 - rf), fx = a - rf;
  const P = (sx, sy) => `${f3(cx + sx * fx * (1 + k))} ${f3(cy + sy * e * k)}`; // tangent points
  return `M${P(-1, -1)}A${f3(R0)} ${f3(R0)} 0 0 1 ${P(1, -1)}A${rf} ${rf} 0 0 1 ${P(1, 1)}A${f3(R0)} ${f3(R0)} 0 0 1 ${P(-1, 1)}A${rf} ${rf} 0 0 1 ${P(-1, -1)}Z`;
};

// A shield on x 2..14 from y 1 to its tip at y 15: straight top (corners M) and sides, then two
// arcs of radius R0 meeting at the bottom centre, the tip rounded off at rf (as the heart's).
const shieldPath = (R0, rf) => {
  const Fy = 15 - rf, y0 = Fy - Math.sqrt((R0 - rf) ** 2 - (6 - R0) ** 2), k = rf / (R0 - rf);
  const tx = (6 - R0) * k, ty = (Fy - y0) * k; // from the fillet centre to the tangent point (left side)
  // One outline: the top corners from poly (smoothed like rr), then the two arcs and the tip.
  return poly([{ x: 2, y: y0, c: 0 }, { x: 2, y: 1, c: M }, { x: 14, y: 1, c: M }, { x: 14, y: y0, c: 0 }]).slice(0, -1) +
    `A${R0} ${R0} 0 0 1 ${f3(8 - tx)} ${f3(Fy + ty)}A${rf} ${rf} 0 0 1 ${f3(8 + tx)} ${f3(Fy + ty)}A${R0} ${R0} 0 0 1 2 ${f3(y0)}Z`;
};

// A flag whose top and bottom edges carry one gentle wave: each bend is rounded with exactly
// the radius that uses up the short step between the bends, so the step disappears and the edge
// is two tangent arcs (no slope, no point). The corners keep their radii (S at the pole, M out).
const flagWave = (x0, y0, x1, d, H, xa, xb) => {
  const ls = Math.hypot(xb - xa, d), cb = ls / 2 / Math.tan(Math.atan2(d, xb - xa) / 2);
  return polygon([[x0, y0], [xa, y0], [xb, y0 + d], [x1, y0 + d], [x1, y0 + d + H], [xb, y0 + d + H], [xa, y0 + H], [x0, y0 + H]], [S, cb, cb, M, M, cb, cb, S]);
};

// A camcorder lens that widens away from the body with arcs instead of slopes: the part of a
// circle (centre (cx, 8), radius rad) left of x = 15, its leftmost point at x = 15 - w (one gap
// from the body), and the two corners on the flat outer side rounded at f.
const camLens = (w, rad, f = 1) => {
  const cx = 15 - w + rad, dx = 15 - f - cx, h = Math.sqrt((rad - f) ** 2 - dx ** 2);
  const tx = +(cx + (rad * dx) / (rad - f)).toFixed(3), ty = +((rad * h) / (rad - f)).toFixed(3), hh = +h.toFixed(3);
  return `M15 ${8 + hh}V${8 - hh}A${f} ${f} 0 0 0 ${tx} ${8 - ty}A${rad} ${rad} 0 0 0 ${tx} ${8 + ty}A${f} ${f} 0 0 0 15 ${8 + hh}Z`;
};

// The history arrow: a light ring (stroke 2, centre line radius 6, outer edge on the keyline)
// running clockwise from the upper left (225°) round to just below the left (170°), open at the
// upper left. Its blue head sits on the open end and points back, down and to the left
// (counterclockwise): a right-angled head whose edges lie at 45°, tip 0.41 out so the rounded
// tip lands where it is drawn.
const HIST = (() => {
  const c = 8, rc = 6, hw = 3.5, s = Math.SQRT1_2, P = c - rc * s, end = (170 * Math.PI) / 180;
  const pt = (u, v) => [+(P + u * s).toFixed(3), +(P + v * s).toFixed(3)];
  return {
    arc: `M${P.toFixed(3)} ${P.toFixed(3)}A${rc} ${rc} 0 1 1 ${(c + rc * Math.cos(end)).toFixed(3)} ${(c + rc * Math.sin(end)).toFixed(3)}`,
    head: polygon([pt(-hw, -hw), pt(hw, hw), pt(-hw - 0.41, hw + 0.41)], 1)
  };
})();

// The iOS-style wifi fan: a wedge and bands around (8, cy), between the radii at ±deg from
// straight up. Bands are 1.75 thick with a gap of 1; band ends are cut along the radii and every
// corner is rounded (c on the bands' corners, tip on the wedge's point), with the fillet circles
// fitted to each arc and radius so the edges stay tangent.
const FAN = (() => {
  const cx = 8, deg = 39, th = 1.75, gap = 1, R = 11.556, c = 0.75, tip = 1;
  const a = (deg * Math.PI) / 180, cy = 13.5 + tip / Math.sin(a) - tip, f = (v) => +v.toFixed(3);
  const P = (r, t) => `${f(cx + r * Math.sin(t))} ${f(cy - r * Math.cos(t))}`;
  const r0 = R - 3 * (th + gap);
  // Corner where the radius at angle side*a meets an arc of radius r (outer: convex arc).
  const corner = (r, side, outer) => {
    const d = outer ? r - c : r + c, phi = Math.asin(c / d), along = Math.sqrt(d * d - c * c);
    return { arc: P(r, side * (a - phi)), line: P(along, side * a) };
  };
  const band = (k) => {
    const ro = r0 + gap + k * (th + gap) - gap, ri = ro - th;
    const oL = corner(ro, -1, true), oR = corner(ro, 1, true), iR = corner(ri, 1, false), iL = corner(ri, -1, false);
    return `M${oL.arc}A${f(ro)} ${f(ro)} 0 0 1 ${oR.arc}A${c} ${c} 0 0 1 ${oR.line}L${iR.line}A${c} ${c} 0 0 1 ${iR.arc}` +
      `A${f(ri)} ${f(ri)} 0 0 0 ${iL.arc}A${c} ${c} 0 0 1 ${iL.line}L${oL.line}A${c} ${c} 0 0 1 ${oL.arc}Z`;
  };
  const oL = corner(r0, -1, true), oR = corner(r0, 1, true), t = tip / Math.tan(a);
  const wedge = `M${oL.arc}A${f(r0)} ${f(r0)} 0 0 1 ${oR.arc}A${c} ${c} 0 0 1 ${oR.line}L${P(t, a)}A${tip} ${tip} 0 0 1 ${P(t, -a)}L${oL.line}A${c} ${c} 0 0 1 ${oL.arc}Z`;
  return { band, wedge };
})();

// --- Objects that need slopes or points (GUIDE.md §1, second exception) ---------------------

// A five-pointed star centred on (cx, cy): outer radius ro, inner ri, drawn sy times as tall so
// it fills the circle keyline both ways. Ten points, clockwise from the top tip.
const starPts = (cx, cy, ro, ri, sy = 1) => Array.from({ length: 10 }, (_, i) => {
  const a = ((-90 + 36 * i) * Math.PI) / 180, d = i % 2 ? ri : ro;
  return [f3(cx + d * Math.cos(a)), f3(cy + d * Math.sin(a) * sy)];
});

// Arc helpers for outlines made of circles: the end points of an arc of radius rad round c
// from p to q, going the way that passes direction via (or the short way when via is null).
const arcTo = (c, rad, p, q, via = null) => {
  const ang = ([x, y]) => Math.atan2(y - c[1], x - c[0]), T = 2 * Math.PI, mod = (v) => ((v % T) + T) % T;
  const a0 = ang(p), da = mod(ang(q) - a0);
  const sweep = via == null ? (da < Math.PI ? 1 : 0) : (mod(via - a0) < da ? 1 : 0);
  const span = sweep ? da : T - da;
  return `A${f3(rad)} ${f3(rad)} 0 ${span > Math.PI ? 1 : 0} ${sweep} ${f3(q[0])} ${f3(q[1])}`;
};

// A crescent: the disc (8, 8, R1) less the disc (cx, cy, R2). Each tip is rounded at f by a
// circle touching both edges (the same way the heart rounds its tip).
const crescent = (R1, cx, cy, R2, f = 0.5) => {
  const d1 = R1 - f, d2 = R2 + f, dx = cx - 8, dy = cy - 8, Dd = Math.hypot(dx, dy);
  const a = (d1 * d1 - d2 * d2 + Dd * Dd) / (2 * Dd), h = Math.sqrt(d1 * d1 - a * a);
  const mx = 8 + (a * dx) / Dd, my = 8 + (a * dy) / Dd;
  const F = [[mx + (h * dy) / Dd, my - (h * dx) / Dd], [mx - (h * dy) / Dd, my + (h * dx) / Dd]];
  const on1 = ([x, y]) => [8 + ((x - 8) * R1) / d1, 8 + ((y - 8) * R1) / d1];
  const on2 = ([x, y]) => [cx + ((x - cx) * R2) / d2, cy + ((y - cy) * R2) / d2];
  const away = Math.atan2(-dy, -dx), toward = Math.atan2(8 - cy, 8 - cx);
  const p = (pt) => `${f3(pt[0])} ${f3(pt[1])}`;
  return `M${p(on1(F[0]))}${arcTo([8, 8], R1, on1(F[0]), on1(F[1]), away)}${arcTo(F[1], f, on1(F[1]), on2(F[1]))}` +
    `${arcTo([cx, cy], R2, on2(F[1]), on2(F[0]), toward)}${arcTo(F[0], f, on2(F[0]), on1(F[0]))}Z`;
};

// A drop: a circle (8, cy, rad) with two straight sides running up to a tip at (8, tip), the tip
// rounded at f.
const dropPath = (cy, rad, tip, f) => {
  const d = cy - tip, al = Math.asin(rad / d), b = Math.acos(rad / d), k = f / Math.tan(al);
  const P = (s) => [8 + s * rad * Math.sin(b), cy - rad * Math.cos(b)];
  const Q = (s) => { const [px, py] = P(s), l = Math.hypot(px - 8, py - tip); return [8 + ((px - 8) * k) / l, tip + ((py - tip) * k) / l]; };
  const p = (pt) => `${f3(pt[0])} ${f3(pt[1])}`;
  return `M${p(Q(-1))}A${f} ${f} 0 0 1 ${p(Q(1))}L${p(P(1))}A${rad} ${rad} 0 1 1 ${p(P(-1))}Z`;
};

// The badge's sparkle at any size: four tips (half-size T) rounded at f, joined by concave arcs
// of radius rho tangent to the tip circles.
const sparkleAt = (cx, cy, T, f = 0.5, rho = (1.75 * T) / 3) => {
  const a = T - f, c = (a + Math.sqrt(2 * (rho + f) ** 2 - a * a)) / 2;
  const tips = [[0, -a], [a, 0], [0, a], [-a, 0]], arcs = [[c, -c], [c, c], [-c, c], [-c, -c]];
  const touch = ([tx, ty], [ax, ay]) => { const l = Math.hypot(ax - tx, ay - ty); return [tx + (f * (ax - tx)) / l, ty + (f * (ay - ty)) / l]; };
  const p = (pt) => `${f3(cx + pt[0])} ${f3(cy + pt[1])}`;
  let d = `M${p(touch(tips[0], arcs[3]))}`;
  tips.forEach((tp, i) => { d += `A${f} ${f} 0 0 1 ${p(touch(tp, arcs[i]))}A${f3(rho)} ${f3(rho)} 0 0 0 ${p(touch(tips[(i + 1) % 4], arcs[i]))}`; });
  return d + 'Z';
};

// A folded map: three panels whose top and bottom edges zigzag at each fold.
const MAP = polygon([[1, 3.5], [5.667, 2], [10.333, 3.5], [15, 2], [15, 12.5], [10.333, 14], [5.667, 12.5], [1, 14]], [r, 1, 1, r, r, 1, 1, r]);

// A cut gem: a flat table, a girdle at its widest, and a point at the bottom.
const GEM = polygon([[4.5, 2], [11.5, 2], [15.3, 5.75], [8, 14.6], [0.7, 5.75]], [1, 1, 0.75, 1, 0.75]);

// A bar laid along a line through (cx, cy) at deg (0 is to the right, -45 up and to the right):
// from distance t0 to t1 along it, w wide. With point, the far end narrows to a point instead.
const AXIS = (cx, cy, deg, t0, t1, w, _ = null, point = false) => {
  const a = (deg * Math.PI) / 180, u = [Math.cos(a), Math.sin(a)], v = [-u[1], u[0]];
  const P = (t, s) => [f3(cx + t * u[0] + s * v[0]), f3(cy + t * u[1] + s * v[1])];
  return point ? [P(t0, -w / 2), P(t1, 0), P(t0, w / 2)] : [P(t0, -w / 2), P(t1, -w / 2), P(t1, w / 2), P(t0, w / 2)];
};

// A sticky note with its lower right corner folded along a 45° line.
const NOTE = polygon([[2, 2], [14, 2], [14, 10], [10, 14], [2, 14]], [R, R, 1, 1, R]);

// A funnel chart's outline: wide at the top, narrowing to the bottom.
const FUNNEL = polygon([[1.4, 2], [14.6, 2], [10.5, 14], [5.5, 14]], [r, r, 1, 1]);

// A radar chart: points along five spokes from (8, cy), the first straight up, at fractions f of
// radius rad, drawn 5% taller.
const RADAR = (f, rad, cy = 8.6, sy = 1.05) => f.map((k, i) => {
  const a = ((-90 + 72 * i) * Math.PI) / 180;
  return [f3(8 + k * rad * Math.cos(a)), f3(cy + k * rad * Math.sin(a) * sy)];
});

// A plane seen from above in one light outline: a fuselage, swept wings and a swept tail.
const PLANE = pill(6.75, 2, 2.5, 12) + polygon([[2, 8.25], [8, 4.5], [14, 8.25], [14, 11.25], [8, 9], [2, 11.25]], [0.75, 0, 0.75, 0.75, 0, 0.75]) +
  polygon([[4.5, 12.25], [8, 10.5], [11.5, 12.25], [11.5, 14], [8, 12.5], [4.5, 14]], [0.5, 0, 0.5, 0.5, 0, 0.5]);

// A traffic cone: a narrow flat top widening to the base.
const CONE = polygon([[6.75, 1], [9.25, 1], [12.75, 12], [3.25, 12]], [1, 1, S, S]);

// An hourglass's glass: two bulbs that taper to a waist.
const GLASS = polygon([[3.5, 3.5], [12.5, 3.5], [9.25, 8], [12.5, 12.5], [3.5, 12.5], [6.75, 8]], [1, 1, 1.5, 1, 1, 1.5]);

export const ICONS = {
  folder: {
    label: '文件夹',
    key: 'landscape',
    layers: [
      // One light folder; a short blue dash on the front marks it.
      // A sheet kept inside, wholly hidden behind the folder; the hover motion draws it up out of
      // the opening (motion.mjs). The folder's knockout outline keeps it one gap clear.
      L(rr(6.5, 5.5, 6.5, 6.5, r)),
      L(body(1, 4, 14, 10, R, [{ x: 1, w: 6, h: 2, c: r }]), { ...Bt, gap: W }),
      L(pill(9, 10.75, 4, D))
    ]
  },
  'file-text': {
    label: '文档',
    key: 'portrait',
    layers: [
      L(rr(2, 1, 12, 14, M), Bt),
      // One layer per line, so the motion can write them on one after another.
      L(pill(5, 5.25, 6, D)),
      L(pill(5, 7.875, 6, D)),
      L(pill(5, 10.5, 3.5, D))
    ]
  },
  calendar: {
    label: '日历',
    key: 'square',
    layers: [
      L(rr(2, 3.5, 12, 10.5, R), Bt),
      L([5.25, 8, 10.75].map((x) => circ(x, 8.5, 0.625) + circ(x, 11.25, 0.625)).join('')),
      L(pill(4.875, 2, D, 3) + pill(9.875, 2, D, 3), { gap: W })
    ]
  },
  camera: {
    label: '相机',
    key: 'square',
    layers: [
      L(body(2, 4, 12, 10, R, [{ x: 5, w: 6, h: 2, c: r }]), Bt),
      L(circ(8, 9, 2.75), { cut: [C(circ(8, 9, 1.5))] })
    ]
  },
  lock: {
    label: '锁',
    key: 'portrait',
    layers: [
      // The body sits in front of the shackle and cuts a gap of W round itself.
      L('M4.75 7V5a3.25 3.25 0 0 1 6.5 0V7', { sw: K }),
      L(rr(2, 6.5, 12, 8.5, M), { ...Bt, gap: W }),
      L(pill(7.25, 9.25, 1.5, 3))
    ]
  },
  user: {
    label: '用户',
    key: 'square',
    layers: [
      L(circ(8, 5, 3)),
      L(rr(2, 9, 12, 5, [5, 5, r, r]), Bt)
    ]
  },
  'id-card': {
    label: '证件',
    key: 'landscape',
    layers: [
      L(rr(1, 2, 14, 12, R3), Bt),
      L(circ(5.5, 6.75, 1.5) + rr(3.25, 9.25, 4.5, 2.5, [2.25, 2.25, 0.75, 0.75])),
      L(pill(9.5, 6.25, 3.5, D) + pill(9.5, 9, 3, D))
    ]
  },
  building: {
    label: '建筑',
    key: 'square',
    layers: [
      // One tower: two columns of window bars and a door.
      L(rr(2, 2, 12, 12, R), Bt),
      // One layer per row of windows, so the motion can light them floor by floor.
      L(pill(4.5, 9.0, 2.25, D) + pill(9.25, 9.0, 2.25, D)),
      L(pill(4.5, 6.5, 2.25, D) + pill(9.25, 6.5, 2.25, D)),
      L(pill(4.5, 4.0, 2.25, D) + pill(9.25, 4.0, 2.25, D)),
      L(rr(7, 11, 2, 3, [1, 1, 0, 0]))
    ]
  },
  'book-open': {
    label: '书',
    key: 'landscape',
    layers: [
      L(rr(1, 2, 6.5, 12, [R3, 0, 0, R3]), Bt),
      L(rr(8.5, 2, 6.5, 12, [0, R3, R3, 0]), Bt),
      L(pill(3, 6, 2.5, D) + pill(3, 8.75, 2.5, D)),
      L(pill(10.5, 6, 2.5, D) + pill(10.5, 8.75, 2.5, D))
    ]
  },
  bell: {
    label: '铃铛',
    key: 'square',
    layers: [
      // Dome and brim are one light body; the knob and clapper are blue accents, sized as lone marks (GUIDE.md 5.1).
      L('M3 10.5V8a5 5 0 0 1 10 0V10.5Z' + pill(2, 9.75, 12, 1.5), Bt),
      L(circ(8, 3.25, 1.25) + rr(6.25, 12.25, 3.5, 1.75, [0.5, 0.5, 1.75, 1.75]), { gap: W })
    ]
  },
  trash: {
    label: '垃圾桶',
    key: 'portrait',
    layers: [
      L(body(2, 2.5, 12, 1.5, 0.6, [{ x: 6.5, w: 3, h: 1.5, c: 0.6 }])),
      L(rr(3, 5, 10, 10, [S, S, R, R]), Bt),
      L(pill(6.25, 7.5, D, 5) + pill(8.75, 7.5, D, 5))
    ]
  },
  gift: {
    label: '礼物',
    key: 'square',
    layers: [
      // The bow (two loops and a knot) stands one gap above the lid; the ribbon is printed on
      // the lid and the box.
      L(circ(5.75, 3.75, 1.125) + circ(10.25, 3.75, 1.125), { sw: D }),
      L(rr(7.25, 3.25, 1.5, 2.25, 0.75)),
      L(rr(2, 6.5, 12, 2.5, q), Bt),
      L(rr(3, 10, 10, 4, [S, S, r, r]), Bt),
      L(rr(7.25, 6.5, 1.5, 2.5)),
      L(rr(7.25, 10, 1.5, 4))
    ]
  },
  smile: {
    label: '笑脸',
    key: 'circle',
    layers: [
      L(circ(8, 8, 7), Bt),
      L(pill(5.375, 5.25, D, 2) + pill(9.375, 5.25, D, 2)),
      L('M5.5 9.25a2.5 2.5 0 0 0 5 0', { sw: D })
    ]
  },
  'message-square': {
    label: '对话',
    key: 'landscape',
    layers: [
      // One light bubble; the square corner says speech. Two blue lines.
      L(rr(1, 2, 14, 12, [R3, R3, R3, 0]), Bt),
      L(pill(4, 6, 8, D)),
      L(pill(4, 9, 5, D))
    ]
  },
  clock: {
    label: '时钟',
    key: 'circle',
    layers: [
      L(circ(8, 8, 7), Bt),
      // Minute hand, then hour hand: they meet at the centre with round caps.
      L('M8 4.75V8', { sw: K }),
      L('M8 8H10.5', { sw: K })
    ]
  },
  image: {
    label: '图片',
    key: 'landscape',
    layers: [
      L(rr(1, 2, 14, 12, R3), Bt),
      // The hill rises from the frame's bottom edge (clipped to it), so it has no margins to even
      // out; the sun sits the same 2.25 in from the top and right edges.
      L(circ(6.5, 16, 6), { clip: rr(1, 2, 14, 12, R3) }),
      L(circ(11.5, 5.5, 1.25))
    ]
  },
  ticket: {
    label: '票',
    key: 'wide',
    layers: [
      // The ticket and its stub, torn apart along the perforation: the tear cuts straight through one outline.
      L(rr(1, 2.5, 10, 11, [R, 0, 0, R]), { ...Bt, cut: [C(circ(1, 8, 1.25))] }),
      L(rr(12, 2.5, 3, 11, [0, r, r, 0]), { cut: [C(circ(15, 8, 1.25))] })
    ]
  },
  wallet: {
    label: '钱包',
    key: 'landscape',
    layers: [
      // The body's knockout outline only shows when the hover motion lifts a card out (motions.mjs).
      L(rr(1, 2, 14, 12, R3), { ...Bt, gap: W }),
      L(pill(9.5, 6.25, 4.5, 3.5), { cut: [C(circ(11.25, 8, 0.75))] })
    ]
  },
  headphones: {
    label: '耳机',
    key: 'live',
    layers: [
      L('M1.625 10V8a6.375 6.375 0 0 1 12.75 0V10', { sw: 1.25, ...Bt }),
      L(rr(1, 9, 3.5, 6, r), { gap: W }),
      L(rr(11.5, 9, 3.5, 6, r), { gap: W })
    ]
  },
  mic: {
    label: '话筒',
    key: 'portrait',
    allow: { spacing: '立柱顶端藏在支架后面，它和话筒头之间的距离看不见，不算间距' },
    layers: [
      // Capsule 4.5..11.5 with its bottom centre at (8, 6); the stand is concentric with it, a
      // 1.125 gap out (inner radius 4.625). The capsule is the light body; stand and base are blue.
      L(rr(4.5, 1, 7, 8.5, 3.5), Bt),
      L('M2.75 4.75V6a5.25 5.25 0 0 0 10.5 0V4.75', { sw: 1.25 }),
      L(body(5, 13.5, 6, 1.5, 0.75, [{ x: 7.375, w: D, h: 2.5, c: 0 }]))
    ]
  },
  cloud: {
    label: '云',
    key: 'wide',
    layers: [
      // The sun sits behind the cloud: the cloud covers its lower-left quarter, so the overlap is
      // plain to see, not a touch at the edges.
      L(circ(11.25, 6, 3.5)),
      L(pill(1, 8.5, 11.5, 5) + circ(6.25, 8.5, 3.5), { ...Bt, gap: W })
    ]
  },
  'shopping-bag': {
    label: '购物袋',
    key: 'portrait',
    layers: [
      L('M5 6.5V4.75a3 3 0 0 1 6 0V6.5', { sw: K }),
      L(rr(2, 6, 12, 9, [S, S, R, R]), { ...Bt, gap: W })
    ]
  },
  'battery-full': {
    label: '电池',
    key: 'wide',
    layers: [
      L(rr(1, 2.5, 12.5, 11, R) + rr(13.5, 6, 1.5, 4, [0, 0.75, 0.75, 0]), Bt),
      L(pill(3.75, 5, D, 6)),
      L(pill(6.25, 5, D, 6)),
      L(pill(8.75, 5, D, 6))
    ]
  },
  archive: {
    label: '归档',
    key: 'square',
    layers: [
      L(rr(2, 2, 12, 3.5, r), Bt),
      L(rr(3, 6.5, 10, 7.5, [S, S, R, R]), Bt),
      L(pill(6.25, 8.75, 3.5, D))
    ]
  },
  mail: {
    label: '邮件',
    key: 'wide',
    layers: [
      // The flap is the top of the body itself, clipped by a circle: a round-bottomed flap
      // instead of a V, and the body's own corners, exactly.
      // The body's knockout outline only shows when the hover motion lifts a letter out from
      // behind it (motions.mjs).
      L(rr(1, 2.5, 14, 11, R), { ...Bt, gap: W }),
      L(rr(1, 2.5, 14, 11, R), { clip: circ(8, -0.75, 8.75) })
    ]
  },
  printer: {
    label: '打印机',
    key: 'square',
    layers: [
      // Paper waiting on top, one gap above the body; the printed sheet comes out in blue, square
      // on the side cut off by the slot.
      L(rr(4.5, 2, 7, 2.5, q), Bt),
      L(rr(2, 5.5, 12, 6.5, M), Bt),
      L(rr(4.5, 9.5, 7, 4.5, [0, 0, r, r]), { gap: W })
    ]
  },
  home: {
    label: '首页',
    key: 'square',
    layers: [
      // A house in one light outline: a 45° roof (the allowed slope), rounded at the ridge and
      // the eaves. The blue door stands on the bottom edge.
      // The ridge sits 0.62 above the keyline so the rounded tip still reaches it.
      L(polygon([[8, 1.38], [14, 7.38], [14, 14], [2, 14], [2, 7.38]], [1.5, 1, M, M, 1]), Bt),
      L(rr(6.5, 9.5, 3, 4.5, [1.5, 1.5, 0, 0]))
    ]
  },
  search: {
    label: '搜索',
    key: 'live',
    layers: [
      // Light glass, a blue handle at 45° tucked into it, and a short blue glint.
      L(rot(12.5, 12.5, 6, 2.5, 45, 1.25)),
      L(circ(6.75, 6.75, 5.75), { ...Bt, gap: W }),
      L('M4 7A3 3 0 0 1 7 4', { sw: D })
    ]
  },
  settings: {
    label: '设置',
    key: 'circle',
    layers: [
      // A light gear: a disc with eight teeth turned in 45° steps, and a blue hub.
      L(circ(8, 8, 5.25) + [0, 45, 90, 135, 180, 225, 270, 315].map((a) => rot(8 + 5.6 * Math.cos((a * Math.PI) / 180), 8 + 5.6 * Math.sin((a * Math.PI) / 180), 2.8, 2.6, a, 0.75)).join(''), Bt),
      L(circ(8, 8, 2.25))
    ]
  },
  tv: {
    label: '电视',
    key: 'landscape',
    layers: [
      // Light case, blue screen, and a wide base bar a gap of 1 below.
      L(rr(1, 2, 14, 9.5, R), Bt),
      L(rr(3, 4, 10, 5.5, r)),
      L(pill(4, 12.5, 8, 1.5))
    ]
  },
  bookmark: {
    label: '书签',
    key: 'portrait',
    layers: [
      // A closed book with a blue ribbon hanging from its top edge; the notch is a round cut.
      L(rr(2, 1, 12, 14, M), Bt),
      L(rr(6.75, 1, 3.5, 7.5, 0), { cut: [C(circ(8.5, 8.5, 1))] })
    ]
  },
  download: {
    label: '下载',
    key: 'square',
    layers: [
      // A light box and a blue arrow coming down into it. The arrow's head is the allowed 45°
      // slope; the tip sits 0.41 low so its rounded end lands where the drawn tip would be.
      L(rr(2, 6.5, 12, 7.5, M), Bt),
      L(polygon([[7.25, 2], [8.75, 2], [8.75, 7.5], [11.5, 7.5], [8, 11.41], [4.5, 7.5], [7.25, 7.5]], [0.75, 0.75, 0, 1, 1, 1, 0]), { gap: W })
    ]
  },
  upload: {
    label: '上传',
    key: 'square',
    layers: [
      L(rr(2, 6.5, 12, 7.5, M), Bt),
      L(polygon([[8, 1.59], [11.5, 5.5], [8.75, 5.5], [8.75, 11.5], [7.25, 11.5], [7.25, 5.5], [4.5, 5.5]], [1, 1, 0, 0.75, 0.75, 0, 1]), { gap: W })
    ]
  },
  share: {
    label: '分享',
    key: 'square',
    layers: [
      // A light box and a blue arrow rising out of it and turning right. The box is as tall as
      // upload's and the arrow spans the same height (its foot level with upload's shaft, its head
      // as high as upload's tip). The shaft stands on the box's centre line (x 7); the arrow cuts
      // a gap of W out of the box where it crosses it. The shaft is drawn from the foot up, so the
      // hover motion can grow it.
      L(rr(2, 6.5, 10, 7.5, M), Bt),
      L('M7 10.75V7.65A3.5 3.5 0 0 1 10.5 4.15H11.5', { sw: K, gap: W, part: 'arrow' }),
      L(polygon([[11, 0.65], [14.5, 4.15], [11, 7.65]], 1), { gap: W, part: 'arrow' })
    ]
  },
  'pencil': {
    label: '编辑',
    key: 'square',
    layers: [
      // Light barrel, blue nib and blue cap. The cap is cut off the barrel by a gap of 1. The far
      // corners sit 0.41 out so their rounded ends reach the box.
      L(polygon([[2, 14], ...pen(0, 10.304, 4)], [1, 0, 0, 0, 0]), Bt),
      L(polygon([[2, 14], ...pen(0, 10.304, 4)], [1, 0, 0, 0, 0]), { clip: polygon([[-6, 2.828], [12, 20.828], [-6, 20.828]]) }),
      L(polygon(pen(11.304, 13.554, 4), [0, 1, 1, 0]))
    ]
  },
  heart: {
    label: '喜欢',
    // Two round lobes and two large arcs tangent to them, meeting in a tip rounded at 1.25: arcs
    // instead of the slanted sides a heart is usually drawn with. A short blue glint sits 2 in.
    key: 'landscape',
    layers: [
      L('M8 3.354A4 4 0 0 1 14.695 7.531A12 12 0 0 1 8.511 13.891A1.25 1.25 0 0 1 7.489 13.891A12 12 0 0 1 1.305 7.531A4 4 0 0 1 8 3.354Z', Bt),
      L('M3.625 6A1.375 1.375 0 0 1 5 4.625', { sw: D })
    ]
  },
  play: {
    label: '播放',
    key: 'circle',
    layers: [
      L(circ(8, 8, 7), Bt),
      // The play triangle keeps its familiar proportions (not the 45° slope), centred by its
      // centroid; every corner is rounded.
      L(polygon([[5.75, 4], [12, 8], [5.75, 12]], 1))
    ]
  },
  phone: {
    label: '手机',
    key: 'tall',
    layers: [
      L(rr(3, 1, 10, 14, R), Bt),
      L(pill(6.5, 3, 3, D) + pill(6, 11.75, 4, D))
    ]
  },
  laptop: {
    label: '电脑',
    key: 'wide',
    layers: [
      // The light lid stands one gap above the blue base, which is wider: the lid shows its own
      // corners across the gap (seam radius 1).
      L(rr(2, 2.5, 12, 8, [M, M, S, S]), Bt),
      L(rr(1, 11.5, 14, 2, t))
    ]
  },
  'map-pin': {
    label: '定位',
    key: 'circle',
    layers: [
      // The locate-me crosshair (a map pin needs slopes outside the allowed list): a light disc,
      // four blue ticks laid over its rim out to the keyline, and a blue centre.
      L(circ(8, 8, 5.25), Bt),
      L(pill(7.25, 1, K, 3) + pill(7.25, 12, K, 3) + pill(1, 7.25, 3, K) + pill(12, 7.25, 3, K), { gap: W }),
      L(circ(8, 8, 2))
    ]
  },
  music: {
    label: '音乐',
    key: 'square',
    layers: [
      // Two beamed notes with a level beam: the blue beam and stems first, the light heads over
      // the stem ends so the stems disappear into them.
      L(polygon([[5.5, 2], [14, 2], [14, 11], [12.5, 11], [12.5, 4.5], [7, 4.5], [7, 11], [5.5, 11]], [q, q, 0, 0, 0, 0, 0, 0])),
      L(circ(4.5, 11.5, 2.5) + circ(11.5, 11.5, 2.5), { ...Bt, gap: W })
    ]
  },
  link: {
    label: '链接',
    key: 'flat',
    layers: [
      // Two light half-links face each other; the blue bar joins them, exactly 1 from every edge.
      L('M5.75 5H5a3 3 0 0 0 0 6H5.75M10.25 5H11a3 3 0 0 1 0 6H10.25', { sw: 2, ...Bt }),
      L(pill(4, 7, 8, 2))
    ]
  },
  'shopping-cart': {
    label: '购物车',
    key: 'square',
    layers: [
      // A light basket kept one gap inside the blue handle-and-frame stroke; the wheels hang from
      // the frame. The frame bends round the basket's corner on an arc about the same centre
      // (8, 7.5), so the gap stays 1 all the way round; the handle turns down with a thin-stroke
      // corner of 1.
      L(rr(6, 3.5, 8, 6, M), Bt),
      L('M2.75 2.75H3.25A1 1 0 0 1 4.25 3.75V7.5A3.75 3.75 0 0 0 8 11.25H13', { sw: K }),
      // The wheels sit symmetrically under the basket (centre x 10).
      L(circ(7.25, 12.75, 1.25) + circ(12.75, 12.75, 1.25))
    ]
  },
  'circle-check': {
    label: '完成',
    key: 'circle',
    layers: [
      // The status-mark family: one light disc and a blue mark drawn with the K stroke, kept
      // inside the central circle of 8. The check is the allowed 45° slope, centred on its box.
      L(circ(8, 8, 7), Bt),
      L('M5.25 7.75L7.25 9.75L10.75 6.25', { sw: K })
    ]
  },
  'circle-plus': {
    label: '添加',
    key: 'circle',
    layers: [
      L(circ(8, 8, 7), Bt),
      L('M8 5V11', { sw: K }),
      L('M5 8H11', { sw: K })
    ]
  },
  'circle-x': {
    label: '关闭',
    key: 'circle',
    layers: [
      L(circ(8, 8, 7), Bt),
      L('M5.75 5.75L10.25 10.25', { sw: K }),
      L('M10.25 5.75L5.75 10.25', { sw: K })
    ]
  },
  info: {
    label: '信息',
    key: 'circle',
    layers: [
      // A dot over a stem, one stroke apart, the pair centred on the disc.
      L(circ(8, 8, 7), Bt),
      L('M8 7.625V11.625', { sw: K }),
      L(circ(8, 4.75, 1.125))
    ]
  },
  'circle-alert': {
    label: '警告',
    key: 'circle',
    layers: [
      // info turned upside down: a stem over a dot.
      L(circ(8, 8, 7), Bt),
      L('M8 4.375V8.375', { sw: K }),
      L(circ(8, 11.25, 1.125))
    ]
  },
  'circle-help': {
    label: '帮助',
    key: 'circle',
    layers: [
      // A question mark from arcs only: a half circle over the top, then two quarter arcs of
      // radius 1 turning it back to the centre line; the dot sits one gap below, as in circle-alert.
      L(circ(8, 8, 7), Bt),
      L('M6 6.375A2 2 0 0 1 10 6.375A1 1 0 0 1 9 7.375A1 1 0 0 0 8 8.375', { sw: K }),
      L(circ(8, 11.25, 1.125))
    ]
  },
  eye: {
    label: '眼睛',
    key: 'wide',
    layers: [
      // A light eye made of two arcs with rounded tips; a blue iris in the middle.
      L(eyeOutline(8, 8, 14, 11, 1.25), Bt),
      L(circ(8, 8, 3))
    ]
  },
  flag: {
    label: '旗帜',
    key: 'portrait',
    layers: [
      // A blue pole running the full height, and a light cloth hung high on it, one gap away,
      // wider than tall, with a gentle wave along its top and bottom edges.
      L(pill(2, 1, K, 14)),
      L(flagWave(4.5, 1, 14, 1.25, 6.5, 7.25, 9.75), Bt)
    ]
  },
  key: {
    label: '钥匙',
    key: 'flat',
    layers: [
      // A light ring for the bow (a light stroke, as the link's half-rings) filling the height,
      // in front of a blue shaft 2.5 thick with two square teeth of equal width; the ring cuts a
      // gap of W round itself, so the shaft starts 1 out.
      L(polygon([[7.5, 6.75], [15, 6.75], [15, 12], [13.5, 12], [13.5, 9.25], [12.5, 9.25], [12.5, 12], [11, 12], [11, 9.25], [7.5, 9.25]], [0, 1, 0.5, 0.5, 0, 0, 0.5, 0.5, 0, 0])),
      L(circ(5, 8, 2.75), { sw: 2.5, ...Bt, gap: W })
    ]
  },
  'credit-card': {
    label: '银行卡',
    key: 'wide',
    layers: [
      // A light card; the magnetic stripe is a band of the body itself in blue, and one blue line.
      L(rr(1, 2.5, 14, 11, R), Bt),
      L(rr(1, 2.5, 14, 11, R), { clip: rr(0, 5.25, 16, 2.5) }),
      L(pill(3.25, 10, 3.5, D))
    ]
  },
  shield: {
    label: '安全',
    key: 'portrait',
    layers: [
      // A light shield whose sides curve into a rounded tip; a blue check (the allowed 45°).
      L(shieldPath(10, 1.25), Bt),
      L('M5.5 7.75L7.25 9.5L10.5 6.25', { sw: K })
    ]
  },
  lightbulb: {
    label: '灯泡',
    key: 'tall',
    layers: [
      // A light glass (a circle running into a straight neck) and a blue screw base one gap
      // below, cut straight across so glass and base share one outline: a collar and a narrower
      // contact. A short blue glint in the glass.
      L('M5.5 11V10.33A5 5 0 1 1 10.5 10.33V11Z', Bt),
      L(rr(5.5, 12, 5, 1.5, [0, 0, 0.5, 0.5]) + rr(6.25, 13, 3.5, 2, [0, 0, 0.75, 0.75])),
      L('M5.25 6A2.75 2.75 0 0 1 8 3.25', { sw: D })
    ]
  },
  video: {
    label: '视频',
    key: 'wide',
    layers: [
      // A light camcorder body and a blue lens one gap to its right that widens away from it,
      // drawn with an arc instead of the usual slanted sides.
      L(rr(1, 2.5, 10, 11, R), Bt),
      L(camLens(3, 6.5))
    ]
  },
  users: {
    label: '群组',
    key: 'square',
    layers: [
      // A light person behind, up and to the right; the front person (blue head, light shoulders,
      // as in user) sits lower and covers about a third of it with a knockout outline. The two
      // heads are exactly one gap apart.
      L(circ(10.25, 4.25, 2.25) + rr(6.5, 7.5, 7.5, 6.5, [3, 3, r, r]), Bt),
      L(circ(5.8125, 7.5, 2.25), { gap: W, part: 'front' }),
      L(rr(2, 10.75, 7.625, 3.25, [3, 3, r, r]), { ...Bt, gap: W, part: 'front' })
    ]
  },
  globe: {
    label: '地球',
    key: 'circle',
    layers: [
      L(circ(8, 8, 7), Bt),
      L('M8 1.625A3 6.375 0 0 1 8 14.375A3 6.375 0 0 1 8 1.625Z', { sw: D, clip: circ(8, 8, 7) }),
      L('M1.625 8H14.375', { sw: D, clip: circ(8, 8, 7) })
    ]
  },
  calculator: {
    label: '计算器',
    key: 'portrait',
    layers: [
      L(rr(2, 1, 12, 14, M), Bt),
      // The display sits 2 in from the top and sides; the keys are a square grid of 2.25, the
      // bottom row 2.25 up from the bottom edge.
      L(rr(4, 3, 8, 2.5, 1)),
      L([5.75, 8, 10.25].map((x) => circ(x, 7.625, 0.625) + circ(x, 9.875, 0.625) + circ(x, 12.125, 0.625)).join(''))
    ]
  },
  history: {
    label: '历史记录',
    key: 'circle',
    layers: [
      // The circular arrow is the light body; its blue head meets it directly (one element, one
      // part). The blue hands stand exactly one gap inside the ring.
      L(HIST.arc, { ...Bt, sw: 2, part: 'arrow' }),
      L(HIST.head, { part: 'arrow' }),
      // The hour hand is the shorter one, 2 clear of the ring.
      L('M8 4.75V8', { sw: K }),
      L('M8 8H10.25', { sw: K })
    ]
  },
  'log-out': {
    label: '退出登录',
    key: 'square',
    layers: [
      L(rr(2, 2, 7.5, 12, M), Bt),
      L(polygon([[5, 7.25], [10.5, 7.25], [10.5, 4.5], [14.41, 8], [10.5, 11.5], [10.5, 8.75], [5, 8.75]], [0.75, 0, 1, 1, 1, 0, 0.75]), { gap: W })
    ]
  },
  database: {
    label: '数据库',
    key: 'portrait',
    layers: [
      // A cylinder split into three tiers by two curved seams, like stacked disks; the top tier
      // is blue. The seams bow down as the rim of a cylinder seen a little from above.
      L(rr(2, 1, 12, 14, M), { ...Bt, cut: [C('M1 4.625A18.5 18.5 0 0 0 15 4.625', W), C('M1 9.625A18.5 18.5 0 0 0 15 9.625', W)] }),
      L(rr(2, 1, 12, 14, M), { clip: circ(8, -12.500, 18.0) })
    ]
  },
  server: {
    label: '服务器',
    key: 'landscape',
    layers: [
      // Two rack units: one rounded outline cut straight across by a gap of 1, so the cut corners
      // are square. Each unit has a blue drive slot 3 in from the left and a status light the same
      // 2.125 in from the right as from its unit's top and bottom.
      L(rr(1, 2, 14, 5.5, [R3, R3, 0, 0]), Bt),
      L(rr(1, 8.5, 14, 5.5, [0, 0, R3, R3]), Bt),
      L(pill(4, 4.125, 4, D) + pill(4, 10.625, 4, D)),
      L(circ(12.25, 4.75, 0.625) + circ(12.25, 11.25, 0.625))
    ]
  },
  wifi: {
    label: '无线网络',
    key: 'wide',
    layers: [
      // As on iOS: a fan of one rounded wedge and three bands around a common centre, each a gap
      // of 1 from the next, all cut along the same two radii. Outer two bands light, inner band
      // and wedge blue (signal strength). Outer band first, wedge last.
      L(FAN.band(3), Bt),
      L(FAN.band(2), Bt),
      L(FAN.band(1)),
      L(FAN.wedge)
    ]
  },
  power: {
    label: '电源',
    key: 'circle',
    layers: [
      // A light round button with the blue power mark centred on it (no rim, like the dials). The
      // ring opens 50° either side of the top so its ends sit 1 from the stem.
      L(circ(8, 8, 7), Bt),
      L('M5.51 6.161A3.25 3.25 0 1 0 10.49 6.161M8 4.5V8', { sw: K })
    ]
  },
  sliders: {
    label: '调节',
    key: 'landscape',
    layers: [
      // Two blue tracks with light knobs in front, cutting a gap of W out of the tracks. The knobs
      // sit point-symmetric about the centre, each leaving a short stub of track on one side.
      L(pill(1, 3.75, 14, K) + pill(1, 10.75, 14, K)),
      L(circ(9.5, 4.5, 2.5), { ...Bt, gap: W }),
      L(circ(6.5, 11.5, 2.5), { ...Bt, gap: W })
    ]
  },
  copy: {
    label: '复制',
    key: 'portrait',
    layers: [
      // Two sheets: the copy behind in blue, the light sheet in front cutting a gap of W out of it
      // and covering about a third of it.
      L(rr(5.5, 1, 8.5, 10, M)),
      L(rr(2, 5, 8.5, 10, M), { ...Bt, gap: W })
    ]
  },
  clipboard: {
    label: '剪贴板',
    key: 'portrait',
    layers: [
      // A light board and a blue clip laid over its top edge, cutting a gap of W round itself.
      L(rr(2, 2.5, 12, 12.5, M), Bt),
      L(rr(5, 1, 6, 3, 1), { gap: W }),
      L(pill(5, 7.25, 6, D)),
      L(pill(5, 9.875, 3.5, D))
    ]
  },
  inbox: {
    label: '收件箱',
    key: 'landscape',
    layers: [
      // A light tray; its lower part is blue, clipped from the body so it keeps the body's
      // corners, with the dip of the tray in the middle.
      L(rr(1, 2, 14, 12, R3), Bt),
      L(rr(1, 2, 14, 12, R3), { clip: polygon([[-1, 8.5], [5, 8.5], [5, 10.5], [11, 10.5], [11, 8.5], [17, 8.5], [17, 17], [-1, 17]], [0, 1, 1, 1, 1, 0, 0, 0]) })
    ]
  },
  receipt: {
    label: '账单',
    key: 'portrait',
    layers: [
      // A slip of paper the size of file-text whose bottom edge is three even half-circle
      // scallops (r 2): the outer ones run straight on from the sides, so there are no points.
      L(rr(2, 1, 12, 12, [M, M, 0, 0]) + [4, 8, 12].map((x) => circ(x, 13, 2)).join(''), Bt),
      L(pill(5, 4.25, 6, D) + pill(5, 6.875, 6, D)),
      L(pill(5, 9.5, 3.5, D))
    ]
  },
  package: {
    label: '包裹',
    key: 'square',
    layers: [
      // A light carton whose top flap is cut off by a straight seam, so both sides of the cut
      // keep square corners; a blue strip of tape runs over the seam, clipped to the carton so
      // it shares its top edge.
      L(rr(2, 2, 12, 3.5, [R, R, 0, 0]), Bt),
      L(rr(2, 6.5, 12, 7.5, [0, 0, R, R]), Bt),
      // The tape in two pieces, one on the lid and one on the box, so the lid can lift with its own.
      L(rr(6.5, 2, 3, 3.5, 0), { clip: rr(2, 2, 12, 3.5, [R, R, 0, 0]) }),
      L(rr(6.5, 6.5, 3, 3, [0, 0, 1, 1]), { clip: rr(2, 6.5, 12, 7.5, [0, 0, R, R]) })
    ]
  },
  store: {
    label: '商店',
    key: 'square',
    layers: [
      // A blue awning with a scalloped edge, one gap above the light shop. The door stands on
      // the bottom edge, clipped to the shop so it follows the body's own outline there.
      L(rr(2, 2, 12, 3.5, [r, r, 0, 0]) + [3.5, 6.5, 9.5, 12.5].map((x) => circ(x, 5, 1.5)).join('')),
      L(rr(3, 7.5, 10, 6.5, [S, S, R, R]), Bt),
      L(rr(6.5, 10, 3, 4, [1.5, 1.5, 0, 0]), { clip: rr(3, 7.5, 10, 6.5, [S, S, R, R]) })
    ]
  },
  'lock-open': {
    label: '解锁',
    key: 'portrait',
    layers: [
      // The lock with its shackle swung open: the left leg still runs into the body, the right
      // end stops short on the arc.
      L('M4.75 7V5a3.25 3.25 0 0 1 6.065 -1.625', { sw: K }),
      L(rr(2, 6.5, 12, 8.5, M), { ...Bt, gap: W }),
      L(pill(7.25, 9.25, 1.5, 3))
    ]
  },
  menu: {
    label: '菜单',
    key: 'wide',
    layers: [
      // Three bars of equal length, 2 thick and 2.5 apart; the middle one is blue. Drawn as
      // strokes, so the motion can draw them on without running past their ends.
      L('M2 3.5H14', { sw: 2, ...Bt }),
      L('M2 8H14', { sw: 2 }),
      L('M2 12.5H14', { sw: 2, ...Bt })
    ]
  },
  grid: {
    label: '网格',
    key: 'square',
    layers: [
      // Nine light tiles, three by three, a gap of 1 apart; the centre tile is blue.
      L([0, 1, 2].flatMap((i) => [0, 1, 2].filter((j) => i !== 1 || j !== 1).map((j) => rr(2 + (i * 13) / 3, 2 + (j * 13) / 3, 10 / 3, 10 / 3, 1))).join(''), Bt),
      L(rr(2 + 13 / 3, 2 + 13 / 3, 10 / 3, 10 / 3, 1))
    ]
  },
  list: {
    label: '列表',
    key: 'landscape',
    layers: [
      // Three rows: a blue dot and a light bar one gap to its right. One layer per row's bar, so
      // the motion can lay them out one after another.
      L([3.25, 8, 12.75].map((y) => circ(2.25, y, 1.25)).join('')),
      L(pill(4.5, 2, 10.5, 2.5), Bt),
      L(pill(4.5, 6.75, 10.5, 2.5), Bt),
      L(pill(4.5, 11.5, 10.5, 2.5), Bt)
    ]
  },
  sun: {
    label: '太阳',
    key: 'circle',
    layers: [
      // A light disc ringed by eight blue dots, one gap out (dots instead of rays, which would
      // need slopes). The straight and the diagonal dots are separate layers.
      L(circ(8, 8, 4.25), Bt),
      L([0, 90, 180, 270].map((a) => circ(8 + 6.125 * Math.cos((a * Math.PI) / 180), 8 + 6.125 * Math.sin((a * Math.PI) / 180), 0.875)).join('')),
      L([45, 135, 225, 315].map((a) => circ(8 + 6.125 * Math.cos((a * Math.PI) / 180), 8 + 6.125 * Math.sin((a * Math.PI) / 180), 0.875)).join(''))
    ]
  },
  'rotate-cw': {
    label: '顺时针旋转',
    key: 'circle',
    layers: [
      // history's arrow turned the other way, without the hands: a light ring open at the upper
      // right, drawn clockwise from just below the right up to the opening, where the blue head
      // points on round, down and to the right.
      L('M13.909 9.042A6 6 0 1 1 12.243 3.757', { ...Bt, sw: 2, part: 'arrow' }),
      L(polygon([[15.008, 6.522], [9.768, 6.232], [14.718, 1.282]], 1), { part: 'arrow' })
    ]
  },
  'chart-bar': {
    label: '图表',
    key: 'square',
    layers: [
      // Three bars a gap of 1 apart on one baseline; the tallest, in the middle, is blue. One
      // layer per bar, so the motion can raise them one after another.
      L(rr(2, 7.5, 10 / 3, 6.5, 1), Bt),
      L(rr(2 + 13 / 3, 2, 10 / 3, 12, 1)),
      L(rr(2 + 26 / 3, 5, 10 / 3, 9, 1), Bt)
    ]
  },
  'chart-pie': {
    label: '饼图',
    key: 'circle',
    layers: [
      // A light disc with its upper right quarter cut away along two straight seams 1 wide; the
      // quarter is blue, clipped from the same disc so it keeps its outline exactly.
      L(circ(8, 8, 7), { ...Bt, cut: [C(rr(7.5, -1, 10, 9.5))] }),
      L(circ(8, 8, 7), { clip: rr(8.5, 0, 8, 7.5) })
    ]
  },
  filter: {
    label: '筛选',
    key: 'circle',
    layers: [
      // A funnel needs slopes, so filter uses the other common sign: three lines that get shorter
      // (8, 5.5 and 3 long), centred on a light disc as in the status marks.
      L(circ(8, 8, 7), Bt),
      L('M4.75 5.5H11.25', { sw: K }),
      L('M6 8H10', { sw: K }),
      L('M7.25 10.5H8.75', { sw: K })
    ]
  },
  briefcase: {
    label: '公文包',
    key: 'landscape',
    layers: [
      // A blue handle behind a light case, which cuts a gap of W round itself; a blue clasp
      // centred on the case, 3 in from its top and bottom.
      L('M5.75 6V3.75A1 1 0 0 1 6.75 2.75H9.25A1 1 0 0 1 10.25 3.75V6', { sw: K }),
      L(rr(1, 5.5, 14, 8.5, M), { ...Bt, gap: W }),
      L(rr(6.5, 8.5, 3, 2.5, 1))
    ]
  },
  keyboard: {
    label: '键盘',
    key: 'wide',
    layers: [
      // A light keyboard with two rows of four blue keys and a space bar under them; the corner
      // keys sit 2.25 in from both nearby edges. One layer per row, so the motion can press them
      // one after another.
      L(rr(1, 2.5, 14, 11, R), Bt),
      L([0, 1, 2, 3].map((k) => circ(4 + (k * 8) / 3, 5.5, 0.75)).join('')),
      L([0, 1, 2, 3].map((k) => circ(4 + (k * 8) / 3, 8, 0.75)).join('')),
      L(pill(5.5, 9.875, 5, D))
    ]
  },
  toggle: {
    label: '切换开关',
    key: 'flat',
    layers: [
      // A light track and a blue knob at its left end, 1 in from the track's top, bottom and end.
      L(pill(1, 4, 14, 8), Bt),
      L(circ(5, 8, 3))
    ]
  },
  'circle-minus': {
    label: '移除',
    key: 'circle',
    layers: [
      // circle-plus without its upright stroke.
      L(circ(8, 8, 7), Bt),
      L('M5 8H11', { sw: K })
    ]
  },
  'circle-dot': {
    label: '单选',
    key: 'circle',
    layers: [
      // A selected radio button: a light disc and a blue dot at its centre, 4 in from the rim.
      L(circ(8, 8, 7), Bt),
      L(circ(8, 8, 3))
    ]
  },
  checkbox: {
    label: '复选框',
    key: 'square',
    layers: [
      // A light box with circle-check's check, centred.
      L(rr(2, 2, 12, 12, R), Bt),
      L('M5.25 7.75L7.25 9.75L10.75 6.25', { sw: K })
    ]
  },
  'plus-square': {
    label: '新增',
    key: 'square',
    layers: [
      L(rr(2, 2, 12, 12, R), Bt),
      L('M8 5V11', { sw: K }),
      L('M5 8H11', { sw: K })
    ]
  },
  'more-horizontal': {
    label: '更多',
    key: 'flat',
    layers: [
      // A light capsule (toggle's track) with three blue dots a gap of 1 apart; the outer dots
      // are concentric with the capsule's round ends. One layer per dot, so the motion can put
      // them down one after another.
      L(pill(1, 4, 14, 8), Bt),
      L(circ(5, 8, 1)),
      L(circ(8, 8, 1)),
      L(circ(11, 8, 1))
    ]
  },
  loader: {
    label: '加载',
    key: 'circle',
    layers: [
      // A light ring (history's: stroke 2, outer edge on the keyline) with a blue quarter printed
      // on it from the top round to the right; its round ends stay inside the ring.
      L(circ(8, 8, 6), { ...Bt, sw: 2 }),
      L('M8 2A6 6 0 0 1 14 8', { sw: 2 })
    ]
  },
  appearance: {
    label: '外观',
    key: 'circle',
    layers: [
      // One disc, half light and half blue: the blue half is clipped from the same disc, so it
      // keeps the outline exactly and meets the light half with no seam.
      L(circ(8, 8, 7), Bt),
      L(circ(8, 8, 7), { clip: rr(8, 0, 9, 16, 0) })
    ]
  },
  'rotate-ccw': {
    label: '逆时针旋转',
    key: 'circle',
    layers: [
      // rotate-cw mirrored: the ring opens at the upper left and the head points on round
      // counterclockwise, down and to the left.
      L('M2.091 9.042A6 6 0 1 0 3.757 3.757', { ...Bt, sw: 2, part: 'arrow' }),
      L(polygon([[1.282, 1.282], [6.232, 6.232], [0.992, 6.522]], 1), { part: 'arrow' })
    ]
  },
  'log-in': {
    label: '登录',
    key: 'square',
    layers: [
      // log-out turned round: the light door on the right and the blue arrow coming in from the
      // left, its head on the door, cutting a gap of W round itself.
      L(rr(6.5, 2, 7.5, 12, M), Bt),
      L(polygon([[2, 7.25], [7.5, 7.25], [7.5, 4.5], [11.41, 8], [7.5, 11.5], [7.5, 8.75], [2, 8.75]], [0.75, 0, 1, 1, 1, 0, 0.75]), { gap: W })
    ]
  },
  sidebar: {
    label: '侧边栏',
    key: 'landscape',
    layers: [
      // One light window with a blue side panel 4 wide along its left edge: the panel keeps the
      // window's corners on the outside and is square on the inside, and its gap cuts a straight
      // seam 1 wide out of the window. The window runs on under the panel, so the panel can
      // slide out of it.
      L(rr(1, 2, 14, 12, R3), Bt),
      L(rr(1, 2, 4, 12, [R3, 0, 0, R3]), { gap: W })
    ]
  },
  undo: {
    label: '撤销',
    key: 'square',
    layers: [
      // rotate-ccw's ring and head as a U-turn: a light band (stroke 2) runs from the tail at the
      // bottom round the right and back along the top, where the blue head points left. Drawn
      // from the tail, so the motion can draw it on toward the head. The head's base corners
      // sit 1.25 out, so its rounded top still reaches the keyline.
      L('M5 13H8.625A4.375 4.375 0 0 0 8.625 4.25H5.5', { ...Bt, sw: 2, part: 'arrow' }),
      L(polygon([[5.5, 0.75], [5.5, 7.75], [1.59, 4.25]], 1), { part: 'arrow' })
    ]
  },
  redo: {
    label: '重做',
    key: 'square',
    layers: [
      // undo mirrored.
      L('M11 13H7.375A4.375 4.375 0 0 1 7.375 4.25H10.5', { ...Bt, sw: 2, part: 'arrow' }),
      L(polygon([[10.5, 0.75], [14.41, 4.25], [10.5, 7.75]], 1), { part: 'arrow' })
    ]
  },
  'arrow-left-right': {
    label: '左右互换',
    key: 'circle',
    layers: [
      // The status-mark family: a light disc and two blue arrows, right above and left below,
      // their heads the allowed 45°. Two marks share the central 8, so they take the lighter D
      // line and small heads, leaving clear light between each head and the other shaft.
      L(circ(8, 8, 7), Bt),
      L('M5 6H11M9.75 4.75L11 6L9.75 7.25', { sw: D }),
      L('M11 10H5M6.25 8.75L5 10L6.25 11.25', { sw: D })
    ]
  },
  'arrow-up-down': {
    label: '上下排序',
    key: 'circle',
    layers: [
      // arrow-left-right turned a quarter: up on the left, down on the right.
      L(circ(8, 8, 7), Bt),
      L('M6 11V5M4.75 6.25L6 5L7.25 6.25', { sw: D }),
      L('M10 5V11M8.75 9.75L10 11L11.25 9.75', { sw: D })
    ]
  },
  'align-left': {
    label: '左对齐',
    key: 'wide',
    layers: [
      // menu's three bars with a short blue one in the middle, flush left. Drawn from the side
      // they are aligned to, so the motion writes them on from there.
      L('M2 3.5H14', { sw: 2, ...Bt }),
      L('M2 8H9', { sw: 2 }),
      L('M2 12.5H14', { sw: 2, ...Bt })
    ]
  },
  'align-center': {
    label: '居中对齐',
    key: 'wide',
    layers: [
      L('M2 3.5H14', { sw: 2, ...Bt }),
      L('M4.5 8H11.5', { sw: 2 }),
      L('M2 12.5H14', { sw: 2, ...Bt })
    ]
  },
  'align-right': {
    label: '右对齐',
    key: 'wide',
    layers: [
      L('M14 3.5H2', { sw: 2, ...Bt }),
      L('M14 8H7', { sw: 2 }),
      L('M14 12.5H2', { sw: 2, ...Bt })
    ]
  },
  table: {
    label: '表格',
    key: 'landscape',
    layers: [
      // One sheet cut by straight seams 1 wide: a blue header row on top, then two light rows of
      // two cells. Every piece is taken from the same outline, so it keeps the sheet's corners.
      L(rr(1, 2, 14, 12, R3), { clip: rr(-1, -1, 18, 6) }),
      L(rr(1, 2, 14, 12, R3), { ...Bt, clip: rr(-1, 6, 18, 3.5), cut: [C(rr(7.5, -1, 1, 18))] }),
      L(rr(1, 2, 14, 12, R3), { ...Bt, clip: rr(-1, 10.5, 18, 7), cut: [C(rr(7.5, -1, 1, 18))] })
    ]
  },
  'message-circle': {
    label: '消息',
    key: 'circle',
    layers: [
      // A round bubble whose lower left quarter is square, the corner that says speech (as
      // message-square's), with three blue dots a gap of 1 apart. One layer per dot, so the
      // motion can make them hop one after another.
      L('M1 8A7 7 0 1 1 8 15H1Z', Bt),
      L(circ(5, 8, 1)),
      L(circ(8, 8, 1)),
      L(circ(11, 8, 1))
    ]
  },
  'messages-square': {
    label: '对话',
    key: 'landscape',
    layers: [
      // Two bubbles facing each other, drawn like copy: the blue one behind at the top right,
      // its square corner at the bottom right; the light one in front at the bottom left, its
      // square corner at the bottom left, cutting a gap of W out of the other and covering about
      // a third of it. Two blue lines on the front bubble, one layer each.
      L(rr(5, 2, 10, 8, [M, M, 0, M])),
      L(rr(1, 6, 10, 8, [M, M, M, 0]), { ...Bt, gap: W }),
      L(pill(3.25, 8.25, 5, D)),
      L(pill(3.25, 10.5, 3, D))
    ]
  },
  'app-window': {
    label: '应用窗口',
    key: 'landscape',
    layers: [
      // A light window whose title bar is blue, clipped from the window so it keeps its top
      // corners and meets the page with no seam; two blue lines of content on the page.
      L(rr(1, 2, 14, 12, R3), Bt),
      L(rr(1, 2, 14, 12, R3), { clip: rr(-1, -1, 18, 6.5) }),
      L(pill(3.25, 8, 7, D)),
      L(pill(3.25, 10.5, 4.5, D))
    ]
  },
  columns: {
    label: '分栏',
    key: 'landscape',
    layers: [
      // One light page in three columns 4 wide: the blue middle column, running top to bottom,
      // cuts the two straight seams 1 wide out of the page with its gap. The page runs on under
      // it, so the column can move and the outer columns widen and narrow with it.
      L(rr(1, 2, 14, 12, R3), Bt),
      L(rr(6, 2, 4, 12), { gap: W })
    ]
  },
  indent: {
    label: '增加缩进',
    key: 'wide',
    layers: [
      // menu's light bars at the top and bottom; the middle line is blue and set in, with a
      // small blue chevron (the allowed 45°) pointing at it, a gap of 1 from it and the bars.
      L('M2 3.5H14', { sw: 2, ...Bt }),
      L('M2 12.5H14', { sw: 2, ...Bt }),
      L('M2.5 6.25L4.25 8L2.5 9.75M7 8H14', { sw: K })
    ]
  },
  outdent: {
    label: '减少缩进',
    key: 'wide',
    layers: [
      // indent with the chevron pointing back to the left.
      L('M2 3.5H14', { sw: 2, ...Bt }),
      L('M2 12.5H14', { sw: 2, ...Bt }),
      L('M4.25 6.25L2.5 8L4.25 9.75M7 8H14', { sw: K })
    ]
  },
  type: {
    label: '字体',
    key: 'square',
    layers: [
      // The text-format family: a light tile with a blue letter drawn with the K stroke, kept
      // inside the central 8. One layer per stroke, so the motion can write them in order.
      L(rr(2, 2, 12, 12, R), Bt),
      L('M5 5H11', { sw: K }),
      L('M8 5V11', { sw: K })
    ]
  },
  heading: {
    label: '标题',
    key: 'square',
    layers: [
      L(rr(2, 2, 12, 12, R), Bt),
      L('M5.25 4.5V11.5', { sw: K }),
      L('M10.75 4.5V11.5', { sw: K }),
      L('M5.25 8H10.75', { sw: K })
    ]
  },
  bold: {
    label: '加粗',
    key: 'square',
    layers: [
      // A B of straight strokes and two half-round bowls, the lower one a little wider; drawn
      // in one stroke from the waist, round the lower bowl, up the stem and round the upper one.
      L(rr(2, 2, 12, 12, R), Bt),
      L('M5.5 8H8.75A1.75 1.75 0 0 1 8.75 11.5H5.5V4.5H8.25A1.75 1.75 0 0 1 8.25 8', { sw: K })
    ]
  },
  underline: {
    label: '下划线',
    key: 'square',
    layers: [
      // A U and, a gap of 1 below it, the line.
      L(rr(2, 2, 12, 12, R), Bt),
      L('M6 4.75V6.75A2 2 0 0 0 10 6.75V4.75', { sw: K }),
      L('M4.75 11.25H11.25', { sw: K })
    ]
  },
  maximize: {
    label: '全屏',
    key: 'square',
    layers: [
      // A light screen with four blue corner marks pointing out, 2 in from its edges. One layer
      // per corner, so the motion can push them out to the edges.
      L(rr(2, 2, 12, 12, R), Bt),
      L('M4.75 6.75V4.75H6.75', { sw: K }),
      L('M9.25 4.75H11.25V6.75', { sw: K }),
      L('M11.25 9.25V11.25H9.25', { sw: K }),
      L('M6.75 11.25H4.75V9.25', { sw: K })
    ]
  },
  minimize: {
    label: '退出全屏',
    key: 'square',
    layers: [
      // maximize's corner marks turned to point in, in the lighter D line: four marks meet near
      // the centre, so their corners keep 1.75 of light between them and at 16px don't close up
      // into a plus.
      L(rr(2, 2, 12, 12, R), Bt),
      L('M4.75 6.5H6.5V4.75', { sw: D }),
      L('M9.5 4.75V6.5H11.25', { sw: D }),
      L('M11.25 9.5H9.5V11.25', { sw: D }),
      L('M6.5 11.25V9.5H4.75', { sw: D })
    ]
  },
  hash: {
    label: '话题',
    key: 'circle',
    layers: [
      // An upright hash on a light disc, as the status marks: two uprights, then two cross bars,
      // in the D line and kept inside the central 8, so the four lines don't fill the disc.
      L(circ(8, 8, 7), Bt),
      L('M6.5 5V11M9.5 5V11', { sw: D }),
      L('M5 6.5H11M5 9.5H11', { sw: D })
    ]
  },
  notebook: {
    label: '笔记本',
    key: 'portrait',
    layers: [
      // A light notebook with three blue rings crossing its left edge, cutting a gap of W round
      // themselves (as calendar's posts), and a blue label line on the cover.
      L(rr(3.5, 1, 10.5, 14, M), Bt),
      L(pill(7.25, 5, 4, D)),
      L(pill(2, 3.375, 3, D) + pill(2, 7.375, 3, D) + pill(2, 11.375, 3, D), { gap: W })
    ]
  },
  'cloud-upload': {
    label: '上传到云端',
    key: 'wide',
    layers: [
      // A light cloud of a long pill and one round top, with a smaller upload arrow standing on
      // it, cutting a gap of W round itself.
      L(pill(1, 7, 14, 6.5) + circ(8.5, 7, 4.5), Bt),
      L(polygon([[8, 4.59], [10.5, 7.5], [8.75, 7.5], [8.75, 11.5], [7.25, 11.5], [7.25, 7.5], [5.5, 7.5]], [1, 0.5, 0, 0.75, 0.75, 0, 0.5]), { gap: W })
    ]
  },
  'text-cursor': {
    label: '文本光标',
    key: 'wide',
    layers: [
      // A light text field with a line of typed text and an I-beam cursor after it, both blue
      // and both 2.25 in from the field's edges.
      L(rr(1, 2.5, 14, 11, R), Bt),
      L(pill(3.25, 7.375, 3.5, D)),
      L('M9 5.25V10.75M7.5 5.25H10.5M7.5 10.75H10.5', { sw: K })
    ]
  },
  'text-size': {
    label: '字号',
    key: 'square',
    layers: [
      // type's tile with a large T and, standing on the same baseline, a small one.
      L(rr(2, 2, 12, 12, R), Bt),
      L('M4.75 4.75H9.25M7 4.75V11.25', { sw: K }),
      L('M9.75 8.25H11.25M10.5 8.25V11.25', { sw: K })
    ]
  },
  'panel-bottom': {
    label: '底部面板',
    key: 'landscape',
    layers: [
      // sidebar turned on its side: a light window with a blue panel 3.5 high along its bottom
      // edge, whose gap cuts a straight seam 1 wide out of the window running on under it.
      L(rr(1, 2, 14, 12, R3), Bt),
      L(rr(1, 10.5, 14, 3.5, [0, 0, R3, R3]), { gap: W })
    ]
  },
  rows: {
    label: '分行',
    key: 'landscape',
    layers: [
      // columns turned on its side: three rows a third high; the blue middle row cuts the seams
      // out of the light page running on under it.
      L(rr(1, 2, 14, 12, R3), Bt),
      L(rr(1, 3 + 10 / 3, 14, 10 / 3), { gap: W })
    ]
  },
  'layout-dashboard': {
    label: '数据看板',
    key: 'square',
    layers: [
      // Four cards in two columns a gap of 1 apart: tall over short on the left, short over
      // tall on the right; the tall left card is blue. The outer corners are rounded at M, the
      // inner ones at 1, so the four together keep one rounded outline.
      L(rr(2, 2, 5.5, 7, [M, 1, 1, 1])),
      L(rr(2, 10, 5.5, 4, [1, 1, 1, M]), Bt),
      L(rr(8.5, 2, 5.5, 4, [1, M, 1, 1]), Bt),
      L(rr(8.5, 7, 5.5, 7, [1, 1, M, 1]), Bt)
    ]
  },
  kanban: {
    label: '看板',
    key: 'landscape',
    layers: [
      // A light board with three blue lanes of cards hanging from the same top line, a gap of
      // 1 apart and 2.25 in from the board's edges. One layer per lane, so a card can move.
      L(rr(1, 2, 14, 12, R3), Bt),
      L(rr(3.25, 4.25, 2.5, 7.5, 1)),
      L(rr(6.75, 4.25, 2.5, 4, 1)),
      L(rr(10.25, 4.25, 2.5, 5.5, 1))
    ]
  },
  folders: {
    label: '多个文件夹',
    key: 'landscape',
    layers: [
      // Two folders drawn like copy: the blue one behind at the top right, the light one in
      // front at the bottom left, cutting a gap of W out of it and covering about a third of it.
      L(body(5, 3.5, 10, 7, M, [{ x: 5, w: 4.5, h: 1.5, c: 0.75 }])),
      L(body(1, 8, 9.5, 6, M, [{ x: 1, w: 4, h: 1.5, c: 0.75 }]), { ...Bt, gap: W })
    ]
  },
  notepad: {
    label: '记事本',
    key: 'portrait',
    layers: [
      // A pad of paper: a blue gummed band on top cut off by a straight seam (as package's lid),
      // and two blue lines on the light sheet.
      L(rr(2, 1, 12, 14, M), { clip: rr(-1, -1, 18, 4) }),
      L(rr(2, 1, 12, 14, M), { ...Bt, clip: rr(-1, 4, 18, 13) }),
      L(pill(5, 7.75, 6, D) + pill(5, 10.375, 6, D))
    ]
  },
  headset: {
    label: '客服耳麦',
    key: 'live',
    layers: [
      // headphones with a boom: a light arm (a thin support, as the headband) runs from under
      // the left cup to a blue mic one gap clear of the right cup; the cups cut a gap of W round
      // themselves.
      L('M1.625 10V8a6.375 6.375 0 0 1 12.75 0V10', { sw: 1.25, ...Bt }),
      L('M3 13.25H8.5', { sw: D, ...Bt, part: 'boom' }),
      L(pill(7.75, 12.375, 2.75, 1.75), { part: 'boom' }),
      L(rr(1, 9, 3.5, 6, r), { gap: W }),
      L(rr(11.5, 9, 3.5, 6, r), { gap: W })
    ]
  },
  'chart-donut': {
    label: '环形图',
    key: 'circle',
    layers: [
      // chart-pie with a hole of radius 3.5: a light ring whose upper right quarter is cut away
      // along two straight seams 1 wide, and that quarter in blue, clipped from the same ring.
      L(circ(8, 8, 7), { ...Bt, cut: [C(circ(8, 8, 3.5)), C(rr(7.5, -1, 10, 9.5))] }),
      L(circ(8, 8, 7), { clip: rr(8.5, 0, 8, 7.5), cut: [C(circ(8, 8, 3.5))] })
    ]
  },
  'chart-column-stacked': {
    label: '堆叠柱状图',
    key: 'square',
    layers: [
      // chart-bar's three bars, each cut by a straight seam 1 wide: a blue lower part and a
      // light upper part, both clipped from the bar so they keep its corners.
      ...[[2, 7.5, 10.5], [2 + 13 / 3, 2, 8], [2 + 26 / 3, 5, 9.5]].flatMap(([x, y, s]) => [
        L(rr(x, y, 10 / 3, 14 - y, 1), { clip: rr(x - 1, s, 6, 6) }),
        L(rr(x, y, 10 / 3, 14 - y, 1), { ...Bt, clip: rr(x - 1, 0, 6, s - 1) })
      ])
    ]
  },
  'chart-gantt': {
    label: '甘特图',
    key: 'landscape',
    layers: [
      // A light board with three blue task bars, staggered to the right, a gap of 1 apart and
      // 2.25 in from the board's edges. One layer per bar.
      L(rr(1, 2, 14, 12, R3), Bt),
      L(pill(3.25, 4.25, 5, 11 / 6)),
      L(pill(6, 4.25 + 17 / 6, 5, 11 / 6)),
      L(pill(9, 4.25 + 34 / 6, 3.75, 11 / 6))
    ]
  },
  'chart-candlestick': {
    label: 'K 线图',
    key: 'square',
    layers: [
      // Three candles on chart-bar's columns: a body and a wick through it, one element each;
      // the middle one is blue. One layer per candle.
      L(pill(2 + 5 / 3 - D / 2, 4, D, 8) + rr(2, 6, 10 / 3, 4.5, 1), Bt),
      L(pill(8 - D / 2, 2, D, 9) + rr(2 + 13 / 3, 4, 10 / 3, 4.5, 1)),
      L(pill(2 + 26 / 3 + 5 / 3 - D / 2, 4.5, D, 9.5) + rr(2 + 26 / 3, 6.5, 10 / 3, 4.5, 1), Bt)
    ]
  },
  presentation: {
    label: '演示',
    key: 'square',
    layers: [
      // A light board with a small blue bar chart, and one gap below it a blue leg on the
      // board's centre line. One layer per bar.
      L(rr(2, 2, 12, 8.5, M), Bt),
      L(pill(5.125, 5.5, D, 3)),
      L(pill(7.375, 4, D, 4.5)),
      L(pill(9.625, 5, D, 3.5)),
      L(rr(7, 11.5, 2, 2.5, [0, 0, 1, 1]))
    ]
  },
  'alarm-clock': {
    label: '闹钟',
    key: 'square',
    layers: [
      // clock's face, a little smaller, with two blue bells behind its upper corners; the face
      // cuts a gap of W round itself. The hands are kept 2 clear of the rim.
      L(circ(3.75, 3.75, 1.75) + circ(12.25, 3.75, 1.75)),
      L(circ(8, 8.75, 5.25), { ...Bt, gap: W }),
      L('M8 6.25V8.75', { sw: K }),
      L('M8 8.75H10', { sw: K })
    ]
  },
  password: {
    label: '密码',
    key: 'wide',
    layers: [
      // text-cursor's field with three masked characters (blue dots a gap of 1 apart) and the
      // cursor after them, 2 clear of the field's edges. One layer per dot.
      L(rr(1, 2.5, 14, 11, R), Bt),
      L(circ(4.125, 8, 0.875)),
      L(circ(6.875, 8, 0.875)),
      L(circ(9.625, 8, 0.875)),
      L('M12.25 5.25V10.75', { sw: K })
    ]
  },
  'lock-keyhole': {
    label: '锁孔',
    key: 'portrait',
    layers: [
      // lock with a keyhole (a round hole and a slot below it, one shape) in place of the slot.
      L('M4.75 7V5a3.25 3.25 0 0 1 6.5 0V7', { sw: K }),
      L(rr(2, 6.5, 12, 8.5, M), { ...Bt, gap: W }),
      L(circ(8, 10, 1.5) + rr(7.25, 10, 1.5, 3, [0, 0, 0.75, 0.75]))
    ]
  },
  pause: {
    label: '暂停',
    key: 'circle',
    layers: [
      // play's disc with two blue bars 2 wide and 1.5 apart, centred. One layer per bar.
      L(circ(8, 8, 7), Bt),
      L(rr(5.25, 5, 2, 6, 1)),
      L(rr(8.75, 5, 2, 6, 1))
    ]
  },
  stop: {
    label: '停止',
    key: 'circle',
    layers: [
      L(circ(8, 8, 7), Bt),
      L(rr(5.25, 5.25, 5.5, 5.5, r))
    ]
  },
  'skip-forward': {
    label: '下一首',
    key: 'circle',
    layers: [
      // play's triangle, smaller (same proportions), and a blue bar one gap past its tip; the
      // two together are centred on the disc.
      L(circ(8, 8, 7), Bt),
      L(polygon([[4.5, 5], [9.18, 8], [4.5, 11]], 1)),
      L(rr(10, 5, 1.5, 6, 0.75))
    ]
  },
  'skip-back': {
    label: '上一首',
    key: 'circle',
    layers: [
      // skip-forward mirrored.
      L(circ(8, 8, 7), Bt),
      L(polygon([[11.5, 5], [11.5, 11], [6.82, 8]], 1)),
      L(rr(4.5, 5, 1.5, 6, 0.75))
    ]
  },
  'audio-lines': {
    label: '音频波形',
    key: 'live',
    layers: [
      // Five bars 2 thick and a gap of 1 apart, centred on one line and tallest in the middle,
      // which is blue. One layer per bar, so the motion can make them bounce in turn.
      L('M2 7V9', { sw: 2, ...Bt }),
      L('M5 4.5V11.5', { sw: 2, ...Bt }),
      L('M8 2V14', { sw: 2 }),
      L('M11 4.5V11.5', { sw: 2, ...Bt }),
      L('M14 7V9', { sw: 2, ...Bt })
    ]
  },
  'picture-in-picture': {
    label: '画中画',
    key: 'landscape',
    layers: [
      // A light window with a small blue window in its lower right corner, 2.25 from both
      // nearby edges.
      L(rr(1, 2, 14, 12, R3), Bt),
      L(rr(8.25, 8.5, 4.5, 3.25, 1))
    ]
  },
  subtitles: {
    label: '字幕',
    key: 'landscape',
    layers: [
      // A light screen with two rows of caption text near its bottom, each row two blue lines a
      // gap of 1 apart, 2.25 in from the sides and the bottom. One layer per row.
      L(rr(1, 2, 14, 12, R3), Bt),
      L(pill(3.25, 8, 3, D) + pill(7.25, 8, 5.5, D)),
      L(pill(3.25, 10.5, 5.5, D) + pill(9.75, 10.5, 3, D))
    ]
  },
  save: {
    label: '保存',
    key: 'square',
    layers: [
      // A diskette: a light case with a blue shutter hanging from its top edge and a blue label
      // standing on its bottom edge, both clipped to the case so they follow its outline there.
      L(rr(2, 2, 12, 12, M), Bt),
      L(rr(5, 2, 5, 3.5, [0, 0, 1, 1]), { clip: rr(2, 2, 12, 12, M) }),
      L(rr(4, 8.5, 8, 5.5, [r, r, 0, 0]), { clip: rr(2, 2, 12, 12, M) })
    ]
  },
  'battery-medium': {
    label: '电量中',
    key: 'wide',
    layers: [
      // battery-full with two cells.
      L(rr(1, 2.5, 12.5, 11, R) + rr(13.5, 6, 1.5, 4, [0, 0.75, 0.75, 0]), Bt),
      L(pill(3.75, 5, D, 6)),
      L(pill(6.25, 5, D, 6))
    ]
  },
  'battery-low': {
    label: '电量低',
    key: 'wide',
    layers: [
      // battery-full with one cell.
      L(rr(1, 2.5, 12.5, 11, R) + rr(13.5, 6, 1.5, 4, [0, 0.75, 0.75, 0]), Bt),
      L(pill(3.75, 5, D, 6))
    ]
  },
  mouse: {
    label: '鼠标',
    key: 'tall',
    layers: [
      // A light mouse (a capsule 10 wide) split between its two buttons by a straight seam 1
      // wide from the top, and a blue wheel one gap below the seam's end.
      L(pill(3, 1, 10, 14), { ...Bt, cut: [C(rr(7.5, -1, 1, 4.5))] }),
      L(pill(7.25, 4.5, 1.5, 3))
    ]
  },
  tablet: {
    label: '平板',
    key: 'portrait',
    layers: [
      // phone at the wider portrait size, with the same two blue lines.
      L(rr(2, 1, 12, 14, R), Bt),
      L(pill(6.5, 3, 3, D) + pill(6, 11.75, 4, D))
    ]
  },
  usb: {
    label: 'U 盘',
    key: 'tall',
    layers: [
      // A light stick and, one gap above it, a blue connector with two square holes in it.
      L(rr(5, 1, 6, 3.5, [1, 1, 0, 0]), { cut: [C(rr(6.375, 2, 1.25, 1.25) + rr(8.375, 2, 1.25, 1.25))] }),
      L(rr(3, 5.5, 10, 9.5, M), Bt)
    ]
  },
  plug: {
    label: '插头',
    key: 'square',
    layers: [
      // Two blue prongs, one gap above a light body whose bottom corners are rounded right down,
      // and one gap below it a short blue cable on the centre line.
      L(pill(5.25, 2, 1.5, 3.5) + pill(9.25, 2, 1.5, 3.5)),
      L(rr(2, 6.5, 12, 4, [1, 1, 2, 2]), Bt),
      L(rr(7, 11.5, 2, 2.5, [0, 0, 1, 1]))
    ]
  },
  disc: {
    label: '光盘',
    key: 'circle',
    layers: [
      // A light disc with a blue hub ring (its hole white) and a short blue glint, 2 in from
      // the rim, that shows it turning.
      L(circ(8, 8, 7), Bt),
      L(circ(8, 8, 2.5), { cut: [C(circ(8, 8, 1))] }),
      L('M3.75 8A4.25 4.25 0 0 1 8 3.75', { sw: D })
    ]
  },
  speaker: {
    label: '音箱',
    key: 'portrait',
    layers: [
      // A light cabinet with a small blue tweeter and a large blue woofer on its centre line,
      // 2.25 in from the top and the bottom.
      L(rr(2, 1, 12, 14, M), Bt),
      L(circ(8, 4.5, 1.25)),
      L(circ(8, 10, 2.75))
    ]
  },
  router: {
    label: '路由器',
    key: 'landscape',
    layers: [
      // Two blue antennas one gap above a light box with three blue lights, 2.25 in from its
      // left and bottom edges. One layer per light.
      L(pill(3.5, 2, 1.5, 4.5) + pill(11, 2, 1.5, 4.5)),
      L(rr(1, 7.5, 14, 6.5, M), Bt),
      L(circ(4, 11, 0.75)),
      L(circ(6.5, 11, 0.75)),
      L(circ(9, 11, 0.75))
    ]
  },
  banknote: {
    label: '纸币',
    key: 'wide',
    layers: [
      // A light note with a blue round mark in the middle and a blue dot towards each end.
      L(rr(1, 2.5, 14, 11, R), Bt),
      L(circ(8, 8, 2.5)),
      L(circ(4, 8, 0.75) + circ(12, 8, 0.75))
    ]
  },
  meh: {
    label: '一般',
    key: 'circle',
    layers: [
      // smile with a straight mouth.
      L(circ(8, 8, 7), Bt),
      L(pill(5.375, 5.25, D, 2) + pill(9.375, 5.25, D, 2)),
      L('M5.75 10.5H10.25', { sw: D })
    ]
  },
  frown: {
    label: '难过',
    key: 'circle',
    layers: [
      // smile with the mouth turned over.
      L(circ(8, 8, 7), Bt),
      L(pill(5.375, 5.25, D, 2) + pill(9.375, 5.25, D, 2)),
      L('M5.5 11.5a2.5 2.5 0 0 1 5 0', { sw: D })
    ]
  },
  laugh: {
    label: '大笑',
    key: 'circle',
    layers: [
      // smile with the mouth wide open: a blue half disc.
      L(circ(8, 8, 7), Bt),
      L(pill(5.375, 5.25, D, 2) + pill(9.375, 5.25, D, 2)),
      L('M5.25 9H10.75A2.75 2.75 0 0 1 5.25 9Z', { sw: D })
    ]
  },
  terminal: {
    label: '终端',
    key: 'landscape',
    layers: [
      // A light window with a blue prompt (a chevron, the allowed 45°) and a cursor line on its
      // baseline; the prompt sits 2.25 in from the left.
      L(rr(1, 2, 14, 12, R3), Bt),
      L('M4 6L6 8L4 10', { sw: K }),
      L(pill(7.5, 9.375, 4, D))
    ]
  },
  code: {
    label: '代码',
    key: 'square',
    layers: [
      // type's tile with a pair of blue angle brackets (45°), a gap of 1 apart. One layer each.
      L(rr(2, 2, 12, 12, R), Bt),
      L('M6.75 6L4.75 8L6.75 10', { sw: K }),
      L('M9.25 6L11.25 8L9.25 10', { sw: K })
    ]
  },
  brackets: {
    label: '方括号',
    key: 'square',
    layers: [
      // type's tile with a pair of blue square brackets, 2.25 in from its edges. One layer each.
      L(rr(2, 2, 12, 12, R), Bt),
      L('M6.5 5H5V11H6.5', { sw: K }),
      L('M9.5 5H11V11H9.5', { sw: K })
    ]
  },
  umbrella: {
    label: '雨伞',
    key: 'square',
    layers: [
      // A light canopy (a half disc whose two corners are rounded at 0.75) and, one gap below it,
      // a blue handle on its centre line ending in a hook.
      L('M2.804 8A0.75 0.75 0 0 1 2.062 7.143A6 6 0 0 1 13.938 7.143A0.75 0.75 0 0 1 13.196 8Z', Bt),
      L('M8 9.75V12A1.25 1.25 0 0 1 5.5 12', { sw: K })
    ]
  },
  'cloud-rain': {
    label: '下雨',
    key: 'wide',
    layers: [
      // cloud-upload's cloud, lower and smaller, with three blue drops one gap below it. One
      // layer per drop.
      L(pill(1, 4.5, 14, 5) + circ(8.5, 5.5, 3), Bt),
      L(pill(3.875, 10.5, D, 3)),
      L(pill(7.375, 10.5, D, 3)),
      L(pill(10.875, 10.5, D, 3))
    ]
  },
  'cloud-snow': {
    label: '下雪',
    key: 'wide',
    layers: [
      // cloud-rain's cloud with blue flakes (dots) instead of drops. One layer per flake.
      L(pill(1, 4.5, 14, 5) + circ(8.5, 5.5, 3), Bt),
      L(circ(4.5, 11.375, 0.875)),
      L(circ(8, 12.625, 0.875)),
      L(circ(11.5, 11.375, 0.875))
    ]
  },
  backpack: {
    label: '书包',
    key: 'portrait',
    layers: [
      // A blue carry loop behind a light bag with a round top, which cuts a gap of W round itself;
      // a blue front pocket 2.25 in from the bag's sides and bottom.
      L('M6 4.5V3.25A1.5 1.5 0 0 1 7.5 1.75H8.5A1.5 1.5 0 0 1 10 3.25V4.5', { sw: K }),
      L(rr(2, 3.5, 12, 11.5, [5, 5, M, M]), { ...Bt, gap: W }),
      L(rr(4.25, 9.5, 7.5, 3.25, r))
    ]
  },
  'user-round': {
    label: '头像',
    key: 'circle',
    layers: [
      // An avatar: a light disc with a blue head and, one gap below it, blue shoulders clipped to
      // the disc so they follow its rim.
      L(circ(8, 8, 7), Bt),
      L(circ(8, 6.25, 2.5)),
      L(rr(3, 9.75, 10, 8, [5, 5, 0, 0]), { clip: circ(8, 8, 7) })
    ]
  },
  images: {
    label: '照片',
    key: 'landscape',
    layers: [
      // Two photos drawn like copy: a blue one behind at the top right, and in front a light one
      // with image's hill and sun, cutting a gap of W round itself and covering a third of it.
      L(rr(5.5, 2, 9.5, 8, M)),
      L(rr(1, 5.5, 10, 8.5, M), { ...Bt, gap: W }),
      L(circ(4.5, 17.5, 5.5), { clip: rr(1, 5.5, 10, 8.5, M) }),
      L(circ(7.625, 8.875, 1.125))
    ]
  },
  playlist: {
    label: '播放列表',
    key: 'wide',
    layers: [
      // menu's light bars, the lower two shortened to make room for play's blue triangle at the
      // bottom right (its tip drawn past the keyline so the rounded tip lands on it).
      L('M2 3.5H14', { sw: 2, ...Bt }),
      L('M2 8H9', { sw: 2, ...Bt }),
      L('M2 12.5H8.875', { sw: 2, ...Bt }),
      L(polygon([[10.75, 7.1], [15.6, 10.5], [10.75, 13.9]], 1))
    ]
  },
  'id-badge': {
    label: '工牌',
    key: 'portrait',
    layers: [
      // A light card hanging from a blue clip that crosses its top edge (as clipboard's), with
      // a small blue person on it: a head and, one gap below, shoulders.
      L(rr(2, 3, 12, 12, M), Bt),
      L(rr(5.5, 1, 5, 3.5, 1), { gap: W }),
      L(circ(8, 7.75, 1.5)),
      L(rr(5.25, 10.25, 5.5, 2.5, [2.75, 2.75, 0.75, 0.75]))
    ]
  },
  radio: {
    label: '收音机',
    key: 'landscape',
    layers: [
      // A blue antenna one gap above a light set with a blue speaker on the left and two blue
      // tuning lines on the right, each 2 to 2.25 in from the nearby edges.
      L(pill(11.5, 2, 1.5, 3)),
      L(rr(1, 6, 14, 8, M), Bt),
      L(circ(5, 10, 2)),
      L(pill(9, 8.25, 3.75, D) + pill(9, 10.5, 3.75, D))
    ]
  },
  star: {
    label: '星标',
    key: 'circle',
    layers: [
      // The five points are the star (GUIDE §1, slopes and points): every corner rounded at 0.5.
      // A true star is wider than tall, so it is drawn 6% taller to fill the circle; the tips
      // sit past the keyline so the rounded tips land on it. A small blue star on its face.
      L(polygon(starPts(8, 8.69, 7.88, 4.07, 1.058), 0.5), Bt),
      L(polygon(starPts(8, 8.69, 3.5, 1.8, 1.058), 0.5))
    ]
  },
  send: {
    label: '发送',
    key: 'square',
    layers: [
      // A paper plane: two triangular wings folded along a 45° line, mirror images of each other.
      // The lower wing is the body clipped in blue. The tips sit past the box so the rounded tips
      // (0.75) land on it.
      L(polygon([[0.45, 6], [14.45, 1.55], [10, 15.55], [7.4, 8.6]], [0.75, 0.75, 0.75, 0.5]), Bt),
      L(polygon([[0.45, 6], [14.45, 1.55], [10, 15.55], [7.4, 8.6]], [0.75, 0.75, 0.75, 0.5]), { clip: polygon([[21, -5], [21, 21], [-5, 21]]) })
    ]
  },
  moon: {
    label: '月亮',
    key: 'circle',
    layers: [
      // A crescent: the disc less a disc to the upper right, the two tips rounded at 0.5 by circles
      // touching both edges (only circles and arcs). A short blue glint, as heart's.
      L(crescent(7, 10.72, 5.28, 4.75), Bt),
      L('M3.75 9.5A4.5 4.5 0 0 0 6.5 12.25', { sw: D })
    ]
  },
  map: {
    label: '地图',
    key: 'landscape',
    layers: [
      // A folded map: three panels whose top and bottom edges zigzag at the folds (the slopes),
      // the middle panel in blue. One layer per panel so the motion can unfold the outer two.
      L(MAP, { ...Bt, clip: rr(0, 0, 5.667, 16) }),
      L(MAP, { clip: rr(5.667, 0, 4.667, 16) }),
      L(MAP, { ...Bt, clip: rr(10.333, 0, 5.667, 16) })
    ]
  },
  trophy: {
    label: '奖杯',
    key: 'square',
    layers: [
      // A cup that tapers down to its stem with two slopes (a round-bottomed cup with handles read
      // as headphones), blue handles behind it cut by its gap, and a blue stem and foot one gap below.
      L('M5.5 3H4.5A1.75 1.75 0 0 0 4.5 6.5H5.5M10.5 3H11.5A1.75 1.75 0 0 1 11.5 6.5H10.5', { sw: K }),
      L(polygon([[4.5, 2], [11.5, 2], [11.5, 5.5], [9, 9.75], [7, 9.75], [4.5, 5.5]], [1, 1, 2, 1, 1, 2]), { ...Bt, gap: W }),
      L(body(4.5, 12.25, 7, 1.75, t, [{ x: 7.25, w: 1.5, h: 1.5, c: 0.5 }]))
    ]
  },
  'cloud-lightning': {
    label: '雷电',
    key: 'wide',
    layers: [
      // cloud-rain's cloud and a blue bolt over its lower edge, cutting a gap of W round itself. The
      // bolt's zigzag and point need slopes; its tip sits past the keyline.
      L(pill(1, 4.5, 14, 5) + circ(8.5, 5.5, 3), Bt),
      L(polygon([[8.5, 7], [11.25, 7], [9.75, 9.75], [11.5, 9.75], [7.25, 15.3], [8.25, 11.25], [6.25, 11.25]], [0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5]), { gap: W })
    ]
  },
  'triangle-alert': {
    label: '警告',
    key: 'landscape',
    layers: [
      // A warning sign: a triangle (the slopes) with corners rounded at 2, drawn past the keyline so
      // the rounded corners land on it, and circle-alert's exclamation mark.
      L(polygon([[8, 0], [16.4, 14], [-0.4, 14]], 2), Bt),
      L('M8 6V8.5', { sw: K }),
      L(circ(8, 11.375, 1.125))
    ]
  },
  navigation: {
    label: '导航',
    key: 'tall',
    layers: [
      // The navigation arrow: two slopes meet in a point, with a notch at the foot; the right half
      // in blue. Tip and feet sit past the keyline.
      L(polygon([[8, -0.5], [13.8, 16.2], [8, 12.25], [2.2, 16.2]], [0.75, 0.75, 0.5, 0.75]), Bt),
      L(polygon([[8, -0.5], [13.8, 16.2], [8, 12.25], [2.2, 16.2]], [0.75, 0.75, 0.5, 0.75]), { clip: rr(8, 0, 8, 16) })
    ]
  },
  compass: {
    label: '指南针',
    key: 'circle',
    layers: [
      // A light dial and a blue needle pointing north: a diamond whose two points need slopes,
      // with a white pivot hole.
      L(circ(8, 8, 7), Bt),
      L(polygon([[8, 2.4], [10.25, 8], [8, 13.6], [5.75, 8]], [0.5, 0.75, 0.5, 0.75]), { cut: [C(circ(8, 8, 0.75))] })
    ]
  },
  sparkles: {
    label: '智能生成',
    key: 'square',
    layers: [
      // The badge's sparkle at two sizes: a large light one and, one gap away, a small blue one.
      L(sparkleAt(6.78, 9.22, 5, 0.75), Bt),
      L(sparkleAt(11.75, 4.25, 2.25))
    ]
  },
  droplet: {
    label: '水滴',
    key: 'tall',
    layers: [
      // A circle with two straight sides running up to a point rounded at 0.75, and a short blue
      // glint as lightbulb's.
      L(dropPath(10, 5, 0.2, 0.75), Bt),
      L('M5.25 10A2.75 2.75 0 0 0 8 12.75', { sw: D })
    ]
  },
  hourglass: {
    label: '沙漏',
    key: 'portrait',
    layers: [
      // Blue end plates one gap from a light glass whose bulbs taper to a waist 2.5 wide (the
      // slopes); the sand at the bottom is the glass clipped in blue.
      L(rr(2, 1, 12, 1.5, 0.5) + rr(2, 13.5, 12, 1.5, 0.5)),
      L(GLASS, Bt),
      L(GLASS, { clip: rr(0, 10.5, 16, 3) })
    ]
  },
  'battery-charging': {
    label: '充电中',
    key: 'wide',
    layers: [
      // battery-full's light body with a blue bolt printed on it: the bolt's zigzag and point
      // need slopes. Its points are rounded at 0.5 and it keeps 2 in from the edges.
      L(rr(1, 2.5, 12.5, 11, R) + rr(13.5, 6, 1.5, 4, [0, 0.75, 0.75, 0]), Bt),
      L(polygon([[9.25, 3.6], [8.5, 7], [10.5, 7], [5.25, 12.4], [6, 9], [4, 9]], 0.5))
    ]
  },
  'moon-star': {
    label: '星月',
    key: 'circle',
    layers: [
      // moon's crescent with the badge's sparkle in its bite, one gap from the inner edge.
      L(crescent(7, 10.72, 5.28, 4.75), Bt),
      L(sparkleAt(10.75, 5.25, 3.9))
    ]
  },
  tag: {
    label: '标签',
    key: 'wide',
    layers: [
      // A price tag: a light card whose left end comes to a point (two slopes), rounded at 1.5, and
      // a blue eyelet on the centre line. The point sits past the keyline.
      L(polygon([[0.5, 8], [5, 2.5], [15, 2.5], [15, 13.5], [5, 13.5]], [1.5, 1.5, R, R, 1.5]), Bt),
      L(circ(5.5, 8, 1.25))
    ]
  },
  megaphone: {
    label: '喇叭',
    key: 'landscape',
    layers: [
      // A light horn widening to the right (two slopes), a blue mouthpiece and a blue rim, each one
      // gap from the horn.
      L(rr(1, 5.25, 2, 5.5, [r, 0.5, 0.5, r])),
      L(polygon([[4, 5.25], [12, 2], [12, 14], [4, 10.75]], [0.5, 1, 1, 0.5]), Bt),
      L(pill(13, 2, 2, 12))
    ]
  },
  crown: {
    label: '皇冠',
    key: 'landscape',
    layers: [
      // A light crown whose top rises to three points (slopes) and a blue band one gap below. The
      // points sit past the keyline so the rounded tips land on it.
      L(polygon([[0.3, 3.6], [5, 7], [8, 1.2], [11, 7], [15.7, 3.6], [13.25, 11.25], [2.75, 11.25]], [0.75, 0.5, 0.75, 0.5, 0.75, 1, 1]), Bt),
      L(rr(2.75, 12.25, 10.5, 1.75, 0.75))
    ]
  },
  gem: {
    label: '宝石',
    key: 'landscape',
    layers: [
      // A cut gem: a flat table, the widest point at the girdle, and sides running down to a point
      // (the slopes). The crown above the girdle is the gem clipped in blue.
      L(GEM, Bt),
      L(GEM, { clip: rr(0, 0, 16, 5.75) })
    ]
  },
  plane: {
    label: '飞机',
    key: 'square',
    layers: [
      // A plane seen from above in one outline: a light fuselage and swept wings and tail (the
      // slopes) in blue, clipped from the same outline as map's panels. With a blue fuselage and
      // light wings, the thin wings dropped out at 16px.
      L(PLANE, Bt),
      L(PLANE, { clip: rr(0, 0, 6.75, 16) + rr(9.25, 0, 6.75, 16) })
    ]
  },
  'flag-triangle': {
    label: '三角旗',
    key: 'portrait',
    layers: [
      // flag's blue pole and, one gap away, a light pennant that narrows to a point (the slopes).
      L(pill(2, 1, K, 14)),
      L(polygon([[4.5, 1], [15.43, 5.25], [4.5, 9.5]], [S, 0.75, S]), Bt)
    ]
  },
  'traffic-cone': {
    label: '路障',
    key: 'portrait',
    layers: [
      // A light cone that widens to the base (the slopes) with a blue stripe printed across it, and
      // a blue base one gap below.
      L(CONE, Bt),
      L(CONE, { clip: rr(0, 6, 16, 2.5) }),
      L(rr(2, 13, 12, 2, t))
    ]
  },
  award: {
    label: '奖章',
    key: 'tall',
    layers: [
      // A light rosette in front of two blue ribbon tails, cutting a gap of W round itself; each
      // tail ends in a V notch (the slopes). A blue centre on the rosette.
      L(polygon([[4.25, 8], [7.25, 8], [7.25, 15.8], [5.75, 14.2], [4.25, 15.8]], [0, 0, 0.5, 0.5, 0.5]) +
        polygon([[8.75, 8], [11.75, 8], [11.75, 15.8], [10.25, 14.2], [8.75, 15.8]], [0, 0, 0.5, 0.5, 0.5])),
      L(circ(8, 6, 5), { ...Bt, gap: W }),
      L(circ(8, 6, 2.25))
    ]
  },
  'mouse-pointer-click': {
    label: '点击',
    key: 'square',
    layers: [
      // A light pointer (two slopes meeting in a point, notched at the back) and a blue click ripple:
      // a quarter arc round its tip. Separate click lines read as an arrow aimed at the pointer.
      L(polygon([[5.4, 5.4], [15.35, 9.5], [11.1, 11.1], [9.5, 15.35]], [1, 0.75, 0.5, 0.75]), Bt),
      L('M2.6 5.8A3.2 3.2 0 0 1 5.8 2.6', { sw: D })
    ]
  },
  'star-half': {
    label: '半星评分',
    key: 'circle',
    layers: [
      // star's outline, its left half in blue (clipped from the same outline): half a rating.
      L(polygon(starPts(8, 8.69, 7.88, 4.07, 1.058), 0.5), Bt),
      L(polygon(starPts(8, 8.69, 7.88, 4.07, 1.058), 0.5), { clip: rr(0, 0, 8, 16) })
    ]
  },
  'trending-up': {
    label: '上涨',
    key: 'square',
    layers: [
      // bold's light tile with a blue line that zigzags up at 45° and ends in an arrowhead
      // corner. The line and its head are separate layers so the head can follow the line.
      L(rr(2, 2, 12, 12, R), Bt),
      L('M4.25 10L7.25 7L9 8.75L11.75 6', { sw: K }),
      L('M9.25 6H11.75V8.5', { sw: K })
    ]
  },
  'trending-down': {
    label: '下跌',
    key: 'square',
    layers: [
      // trending-up turned upside down: the line zigzags down to the arrowhead.
      L(rr(2, 2, 12, 12, R), Bt),
      L('M4.25 6L7.25 9L9 7.25L11.75 10', { sw: K }),
      L('M9.25 10H11.75V7.5', { sw: K })
    ]
  },
  'chart-line': {
    label: '折线图',
    key: 'square',
    layers: [
      // A light tile and a blue line through four points at different slopes (a line chart
      // needs them; a 45° zigzag would read as trending-up).
      L(rr(2, 2, 12, 12, R), Bt),
      L('M4.5 10.75L6.75 7.25L9.25 9.25L11.5 5.25', { sw: K })
    ]
  },
  'chart-area': {
    label: '面积图',
    key: 'square',
    layers: [
      // Two stacked areas on one baseline, their tops running up and down (slopes): the back one
      // blue, the front one light, cutting a gap of W along its top.
      L(polygon([[2, 7.25], [6, 3.75], [9.5, 6.25], [14, 0.15], [14, 14], [2, 14]], [r, 1, 1, 1, r, r])),
      L(polygon([[2, 10.25], [6, 7.25], [9.5, 9.5], [14, 6], [14, 14], [2, 14]], [r, 1, 1, r, r, r]), { ...Bt, gap: W })
    ]
  },
  activity: {
    label: '动态',
    key: 'square',
    layers: [
      // A light tile with a blue pulse line: flat, a sharp rise and fall, flat again. The peaks
      // need slopes; the line keeps 2 in from the tile's edges.
      L(rr(2, 2, 12, 12, R), Bt),
      L('M4.75 8H6L7 5.25L9 10.75L10 8H11.25', { sw: K })
    ]
  },
  'fast-forward': {
    label: '快进',
    key: 'circle',
    layers: [
      // Two of play's triangles in a row, one gap apart, centred on the disc.
      L(circ(8, 8, 7), Bt),
      L(polygon([[4, 5.25], [7.5, 8], [4, 10.75]], 0.75)),
      L(polygon([[8.5, 5.25], [12, 8], [8.5, 10.75]], 0.75))
    ]
  },
  rewind: {
    label: '快退',
    key: 'circle',
    layers: [
      // fast-forward turned round.
      L(circ(8, 8, 7), Bt),
      L(polygon([[12, 5.25], [12, 10.75], [8.5, 8]], 0.75)),
      L(polygon([[7.5, 5.25], [7.5, 10.75], [4, 8]], 0.75))
    ]
  },
  eject: {
    label: '弹出',
    key: 'circle',
    layers: [
      // A blue triangle pointing up and, one gap below, a blue bar of the same width, centred on
      // the disc.
      L(circ(8, 8, 7), Bt),
      L(polygon([[8, 4.1], [11.25, 8.25], [4.75, 8.25]], 1)),
      L(rr(4.75, 9.25, 6.5, 1.5, 0.75))
    ]
  },
  italic: {
    label: '斜体',
    key: 'square',
    layers: [
      // bold's tile with a slanted I: two serifs and a stem leaning right (the slope is what
      // makes it italic), in one stroke.
      L(rr(2, 2, 12, 12, R), Bt),
      L('M7.25 4.5H10.5M5.5 11.5H8.75M8.875 4.5L7.125 11.5', { sw: K })
    ]
  },
  'chart-funnel': {
    label: '漏斗图',
    key: 'square',
    layers: [
      // A funnel narrowing downward (the slopes), cut straight into three bands a gap of 1
      // apart; the middle band is blue. One layer per band, so the motion can fill them in turn.
      L(FUNNEL, { ...Bt, clip: rr(0, 0, 16, 5.33) }),
      L(FUNNEL, { clip: rr(0, 6.33, 16, 3.34) }),
      L(FUNNEL, { ...Bt, clip: rr(0, 10.67, 16, 6) })
    ]
  },
  'chart-radar': {
    label: '雷达图',
    key: 'circle',
    layers: [
      // A light pentagon (the slopes) and a blue data shape inside it, its corners at different
      // distances along the pentagon's spokes. Drawn 5% taller to fill the circle, as star.
      L(polygon(RADAR([1, 1, 1, 1, 1], 7.36), 1), Bt),
      L(polygon(RADAR([0.62, 0.66, 0.42, 0.56, 0.38], 7.36), 0.5))
    ]
  },
  'sticky-note': {
    label: '便签',
    key: 'square',
    layers: [
      // A light note with its lower right corner folded over: the fold is a 45° cut, and the flap
      // is the note clipped in blue below and right of the fold. Two blue lines, one layer each.
      L(NOTE, Bt),
      L(NOTE, { clip: rr(10, 10, 6, 6, [1, 0, 0, 0]) }),
      L('M5 5.5H11', { sw: D }),
      L('M5 8.25H8.5', { sw: D })
    ]
  },
  gauge: {
    label: '仪表',
    key: 'circle',
    layers: [
      // A light dial, three blue tick dots along its upper arc, and a blue needle that tapers to
      // a point (slopes) from a round hub below the centre.
      L(circ(8, 8, 7), Bt),
      L([-150, -90, -30].map((a) => circ(f3(8 + 4.75 * Math.cos((a * Math.PI) / 180)), f3(9 + 4.75 * Math.sin((a * Math.PI) / 180)), 0.75)).join('')),
      L(circ(8, 9, 1.75) + polygon(AXIS(8, 9, -60, -0.5, 4.25, 2.5, [0, 0.5, 0], true), 0))
    ]
  },
  eraser: {
    label: '橡皮擦',
    key: 'square',
    layers: [
      // An eraser laid at 45°, as pencil: a blue rubber end and a light sleeve, cut straight
      // across by a gap of 1.
      L(polygon(AXIS(8, 8, -45, -6.9, -2.25, 5), [r, 0, 0, r])),
      L(polygon(AXIS(8, 8, -45, -1.25, 6.9, 5), [0, r, r, 0]), Bt)
    ]
  },
  wand: {
    label: '魔法棒',
    key: 'square',
    layers: [
      // A light stick laid at 45° with a blue tip printed on it, and the badge's sparkle one gap
      // past the tip.
      L(polygon(AXIS(8, 8, -45, -8.1, 1.66, 2.75), 1.375), Bt),
      L(polygon(AXIS(8, 8, -45, -8.1, 1.66, 2.75), 1.375), { clip: polygon(AXIS(8, 8, -45, -1.5, 4, 6)) }),
      L(sparkleAt(11, 5, 3))
    ]
  },
  shapes: {
    label: '形状',
    key: 'square',
    layers: [
      // A blue triangle (the slopes) over a light circle and a light square, each one gap from
      // the others.
      L(polygon([[8, 1.42], [13.25, 7.5], [2.75, 7.5]], 1)),
      L(circ(4.75, 11.25, 2.75), Bt),
      L(rr(8.5, 8.5, 5.5, 5.5, r), Bt)
    ]
  }
};

// Variants (GUIDE.md section 12): the same object with one badge. A mark on the face replaces the
// object's own detail; a corner mark notches the object; 'off' crosses it out.
Object.assign(ICONS, {
  'folder-plus': badge(ICONS.folder, 'plus', { at: [8, 9], drop: [0, 2], label: '新建文件夹' }),
  'calendar-check': badge(ICONS.calendar, 'check', { at: [8, 9.75], drop: [1], label: '已排期' }),
  'clipboard-check': badge(ICONS.clipboard, 'check', { at: [8, 9.5], drop: [2, 3], label: '任务完成' }),
  'user-check': badge(ICONS.user, 'check', { label: '已认证用户' }),
  'search-sparkle': badge(ICONS.search, 'sparkle', { drop: [2], label: 'AI 搜索' }),
  'image-sparkle': badge(ICONS.image, 'sparkle', { drop: [2], label: 'AI 生成图片' }),
  'bell-off': badge(ICONS.bell, 'off', { label: '免打扰' }),
  'eye-off': badge(ICONS.eye, 'off', { label: '隐藏' }),
  'zoom-in': badge(ICONS.search, 'plus', { at: [6.75, 6.75], drop: [2], label: '放大' }),
  'zoom-out': badge(ICONS.search, 'minus', { at: [6.75, 6.75], drop: [2], label: '缩小' }),
  unlink: badge(ICONS.link, 'off', { label: '取消链接' })
});

// Batch: home and tools
// Rooms, furniture, appliances and hand tools. Objects that need slopes or points (GUIDE.md §1)
// say why where they're drawn.
const LAMP_SHADE = polygon([[4.5, 1], [11.5, 1], [14.46, 8], [1.54, 8]], 1);
Object.assign(ICONS, {
  door: {
    label: '门',
    key: 'tall',
    layers: [
      // A light door panel and a blue round knob, 2 in from the edge on the opening side.
      L(rr(3, 1, 10, 14, R), Bt),
      L(circ(9.75, 8.5, 1.25))
    ]
  },
  bed: {
    label: '床',
    key: 'landscape',
    layers: [
      // Seen from the side: a blue headboard on the left, a light mattress whose foot stands on
      // one leg, and a blue pillow one gap above the mattress and one gap from the headboard.
      L(rr(1, 2, 2.5, 12, 1)),
      L(pill(4.5, 4.75, 4.5, 2)),
      L(poly([{ x: 4.5, y: 7.75, c: r }, { x: 15, y: 7.75, c: r }, { x: 15, y: 14, c: 0.5 }, { x: 13, y: 14, c: 0.5 }, { x: 13, y: 12, c: 0 }, { x: 4.5, y: 12, c: r }]), Bt)
    ]
  },
  sofa: {
    label: '沙发',
    key: 'wide',
    layers: [
      // A light back and seat cushion; two blue arms stand in front of the back and cut a gap of
      // W out of it, one gap from the seat on either side.
      L(rr(2.5, 2.5, 11, 5.5, M), Bt),
      L(rr(4.5, 9, 7, 4.5, r), Bt),
      L(rr(1, 6, 2.5, 7.5, 1) + rr(12.5, 6, 2.5, 7.5, 1), { gap: W })
    ]
  },
  chair: {
    label: '椅子',
    key: 'tall',
    layers: [
      // A light back, and one gap below it a blue seat with its two legs in one piece.
      L(rr(4, 1, 8, 7, M), Bt),
      L(polygon([[3, 9], [13, 9], [13, 11], [12, 11], [12, 15], [10.5, 15], [10.5, 11], [5.5, 11], [5.5, 15], [4, 15], [4, 11], [3, 11]], [t, t, 0.5, 0, 0.75, 0.75, 0, 0, 0.75, 0.75, 0, 0.5]))
    ]
  },
  lamp: {
    label: '台灯',
    key: 'portrait',
    layers: [
      // The shade narrows to the top (two slopes: a straight-sided shade reads as a sign on a
      // post), light; one gap below it a blue stem standing on a blue base.
      L(LAMP_SHADE, Bt),
      L(body(4, 13, 8, 2, t, [{ x: 7.25, w: 1.5, h: 4, c: 0 }]))
    ]
  },
  fridge: {
    label: '冰箱',
    key: 'tall',
    layers: [
      // One light cabinet cut straight across into a freezer door and a fridge door, each with a
      // blue handle 2 in from the left edge.
      L(rr(3, 1, 10, 6, [R, R, 0, 0]), Bt),
      L(pill(4.5, 2.5, D, 3)),
      L(rr(3, 8, 10, 7, [0, 0, R, R]), Bt),
      L(pill(4.5, 9.5, D, 4))
    ]
  },
  'washing-machine': {
    label: '洗衣机',
    key: 'square',
    layers: [
      // A light cabinet, a blue control line and dial along the top, and a blue drum door round
      // a light glass.
      L(rr(2, 2, 12, 12, R), Bt),
      L(pill(4.5, 4.5, 3, D)),
      L(circ(10.875, 5.125, 1.125)),
      L(circ(8, 10, 2.75)),
      L(circ(8, 10, 1.5), Bt)
    ]
  },
  microwave: {
    label: '微波炉',
    key: 'wide',
    layers: [
      // A light oven, a blue window 2 in from the top, bottom and left, and a column of three
      // blue buttons on the right.
      L(rr(1, 2.5, 14, 11, R), Bt),
      L(rr(3, 4.5, 7, 7, r)),
      L([5, 8, 11].map((y) => circ(12.5, y, 0.75)).join(''))
    ]
  },
  bath: {
    label: '浴缸',
    key: 'landscape',
    layers: [
      // A light tub with square rim corners and round bottom corners, a blue tap one gap above
      // its left end, and two blue feet one gap below.
      L(rr(1, 6.5, 14, 5.5, [1, 1, R, R]), Bt),
      L('M3 4.75V4.25A1.5 1.5 0 0 1 6 4.25V4.5', { sw: K }),
      L(rr(2.75, 13, 2.5, 1, [0, 0, 0.5, 0.5]) + rr(10.75, 13, 2.5, 1, [0, 0, 0.5, 0.5]))
    ]
  },
  'light-switch': {
    label: '墙壁开关',
    key: 'tall',
    layers: [
      // A light wall plate, a blue rocker, and a light knob 1 in from the rocker's bottom and
      // sides (switched off).
      L(rr(3, 1, 10, 14, R), Bt),
      L(rr(5.5, 3.5, 5, 9, r)),
      L(circ(8, 10, 1.5), Bt)
    ]
  },
  plant: {
    label: '盆栽',
    key: 'portrait',
    layers: [
      // A blue stem and two blue leaves (squares with two opposite corners rounded right off), one
      // gap from the stem; a light pot with a rim stands in front of the stem.
      L(pill(7.25, 4, 1.5, 7)),
      L(rr(2, 4.25, 4.25, 4.25, [0.5, 4.25, 0.5, 4.25])),
      L(rr(9.75, 1, 4.25, 4.25, [4.25, 0.5, 4.25, 0.5])),
      L(rr(3.5, 9.5, 9, 2, t) + rr(4.5, 11, 7, 4, [0, 0, r, r]), { ...Bt, gap: W })
    ]
  },
  'cooking-pot': {
    label: '汤锅',
    key: 'landscape',
    layers: [
      // A blue lid with a knob one gap above a light pot; the side handles are one blue bar
      // behind the pot, showing at each side past its gap.
      L(pill(1, 7.5, 14, 1.75)),
      L(body(3, 3.5, 10, 1.5, 0.5, [{ x: 6.5, w: 3, h: 1.5, c: 0.5 }])),
      L(rr(3.5, 6, 9, 8, [S, S, R, R]), { ...Bt, gap: W })
    ]
  },
  candle: {
    label: '蜡烛',
    key: 'tall',
    layers: [
      // A blue flame (a drop: its point is what makes it a flame), a light candle one gap below
      // it, and a blue dish one gap below the candle.
      L(dropPath(4, 1.75, 0.55, 0.5)),
      L(rr(5, 6.75, 6, 5.75, r), Bt),
      L(pill(3, 13.5, 10, 1.5))
    ]
  },
  hanger: {
    label: '衣架',
    key: 'wide',
    layers: [
      // A light triangle drawn as a light stroke (as link's half-rings), hung from a blue hook;
      // the shoulders are the slopes a hanger is known by.
      L('M8 7L14 12.5H2Z', { sw: 2, ...Bt, part: 'hanger' }),
      L('M6.25 5A1.75 1.75 0 1 1 8 6.75V7', { sw: K, part: 'hanger' })
    ]
  },
  toaster: {
    label: '烤面包机',
    key: 'landscape',
    layers: [
      // Two blue slices of bread stand in the slots, behind a light toaster that cuts a gap of W
      // round itself; a blue lever slot on the right of the front (a line across the middle
      // made a face with the slices as ears).
      L(rr(3.5, 2, 3.5, 5, [1, 1, 0, 0]) + rr(9, 2, 3.5, 5, [1, 1, 0, 0])),
      L(rr(1, 5.5, 14, 8.5, M), { ...Bt, gap: W }),
      L(pill(11.25, 8, D, 3.5))
    ]
  }
});

// Batch: home and tools (group 2). Slim hand tools lie at 45°, as pencil, eraser and wand do:
// upright they fill only half the square.
const SQ = Math.SQRT1_2;
const along = (tt) => [f3(8 + tt * SQ), f3(8 - tt * SQ)]; // a point on the 45° axis through (8, 8)
Object.assign(ICONS, {
  hammer: {
    label: '锤子',
    key: 'square',
    layers: [
      // A light head, its claw on the left a little thinner, and one gap below it a blue handle
      // on the centre line of the striking block.
      L(rr(5, 2, 9, 4.5, r) + rr(2, 2.75, 3.5, 3, [1.5, 0, 0, 1.5]), Bt),
      L(rr(8.25, 7.5, 2.5, 6.5, 1))
    ]
  },
  wrench: {
    label: '扳手',
    key: 'square',
    layers: [
      // A light handle laid at 45° and a blue open-ended head in front of it, the jaw a slot cut
      // along the handle's line.
      L(polygon(AXIS(8, 8, -45, -7.9, 1.5, 2.75), 1.375), Bt),
      L(circ(...along(4.25), 3), { gap: W, cut: [C(rot(...along(6.5), 4.5, 2.25, -45, 1.125))] })
    ]
  },
  screwdriver: {
    label: '螺丝刀',
    key: 'square',
    layers: [
      // A thick light handle laid at 45° and, one gap past its end, a thin blue shaft.
      L(polygon(AXIS(8, 8, -45, -7.75, -0.75, 3.5), 1.75), Bt),
      L(polygon(AXIS(8, 8, -45, 0.25, 7.8, 1.75), 0.5))
    ]
  },
  ruler: {
    label: '直尺',
    key: 'flat',
    layers: [
      // A light rule with four blue ticks hanging from its top edge, long and short in turn.
      L(rr(1, 4, 14, 8, M), Bt),
      ...[[4.25, 3.75], [6.75, 2.5], [9.25, 3.75], [11.75, 2.5]].map(([x, h]) => L(rr(x - 0.625, 3, D, h + 1, [0, 0, 0.625, 0.625]), { clip: rr(1, 4, 14, 8, M) }))
    ]
  },
  toolbox: {
    label: '工具箱',
    key: 'landscape',
    layers: [
      // A wide blue handle behind a light box whose lid is cut off by a straight seam; a blue
      // latch laid over the seam cuts a gap of W round itself.
      L('M3.5 5.5V3.75A1 1 0 0 1 4.5 2.75H11.5A1 1 0 0 1 12.5 3.75V5.5', { sw: K }),
      L(rr(1, 5, 14, 3.5, [M, M, 0, 0]), { ...Bt, gap: W }),
      L(rr(1, 9.5, 14, 4.5, [0, 0, M, M]), Bt),
      L(rr(6.5, 7, 3, 4, 1), { gap: W })
    ]
  },
  ladder: {
    label: '梯子',
    key: 'tall',
    layers: [
      // Two light rails and three blue rungs, each one gap from the rails. One layer per rung.
      L(rr(3, 1, 2, 14, 1) + rr(11, 1, 2, 14, 1), Bt),
      L(pill(6, 3.25, 4, 1.5)),
      L(pill(6, 7.25, 4, 1.5)),
      L(pill(6, 11.25, 4, 1.5))
    ]
  },
  paintbrush: {
    label: '画笔',
    key: 'square',
    layers: [
      // Laid at 45°: blue bristles with a round tip, and one gap past them a thin light handle.
      L(polygon(AXIS(8, 8, -45, -7.6, -2.75, 4), [2, 0, 0, 2])),
      L(polygon(AXIS(8, 8, -45, -1.75, 7.95, 2.5), 1.25), Bt)
    ]
  },
  'paint-roller': {
    label: '滚刷',
    key: 'square',
    layers: [
      // A light roller, a blue frame bent from its end down to the centre, and a light grip in
      // front of the frame's end, cutting a gap of W round itself.
      L('M10 4H12.5A0.75 0.75 0 0 1 13.25 4.75V6.75A1 1 0 0 1 12.25 7.75H9A1 1 0 0 0 8 8.75V11', { sw: K }),
      L(rr(2, 2, 9.5, 4, r), { ...Bt, gap: W }),
      L(rr(6.75, 10, 2.5, 4, 1.25), { ...Bt, gap: W })
    ]
  },
  nail: {
    label: '钉子',
    key: 'tall',
    layers: [
      // A blue head and, one gap below, a light shank ending in a point (slopes: a nail is known
      // by its point). The point is drawn past the keyline so its rounded tip reaches it.
      L(rr(3, 1, 10, 2.5, q)),
      L(polygon([[6.25, 4.5], [9.75, 4.5], [9.75, 11.5], [8, 15.7], [6.25, 11.5]], [0.75, 0.75, 0, 0.5, 0]), Bt)
    ]
  },
  'hard-hat': {
    label: '安全帽',
    key: 'wide',
    layers: [
      // A light dome with a blue ridge down its middle, and a blue brim one gap below it.
      L('M2 10.5V8.5A6 6 0 0 1 14 8.5V10.5Z', Bt),
      L(pill(7.25, 4.5, 1.5, 4)),
      L(pill(1, 11.5, 14, 2))
    ]
  },
  'tape-measure': {
    label: '卷尺',
    key: 'square',
    layers: [
      // A light case with a blue hub, and one gap below it the blue tape running out to the
      // right, ending in a hook that turns up.
      L(rr(2, 2, 9.5, 9, M), Bt),
      L(circ(6.75, 6.5, 2.25)),
      L(poly([{ x: 6, y: 12, c: 0.5 }, { x: 12.5, y: 12, c: 0 }, { x: 12.5, y: 10, c: 0.5 }, { x: 14, y: 10, c: 0.5 }, { x: 14, y: 14, c: 0.75 }, { x: 6, y: 14, c: 0.5 }]))
    ]
  },
  drill: {
    label: '电钻',
    key: 'landscape',
    layers: [
      // A light body, a blue bit one gap in front of it on its centre line, and a blue grip one
      // gap below its back half.
      L(rr(5, 2, 10, 6, M), Bt),
      L(pill(1, 4.375, 3, D)),
      L(rr(9.5, 9, 4, 5, [S, S, r, r]))
    ]
  },
  'spirit-level': {
    label: '水平仪',
    key: 'flat',
    layers: [
      // A light bar, a blue vial in the middle, and a light bubble centred in the vial.
      L(rr(1, 4, 14, 8, M), Bt),
      L(pill(4, 6.25, 8, 3.5)),
      L(circ(8, 8, 1), Bt)
    ]
  }
});

// Batch: home and tools (group 3)
const WAREHOUSE = polygon([[8, 2], [15, 5.5], [15, 14], [1, 14], [1, 5.5]], [1.5, 1, R, R, 1]);
const FLOOR_SHADE = polygon([[5.5, 1], [10.5, 1], [13.8, 6], [2.2, 6]], 1);
Object.assign(ICONS, {
  oven: {
    label: '烤箱',
    key: 'square',
    layers: [
      // A light control band with three blue knobs, cut straight off a light door with a blue
      // window 2 in from its sides, top and bottom.
      L(rr(2, 2, 12, 3.5, [R, R, 0, 0]), Bt),
      L([5.5, 8, 10.5].map((x) => circ(x, 3.75, 0.75)).join('')),
      L(rr(2, 6.5, 12, 7.5, [0, 0, R, R]), Bt),
      L(rr(4, 8.5, 8, 3.5, r))
    ]
  },
  wardrobe: {
    label: '衣柜',
    key: 'portrait',
    layers: [
      // Two light doors cut apart down the middle, each with a blue handle 2 from the cut, and
      // two blue feet one gap below.
      L(rr(2, 1, 5.5, 12, [M, 0, 0, M]), Bt),
      L(pill(4.125, 5.25, D, 3.5)),
      L(rr(8.5, 1, 5.5, 12, [0, M, M, 0]), Bt),
      L(pill(10.625, 5.25, D, 3.5)),
      L(rr(2.5, 14, 2.5, 1, [0, 0, 0.5, 0.5]) + rr(11, 14, 2.5, 1, [0, 0, 0.5, 0.5]))
    ]
  },
  fireplace: {
    label: '壁炉',
    key: 'square',
    layers: [
      // A light mantel one gap above a light chimney breast; a blue arched opening stands on the
      // bottom edge, with a light flame (a drop: the point makes it a flame) on the hearth.
      L(rr(2, 2, 12, 2.5, q), Bt),
      L(rr(3, 5.5, 10, 8.5, [S, S, M, M]), Bt),
      L(rr(5.5, 8, 5, 6, [2.5, 2.5, 0, 0]), { clip: rr(3, 5.5, 10, 8.5, [S, S, M, M]) }),
      L(dropPath(12.5, 1.5, 9.4, 0.5), Bt)
    ]
  },
  hospital: {
    label: '医院',
    key: 'square',
    layers: [
      // A light building with a blue cross 2 below its top, and a blue door one gap below the
      // cross, standing on the bottom edge.
      L(rr(2, 2, 12, 12, R), Bt),
      L(rr(7, 4, 2, 6, 0.5) + rr(5, 6, 6, 2, 0.5)),
      L(rr(6.5, 11, 3, 3, [1.5, 1.5, 0, 0]))
    ]
  },
  factory: {
    label: '工厂',
    key: 'landscape',
    layers: [
      // A light works with a chimney on the left and a saw-tooth roof (slopes: the teeth are how
      // a factory is known), and a row of three blue windows 2 above the bottom. One layer per
      // window.
      L(polygon([[1, 2], [4, 2], [4, 8], [9.5, 5], [9.5, 8], [15, 5], [15, 14], [1, 14]], [1, 1, 0, 0.75, 0, 0.75, R, R]), Bt),
      L(rr(3, 10, 2, 2, 0.5)),
      L(rr(7, 10, 2, 2, 0.5)),
      L(rr(11, 10, 2, 2, 0.5))
    ]
  },
  warehouse: {
    label: '仓库',
    key: 'landscape',
    layers: [
      // A light shed under a low pitched roof (slopes, as home's roof), and a blue roller door on
      // the bottom edge with two light slats across it.
      L(WAREHOUSE, Bt),
      L(rr(4.5, 8, 7, 6, [1, 1, 0, 0]), { clip: WAREHOUSE }),
      L(rr(4.5, 9.75, 7, D) + rr(4.5, 12, 7, D), { ...Bt, clip: rr(4.5, 8, 7, 6, [1, 1, 0, 0]) })
    ]
  },
  'floor-lamp': {
    label: '落地灯',
    key: 'tall',
    layers: [
      // lamp's shade, shallower, high on a long blue pole standing on a blue foot.
      L(FLOOR_SHADE, Bt),
      L(body(4, 13.5, 8, 1.5, 0.5, [{ x: 7.25, w: 1.5, h: 6.5, c: 0 }]))
    ]
  },
  soap: {
    label: '肥皂',
    key: 'landscape',
    layers: [
      // A light bar of soap and two blue bubbles above its right end, one gap from it and from
      // each other.
      L(rr(1, 6, 12, 8, M), Bt),
      L(circ(13.25, 3.75, 1.75)),
      L(circ(9.25, 3.75, 1.25))
    ]
  },
  doorbell: {
    label: '门铃',
    key: 'tall',
    layers: [
      // A light plate, a blue speaker slot near the top and a big blue round button below it.
      L(rr(3, 1, 10, 14, R), Bt),
      L(pill(6, 3.75, 4, D)),
      L(circ(8, 9.5, 2.75))
    ]
  }
});

// Batch: home and tools (group 4)
const BUCKET = polygon([[2, 5.5], [14, 5.5], [12.5, 15], [3.5, 15]], [1, 1, M, M]);
const HEX = polygon([[4.5, 1.938], [11.5, 1.938], [15, 8], [11.5, 14.062], [4.5, 14.062], [1, 8]], 1);
const IRON = poly([{ x: 6.5, y: 5.5, c: 1.5 }, { x: 15, y: 5.5, c: r }, { x: 15, y: 10.5, c: S }, { x: 1, y: 10.5, c: 1 }]);
Object.assign(ICONS, {
  'building-office': {
    label: '办公楼',
    key: 'tall',
    layers: [
      // building drawn slim: two columns of blue window bars and a door on the bottom edge. One
      // layer per row of windows, bottom row first.
      L(rr(3, 1, 10, 14, R), Bt),
      L(pill(5, 8, 2.5, D) + pill(8.5, 8, 2.5, D)),
      L(pill(5, 5.5, 2.5, D) + pill(8.5, 5.5, 2.5, D)),
      L(pill(5, 3, 2.5, D) + pill(8.5, 3, 2.5, D)),
      L(rr(6.75, 11, 2.5, 4, [1.25, 1.25, 0, 0]), { clip: rr(3, 1, 10, 14, R) })
    ]
  },
  toothbrush: {
    label: '牙刷',
    key: 'flat',
    layers: [
      // A light handle lying flat, and one gap above its head three blue tufts of bristle.
      L(pill(1, 9, 14, 3), Bt),
      L(pill(8.5, 4, 1.5, 4) + pill(11, 4, 1.5, 4) + pill(13.5, 4, 1.5, 4))
    ]
  },
  iron: {
    label: '熨斗',
    key: 'landscape',
    layers: [
      // A blue handle behind a light body whose nose slopes to a point (the slope is how an iron
      // is known), and a blue soleplate one gap below.
      L('M8 6V4.25A1.5 1.5 0 0 1 9.5 2.75H12.5A1.5 1.5 0 0 1 14 4.25V6', { sw: K }),
      L(IRON, { ...Bt, gap: W }),
      L(rr(1, 11.5, 14, 2.5, q))
    ]
  },
  'rolling-pin': {
    label: '擀面杖',
    key: 'square',
    layers: [
      // Laid at 45°: a light barrel and, one gap off each end, a thin blue handle.
      L(polygon(AXIS(8, 8, -45, -3.75, 3.75, 5), r), Bt),
      L(polygon(AXIS(8, 8, -45, -8.1, -4.75, 1.75), 0.875) + polygon(AXIS(8, 8, -45, 4.75, 8.1, 1.75), 0.875))
    ]
  },
  spatula: {
    label: '锅铲',
    key: 'square',
    layers: [
      // Laid at 45°: a blue blade with two slots cut along it, and one gap past it a light handle.
      L(polygon(AXIS(8, 8, -45, -6.6, -1.5, 5), [r, 1, 1, r]), { cut: [-1.25, 1.25].map((s) => C(polygon(AXIS(8 + s * SQ, 8 + s * SQ, -45, -5.25, -2.75, 1), 0.5))) }),
      L(polygon(AXIS(8, 8, -45, -0.5, 7.95, 2), 1), Bt)
    ]
  },
  comb: {
    label: '梳子',
    key: 'wide',
    layers: [
      // A light spine, and one gap below it six blue teeth a gap apart.
      L(rr(1, 2.5, 14, 4, r), Bt),
      L([1.75, 4, 6.25, 8.5, 10.75, 13].map((x) => pill(x, 7.5, D, 6)).join(''))
    ]
  },
  'nut-bolt': {
    label: '螺栓螺母',
    key: 'landscape',
    layers: [
      // Seen end on: a light hexagonal nut (its six slopes are what make it a nut) and the blue
      // end of the bolt in its middle.
      L(HEX, Bt),
      L(circ(8, 8, 3))
    ]
  },
  bucket: {
    label: '水桶',
    key: 'portrait',
    layers: [
      // A blue handle arching behind a light bucket that tapers to its base (slopes: a straight
      // bucket reads as a pot), and a blue rim along its top.
      L('M3.75 6A4.25 4.25 0 0 1 12.25 6', { sw: K }),
      L(BUCKET, { ...Bt, gap: W }),
      L(BUCKET, { clip: rr(0, 5.5, 16, 1.75) })
    ]
  }
});

// Batch: home and tools (group 5)
const BARN = polygon([[8, 1.6], [15, 6.5], [15, 14], [1, 14], [1, 6.5]], [1.5, 1, R, R, 1]);
const BARN_DOOR = rr(4.5, 8, 7, 6, [1, 1, 0, 0]);
// The door's two leaves, each with its half of the X brace. The right leaf starts 0.05 inside
// the left one, and its brace 0.1, so no seam shows between them at rest.
const BARN_LEAF_L = rr(4.5, 8, 3.55, 6, [1, 0, 0, 0]), BARN_LEAF_R = rr(7.95, 8, 3.55, 6, [0, 1, 0, 0]);
const BARN_BRACE_R = rr(7.9, 8, 3.6, 6, [0, 1, 0, 0]);
const BARN_BRACE = 'M4.5 8L11.5 14M11.5 8L4.5 14';
Object.assign(ICONS, {
  barn: {
    label: '谷仓',
    key: 'landscape',
    layers: [
      // A light barn under a pitched roof (slopes, as home), a blue hayloft dot, and a blue door
      // on the bottom edge braced by a light X (the brace is the barn's mark). The door is two
      // leaves, left and right, so each can swing on its own hinge.
      L(BARN, Bt),
      L(circ(8, 5, 1.125)),
      L(BARN_LEAF_L, { clip: BARN }),
      L(BARN_BRACE, { sw: D, ...Bt, clip: BARN_LEAF_L }),
      L(BARN_LEAF_R, { clip: BARN }),
      L(BARN_BRACE, { sw: D, ...Bt, clip: BARN_BRACE_R })
    ]
  },
  kettle: {
    label: '水壶',
    key: 'landscape',
    layers: [
      // A blue handle behind a light kettle with a short spout (slopes: the spout is the
      // kettle's mark), and a blue lid with a knob one gap above.
      L('M11 7H12.75A1.5 1.5 0 0 1 14.25 8.5V10A1.5 1.5 0 0 1 12.75 11.5H11', { sw: K }),
      L(rr(3.5, 6, 8.5, 8, [S, S, M, M]) + polygon([[4.5, 7.5], [0.9, 6], [0.9, 7.75], [4.5, 10.5]], [0, 0.5, 0.5, 0]), { ...Bt, gap: W }),
      L(body(4.5, 3.5, 6.5, 1.5, 0.5, [{ x: 6.75, w: 2, h: 1.5, c: 0.5 }]))
    ]
  },
  'office-chair': {
    label: '办公椅',
    key: 'tall',
    layers: [
      // A light back, a wider light seat one gap below, and one gap below that a blue column on
      // a blue base.
      L(rr(4, 1, 8, 6, M), Bt),
      L(rr(3, 8, 10, 2.5, t), Bt),
      L(body(3, 13.5, 10, 1.5, 0.5, [{ x: 7.25, w: 1.5, h: 2, c: 0 }]))
    ]
  },
  'standing-desk': {
    label: '升降桌',
    key: 'landscape',
    layers: [
      // A light desktop and, one gap below, two blue legs that can grow and shrink.
      L(rr(1, 2, 14, 2.5, q), Bt),
      L(pill(3, 5.5, 1.5, 8.5) + pill(11.5, 5.5, 1.5, 8.5))
    ]
  }
});

// Batch: home and tools (group 6)
Object.assign(ICONS, {
  'window-frame': {
    label: '窗户',
    key: 'square',
    layers: [
      // Two light casements cut apart down the middle, each cut across by a straight seam into
      // two panes, and a wider blue sill one gap below.
      L(rr(2.5, 2, 5, 9.5, [R, 0, 0, S]), { ...Bt, cut: [C(rr(0, 6.25, 16, 1))] }),
      L(rr(8.5, 2, 5, 9.5, [0, R, S, 0]), { ...Bt, cut: [C(rr(0, 6.25, 16, 1))] }),
      L(rr(2, 12.5, 12, 1.5, 0.5))
    ]
  }
});// --- Devices and media ---------------------------------------------------------------------

// A right-angled arrow head pointing right (or left) with its tip at (tx, cy), half-height 2.5;
// the tip is drawn 0.41 past tx so the rounded tip lands on it (as history's head).
const headR = (tx, cy) => polygon([[tx - 2.09, cy - 2.5], [tx + 0.41, cy], [tx - 2.09, cy + 2.5]], [0.5, 1, 0.5]);
const headL = (tx, cy) => polygon([[tx + 2.09, cy + 2.5], [tx - 0.41, cy], [tx + 2.09, cy - 2.5]], [0.5, 1, 0.5]);


// Batch: devices and media
Object.assign(ICONS, {
  monitor: {
    label: '显示器',
    key: 'landscape',
    layers: [
      // laptop's light lid as a free-standing screen, and one gap below it a blue stand: a neck
      // on the centre line rising from a flat foot.
      L(rr(1, 2, 14, 8.5, M), Bt),
      L(body(4.5, 12.5, 7, 1.5, 0.5, [{ x: 7, w: 2, h: 1, c: 0 }]))
    ]
  },
  desktop: {
    label: '台式电脑',
    key: 'landscape',
    layers: [
      // monitor, narrower, on its own stand, and one gap to its right a blue tower.
      L(rr(1, 2, 9, 7.5, M), Bt),
      L(body(3, 12.5, 5, 1.5, 0.5, [{ x: 4.75, w: 1.5, h: 2, c: 0 }])),
      L(rr(11, 2, 4, 12, r))
    ]
  },
  smartphone: {
    label: '智能手机',
    key: 'tall',
    layers: [
      // phone's light body with a blue notification card 2 in from the sides and the home bar
      // at the bottom.
      L(rr(3, 1, 10, 14, R), Bt),
      L(rr(5, 4, 6, 3.5, 1)),
      L(pill(6, 11.75, 4, D))
    ]
  },
  watch: {
    label: '智能手表',
    key: 'tall',
    layers: [
      // A blue strap running behind a light face that cuts a gap of W round itself, and on the
      // face a blue activity ring three quarters closed.
      L(rr(5, 1, 6, 14, 1)),
      L(rr(3, 3.5, 10, 9, M), { ...Bt, gap: W }),
      L('M8 6.25A1.75 1.75 0 1 1 6.25 8', { sw: D })
    ]
  },
  gamepad: {
    label: '游戏手柄',
    key: 'wide',
    layers: [
      // A light controller in one outline (a wide capsule with two round grips below it), a blue D-pad on the left and
      // two blue buttons on the right, each 2.125 in from the nearby edges.
      L('M5 2.5H11A4 4 0 0 1 14.109 9.018A3 3 0 1 1 8.5 10.5H7.5A3 3 0 1 1 1.891 9.018A4 4 0 0 1 5 2.5Z', Bt),
      L(pill(3.125, 5.875, 3.75, D) + pill(4.375, 4.625, D, 3.75)),
      L(circ(10.125, 7.375, 1)),
      L(circ(11.875, 5.625, 1))
    ]
  },
  bluetooth: {
    label: '蓝牙',
    key: 'tall',
    layers: [
      // A light capsule with the blue Bluetooth rune on it. The rune's slanted strokes are what
      // makes it the Bluetooth mark (GUIDE §1, slopes the object needs).
      L(pill(3, 1, 10, 14), Bt),
      L('M5.5 5.75L10.5 10.25L8 12.5V3.5L10.5 5.75L5.5 10.25', { sw: K })
    ]
  },
  cpu: {
    label: '处理器',
    key: 'square',
    layers: [
      // Three blue pins on each side running under a light chip, which cuts a gap of W round
      // itself, and a blue core 2.25 in from the chip's edges.
      L([5.75, 8, 10.25].map((c) => rr(c - 0.625, 2, D, 2.25, [0.625, 0.625, 0, 0]) + rr(c - 0.625, 11.75, D, 2.25, [0, 0, 0.625, 0.625]) +
        rr(2, c - 0.625, 2.25, D, [0.625, 0, 0, 0.625]) + rr(11.75, c - 0.625, 2.25, D, [0, 0.625, 0.625, 0])).join('')),
      L(rr(4.25, 4.25, 7.5, 7.5, M), { ...Bt, gap: W }),
      L(rr(6.5, 6.5, 3, 3, 1))
    ]
  },
  'hard-drive': {
    label: '硬盘',
    key: 'wide',
    layers: [
      // A light drive with a blue slot and two blue activity lights along its lower front, each
      // 2.375 in from the nearby edges. One layer per light.
      L(rr(1, 2.5, 14, 11, R), Bt),
      L(pill(3.375, 9.875, 4, D)),
      L(circ(9.75, 10.5, 0.625)),
      L(circ(12, 10.5, 0.625))
    ]
  },
  'sd-card': {
    label: '存储卡',
    key: 'tall',
    layers: [
      // A light card with its top right corner cut off at 45°: the clipped corner is what makes
      // it a memory card (GUIDE §1). Three blue contacts below the top edge.
      L(polygon([[3, 1], [10.5, 1], [13, 3.5], [13, 15], [3, 15]], [M, 1, 1, M, M]), Bt),
      L([5, 7.25, 9.5].map((x) => pill(x, 4, D, 3)).join(''))
    ]
  },
  'sim-card': {
    label: 'SIM 卡',
    key: 'portrait',
    layers: [
      // A light card with its top right corner cut off at 45° (GUIDE §1), and a blue chip whose
      // contact pads are split by white slits: one across, one down the lower half.
      L(polygon([[2, 1], [10, 1], [14, 5], [14, 15], [2, 15]], [M, 1, 1, M, M]), Bt),
      L(rr(4.5, 7, 7, 5.5, r), { cut: [C(rr(4, 9.25, 8, 1) + rr(7.5, 10, 1, 3))] })
    ]
  },
  webcam: {
    label: '摄像头',
    key: 'portrait',
    layers: [
      // A light round head with camera's blue lens ring at its centre, and one gap below it a
      // blue foot.
      L(circ(8, 6.75, 5.75), Bt),
      L(circ(8, 6.75, 2.5), { cut: [C(circ(8, 6.75, 1.125))] }),
      L(rr(4.5, 13.5, 7, 1.5, 0.5))
    ]
  },
  signal: {
    label: '信号',
    key: 'square',
    layers: [
      // Four bars a gap of 1 apart, rising to the right; the first two are blue (signal strength).
      L(rr(2, 11, 2.25, 3, 1)),
      L(rr(5.25, 8, 2.25, 6, 1)),
      L(rr(8.5, 5, 2.25, 9, 1), Bt),
      L(rr(11.75, 2, 2.25, 12, 1), Bt)
    ]
  }
});

Object.assign(ICONS, {
  volume: {
    label: '音量',
    key: 'wide',
    layers: [
      // A light speaker: a box and a cone that flares out from it. The cone's slanted sides are
      // what makes it a speaker (GUIDE §1). Three blue sound waves round the cone's mouth, each a
      // gap of 1 from the next.
      L(polygon([[1, 5.5], [3.25, 5.5], [6.75, 2.5], [6.75, 13.5], [3.25, 10.5], [1, 10.5]], [1, 0, 1, 1, 0, 1]), Bt),
      L('M8.518 6.232A2.5 2.5 0 0 1 8.518 9.768', { sw: K }),
      L('M10.466 4.654A5 5 0 0 1 10.466 11.346', { sw: K }),
      L('M12.66 3.383A7.5 7.5 0 0 1 12.66 12.617', { sw: K })
    ]
  },
  repeat: {
    label: '循环播放',
    key: 'square',
    layers: [
      // A light loop in two halves, each ending in a blue arrow head (top running right, bottom
      // running left); each half starts a gap of 1 past the other's head. The four layers are
      // one loop, so they share a part.
      L('M3 8.61V6.3A2.5 2.5 0 0 1 5.5 3.8H12', { sw: 2, ...Bt, part: 'loop' }),
      L(headR(14, 3.8), { part: 'loop' }),
      L('M13 7.39V9.7A2.5 2.5 0 0 1 10.5 12.2H4', { sw: 2, ...Bt, part: 'loop' }),
      L(headL(2, 12.2), { part: 'loop' })
    ]
  },
  shuffle: {
    label: '随机播放',
    key: 'square',
    layers: [
      // Two light paths that cross on 45° slopes (the crossing is what reads as shuffle, GUIDE
      // §1), each ending in a blue head pointing right; the rising one is in front and cuts a
      // gap of W round itself.
      L('M3 3.8H3.5L11.9 12.2H12.5', { sw: 2, ...Bt, part: 'down' }),
      L(headR(14, 12.2), { part: 'down' }),
      L('M3 12.2H3.5L11.9 3.8H12.5', { sw: 2, ...Bt, part: 'up', gap: W }),
      L(headR(14, 3.8), { part: 'up', gap: W })
    ]
  },
  film: {
    label: '胶片',
    key: 'landscape',
    layers: [
      // One rounded strip cut straight across twice: blue perforated edges (the sprocket holes
      // white) and a light frame between them.
      L(rr(1, 2, 14, 2.5), { clip: rr(1, 2, 14, 12, R3), cut: [C([4.25, 6.75, 9.25, 11.75].map((x) => rr(x - 0.625, 2.625, D, D, 0.25)).join(''))] }),
      L(rr(1, 5.5, 14, 5), { ...Bt, clip: rr(1, 2, 14, 12, R3) }),
      L(rr(1, 11.5, 14, 2.5), { clip: rr(1, 2, 14, 12, R3), cut: [C([4.25, 6.75, 9.25, 11.75].map((x) => rr(x - 0.625, 12.125, D, D, 0.25)).join(''))] })
    ]
  },
  clapperboard: {
    label: '场记板',
    key: 'landscape',
    layers: [
      // A light slate and, one gap above it, the blue clapper with white stripes on a 45° slant
      // (the slanted stripes are what makes it a clapper, GUIDE §1).
      L(rr(1, 6, 14, 8, M), Bt),
      L(rr(1, 2, 14, 3, [1, 1, 0.5, 0.5]), { cut: [C([4, 7.5, 11].map((x) => rot(x, 3.5, 1, 5, 45)).join(''))] })
    ]
  },
  vinyl: {
    label: '黑胶唱片',
    key: 'circle',
    layers: [
      // A light record with a blue label (its spindle hole white) and two short blue groove
      // sheens on opposite sides, 2 in from the rim.
      L(circ(8, 8, 7), Bt),
      L(circ(8, 8, 2.25), { cut: [C(circ(8, 8, 0.75))] }),
      L('M3.75 8A4.25 4.25 0 0 1 8 3.75M12.25 8A4.25 4.25 0 0 1 8 12.25', { sw: D })
    ]
  },
  equalizer: {
    label: '均衡器',
    key: 'square',
    layers: [
      // Three light fader tracks with a blue knob on each at a different level; each knob cuts
      // a gap of W round itself. One layer per knob.
      L('M4 3V13M8 3V13M12 3V13', { sw: 2, ...Bt }),
      L(rr(2, 8, 4, 2.5, 1), { gap: W }),
      L(rr(6, 3, 4, 2.5, 1), { gap: W }),
      L(rr(10, 6.5, 4, 2.5, 1), { gap: W })
    ]
  },
  cast: {
    label: '投屏',
    key: 'landscape',
    layers: [
      // A light screen with the cast mark in its lower left corner: a blue quarter disc and a
      // blue wave round it, both clipped to the screen and cutting a gap of W out of it.
      L(rr(1, 2, 14, 12, R3), Bt),
      L(circ(1, 14, 3.5), { clip: rr(1, 2, 14, 12, R3), gap: W }),
      L('M1 8.75A5.25 5.25 0 0 1 6.25 14', { sw: K, clip: rr(1, 2, 14, 12, R3), gap: W })
    ]
  },
  live: {
    label: '直播',
    key: 'wide',
    layers: [
      // A blue point sending waves both ways: blue inner arcs and light outer arcs (the light
      // ones stroked 2), each a gap of 1 from the next.
      L('M3.908 3.612A6 6 0 0 0 3.908 12.388M12.092 3.612A6 6 0 0 1 12.092 12.388', { sw: 2, ...Bt }),
      L('M5.702 5.702A3.25 3.25 0 0 0 5.702 10.298M10.298 5.702A3.25 3.25 0 0 1 10.298 10.298', { sw: K }),
      L(circ(8, 8, 1.5))
    ]
  },
  focus: {
    label: '对焦',
    key: 'square',
    layers: [
      // Four light viewfinder corners (stroked 2) round a blue subject at the centre. One layer
      // per corner, so the motion can close them in.
      L('M3 6.5V5A2 2 0 0 1 5 3H6.5', { sw: 2, ...Bt }),
      L('M9.5 3H11A2 2 0 0 1 13 5V6.5', { sw: 2, ...Bt }),
      L('M13 9.5V11A2 2 0 0 1 11 13H9.5', { sw: 2, ...Bt }),
      L('M6.5 13H5A2 2 0 0 1 3 11V9.5', { sw: 2, ...Bt }),
      L(circ(8, 8, 2.25))
    ]
  }
});

// The viewfinder corners shared by focus and the scan icons: light, stroked 2, on the square.
const CORNERS = ['M3 6.5V5A2 2 0 0 1 5 3H6.5', 'M9.5 3H11A2 2 0 0 1 13 5V6.5', 'M13 9.5V11A2 2 0 0 1 11 13H9.5', 'M6.5 13H5A2 2 0 0 1 3 11V9.5'];
const viewfinder = () => L(CORNERS.join(''), { sw: 2, ...Bt });

Object.assign(ICONS, {
  'scan-barcode': {
    label: '扫描条码',
    key: 'square',
    layers: [
      // focus's light corners round three blue bars of a barcode: the outer two a gap of 1
      // inside the corners, the middle one shorter so it keeps 2 clear of the corners' ends.
      viewfinder(),
      L(rr(5, 5, 1.5, 6, 0.5)),
      L(rr(7.375, 6, D, 4, 0.5)),
      L(rr(9.5, 5, 1.5, 6, 0.5))
    ]
  },
  'scan-qr': {
    label: '扫码',
    key: 'square',
    layers: [
      // focus's light corners round a blue QR code a gap of 1 inside them: three finder squares
      // (their centres white) and a solid square.
      viewfinder(),
      L(rr(5, 5, 2.5, 2.5, 0.75) + rr(8.5, 5, 2.5, 2.5, 0.75) + rr(5, 8.5, 2.5, 2.5, 0.75), { cut: [C(circ(6.25, 6.25, 0.5) + circ(9.75, 6.25, 0.5) + circ(6.25, 9.75, 0.5))] }),
      L(rr(8.5, 8.5, 2.5, 2.5, 0.75))
    ]
  },
  'scan-text': {
    label: '识别文字',
    key: 'square',
    layers: [
      // focus's light corners round three blue lines of text, a gap of 1 inside them. One layer
      // per line.
      viewfinder(),
      L(pill(5.75, 5, 4.5, D)),
      L(pill(5.75, 7.375, 4.5, D)),
      L(pill(5.75, 9.75, 3, D))
    ]
  },
  remote: {
    label: '遥控器',
    key: 'tall',
    layers: [
      // phone's light body with a large blue round button near the top and four blue keys in a
      // square below it.
      L(rr(3, 1, 10, 14, R), Bt),
      L(circ(8, 6, 2.5)),
      L([6.75, 9.25].map((x) => circ(x, 10, 0.75) + circ(x, 12.25, 0.75)).join(''))
    ]
  },
  'power-bank': {
    label: '充电宝',
    key: 'wide',
    layers: [
      // A light body with battery-charging's blue bolt (slopes the bolt needs, GUIDE §1) on the
      // left and a column of three blue charge lights on the right. One layer per light.
      L(rr(1, 2.5, 14, 11, R), Bt),
      L(polygon([[8.25, 3.6], [7.5, 7], [9.5, 7], [4.25, 12.4], [5, 9], [3, 9]], 0.5)),
      L(circ(12, 10.25, 0.625)),
      L(circ(12, 8, 0.625)),
      L(circ(12, 5.75, 0.625))
    ]
  },
  nfc: {
    label: 'NFC 感应',
    key: 'square',
    layers: [
      // A light card with a blue point and two blue waves going out from it to the right, each
      // a gap of 1 from the next. One layer per wave.
      L(rr(2, 2, 12, 12, M), Bt),
      L(circ(5.4, 8, 1.125)),
      L('M7.433 5.967A2.875 2.875 0 0 1 7.433 10.033', { sw: K }),
      L('M9.693 4.765A5.375 5.375 0 0 1 9.693 11.235', { sw: K })
    ]
  },
  antenna: {
    label: '天线',
    key: 'square',
    layers: [
      // Two blue rods spread in a V (slopes the antenna needs, GUIDE §1) rising from behind a
      // light domed base, which cuts a gap of W round itself.
      L('M7 10L4 2.75', { sw: K }),
      L('M9 10L12 2.75', { sw: K }),
      L(rr(2, 9, 12, 5, [2.5, 2.5, r, r]), { ...Bt, gap: W })
    ]
  },
  'walkie-talkie': {
    label: '对讲机',
    key: 'tall',
    layers: [
      // A blue antenna rising from behind a light body, which cuts a gap of W round itself, and
      // three blue speaker lines 2 in from the sides. One layer per line.
      L(pill(4.5, 1, 1.5, 5)),
      L(rr(3, 5, 10, 10, R), { ...Bt, gap: W }),
      L(pill(5, 7.125, 6, D)),
      L(pill(5, 9.375, 6, D)),
      L(pill(5, 11.625, 6, D))
    ]
  },
  'game-console': {
    label: '游戏机',
    key: 'portrait',
    layers: [
      // A light handheld with a blue screen 2 in from the top and sides, and below it a blue
      // D-pad and two blue buttons.
      L(rr(2, 1, 12, 14, M), Bt),
      L(rr(4, 3, 8, 5, 1)),
      L(pill(4.375, 10.625, 3.25, D) + pill(5.375, 9.625, D, 3.25)),
      L(circ(9.25, 12.125, 0.75)),
      L(circ(11.25, 10.375, 0.75))
    ]
  }
});

Object.assign(ICONS, {
  'phone-vibrate': {
    label: '振动',
    key: 'live',
    layers: [
      // phone a little narrower, with a blue vibration line one gap out on each side.
      L(rr(3.5, 1, 9, 14, M), Bt),
      L(pill(6.5, 3, 3, D) + pill(5.5, 11.75, 5, D)),
      L('M1.75 5V11', { sw: K }),
      L('M14.25 5V11', { sw: K })
    ]
  },
  'tablet-smartphone': {
    label: '多设备',
    key: 'landscape',
    layers: [
      // A light tablet and, in front of its lower right corner, a blue phone that cuts a gap of
      // W round itself.
      L(rr(1, 2, 11, 9, M), Bt),
      L(rr(9.5, 5, 5.5, 9, r), { gap: W })
    ]
  },
  'e-reader': {
    label: '电子书阅读器',
    key: 'portrait',
    layers: [
      // A light reader with a blue screen 2 in from every edge, showing three light lines of
      // text. One layer per line.
      L(rr(2, 1, 12, 14, M), Bt),
      L(rr(4, 3, 8, 10, 1)),
      L(pill(6, 5, 4, D), Bt),
      L(pill(6, 7.375, 4, D), Bt),
      L(pill(6, 9.75, 2.5, D), Bt)
    ]
  },
  'server-rack': {
    label: '服务器机柜',
    key: 'portrait',
    layers: [
      // A light cabinet holding three blue units, a gap of 1 apart and 2.25 in from the sides,
      // top and bottom, each with a light status light as far in from its end as from its top
      // and bottom. One layer per unit.
      L(rr(2, 1, 12, 14, M), Bt),
      L(rr(4.25, 3.25, 7.5, 2.5, 1)),
      L(rr(4.25, 6.75, 7.5, 2.5, 1)),
      L(rr(4.25, 10.25, 7.5, 2.5, 1)),
      L(circ(10.5, 4.5, 0.625) + circ(10.5, 8, 0.625) + circ(10.5, 11.5, 0.625), Bt)
    ]
  },
  'memory-stick': {
    label: '内存条',
    key: 'flat',
    layers: [
      // A light board with its key notch in the bottom edge and three blue chips, 2 in from the
      // edges. One layer per chip.
      L(rr(1, 4, 14, 8, M), { ...Bt, cut: [C(rr(9.5, 11, 1, 2))] }),
      L(rr(3, 6, 2.5, 4, 0.75)),
      L(rr(6.75, 6, 2.5, 4, 0.75)),
      L(rr(10.5, 6, 2.5, 4, 0.75))
    ]
  },
  polaroid: {
    label: '拍立得',
    key: 'square',
    layers: [
      // A light instant camera with camera's blue lens ring, and a blue print coming out of the
      // slot at the bottom, cutting a gap of W round itself (as printer's sheet).
      L(rr(2, 2, 12, 9.5, M), Bt),
      L(circ(8, 6, 2.5), { cut: [C(circ(8, 6, 1.25))] }),
      L(rr(4, 9.5, 8, 4.5, [0, 0, r, r]), { gap: W })
    ]
  },
  slideshow: {
    label: '幻灯片',
    key: 'landscape',
    layers: [
      // A light screen with a blue slide 2 in from its edges, and one gap below it the page
      // markers: the current page a blue bar, the other two light dots, a gap of 1 apart.
      L(rr(1, 2, 14, 9.5, M), Bt),
      L(rr(3, 4, 10, 5.5, 1)),
      L(pill(4, 12.5, 3, 1.5)),
      L(circ(8.75, 13.25, 0.75) + circ(11.25, 13.25, 0.75), Bt)
    ]
  },
  joystick: {
    label: '摇杆',
    key: 'portrait',
    layers: [
      // A blue ball on a blue stick rising from behind a light base, which cuts a gap of W round
      // itself.
      L(pill(7.25, 4, 1.5, 8), { part: 'stick' }),
      L(circ(8, 3.75, 2.75), { part: 'stick' }),
      L(rr(2, 10, 12, 5, [2, 2, r, r]), { ...Bt, gap: W })
    ]
  }
});

// piano's four white keys: one rounded outline cut straight down by three slits of 1.
const PIANO = rr(1, 2.5, 14, 11, R);
const pianoKey = (i) => L(rr(1 + i * 3.75, 2.5, 2.75, 11), { ...Bt, clip: PIANO });

Object.assign(ICONS, {
  'music-player': {
    label: '音乐播放器',
    key: 'tall',
    layers: [
      // A light player with a blue screen 2 in from the top and sides and, below it, a blue
      // click wheel stroked round the light centre button.
      L(rr(3, 1, 10, 14, R), Bt),
      L(rr(5, 3, 6, 3, 1)),
      L(circ(8, 10, 2.25), { sw: K })
    ]
  },
  piano: {
    label: '钢琴',
    key: 'wide',
    layers: [
      // Four light white keys (one outline cut by straight slits) and two blue black keys
      // hanging from the top edge over the outer slits, each cutting a gap of W round itself.
      pianoKey(0), pianoKey(1), pianoKey(2), pianoKey(3),
      L(rr(3, 2.5, 2.5, 6, [0, 0, 1, 1]), { clip: PIANO, gap: W }),
      L(rr(10.5, 2.5, 2.5, 6, [0, 0, 1, 1]), { clip: PIANO, gap: W })
    ]
  },
  turntable: {
    label: '唱片机',
    key: 'landscape',
    layers: [
      // A light deck seen from above, a blue platter (its spindle hole white) 2 in from the
      // left, top and bottom, and a blue tonearm parked a gap of 1 to its right.
      L(rr(1, 2, 14, 12, R3), Bt),
      L(circ(7, 8, 4), { cut: [C(circ(7, 8, 0.75))] }),
      L('M12.625 4.4V10', { sw: D })
    ]
  },
  'film-reel': {
    label: '电影胶卷盘',
    key: 'circle',
    layers: [
      // A light reel with five blue windows round a blue hub, the windows 2.75 in from the rim
      // and a gap of 1 out from the hub.
      L(circ(8, 8, 7), Bt),
      L([0, 1, 2, 3, 4].map((i) => { const a = ((-90 + 72 * i) * Math.PI) / 180; return circ(+(8 + 3.75 * Math.cos(a)).toFixed(3), +(8 + 3.75 * Math.sin(a)).toFixed(3), 1.5); }).join('') + circ(8, 8, 1.25))
    ]
  },
  'projector-screen': {
    label: '投影幕布',
    key: 'landscape',
    layers: [
      // A blue roller housing, a light screen hanging one gap below it (its top corners square,
      // cut off by the housing's slot) and, one gap below the screen, a blue pull knob on the
      // centre line.
      L(rr(1, 2, 14, 2, 0.75)),
      L(rr(2, 5, 12, 5.75, [0, 0, r, r]), Bt),
      L(circ(8, 12.875, 1.125))
    ]
  },
  'flip-phone': {
    label: '翻盖手机',
    key: 'tall',
    layers: [
      // An open flip phone: one light outline cut straight across at the hinge, a blue screen in
      // the top half and a blue keypad of six keys in the bottom half.
      L(rr(3, 1, 10, 6.5, [R, R, 0, 0]), Bt),
      L(rr(3, 8.5, 10, 6.5, [0, 0, R, R]), Bt),
      L(rr(5, 3, 6, 2.5, 1)),
      L([5.125, 8, 10.875].map((x) => circ(x, 10.625, 0.625) + circ(x, 12.875, 0.625)).join(''))
    ]
  },
  'vr-headset': {
    label: 'VR 眼镜',
    key: 'flat',
    layers: [
      // A light visor with a round notch for the nose in its bottom edge and two blue lenses, 2 in
      // from the sides and top and 2 above the notch.
      L(rr(1, 4, 14, 8, M), { ...Bt, cut: [C(circ(8, 12, 1.5))] }),
      L(rr(3, 6, 3.5, 2.5, 1)),
      L(rr(9.5, 6, 3.5, 2.5, 1))
    ]
  },
  bot: {
    label: '机器人',
    key: 'square',
    layers: [
      // A blue antenna (a ball on a stem) rising from behind a light head, which cuts a gap of W
      // round itself, and two blue eyes.
      L(pill(7.375, 3, D, 3.5) + circ(8, 3, 1), { part: 'antenna' }),
      L(rr(2, 5, 12, 9, M), { ...Bt, gap: W }),
      L(circ(5.75, 9.5, 1.125)),
      L(circ(10.25, 9.5, 1.125))
    ]
  },
  drone: {
    label: '无人机',
    key: 'live',
    layers: [
      // A drone seen from above: four light rotor rings (stroked 2) at the corners and a blue
      // body in the middle that overlaps them and cuts a gap of W round itself. One layer per
      // rotor.
      L(circ(4, 4, 2), { sw: 2, ...Bt }),
      L(circ(12, 4, 2), { sw: 2, ...Bt }),
      L(circ(4, 12, 2), { sw: 2, ...Bt }),
      L(circ(12, 12, 2), { sw: 2, ...Bt }),
      L(rr(5.5, 5.5, 5, 5, r), { gap: W })
    ]
  }
});

Object.assign(ICONS, {
  'crt-monitor': {
    label: 'CRT 显示器',
    key: 'landscape',
    layers: [
      // A deep light set with a blue screen 2 in from its left, top and bottom, two blue dials
      // in a column to its right, and one gap below the set a blue foot.
      L(rr(1, 2, 14, 9.75, M), Bt),
      L(rr(3, 4, 7.5, 5.75, r)),
      L(circ(12.25, 4.625, 0.625) + circ(12.25, 6.875, 0.625)),
      L(pill(4.5, 12.75, 7, D))
    ]
  },
  'retro-computer': {
    label: '复古电脑',
    key: 'portrait',
    layers: [
      // A light all-in-one with a blue screen 2 in from the top and sides, a blue floppy slot
      // below it at the right, and one gap below the case a blue foot.
      L(rr(2, 1, 12, 11.5, M), Bt),
      L(rr(4, 3, 8, 4.5, r)),
      L(pill(7.75, 9.5, 4.5, D)),
      L(pill(4, 13.5, 8, 1.5))
    ]
  },
  typewriter: {
    label: '打字机',
    key: 'landscape',
    layers: [
      // A light sheet standing up behind a blue roller, which cuts a gap of W round itself, and
      // one gap below the roller a light body with a row of five blue keys.
      L(rr(4, 2, 8, 6, [1, 1, 0, 0]), Bt),
      L(pill(2, 6, 12, 2), { gap: W }),
      L(rr(1, 9, 14, 5, M), Bt),
      L([3.5, 5.75, 8, 10.25, 12.5].map((x) => circ(x, 11.5, 0.625)).join(''))
    ]
  },
  'music-library': {
    label: '音乐库',
    key: 'square',
    layers: [
      // Two light album sleeves, the front one cutting a gap of W round itself, and a blue
      // eighth note on the front one.
      L(rr(5, 2, 9, 9, M), Bt),
      L(rr(2, 5, 9, 9, M), { ...Bt, gap: W, part: 'front' }),
      L(circ(6, 10.75, 1.25) + rr(6, 7, D, 3.75, [0.625, 0, 0, 0]) + pill(6, 7, 3, D), { part: 'front', gap: W })
    ]
  },
  'paper-shredder': {
    label: '碎纸机',
    key: 'square',
    layers: [
      // A blue page going into a light shredder, which cuts a gap of W round itself, and one
      // gap below it three blue strips coming out.
      L(rr(4, 2, 8, 5, [1, 1, 0, 0])),
      L(rr(2, 5, 12, 5, M), { ...Bt, gap: W }),
      L('M5 11.625V13.375M8 11.625V13.375M11 11.625V13.375', { sw: D })
    ]
  },
  drum: {
    label: '鼓',
    key: 'live',
    layers: [
      // A blue drum head and, one gap below it, a light shell; two blue sticks raised above the
      // head on a slant (the angle is what shows them striking, GUIDE §1), a gap of 1 clear.
      L('M3.5 1.75L6 4.25', { sw: K }),
      L('M12.5 1.75L10 4.25', { sw: K }),
      L(rr(1, 6, 14, 2, t)),
      L(rr(2, 9, 12, 6, [S, S, M, M]), Bt)
    ]
  },
  jukebox: {
    label: '点唱机',
    key: 'portrait',
    layers: [
      // A light cabinet with an arched top, a blue record in its arch (the spindle hole white)
      // and two blue speaker lines below, 2 in from the sides. One layer per line.
      L(rr(2, 1, 12, 14, [6, 6, M, M]), Bt),
      L(circ(8, 6.25, 2.5), { cut: [C(circ(8, 6.25, 0.75))] }),
      L(pill(4, 9.75, 8, D)),
      L(pill(4, 11.75, 8, D))
    ]
  }
});

// An aperture's six blades: a hexagonal opening of radius 3 and, from each corner, the slit
// between two blades running on along the next edge out past the rim.
const APERTURE = (() => {
  const V = Array.from({ length: 6 }, (_, k) => { const a = ((-90 + 60 * k) * Math.PI) / 180; return [8 + 3 * Math.cos(a), 8 + 3 * Math.sin(a)]; });
  const slits = V.map((v, k) => { const u = V[(k + 5) % 6], dx = v[0] - u[0], dy = v[1] - u[1], l = Math.hypot(dx, dy);
    return `M${f3(v[0])} ${f3(v[1])}L${f3(v[0] + (dx * 7) / l)} ${f3(v[1] + (dy * 7) / l)}`; }).join('');
  return { hex: polygon(V.map(([x, y]) => [f3(x), f3(y)]), 0.75), slits };
})();

Object.assign(ICONS, {
  aperture: {
    label: '光圈',
    key: 'circle',
    layers: [
      // A light iris split into six blades by white slits, round a blue hexagonal opening. The
      // blades' straight edges at 60° to each other are what make it an aperture (GUIDE §1).
      // The opening is printed on the iris, so the two layers are one part.
      L(circ(8, 8, 7), { ...Bt, cut: [C(APERTURE.slits, W)], part: 'iris' }),
      L(APERTURE.hex, { part: 'iris' })
    ]
  },
  'ethernet-port': {
    label: '网口',
    key: 'square',
    layers: [
      // A light socket with its latch tab on top (as camera's body) and four blue contacts in a
      // row, 2 in from the sides and top. One layer per contact.
      L(body(2, 4, 12, 10, M, [{ x: 5, w: 6, h: 2, c: r }]), Bt),
      L(pill(4, 6, D, 3)),
      L(pill(6.25, 6, D, 3)),
      L(pill(8.5, 6, D, 3)),
      L(pill(10.75, 6, D, 3))
    ]
  },
  'camera-retro': {
    label: '复古相机',
    key: 'square',
    layers: [
      // A light film camera with a small shutter button on top, a blue leather band across it
      // (clipped to the body) and a light lens over the band, cutting a gap of W round itself,
      // with a blue glass at its centre.
      L(body(2, 4, 12, 10, R, [{ x: 3.5, w: 3, h: 2, c: 1 }]), Bt),
      L(rr(2, 7, 12, 4), { clip: body(2, 4, 12, 10, R, [{ x: 3.5, w: 3, h: 2, c: 1 }]) }),
      L(circ(8, 9, 3.25), { ...Bt, gap: W }),
      L(circ(8, 9, 1.5))
    ]
  }
});

// Batch: transport, travel and sports
// Vehicles seen from the side share one build: a light body, blue wheels in front of it that cut
// a gap of W round themselves, each with a white hub hole.
const wheels = (xs, cy = 11.25, rad = 2.25, hub = 0.875) => L(xs.map((x) => circ(x, cy, rad)).join(''), { gap: W, cut: xs.map((x) => C(circ(x, cy, hub))) });
// A tent: one triangle, its points drawn past the keyline so the rounded outline lands on it.
const TENT = polygon([[8, 0.95], [15.55, 14], [0.45, 14]], [1, 0.75, 0.75]);
// A ship's hull: flat deck, sides that slope in to a narrower keel.
const HULL = polygon([[0.6, 8], [15.4, 8], [12.75, 13.5], [3.25, 13.5]], [0.75, 0.75, 1, 1]);
// A lifebuoy: a thick light ring.
const BUOY = { d: circ(8, 8, 7), cut: [C(circ(8, 8, 3.5))] };

Object.assign(ICONS, {
  car: {
    label: '汽车',
    key: 'wide',
    layers: [
      // A car from the side: a light body with a cabin on top, a blue window printed on the cabin
      // (1.25 in from its sides and top), and the vehicles' blue wheels.
      L(body(1, 6.5, 14, 5, r, [{ x: 4.25, w: 7.5, h: 4, c: M }]), Bt),
      L(rr(5.5, 3.75, 5, 2.25, 0.75)),
      wheels([4.5, 11.5])
    ]
  },
  'car-front': {
    label: '汽车正面',
    key: 'wide',
    layers: [
      // A car from the front: a light body with a cabin, a blue windscreen, two blue headlights
      // 1.25 in from the body's edges, and two blue tyres one gap below.
      L(body(1, 6.5, 14, 4.5, r, [{ x: 3, w: 10, h: 4, c: M }]), Bt),
      L(rr(4.5, 4, 7, 2.5, [1, 1, 0.5, 0.5])),
      L(circ(3.25, 8.75, 1) + circ(12.75, 8.75, 1)),
      L(rr(2.5, 12, 3, 1.5, [0, 0, 0.75, 0.75]) + rr(10.5, 12, 3, 1.5, [0, 0, 0.75, 0.75]))
    ]
  },
  bus: {
    label: '公交车',
    key: 'wide',
    layers: [
      // A bus from the side: a long light box with a row of three blue windows, 2 in from its
      // top and ends, and the vehicles' blue wheels.
      L(rr(1, 2.5, 14, 9, M), Bt),
      L([3, 6.75, 10.5].map((x) => rr(x, 4.5, 2.5, 2.5, 0.75)).join('')),
      wheels([4.5, 11.5])
    ]
  },
  truck: {
    label: '货车',
    key: 'wide',
    layers: [
      // A tall light cargo box and, one gap ahead of it, a lower light cab whose top front corner
      // is its blue window (the cab clipped). The vehicles' blue wheels, one under each.
      L(rr(1, 2.5, 9, 9, M), Bt),
      L(rr(11, 5, 4, 6.5, [S, r, r, S]), Bt),
      L(rr(11, 5, 4, 6.5, [S, r, r, S]), { clip: rr(12.25, 0, 4, 7.75) }),
      wheels([4.5, 12.75])
    ]
  },
  ship: {
    label: '轮船',
    key: 'wide',
    layers: [
      // A light hull whose sides slope in to the keel (the slopes: a boxy hull reads as a tray),
      // three blue portholes on it, and one gap above it a blue cabin with a funnel.
      L(HULL, Bt),
      L([5.5, 8, 10.5].map((x) => circ(x, 10.75, 0.75)).join('')),
      L(body(4, 4.75, 8, 2.25, t, [{ x: 8.5, w: 2, h: 2.25, c: 0.5 }]))
    ]
  },
  train: {
    label: '火车',
    key: 'portrait',
    layers: [
      // A train from the front: a light body with a round nose, a blue windscreen and two blue
      // lamps, each 2 in from the body's edges, standing one gap above a blue rail.
      L(rr(2, 1, 12, 11.5, [4, 4, M, M]), Bt),
      L(rr(4, 3, 8, 4, 1.25)),
      L(circ(5, 9.5, 1) + circ(11, 9.5, 1)),
      L(rr(2, 13.5, 12, 1.5, 0.5))
    ]
  },
  luggage: {
    label: '行李箱',
    key: 'tall',
    layers: [
      // An upright suitcase: a blue pull handle behind a light case that cuts a gap of W round
      // itself, two blue straps 2 in from its edges, and two blue wheels one gap below.
      L('M6 4.75V1.75H10V4.75', { sw: K }),
      L(rr(3, 4, 10, 8.5, M), { ...Bt, gap: W }),
      L(pill(5, 6, D, 4.5) + pill(9.75, 6, D, 4.5)),
      L(circ(5.25, 14.25, 0.75) + circ(10.75, 14.25, 0.75))
    ]
  },
  passport: {
    label: '护照',
    key: 'portrait',
    layers: [
      // A light booklet with a blue globe on its cover (globe's meridian and equator cut in white)
      // and one blue line below it.
      L(rr(2, 1, 12, 14, M), Bt),
      L(circ(8, 6.5, 3), { cut: [C('M8 3.75A1.25 2.75 0 0 1 8 9.25A1.25 2.75 0 0 1 8 3.75Z', 0.75), C('M5 6.5H11', 0.75)] }),
      L(pill(5.5, 11.5, 5, D))
    ]
  },
  parking: {
    label: '停车场',
    key: 'square',
    layers: [
      // The parking sign: a light tile with a blue P in the K stroke (as the text-format family).
      L(rr(2, 2, 12, 12, R), Bt),
      L('M6.25 11.5V4.5H8.75A2 2 0 0 1 8.75 8.5H6.25', { sw: K })
    ]
  },
  tent: {
    label: '帐篷',
    key: 'landscape',
    layers: [
      // A light tent (the slopes: a tent is a triangle) with a blue door standing on its base.
      L(TENT, Bt),
      L(polygon([[8, 7.5], [10.25, 14], [5.75, 14]], [0.5, 0, 0]))
    ]
  },
  anchor: {
    label: '锚',
    key: 'portrait',
    layers: [
      // A light shank and arms (the arms an arc in the light stroke 2), a blue ring one gap above,
      // and a blue stock across the shank that cuts a gap of W round itself.
      L(rr(7, 6, 2, 8), { ...Bt, part: 'anchor' }),
      L('M3 9A5 5 0 0 0 13 9', { ...Bt, sw: 2, part: 'anchor' }),
      L(circ(8, 3, 2), { cut: [C(circ(8, 3, 0.875))] }),
      L(pill(4.25, 6, 7.5, 2), { gap: W })
    ]
  },
  lifebuoy: {
    label: '救生圈',
    key: 'circle',
    layers: [
      // A thick light ring with four blue bands: the ring clipped in blue across its axes.
      L(BUOY.d, { ...Bt, cut: BUOY.cut }),
      L(BUOY.d, { cut: BUOY.cut, clip: rr(6.25, 0, 3.5, 16) + rr(0, 6.25, 16, 3.5) })
    ]
  }
});

// Batch: transport, travel and sports (group 2)
// A regular pentagon of circumradius R round (cx, cy), one point at deg (-90 is straight up).
const pent = (cx, cy, R, deg = -90, c = 0.5) => polygon(Array.from({ length: 5 }, (_, i) => {
  const a = ((deg + 72 * i) * Math.PI) / 180;
  return [f3(cx + R * Math.cos(a)), f3(cy + R * Math.sin(a))];
}), c);
const BALL = circ(8, 8, 7);
// A boot's light upper: a tall shaft at the back and a round toe.
const SHOE = body(1, 7, 14, 4, [0, 3, 0, 0], [{ x: 1, w: 6.5, h: 4.5, c: r }]);

Object.assign(ICONS, {
  basketball: {
    label: '篮球',
    key: 'circle',
    layers: [
      // A light ball with blue seams clipped to it: a cross and a curve on each side.
      L(BALL, Bt),
      L('M8 1V15M1 8H15M3.5 2.6A6.75 6.75 0 0 1 3.5 13.4M12.5 2.6A6.75 6.75 0 0 0 12.5 13.4', { sw: D, clip: BALL })
    ]
  },
  'soccer-ball': {
    label: '足球',
    key: 'circle',
    layers: [
      // A light ball with a blue pentagon in the middle (the slopes: the ball is known by its
      // pentagons) and five more beyond its points, cut off by the ball's edge.
      L(BALL, Bt),
      L(pent(8, 8, 2.75) + [0, 1, 2, 3, 4].map((i) => {
        const a = ((-90 + 72 * i) * Math.PI) / 180;
        return pent(f3(8 + 7 * Math.cos(a)), f3(8 + 7 * Math.sin(a)), 2.75, 90 + 72 * i);
      }).join(''), { clip: BALL })
    ]
  },
  'tennis-ball': {
    label: '网球',
    key: 'circle',
    layers: [
      // A light ball with its two blue seams: curves bowing in from the left and right.
      L(BALL, Bt),
      L('M2 3.25A6.5 6.5 0 0 1 2 12.75M14 3.25A6.5 6.5 0 0 0 14 12.75', { sw: K, clip: BALL })
    ]
  },
  dumbbell: {
    label: '哑铃',
    key: 'flat',
    layers: [
      // A blue bar behind two light weights, each a tall plate with a shorter one outside it;
      // the weights cut a gap of W round themselves.
      L(pill(3, 7, 10, 2)),
      L(rr(3, 4, 2.5, 8, 1.25) + rr(1, 5.5, 2.5, 5, 1) + rr(10.5, 4, 2.5, 8, 1.25) + rr(12.5, 5.5, 2.5, 5, 1), { ...Bt, gap: W })
    ]
  },
  medal: {
    label: '奖牌',
    key: 'tall',
    layers: [
      // A blue ribbon in a V (the slopes: the two straps meet under the medal) behind a light
      // medal that cuts a gap of W round itself, with a blue star on it.
      L(polygon([[3.25, 1], [6.5, 1], [8, 5], [9.5, 1], [12.75, 1], [10, 8.5], [6, 8.5]], [0.75, 0.75, 0.5, 0.75, 0.75, 0, 0])),
      L(circ(8, 10, 5), { ...Bt, gap: W }),
      L(polygon(starPts(8, 10.2, 2.6, 1.15), 0.5))
    ]
  },
  target: {
    label: '靶心',
    key: 'circle',
    layers: [
      // A light target with a blue ring and a blue bull's-eye.
      L(BALL, Bt),
      L(circ(8, 8, 5), { cut: [C(circ(8, 8, 3.75))] }),
      L(circ(8, 8, 1.75))
    ]
  },
  'golf-flag': {
    label: '高尔夫',
    key: 'portrait',
    layers: [
      // flag-triangle's blue pole and light pennant, the pole standing one gap above a light hole.
      L(pill(4, 1, K, 11.5)),
      L(polygon([[6.5, 1], [15.43, 4.75], [6.5, 8.5]], [S, 0.75, S]), Bt),
      L(pill(2, 13.5, 7, 1.5), Bt)
    ]
  },
  dice: {
    label: '骰子',
    key: 'square',
    layers: [
      // A light die showing five: blue pips 2 in from its edges.
      L(rr(2, 2, 12, 12, R), Bt),
      L([[5, 5], [11, 5], [8, 8], [5, 11], [11, 11]].map(([x, y]) => circ(x, y, 1)).join(''))
    ]
  },
  skateboard: {
    label: '滑板',
    key: 'flat',
    layers: [
      // A long light deck and, one gap below, two blue wheels with white hubs.
      L(pill(1, 4, 14, 3), Bt),
      L(circ(4.5, 10, 2) + circ(11.5, 10, 2), { cut: [C(circ(4.5, 10, 0.75)), C(circ(11.5, 10, 0.75))] })
    ]
  },
  'hiking-boot': {
    label: '登山靴',
    key: 'wide',
    layers: [
      // A boot from the side: a light upper with a tall shaft at the back and a round toe, two
      // blue laces across the shaft (2 in from its sides and top), and a blue sole one gap below.
      L(SHOE, Bt),
      L(pill(3, 4.5, 2.5, D) + pill(3, 7, 2.5, D)),
      L(rr(1, 12, 14, 1.5, 0.5))
    ]
  }
});

// Batch: transport, travel and sports (group 3)
// A fuel pump's light body, and its blue hose: a bracket on the right, one gap from the body.
const PUMP = rr(2, 1, 8, 14, [M, M, S, S]);
const HOSE = L('M11.75 4.75H12.25A1 1 0 0 1 13.25 5.75V11.75A1 1 0 0 1 12.25 12.75H11.75', { sw: K });
// A road running away from the viewer: it narrows toward the top (the slopes).
const ROAD = polygon([[6, 1], [10, 1], [14.4, 15], [1.6, 15]], [0.5, 0.5, 0.75, 0.75]);
const TOWER = polygon([[5.75, 6], [10.25, 6], [13.17, 15], [2.83, 15]], [0, 0, 0.5, 0.5]) + rr(4, 5, 8, 1.5, 0.5);

Object.assign(ICONS, {
  fuel: {
    label: '加油机',
    key: 'portrait',
    layers: [
      // A light fuel pump with a blue screen 2 in from its top and sides, and the blue hose.
      L(PUMP, Bt),
      L(rr(4, 3, 4, 3.5, 1)),
      HOSE
    ]
  },
  'ev-charger': {
    label: '充电桩',
    key: 'portrait',
    layers: [
      // fuel's pump and hose with battery-charging's blue bolt on its face (the slopes).
      L(PUMP, Bt),
      L(polygon([[6.9, 3.25], [6.4, 7], [8, 7], [5.1, 12.75], [5.6, 9], [4, 9]], 0.5)),
      HOSE
    ]
  },
  'steering-wheel': {
    label: '方向盘',
    key: 'circle',
    layers: [
      // A light rim with two spokes across and one down, all one body, and a blue hub: the spokes clipped
      // across their middle.
      // The rim's inner circle runs the other way, so it is a hole the spokes fill in.
      L(circ(8, 8, 7) + 'M3.25 8A4.75 4.75 0 1 0 12.75 8A4.75 4.75 0 1 0 3.25 8Z' + rr(2, 6.5, 12, 3, 0) + rr(6.75, 8, 2.5, 6, 0), Bt),
      L(rr(2, 6.5, 12, 3, 0), { clip: pill(5, 6.5, 6, 3) })
    ]
  },
  'traffic-light': {
    label: '红绿灯',
    key: 'tall',
    layers: [
      // A light housing with three blue lamps down its middle, one layer each.
      L(rr(3, 1, 10, 14, R), Bt),
      L(circ(8, 4.25, 1.75)),
      L(circ(8, 8, 1.75)),
      L(circ(8, 11.75, 1.75))
    ]
  },
  signpost: {
    label: '路标',
    key: 'portrait',
    layers: [
      // A blue post behind two light boards that cut a gap of W round themselves, one pointing
      // right and one left: each pointed end needs slopes.
      L(pill(7.25, 2, K, 13)),
      L(polygon([[4.25, 1], [12, 1], [14.3, 2.75], [12, 4.5], [4.25, 4.5]], [0.75, 0, 0.5, 0, 0.75]), { ...Bt, gap: W }),
      L(polygon([[4, 5.5], [11.75, 5.5], [11.75, 9], [4, 9], [1.7, 7.25]], [0, 0.75, 0.75, 0, 0.5]), { ...Bt, gap: W })
    ]
  },
  route: {
    label: '路线',
    key: 'square',
    layers: [
      // A light winding path (the light stroke 2) and, in front of its ends, a blue start and a
      // blue end with white centres, cutting a gap of W round themselves.
      L('M4 12H10A2 2 0 0 0 10 8H6A2 2 0 0 1 6 4H12', { ...Bt, sw: 2 }),
      L(circ(4, 12, 2), { gap: W, cut: [C(circ(4, 12, 0.75))] }),
      L(circ(12, 4, 2), { gap: W, cut: [C(circ(12, 4, 0.75))] })
    ]
  },
  road: {
    label: '道路',
    key: 'portrait',
    layers: [
      // A light road narrowing into the distance (the slopes) with three blue centre dashes,
      // one layer each.
      L(ROAD, Bt),
      L(pill(7.375, 3.2, D, 2.4)),
      L(pill(7.375, 7, D, 2.5)),
      L(pill(7.375, 11, D, 2.5))
    ]
  },
  lighthouse: {
    label: '灯塔',
    key: 'tall',
    layers: [
      // A blue lantern with a round top, one gap above a light tower: a gallery wider than its top,
      // then the tower widening to its base (the slopes), with a blue band printed across it.
      L(rr(5.75, 1, 4.5, 3, [2.25, 2.25, 0.5, 0.5])),
      L(TOWER, Bt),
      L(TOWER, { clip: rr(0, 9.5, 16, 2.25) })
    ]
  },
  binoculars: {
    label: '双筒望远镜',
    key: 'landscape',
    layers: [
      // Two light barrels joined by a bridge, a blue lens low in each (1.25 in from the sides and
      // bottom), and blue eyepieces one gap above.
      L(rr(1, 5, 6, 9, M) + rr(9, 5, 6, 9, M) + rr(6, 7, 4, 3, 0), Bt),
      L(circ(4, 11, 1.75) + circ(12, 11, 1.75)),
      L(rr(2.5, 2, 3, 2, [0.75, 0.75, 0, 0]) + rr(10.5, 2, 3, 2, [0.75, 0.75, 0, 0]))
    ]
  }
});

// Batch: transport, travel and sports (group 4)
// A lower car for the roof sign and lamp: the cabin is too short for a window.
const SEDAN = body(1, 7.5, 14, 4, r, [{ x: 3.5, w: 9, h: 2.5, c: S }]);
// A hot-air balloon's envelope: a circle that narrows to a short throat, its sides running off
// the circle along tangents (the slopes).
const BALLOON = (() => {
  const cx = 8, cy = 6, R0 = 5, yb = 11.5, hw = 1.5;
  const tan = (sx) => {
    const px = cx + sx * hw, dx = px - cx, dy = yb - cy, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx) + sx * Math.acos(R0 / d);
    return [f3(cx + R0 * Math.cos(a)), f3(cy + R0 * Math.sin(a))];
  };
  return circ(cx, cy, R0) + polygon([tan(-1), tan(1), [cx + hw, yb], [cx - hw, yb]], [0, 0, 0.75, 0.75]);
})();
const HELI = rr(2.5, 5, 7.5, 6, 3);
const PYRAMID = polygon([[8, 0.95], [15.55, 14], [0.45, 14]], [1, 0.75, 0.75]);

Object.assign(ICONS, {
  'police-car': {
    label: '警车',
    key: 'wide',
    layers: [
      // A low light car, the vehicles' blue wheels, and on the roof one gap up a lamp bar of two
      // halves cut apart by a gap: one blue, one light.
      L(SEDAN, Bt),
      wheels([4.5, 11.5], 11.5, 2, 0.75),
      L(rr(4.5, 2.5, 3, 1.5, [0.75, 0, 0, 0.75])),
      L(rr(8.5, 2.5, 3, 1.5, [0, 0.75, 0.75, 0]), Bt)
    ]
  },
  taxi: {
    label: '出租车',
    key: 'wide',
    layers: [
      // police-car's low car and wheels with a blue taxi sign on the roof, one gap up.
      L(SEDAN, Bt),
      wheels([4.5, 11.5], 11.5, 2, 0.75),
      L(rr(5.75, 2.5, 4.5, 1.5, [0.75, 0.75, 0, 0]))
    ]
  },
  subway: {
    label: '地铁',
    key: 'portrait',
    layers: [
      // A boxy light train front with two blue windows side by side and two blue lamps, each
      // 2 in from the body's edges, and two blue feet one gap below.
      L(rr(2, 1, 12, 11.5, M), Bt),
      L(rr(4, 3, 3.5, 4, 1) + rr(8.5, 3, 3.5, 4, 1)),
      L(circ(5, 9.5, 1) + circ(11, 9.5, 1)),
      L(rr(3.5, 13.5, 3, 1.5, [0, 0, 0.75, 0.75]) + rr(9.5, 13.5, 3, 1.5, [0, 0, 0.75, 0.75]))
    ]
  },
  tram: {
    label: '有轨电车',
    key: 'portrait',
    layers: [
      // A light tram front with a blue windscreen 2 in from its top and sides, the blue
      // current collector (a T) one gap above it, and two blue feet one gap below.
      L(pill(5, 1, 6, 1.5) + rr(7.25, 2, 1.5, 1.5, 0)),
      L(rr(2, 4.5, 12, 8, M), Bt),
      L(rr(4, 6.5, 8, 4, 1)),
      L(rr(3.5, 13.5, 3, 1.5, [0, 0, 0.75, 0.75]) + rr(9.5, 13.5, 3, 1.5, [0, 0, 0.75, 0.75]))
    ]
  },
  sailboat: {
    label: '帆船',
    key: 'square',
    layers: [
      // Two light sails either side of a hidden mast, one gap apart, over a blue hull: sails and
      // hull are known by their slopes.
      L(polygon([[8.5, 0.39], [14.48, 9.5], [8.5, 9.5]], [0.75, 0.5, 0]) + polygon([[7.5, 3], [7.5, 9.5], [2.6, 9.5]], [0.5, 0, 0.5]), Bt),
      L(polygon([[1.6, 10.5], [14.4, 10.5], [12, 14], [4, 14]], [0.5, 0.5, 1, 1]))
    ]
  },
  helicopter: {
    label: '直升机',
    key: 'wide',
    layers: [
      // A light helicopter from the side: a round cabin with a tail boom and fin, the cabin's
      // front in blue as its window; a blue rotor one gap above and blue skids one gap below.
      L(HELI + pill(8, 6.75, 7, 2) + rr(13, 5, 2, 3, [1, 1, 0, 0]), Bt),
      L(HELI, { clip: rr(0, 0, 5.5, 8) }),
      L(pill(1, 2.5, 11.5, 1.5)),
      L(pill(2.5, 12, 8, 1.5))
    ]
  },
  'hot-air-balloon': {
    label: '热气球',
    key: 'tall',
    layers: [
      // A light envelope narrowing to its throat (the slopes) with a blue band down its middle,
      // and a blue basket one gap below.
      L(BALLOON, Bt),
      L(BALLOON, { clip: rr(6.5, 0, 3, 10.25) }),
      L(rr(6.25, 12.5, 3.5, 2.5, [0.5, 0.5, 1, 1]))
    ]
  },
  'cable-car': {
    label: '缆车',
    key: 'square',
    layers: [
      // A blue cable rising to the right (the slope) with a blue hanger, and one gap below the
      // hanger a light cabin with two blue windows 2 in from its sides and bottom.
      L('M2.625 4.25L13.375 2.625', { sw: D }),
      L(pill(7.25, 3, K, 3.5)),
      L(rr(3, 7.5, 10, 6.5, M), Bt),
      L(rr(5, 9.5, 2.5, 2.5, 0.75) + rr(8.5, 9.5, 2.5, 2.5, 0.75))
    ]
  },
  castle: {
    label: '城堡',
    key: 'square',
    layers: [
      // A light wall with three merlons on top and a blue arched gate standing on its base.
      L(polygon([[2, 2], [4.5, 2], [4.5, 4.5], [6.75, 4.5], [6.75, 2], [9.25, 2], [9.25, 4.5], [11.5, 4.5], [11.5, 2], [14, 2], [14, 14], [2, 14]], [0.5, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0.5, 0.5, R, R]), Bt),
      L(rr(6.5, 9.5, 3, 4.5, [1.5, 1.5, 0, 0]))
    ]
  },
  pyramid: {
    label: '金字塔',
    key: 'landscape',
    layers: [
      // A light pyramid (the slopes) whose right face is in shade: the outline clipped in blue
      // right of a line from the top to a point right of centre on the base.
      L(PYRAMID, Bt),
      L(PYRAMID, { clip: polygon([[8, 0], [16, 0], [16, 16], [10.5, 16], [10.5, 14]]) })
    ]
  },
  museum: {
    label: '博物馆',
    key: 'square',
    layers: [
      // A light pediment (the roof's slopes), four blue columns one gap below it, and a light base
      // one gap below them. One layer per column.
      L(polygon([[8, 1.82], [14.4, 5.25], [1.6, 5.25]], [1, 0.5, 0.5]), Bt),
      L(pill(3.25, 6.25, K, 5.25)),
      L(pill(5.917, 6.25, K, 5.25)),
      L(pill(8.583, 6.25, K, 5.25)),
      L(pill(11.25, 6.25, K, 5.25)),
      L(rr(2, 12.5, 12, 1.5, 0.5), Bt)
    ]
  },
  podium: {
    label: '领奖台',
    key: 'landscape',
    layers: [
      // One light stepped block: the tallest step in the middle, the second on the left and the
      // third on the right (three separate blocks read as a bar chart), with a blue 1 on the
      // middle step.
      L(polygon([[1, 7], [5.5, 7], [5.5, 2], [10.5, 2], [10.5, 9.5], [15, 9.5], [15, 14], [1, 14]], [1, 0, 1, 1, 0, 1, 1, 1]), Bt),
      L('M8 4.5V7.75', { sw: D })
    ]
  }
});

// Batch: transport, travel and sports (group 5)
const TRACTOR = rr(1.5, 2.5, 6, 7.5, [M, M, 0, 0]) + rr(7.5, 6, 7.5, 4, [0, r, r, 0]);
const SKIRT = polygon([[1.5, 1], [14.5, 1], [10, 10], [6, 10]], [1, 1, 0.5, 0.5]);

Object.assign(ICONS, {
  igloo: {
    label: '冰屋',
    key: 'landscape',
    layers: [
      // A light dome with one blue seam between its blocks and a blue arched door on its base.
      L(rr(1, 2, 14, 12, [7, 7, 0.5, 0.5]), Bt),
      L(pill(4, 6.25, 8, D)),
      L(rr(5.5, 9, 5, 5, [2.5, 2.5, 0, 0]))
    ]
  },
  'street-lamp': {
    label: '路灯',
    key: 'portrait',
    layers: [
      // A blue post bending over at the top on a blue foot, and a light lamp head hung at its end,
      // in front of it with a gap of W.
      L('M5 14V4.25A2.5 2.5 0 0 1 7.5 1.75H11', { sw: K, part: 'post' }),
      L(rr(2, 13.5, 6, 1.5, [0.75, 0.75, 0, 0]), { part: 'post' }),
      L(rr(8.5, 1, 5.5, 4.5, [2, 2, 1, 1]), { ...Bt, gap: W })
    ]
  },
  lantern: {
    label: '营地灯',
    key: 'tall',
    layers: [
      // A blue cap with a loop on top, one gap above a light glass with a blue flame in it (the
      // drop's point), and a blue foot one gap below.
      L('M6.75 3.5V3A1.25 1.25 0 0 1 9.25 3V3.5', { sw: K, part: 'cap' }),
      L(rr(4.5, 2.75, 7, 1.5, [0.75, 0.75, 0, 0]), { part: 'cap' }),
      L(rr(4, 5.25, 8, 7, r), Bt),
      L(dropPath(9.13, 1.25, 6.59, 0.5)),
      L(rr(3, 13.25, 10, 1.75, [0, 0, 0.75, 0.75]))
    ]
  },
  thermos: {
    label: '保温杯',
    key: 'tall',
    layers: [
      // A blue cup lid wider than the flask, one gap above a light flask with a blue band printed
      // across it.
      L(rr(3, 1, 10, 3, [1, 1, 0.75, 0.75])),
      L(rr(4, 5, 8, 10, M), Bt),
      L(rr(4, 5, 8, 10, M), { clip: rr(0, 10, 16, 1.75) })
    ]
  },
  'playing-cards': {
    label: '扑克牌',
    key: 'square',
    layers: [
      // A blue card behind a light card offset down and left, which cuts a gap of W round itself
      // and carries a blue diamond (the slopes: the suit is known by its points).
      L(rr(6, 2, 8, 10, M)),
      L(rr(2, 4, 8, 10, M), { ...Bt, gap: W }),
      L(polygon([[6, 6.5], [8, 9], [6, 11.5], [4, 9]], 0.5))
    ]
  },


  badminton: {
    label: '羽毛球',
    key: 'portrait',
    layers: [
      // A shuttlecock: a light skirt narrowing to the base (the slopes) with a blue band printed
      // across it, and a blue round-bottomed cork one gap below.
      L(SKIRT, Bt),
      L(SKIRT, { clip: rr(0, 4, 16, 1.75) }),
      L(rr(5.5, 11, 5, 4, [0.75, 0.75, 2.5, 2.5]))
    ]
  },

  tractor: {
    label: '拖拉机',
    key: 'wide',
    layers: [
      // A light tractor: a tall cab with a blue window 1.5 in from its top and sides, and a low
      // bonnet in front; a big blue rear wheel and a small front one, cutting a gap of W round
      // themselves.
      L(TRACTOR, Bt),
      L(rr(3, 4, 3, 2.5, 0.75)),
      L(circ(4.5, 10, 3.5) + circ(13, 11.5, 2), { gap: W, cut: [C(circ(4.5, 10, 1.25)), C(circ(13, 11.5, 0.75))] })
    ]
  }
});

// Batch: transport, travel and sports (group 6)
const SUB = pill(1, 7, 14, 6.5) + rr(5.75, 2.5, 4.5, 5, [r, r, 0, 0]);
const CANOPY = 'M2.804 8A0.75 0.75 0 0 1 2.062 7.143A6 6 0 0 1 13.938 7.143A0.75 0.75 0 0 1 13.196 8Z';
const VAN = rr(1, 2.5, 14, 9, [M, 4, r, r]);
const ARM = pill(7.5, 6.5, 7.5, 2);

Object.assign(ICONS, {
  submarine: {
    label: '潜水艇',
    key: 'wide',
    layers: [
      // A light hull with a tower on top whose top is blue (the hatch, the hull clipped), and
      // three blue portholes, the outer two concentric with the hull's round ends.
      L(SUB, Bt),
      L(SUB, { clip: rr(0, 0, 16, 4) }),
      L(circ(4.25, 10.25, 0.875) + circ(8, 10.25, 0.875) + circ(11.75, 10.25, 0.875))
    ]
  },
  'fire-hydrant': {
    label: '消防栓',
    key: 'portrait',
    layers: [
      // A blue domed cap one gap above a light barrel on a wider foot, a blue outlet on each side
      // one gap from it, and a blue nut on its front.
      L(rr(5, 1, 6, 3, [3, 3, 0, 0])),
      L(rr(5, 5, 6, 8.5, [S, S, 0, 0]) + rr(3.5, 13, 9, 2, [0.75, 0.75, 0.5, 0.5]), Bt),
      L(rr(2, 7.5, 2, 3, [1, 0, 0, 1]) + rr(12, 7.5, 2, 3, [0, 1, 1, 0])),
      L(circ(8, 9, 1.25))
    ]
  },
  'toy-robot': {
    label: '铁皮机器人',
    key: 'square',
    layers: [
      // A blue antenna one gap above a light head with two blue eyes, 2 in from its top and sides.
      L(circ(8, 3.25, 1.25) + rr(7.375, 4, 1.25, 1, 0)),
      L(rr(2, 6, 12, 8, R), Bt),
      L(circ(5.25, 9.25, 1.25) + circ(10.75, 9.25, 1.25))
    ]
  },
  'beach-umbrella': {
    label: '遮阳伞',
    key: 'square',
    layers: [
      // umbrella's light canopy with a blue panel down its middle, and a straight blue pole one
      // gap below it (umbrella's handle ends in a hook).
      L(CANOPY, Bt),
      L(CANOPY, { clip: rr(6.5, 0, 3, 16) }),
      L(pill(7.25, 9, K, 5))
    ]
  },
  'camper-van': {
    label: '房车',
    key: 'wide',
    layers: [
      // A light van with a round front, its front top in blue as the windscreen (the van clipped),
      // a blue side window 2 in from its top and back, and the vehicles' blue wheels.
      L(VAN, Bt),
      L(VAN, { clip: rr(11.25, 0, 5, 6.5) }),
      L(rr(3, 4.5, 5.5, 2.5, 0.75)),
      wheels([4.5, 11.5])
    ]
  },
  'toll-booth': {
    label: '收费站',
    key: 'landscape',
    layers: [
      // A light booth with a blue window, and one gap from it a light barrier arm with two blue
      // stripes (the arm clipped).
      L(rr(1, 2, 5.5, 12, M), Bt),
      L(rr(2.5, 3.5, 2.5, 3, 0.75)),
      L(ARM, Bt),
      L(ARM, { clip: rr(9.5, 0, 1.75, 16) + rr(12.5, 0, 1.75, 16) })
    ]
  }
});

// Batch: transport, travel and sports (group 7)
const CAB = rr(11, 2.5, 4, 9, [r, r, r, S]);
// A jerrycan: its top front corner cut off at 45° (the slope) where the spout comes out.
const CAN = polygon([[2, 4], [9.25, 4], [12.5, 7.25], [12.5, 15], [2, 15]], [M, 1, 1, M, M]);

Object.assign(ICONS, {
  'fire-truck': {
    label: '消防车',
    key: 'wide',
    layers: [
      // A low light body and a tall light cab one gap ahead, the cab's top front in blue as its
      // window; a blue ladder with white gaps between its rungs one gap above the body, and the
      // vehicles' blue wheels.
      L(rr(1, 6, 9, 5.5, r), Bt),
      L(CAB, Bt),
      L(CAB, { clip: rr(12.25, 0, 4, 6.5) }),
      L(rr(1, 2.5, 9, 2.5, 0.75), { cut: [2, 4.625, 7.25].map((x) => C(rr(x, 3.25, 1.75, 1, 0))) }),
      wheels([4.5, 12.75])
    ]
  },
  trailer: {
    label: '挂车',
    key: 'wide',
    layers: [
      // A light box on one blue wheel, and a blue towbar one gap in front of it.
      L(rr(1, 2.5, 10, 9, M), Bt),
      wheels([6]),
      L(pill(12, 8.5, 3, K))
    ]
  },
  'gas-can': {
    label: '油桶',
    key: 'portrait',
    layers: [
      // A blue handle behind a light jerrycan that cuts a gap of W round itself, and a blue spout
      // one gap off its cut corner.
      L('M4.25 4.5V1.75H8V4.5', { sw: K }),
      L(CAN, { ...Bt, gap: W }),
      L(rot(12.466, 4.034, 2.5, 2, -45, 0.75))
    ]
  }
});

// Batch: food, nature, health and science
// Helpers for this batch. AP is a point at distance t along, and s across, a line through (8, 8)
// at -45° (up and to the right); PLUS is a plus sign len across with arms th thick.
const AP = (t, s = 0) => [f3(8 + (t + s) * Math.SQRT1_2), f3(8 + (s - t) * Math.SQRT1_2)];
const PLUS = (cx, cy, len, th) => {
  const a = len / 2, b = th / 2;
  return [[-b, -a], [b, -a], [b, -b], [a, -b], [a, b], [b, b], [b, a], [-b, a], [-b, b], [-a, b], [-a, -b], [-b, -b]].map(([x, y]) => [cx + x, cy + y]);
};
const PLUS_R = (c) => [c, c, 0, c, c, 0, c, c, 0, c, c, 0];
// A pill (capsule) at -45°, 5 wide, split across its middle by a gap of 1.
const CAPSULE = { lo: polygon(AXIS(8, 8, -45, -7.45, -0.5, 5), [2.5, 0, 0, 2.5]), hi: polygon(AXIS(8, 8, -45, 0.5, 7.45, 5), [0, 2.5, 2.5, 0]) };
// A sticking plaster at -45°, 6 wide, with round ends.
const BAND = polygon(AXIS(8, 8, -45, -7.243, 7.243, 6), 3);
// A syringe at -45°: barrel, needle at the lower left, plunger rod and thumb plate at the upper right.
const BARREL = polygon(AXIS(8, 8, -45, -4.5, 2.25, 5), r);
const NEEDLE = polygon(AXIS(8, 8, -45, -8.22, -4.4, D), D / 2);
// A test tube at -45°: round bottom at the lower left, a rim one gap past its open end.
const TUBE = polygon(AXIS(8, 8, -45, -7.55, 3.25, 4.5), [2.25, S, S, 2.25]);
// A conical flask: a neck that widens with two slopes to a flat base.
const FLASK = polygon([[6, 2], [10, 2], [10, 5.75], [14, 11.75], [14, 14], [2, 14], [2, 11.75], [6, 5.75]], [1, 1, r, r, r, r, r, r]);
// A beaker: a rim wider than the glass by 1 on each side, straight sides, round bottom corners.
const BEAKER = polygon([[2, 2], [14, 2], [14, 3.5], [13, 3.5], [13, 14], [3, 14], [3, 3.5], [2, 3.5]], [0.5, 0.5, 0.5, 0, R, R, 0, 0.5]);

Object.assign(ICONS, {
  pill: {
    label: '胶囊',
    key: 'square',
    layers: [
      // A capsule laid at 45°: a blue half and a light half, cut straight across by a gap of 1.
      L(CAPSULE.lo),
      L(CAPSULE.hi, Bt)
    ]
  },
  pills: {
    label: '药瓶',
    key: 'tall',
    layers: [
      // A blue cap one gap above a light bottle, and a blue cross on the bottle's face.
      L(rr(4, 1, 8, 3, 1.25)),
      L(rr(3, 5, 10, 10, R), Bt),
      L(polygon(PLUS(8, 10, 4.5, 1.75), PLUS_R(0.75)))
    ]
  },
  'first-aid': {
    label: '急救箱',
    key: 'landscape',
    layers: [
      // briefcase's handle and case, with a blue cross centred on the case instead of a clasp.
      L('M5.75 6V3.75A1 1 0 0 1 6.75 2.75H9.25A1 1 0 0 1 10.25 3.75V6', { sw: K }),
      L(rr(1, 5.5, 14, 8.5, M), { ...Bt, gap: W }),
      L(polygon(PLUS(8, 9.75, 4.5, 1.75), PLUS_R(0.75)))
    ]
  },
  'hospital-cross': {
    label: '医疗',
    key: 'square',
    layers: [
      // A large light cross with arms 4.5 wide, and a small blue cross drawn on its centre.
      L(polygon(PLUS(8, 8, 12, 4.5), PLUS_R(r)), Bt),
      L('M8 6V10', { sw: K }),
      L('M6 8H10', { sw: K })
    ]
  },
  bandage: {
    label: '创可贴',
    key: 'square',
    layers: [
      // A light plaster laid at 45° with round ends; its middle pad is the plaster clipped in
      // blue, with four white holes.
      L(BAND, Bt),
      L(BAND, { clip: polygon(AXIS(8, 8, -45, -2.5, 2.5, 8)), cut: [C([[-1, -1.25], [-1, 1.25], [1, -1.25], [1, 1.25]].map(([a, b]) => circ(...AP(a, b), 0.625)).join(''))] })
    ]
  },
  syringe: {
    label: '注射器',
    key: 'square',
    layers: [
      // A syringe laid at 45°. A blue plunger rod runs into the light barrel, which cuts a gap of
      // W round itself; the thumb plate is on its end. The medicine is the lower end of the barrel
      // clipped in blue, and the needle continues it.
      L(polygon(AXIS(8, 8, -45, 1, 4.9, 1.5), 0) + polygon(AXIS(8, 8, -45, 4.75, 6.25, 5), 0.5)),
      L(BARREL, { ...Bt, gap: W }),
      L(BARREL + NEEDLE, { clip: polygon(AXIS(8, 8, -45, -9, -2.5, 9)) })
    ]
  },
  beaker: {
    label: '烧杯',
    key: 'square',
    layers: [
      // A light beaker with a rim, blue liquid in its lower half (the glass clipped), and one blue
      // tick on the glass above it.
      L(BEAKER, Bt),
      L(BEAKER, { clip: rr(0, 9, 16, 7) }),
      L(pill(5, 5.625, 3, D))
    ]
  },
  flask: {
    label: '烧瓶',
    key: 'square',
    layers: [
      // A conical flask: the neck widens to the base with two slopes (GUIDE §1: the cone is what
      // makes it a flask). Blue liquid fills the bottom (the flask clipped).
      L(FLASK, Bt),
      L(FLASK, { clip: rr(0, 10, 16, 6) })
    ]
  },
  'test-tube': {
    label: '试管',
    key: 'square',
    layers: [
      // A light test tube laid at 45°, round at the bottom; blue liquid in its lower end (the tube
      // clipped), and a blue rim one gap past its open end.
      L(TUBE, Bt),
      L(TUBE, { clip: polygon(AXIS(8, 8, -45, -9, -2.5, 9)) }),
      L(polygon(AXIS(8, 8, -45, 4.25, 5.75, 6), 0.5))
    ]
  }
});

// A pizza slice: a triangle (the slopes) pointing down, its crust the top clipped in blue.
const SLICE = polygon([[1.1, 2], [14.9, 2], [8, 15.4]], [r, r, 1]);
// A cake 6 tall, its frosting the top clipped by a band with three round drips.
const CAKE = rr(2, 8, 12, 6, M);
// A band from the top of the canvas down to y, whose lower edge bulges into round drips of
// radius 1 centred at xs: one outline, so it clips in one piece.
const DRIPS = (y, xs) => `M0 0H16V${y}` + [...xs].sort((a, b) => b - a).map((x) => `H${x + 1}A1 1 0 0 1 ${x - 1} ${y}`).join('') + 'H0Z';
const FROSTING = DRIPS(10, [4.5, 8, 11.5]);
// A bottle: a neck standing on the body, with a seam corner where it meets the cap's gap.
const BOTTLE = body(3, 7, 10, 8, R, [{ x: 5.5, w: 5, h: 2.5, c: S }]);
// A milk carton: a gable top (two slopes) on a straight body.
const CARTON = polygon([[5.5, 3.5], [10.5, 3.5], [13, 7], [13, 15], [3, 15], [3, 7]], [1, 1, 1, M, M, 1]);
// A wine glass's bowl: straight sides and a round bottom.
const BOWL = rr(3, 1, 10, 8, [S, S, 5, 5]);
// An ice pop: a round top and a straight body; its coating is the top clipped with three drips.
const POP = rr(3, 1, 10, 9.5, [5, 5, M, M]);
const COATING = DRIPS(5.5, [5, 8, 11]);
// A mug handle on the right, a loop of stroke K whose rows are y0 and y1.
const HANDLE = (x0, y0, y1) => `M${x0} ${y0}H11.75A1.5 1.5 0 0 1 13.25 ${y0 + 1.5}V${y1 - 1.5}A1.5 1.5 0 0 1 11.75 ${y1}H${x0}`;
Object.assign(ICONS, {
  mug: {
    label: '马克杯',
    key: 'square',
    layers: [
      // A blue handle behind a light mug, which cuts a gap of W round itself.
      L(HANDLE(9.5, 5, 10.5), { sw: K }),
      L(rr(2, 2, 8.5, 12, [S, S, M, M]), { ...Bt, gap: W })
    ]
  },
  coffee: {
    label: '咖啡',
    key: 'square',
    layers: [
      // mug's handle and a shorter cup, with two blue lines of steam one gap above it.
      L(HANDLE(9.5, 7.75, 11.75), { sw: K }),
      L(rr(2, 6, 8.5, 8, [S, S, M, M]), { ...Bt, gap: W }),
      L(pill(4.125, 2, D, 3)),
      L(pill(7.125, 2, D, 3))
    ]
  },
  'cup-soda': {
    label: '汽水',
    key: 'tall',
    layers: [
      // A blue straw runs behind a blue lid (which cuts a gap of W round itself); the light cup is
      // one gap below the lid.
      L('M8.75 5.5V2.75A1 1 0 0 1 9.75 1.75H11.25', { sw: K }),
      L(rr(3, 4.5, 10, 1.75, 0.75), { gap: W }),
      L(rr(4, 7.25, 8, 7.75, [S, S, M, M]), Bt)
    ]
  },
  wine: {
    label: '红酒',
    key: 'tall',
    layers: [
      // A light glass: the bowl, and one gap below it the stem on its foot. The wine is the lower
      // half of the bowl clipped in blue.
      L(BOWL, Bt),
      L(BOWL, { clip: rr(0, 5, 16, 11) }),
      L(body(4.5, 13.5, 7, 1.5, 0.5, [{ x: 7.25, w: 1.5, h: 3.5, c: 0.5 }]), Bt)
    ]
  },
  beer: {
    label: '啤酒',
    key: 'square',
    layers: [
      // A beer mug: one light outline of glass and a head of foam (two circles over its top), a
      // blue handle behind it, and two blue ribs on the glass.
      L(HANDLE(9.5, 7.25, 11.75), { sw: K }),
      L(rr(2, 5.5, 8.5, 8.5, [0, 0, M, M]) + pill(2, 4.25, 8.5, 2.5) + circ(4.25, 4.25, 2.25) + circ(8.5, 4.75, 2), { ...Bt, gap: W }),
      L(pill(4.125, 8, D, 4) + pill(7.125, 8, D, 4))
    ]
  },
  milk: {
    label: '牛奶',
    key: 'tall',
    layers: [
      // A carton with a gable top (two slopes: the carton's shape is the gable), a blue cap one
      // gap above it, and a blue drop on its face.
      L(rr(5.5, 1, 5, 1.5, 0.5)),
      L(CARTON, Bt),
      L(dropPath(11.25, 1.75, 7.6, 0.5))
    ]
  },
  bottle: {
    label: '水瓶',
    key: 'tall',
    layers: [
      // A blue cap one gap above a light bottle with a neck, and a blue label band round it (the
      // bottle clipped).
      L(rr(5.5, 1, 5, 2.5, 1)),
      L(BOTTLE, Bt),
      L(BOTTLE, { clip: rr(0, 9.75, 16, 2.75) })
    ]
  },
  pizza: {
    label: '披萨',
    key: 'square',
    layers: [
      // A slice: a triangle pointing down (the slopes and the point are the slice), its crust
      // the top clipped in blue, and one blue slice of pepperoni.
      L(SLICE, Bt),
      L(SLICE, { clip: rr(0, 0, 16, 4.5) }),
      L(circ(8, 8, 1.25))
    ]
  },
  cake: {
    label: '蛋糕',
    key: 'square',
    layers: [
      // A light cake with blue frosting dripping over its top (the cake clipped), a light candle
      // one gap above it, and a blue flame (a drop: its point is the flame) one gap above that.
      L(CAKE, Bt),
      L(CAKE, { clip: FROSTING }),
      L(rr(7.25, 5, 1.5, 2, 0.5), Bt),
      L(dropPath(3, 1, 1.55, 0.5))
    ]
  },
  'ice-pop': {
    label: '冰棍',
    key: 'tall',
    layers: [
      // A light ice pop with a blue coating dripping over its round top (the pop clipped), and a
      // blue stick one gap below it.
      L(POP, Bt),
      L(POP, { clip: COATING }),
      L(rr(7, 11.5, 2, 3.5, [S, S, 1, 1]))
    ]
  },
  cookie: {
    label: '饼干',
    key: 'circle',
    layers: [
      // A light cookie with a round bite out of its upper right, and four blue chips.
      L(circ(8, 8, 7), { ...Bt, cut: [C(circ(14, 2, 3))] }),
      L([[5, 6], [8.5, 8.5], [5.5, 11], [10.5, 11.5]].map(([x, y]) => circ(x, y, 0.75)).join(''))
    ]
  }
});

// A leaf: eye's outline (two arcs, tips rounded at rf) w long and h wide, centred on (cx, cy)
// and turned by deg. Turning keeps the arcs circular.
const lens = (cx, cy, w, h, rf, deg) => {
  const a = w / 2, b = h / 2, e = ((a - rf) ** 2 - (b - rf) ** 2) / (2 * (b - rf)), R0 = b + e;
  const k = rf / (R0 - rf), fx = a - rf, t = (deg * Math.PI) / 180, c = Math.cos(t), sn = Math.sin(t);
  const P = (sx, sy) => { const x = sx * fx * (1 + k), y = sy * e * k; return `${f3(cx + x * c - y * sn)} ${f3(cy + x * sn + y * c)}`; };
  return `M${P(-1, -1)}A${f3(R0)} ${f3(R0)} 0 0 1 ${P(1, -1)}A${rf} ${rf} 0 0 1 ${P(1, 1)}A${f3(R0)} ${f3(R0)} 0 0 1 ${P(-1, 1)}A${rf} ${rf} 0 0 1 ${P(-1, -1)}Z`;
};
// A planet's ring, the part in front of the planet: a shallow arc sagging 1.75 below the line
// through (8, 8) turned by -15°, its ends on that line 6.47 out, so they stick out the same
// distance past the disc on both sides and the round caps reach the keyline (x 1 and 15).
const RING = (() => {
  const l = 6.47, s = 1.75, a = (-15 * Math.PI) / 180, c = Math.cos(a), sn = Math.sin(a), rad = (l * l + s * s) / (2 * s);
  const P = (x, y) => `${f3(8 + x * c - y * sn)} ${f3(8 + x * sn + y * c)}`;
  return `M${P(-l, 0)}A${f3(rad)} ${f3(rad)} 0 0 0 ${P(l, 0)}`;
})();
// A row of waves from x 2 to 14 along y: four shallow arcs, alternately up and down.
const WAVE = (y) => `M2 ${y}A2 2 0 0 1 5 ${y}A2 2 0 0 0 8 ${y}A2 2 0 0 1 11 ${y}A2 2 0 0 0 14 ${y}`;
// A pine: two tiers that narrow to a point (the slopes), as one outline.
const PINE = polygon([[8, 0.4], [11.6, 5.5], [10.25, 5.5], [13.6, 11.5], [2.4, 11.5], [5.75, 5.5], [4.4, 5.5]], [1, 0.5, 0, 1, 1, 0, 0.5]);
// A mountain: one peak (the slopes), its snow the top clipped with round drips.
const PEAK = polygon([[8, 0.55], [15.8, 14], [0.2, 14]], [1.5, 1, 1]);

Object.assign(ICONS, {
  tree: {
    label: '树',
    key: 'tall',
    layers: [
      // A light round crown on a blue trunk; the crown cuts a gap of W round itself.
      L(rr(7, 8, 2, 7, [0, 0, 1, 1])),
      L(circ(8, 6, 5), { ...Bt, gap: W })
    ]
  },
  'tree-pine': {
    label: '松树',
    key: 'tall',
    layers: [
      // Two light tiers that narrow to a point (GUIDE §1: a pine is read by its pointed tiers),
      // and a blue trunk one gap below.
      L(PINE, Bt),
      L(rr(7, 12.5, 2, 2.5, [S, S, 1, 1]))
    ]
  },
  leaf: {
    label: '叶子',
    key: 'square',
    layers: [
      // A leaf laid at 45°: two arcs whose tips are rounded at 0.75. A blue stalk runs behind it
      // (the leaf cuts a gap of W round itself), and a blue midrib is drawn on it.
      L(`M${AP(-7.4).join(' ')}L${AP(-3.5).join(' ')}`, { sw: K }),
      L(lens(...AP(1.9), 12.8, 6.5, 0.75, -45), { ...Bt, gap: W }),
      L(`M${AP(-0.6).join(' ')}L${AP(4.4).join(' ')}`, { sw: D })
    ]
  },
  sprout: {
    label: '新芽',
    key: 'square',
    layers: [
      // A blue stem and two light leaves (two arcs each) opening from its top; the leaves cut a
      // gap of W round themselves.
      L('M8 13.25V9.85', { sw: K }),
      L(lens(4.83, 5.19, 8, 3.5, 0.75, 50) + lens(11.17, 5.19, 8, 3.5, 0.75, -50), { ...Bt, gap: W })
    ]
  },
  mountain: {
    label: '山',
    key: 'landscape',
    layers: [
      // One peak (GUIDE §1: a mountain is its slopes and point), snow on its top in blue.
      L(PEAK, Bt),
      L(PEAK, { clip: DRIPS(6, [8]) })
    ]
  },
  planet: {
    label: '行星',
    key: 'wide',
    layers: [
      // A light planet and the front of its blue ring, drawn with K and round ends, crossing the
      // lower half of the disc and cutting a gap of W out of it; the back of the ring is hidden
      // behind the planet.
      L(circ(8, 8, 5.5), Bt),
      L(RING, { sw: K, gap: W })
    ]
  },
  waves: {
    label: '海浪',
    key: 'wide',
    layers: [
      // Three rows of waves (shallow arcs, stroke 2), the top one blue.
      L(WAVE(4.4), { sw: 2 }),
      L(WAVE(8), { ...Bt, sw: 2 }),
      L(WAVE(11.6), { ...Bt, sw: 2 })
    ]
  },
  flower: {
    label: '花',
    key: 'circle',
    layers: [
      // Eight light round petals round a light disc, and a blue centre printed on the disc.
      L(circ(8, 8, 3.5) + Array.from({ length: 8 }, (_, i) => circ(f3(8 + 4.75 * Math.cos((i * Math.PI) / 4)), f3(8 + 4.75 * Math.sin((i * Math.PI) / 4)), 2.25)).join(''), Bt),
      L(circ(8, 8, 2.25))
    ]
  },
  cactus: {
    label: '仙人掌',
    key: 'portrait',
    layers: [
      // A light cactus: a trunk and two arms (strokes 2.5) bent up from it, one element; a blue
      // pot one gap below.
      L(pill(6, 1, 4, 10.5), { ...Bt, part: 'cactus' }),
      L('M3.25 5V7A1.75 1.75 0 0 0 5 8.75H6.5', { ...Bt, sw: 2.5, part: 'cactus' }),
      L('M12.75 3.5V5.25A1.75 1.75 0 0 1 11 7H9.5', { ...Bt, sw: 2.5, part: 'cactus' }),
      L(rr(3.5, 12.5, 9, 2.5, 1))
    ]
  },
  mushroom: {
    label: '蘑菇',
    key: 'landscape',
    layers: [
      // A light domed cap with three blue spots, and a blue stem one gap below it.
      L(rr(1, 2, 14, 7, [7, 7, r, r]), Bt),
      L(circ(5, 6.5, 0.875) + circ(8, 5.25, 0.875) + circ(11, 6.5, 0.875)),
      L(rr(5.5, 10, 5, 4, [S, S, r, r]))
    ]
  },
  paw: {
    label: '爪印',
    key: 'square',
    layers: [
      // A light pad and four blue toes round its top, each one gap or more from it.
      L(circ(8, 10.5, 3.5), Bt),
      L(circ(3.5, 6.5, 1.5) + circ(6, 3.5, 1.5) + circ(10, 3.5, 1.5) + circ(12.5, 6.5, 1.5))
    ]
  }
});

// A cheese wedge: a straight front face under a top face that slopes up to the right.
const WEDGE = polygon([[1, 7.5], [15, 1.4], [15, 14], [1, 14]], [1, 1, R, R]);
// A soup bowl: a straight rim and a round bottom, 14 wide.
const BOWL_SOUP = rr(1, 6, 14, 8, [S, S, 7, 7]);
// A chocolate bar: four squares above a wrapper, cut apart by straight gaps of W.
const CHOC = rr(2, 1, 12, 14, M);

Object.assign(ICONS, {
  'chocolate-bar': {
    label: '巧克力',
    key: 'portrait',
    layers: [
      // A light bar with four squares cut apart by straight gaps (seams through one outline),
      // half wrapped in a blue wrapper (the bar clipped).
      L(CHOC, { ...Bt, cut: [C('M8 0V9', W), C('M0 4.75H16', W), C('M0 9H16', W)] }),
      L(CHOC, { clip: rr(0, 9.5, 16, 6.5) })
    ]
  },
  cheese: {
    label: '奶酪',
    key: 'landscape',
    layers: [
      // A wedge (its top face slopes: GUIDE §1, the wedge is what makes it cheese). The top face
      // is the wedge clipped in blue; two blue holes on the front face.
      L(WEDGE, Bt),
      L(WEDGE, { clip: polygon([[0, 7.5], [16, 1.5], [16, 7.5]]) }),
      L(circ(4.25, 10.75, 1.25) + circ(9.75, 10.75, 1.25))
    ]
  },
  burger: {
    label: '汉堡',
    key: 'landscape',
    layers: [
      // A light top bun with three blue sesame seeds, a blue patty and a light bottom bun, each
      // one gap from the next.
      L(rr(1, 2, 14, 5.5, [5, 5, S, S]), Bt),
      L(circ(5, 4.75, 0.625) + circ(8, 4.75, 0.625) + circ(11, 4.75, 0.625)),
      L(pill(1, 8.5, 14, 2.25)),
      L(rr(1, 11.75, 14, 2.25, [S, S, 1, 1]), Bt)
    ]
  },

  fries: {
    label: '薯条',
    key: 'square',
    layers: [
      // Four blue fries standing in a light box, which cuts a gap of W round itself.
      L(rr(3, 2.75, 1.75, 6, 0.875)),
      L(rr(5.75, 2, 1.75, 6, 0.875)),
      L(rr(8.5, 3, 1.75, 6, 0.875)),
      L(rr(11.25, 2.25, 1.75, 6, 0.875)),
      L(rr(2, 7, 12, 7, [S, S, R, R]), { ...Bt, gap: W })
    ]
  },
  popcorn: {
    label: '爆米花',
    key: 'square',
    layers: [
      // Light popcorn (three circles) heaped behind a light bucket that cuts a gap of W round
      // itself; two blue stripes on the bucket (the bucket clipped).
      L(circ(4.5, 5.5, 2.5) + circ(8, 4.5, 2.5) + circ(11.5, 5.5, 2.5), Bt),
      L(rr(2, 8, 12, 6, [S, S, M, M]), { ...Bt, gap: W }),
      L(rr(2, 8, 12, 6, [S, S, M, M]), { clip: rr(5, 0, 1.75, 16) + rr(9.25, 0, 1.75, 16) })
    ]
  },
  soup: {
    label: '汤',
    key: 'landscape',
    layers: [
      // A light bowl with a round bottom and three blue lines of steam one gap above it.
      L(BOWL_SOUP, Bt),
      L(pill(4.875, 2, D, 3)),
      L(pill(7.375, 2, D, 3)),
      L(pill(9.875, 2, D, 3))
    ]
  },
  noodles: {
    label: '面条',
    key: 'landscape',
    layers: [
      // soup's bowl with two blue chopsticks standing in it, behind its rim (the bowl cuts a gap of
      // W round itself).
      L(pill(8.75, 2, 1.5, 7) + pill(11.75, 2, 1.5, 7)),
      L(BOWL_SOUP, { ...Bt, gap: W })
    ]
  },

  'heart-pulse': {
    label: '心率',
    key: 'landscape',
    layers: [
      // heart's outline with activity's pulse line across it (its peaks need slopes).
      L(ICONS.heart.layers[0].d, Bt),
      L('M3.75 8.25H5.5L6.75 5.75L8.75 10.25L10 8.25H12.25', { sw: K })
    ]
  }
});

// A pancake on top of the stack, its syrup the top clipped with two round drips.
const CAKE_TOP = pill(2, 4.5, 12, 3);
// A telescope's tube at -30° (up and to the right), 3.5 wide.
const SCOPE = polygon(AXIS(8, 6.25, -30, -6.65, 6.65, 3.5), r);
// An ice-cream cone: wide at the top, narrowing to a point (the slopes).
const CONE_IC = polygon([[3.75, 10], [12.25, 10], [8, 15.6]], [1, 1, 1]);

Object.assign(ICONS, {
  'salt-shaker': {
    label: '盐瓶',
    key: 'tall',
    layers: [
      // A blue domed cap with three white holes, one gap above a light jar.
      L(rr(4, 1, 8, 4.5, [4, 4, S, S]), { cut: [C(circ(6.25, 3.75, 0.625) + circ(8, 2.75, 0.625) + circ(9.75, 3.75, 0.625))] }),
      L(rr(3, 6.5, 10, 8.5, [S, S, M, M]), Bt)
    ]
  },
  pancake: {
    label: '煎饼',
    key: 'landscape',
    layers: [
      // A stack of three light pancakes, each one gap from the next; blue syrup drips over the
      // top one (it clipped), and a blue pat of butter sits one gap above.
      L(rr(6.5, 2, 3, 1.5, 0.5)),
      L(CAKE_TOP, Bt),
      L(CAKE_TOP, { clip: DRIPS(6, [5.5, 10.5]) }),
      L(pill(1, 8.5, 14, 2.25), Bt),
      L(pill(1, 11.75, 14, 2.25), Bt)
    ]
  },
  'ice-cream': {
    label: '冰淇淋',
    key: 'tall',
    layers: [
      // A light scoop with a round top, and one gap below it a blue cone narrowing to a point
      // (GUIDE §1: the cone is read by its point).
      L(rr(3, 1, 10, 8, [5, 5, S, S]), Bt),
      L(CONE_IC)
    ]
  },
  candy: {
    label: '糖果',
    key: 'flat',
    layers: [
      // A light round sweet, and its wrapper twisted into a blue triangle on each side (the
      // slopes are the twist), each one gap from it.
      L(circ(8, 8, 3.5), Bt),
      L(polygon([[1, 2.4], [3.6, 8], [1, 13.6]], 0.5)),
      L(polygon([[15, 2.4], [15, 13.6], [12.4, 8]], 0.5))
    ]
  },
  cherry: {
    label: '樱桃',
    key: 'square',
    layers: [
      // Two light cherries on blue stalks (straight slopes, as cherry stalks are) that meet at the
      // top; the cherries cut a gap of W round themselves.
      L('M4.75 9.5L9.25 2.75M11.25 9.5L9.25 2.75', { sw: K }),
      L(circ(4.75, 11.25, 2.75) + circ(11.25, 11.25, 2.75), { ...Bt, gap: W })
    ]
  },


  telescope: {
    label: '天文望远镜',
    key: 'square',
    layers: [
      // A light tube raised at 30° (the slope is how a telescope points at the sky) with a blue
      // band at its front end, standing on three blue legs that it cuts with a gap of W.
      L('M8 8.5L4.75 13.25M8 8.5L11.25 13.25M8 8.5V13.25', { sw: K }),
      L(SCOPE, { ...Bt, gap: W }),
      L(SCOPE, { clip: polygon(AXIS(8, 6.25, -30, 4, 9, 8)) })
    ]
  },
  ufo: {
    label: '飞碟',
    key: 'flat',
    layers: [
      // A blue dome behind a light saucer, which cuts a gap of W round itself.
      L(rr(4.5, 4, 7, 4.5, [3.5, 3.5, 0, 0])),
      L(pill(1, 7.5, 14, 4.5), { ...Bt, gap: W })
    ]
  },
  pi: {
    label: '圆周率',
    key: 'square',
    layers: [
      // A pi on a light tile, as heading: the bar, then the two legs.
      L(rr(2, 2, 12, 12, R), Bt),
      L('M4.5 4.5H11.5', { sw: K }),
      L('M6.25 4.5V11.5M9.75 4.5V11.5', { sw: K })
    ]
  },
  sigma: {
    label: '求和',
    key: 'square',
    layers: [
      // A sigma on a light tile, written in one D stroke inside the central 8 (its middle point
      // needs two slopes).
      L(rr(2, 2, 12, 12, R), Bt),
      L('M11.25 4.75H4.75L8.25 8L4.75 11.25H11.25', { sw: D })
    ]
  }
});

// A birdhouse: home's outline (a 45° roof), its roof clipped in blue.
const NEST = polygon([[8, 1.38], [14, 7.38], [14, 14], [2, 14], [2, 7.38]], [1.5, 1, M, M, 1]);
// A volcano: a cone with a flat top (the slopes), its lava the top clipped with two drips.
const VOLCANO = polygon([[5.5, 5.5], [10.5, 5.5], [15.8, 14], [0.2, 14]], 1);
// A martini glass's bowl: wide at the top, narrowing to a point at the stem (the slopes).
const MARTINI = polygon([[1.4, 2], [14.6, 2], [8, 9.75]], [0.5, 0.5, 1]);
// A muffin's paper case: narrower at the bottom (the slopes are the case).
const CASE = polygon([[3, 8.5], [13, 8.5], [11.75, 14], [4.25, 14]], [S, S, r, r]);

Object.assign(ICONS, {
  'wind-turbine': {
    label: '风力发电机',
    key: 'square',
    layers: [
      // Three light blades 120° apart round a blue hub that cuts a gap of W round itself, and a
      // blue tower one gap below the hub, between the two lower blades.
      L([-90, 30, 150].map((a) => polygon(AXIS(8, 8.75, a, -1.125, 6.75, 2.25), 1.125)).join(''), Bt),
      L(circ(8, 8.75, 1.5), { gap: W }),
      L(rr(7.125, 11.25, 1.75, 2.75, [0.5, 0.5, 0, 0]))
    ]
  },
  beehive: {
    label: '蜂箱',
    key: 'square',
    layers: [
      // A light domed hive cut into three tiers by straight gaps, and a blue door standing on its
      // bottom edge.
      L(rr(2, 2, 12, 12, [6, 6, M, M]), { ...Bt, cut: [C('M0 5.75H16', W), C('M0 9.5H16', W)] }),
      L(rr(6.5, 11, 3, 3, [1.5, 1.5, 0, 0]))
    ]
  },
  birdhouse: {
    label: '鸟屋',
    key: 'square',
    layers: [
      // home's outline with its roof in blue (the house clipped) and a round blue hole.
      L(NEST, Bt),
      L(NEST, { clip: rr(0, 0, 16, 6.25) }),
      L(circ(8, 9.75, 1.75))
    ]
  },
  volcano: {
    label: '火山',
    key: 'landscape',
    layers: [
      // A light cone with a flat top (GUIDE §1: the slopes are the volcano), blue lava running
      // over its top (it clipped with two drips), and a blue blob of lava one gap above.
      L(VOLCANO, Bt),
      L(VOLCANO, { clip: DRIPS(7.25, [6.75, 9.25]) }),
      L(circ(8, 3.25, 1.25))
    ]
  },
  utensils: {
    label: '餐具',
    key: 'portrait',
    layers: [
      // A light fork (its tines cut apart by two straight gaps) and a blue knife with a round
      // tip, side by side.
      L(rr(2, 1, 5, 6.5, [1, 1, 2.5, 2.5]) + pill(3.625, 6, 1.75, 9), { ...Bt, cut: [C('M3.667 0V4.5', W), C('M5.333 0V4.5', W)] }),
      L(rr(9.5, 1, 4.5, 8.5, [4.5, S, 0, 0]) + pill(11.5, 7.5, 2.5, 7.5))
    ]
  },
  cocktail: {
    label: '鸡尾酒',
    key: 'square',
    layers: [
      // A light martini glass (GUIDE §1: the bowl narrows to a point), the drink in its lower
      // part clipped in blue, and a light stem on its foot one gap below.
      L(MARTINI, Bt),
      L(MARTINI, { clip: rr(0, 4.75, 16, 12) }),
      L(body(4, 12.5, 8, 1.5, 0.5, [{ x: 7.25, w: 1.5, h: 2.35, c: 0.5 }]), Bt)
    ]
  },
  muffin: {
    label: '玛芬',
    key: 'square',
    layers: [
      // A light domed top one gap above a blue paper case (narrower at the bottom), whose pleats
      // are straight gaps.
      L(rr(2, 2, 12, 5.5, [5.5, 5.5, S, S]), Bt),
      L(CASE, { cut: [C('M6.5 8V15', W), C('M9.5 8V15', W)] })
    ]
  },
  'chef-hat': {
    label: '厨师帽',
    key: 'square',
    layers: [
      // A light puffed top (three circles over a body) and a blue band one gap below.
      L(circ(4.75, 6.25, 2.75) + circ(8, 4.75, 2.75) + circ(11.25, 6.25, 2.75) + rr(4, 6, 8, 4, [0, 0, S, S]), Bt),
      L(rr(4, 11, 8, 3, 1))
    ]
  },
  'baby-bottle': {
    label: '奶瓶',
    key: 'tall',
    layers: [
      // A blue teat on its collar, one gap above a light bottle with two blue measure lines.
      L(body(4, 4.5, 8, 2, 0.75, [{ x: 6, w: 4, h: 3.5, c: 2 }])),
      L(rr(3, 7.5, 10, 7.5, [S, S, M, M]), Bt),
      L(pill(5, 9.5, 2.5, D) + pill(5, 11.75, 2.5, D))
    ]
  },
  'bunsen-burner': {
    label: '本生灯',
    key: 'tall',
    layers: [
      // A blue flame (a drop: its point is the flame) over a light burner tube on a light base,
      // each one gap from the next.
      L(dropPath(5, 2.25, 0.6, 0.5)),
      L(rr(6.75, 8.25, 2.5, 4, [S, S, 0.5, 0.5]), Bt),
      L(rr(3, 13.25, 10, 1.75, 0.75), Bt)
    ]
  },
  bread: {
    label: '面包',
    key: 'landscape',
    layers: [
      // A light slice of toast in one outline (two round lobes over a body) with a blue pat of
      // butter on it.
      L('M2 11.5V7.95A3.5 3.5 0 1 1 8 5.5A3.5 3.5 0 1 1 14 7.95V11.5A2.5 2.5 0 0 1 11.5 14H4.5A2.5 2.5 0 0 1 2 11.5Z', Bt),
      L(rr(6, 7.5, 4, 3.5, 1))
    ]
  }
});

// Batch: remaining functional categories
// The sheet shared by the file types: file-text's light page, with the type printed in blue.
const SHEET = rr(2, 1, 12, 14, M);
// The sound waves either side of bell-ring's dome: arcs about the dome's centre (8, 8), one gap
// out, from 33° to 57° above the level, so they reach the keyline at the top and the side.
const ringArc = (side) => {
  const p = (deg) => { const a = (deg * Math.PI) / 180; return `${f3(8 + side * 6.25 * Math.cos(a))} ${f3(8 - 6.25 * Math.sin(a))}`; };
  return side < 0 ? `M${p(33)}A6.25 6.25 0 0 1 ${p(57)}` : `M${p(57)}A6.25 6.25 0 0 1 ${p(33)}`;
};
// A quotation mark centred at x: a disc and, rising from its left side, a tail that curves over
// to the right (a circular arc), so the two make a 6.
const quoteTail = (cx) => `M${cx - 0.75} 9.25A3.5 3.5 0 0 1 ${cx + 0.75} 5.25`;
Object.assign(ICONS, {
  'external-link': {
    label: '外部链接',
    key: 'square',
    layers: [
      // A light box and a blue arrow leaving it at 45° from its centre to the upper right. The
      // head is a right-angled corner whose legs run along the grid (the allowed 45° arrow head);
      // the arrow cuts a gap of W where it crosses the box, as share's does. The head's side
      // corners are the small arrow's 0.5, or the head rounds off into a pen. The box is sized so
      // its corner stays one gap from the head, and the shaft starts at its centre.
      L(rr(2, 4.48, 9.52, 9.52, R), Bt),
      L('M6.76 9.24L12 4', { sw: K, gap: W, part: 'arrow' }),
      L(polygon([[9, 2], [14, 2], [14, 7]], [0.5, 1, 0.5]), { gap: W, part: 'arrow' })
    ]
  },
  ban: {
    label: '禁止',
    key: 'circle',
    layers: [
      // A light disc struck through by one blue slash at 45° (the cross's slope), as circle-x's
      // strokes but only the one from the upper left.
      L(circ(8, 8, 7), Bt),
      L('M4.75 4.75L11.25 11.25', { sw: K })
    ]
  },
  sort: {
    label: '排序',
    key: 'wide',
    layers: [
      // menu's light bars getting shorter from top to bottom, and a blue arrow pointing down on
      // the right, one gap from the longest bar. One layer per bar, so the motion can lay them
      // out in order.
      L('M2 3.5H9.75', { sw: 2, ...Bt }),
      L('M2 8H7.25', { sw: 2, ...Bt }),
      L('M2 12.5H4.75', { sw: 2, ...Bt }),
      L('M12.5 3.25V12.75M10.75 11L12.5 12.75L14.25 11', { sw: K })
    ]
  },
  'list-checks': {
    label: '任务清单',
    key: 'landscape',
    layers: [
      // Two rows of list: a blue check (circle-check's, the allowed 45°) and a light bar one gap
      // to its right. One layer per check, so the motion can tick them off in turn.
      L('M1.75 4L3.75 6L7 2.75', { sw: K }),
      L('M1.75 11.25L3.75 13.25L7 10', { sw: K }),
      L(pill(8.28, 3.125, 6.72, 2.5) + pill(8.28, 10.375, 6.72, 2.5), Bt)
    ]
  },
  strikethrough: {
    label: '删除线',
    key: 'square',
    layers: [
      // underline's tile with a blue S built from two circular arcs (half-turns of radius 1.625),
      // and a line through its middle. Letter and line are one element, so they share a part.
      L(rr(2, 2, 12, 12, R), Bt),
      L('M9.407 5.563A1.625 1.625 0 1 0 8 8A1.625 1.625 0 1 1 6.593 10.438', { sw: D, part: 'glyph' }),
      L('M5 8H11', { sw: D, part: 'glyph' })
    ]
  },
  quote: {
    label: '引用',
    key: 'square',
    layers: [
      // code's tile with a pair of blue quotation marks: each a disc with a tail curving up out
      // of its left side. Disc and tail are one element (one part); one part per mark.
      L(rr(2, 2, 12, 12, R), Bt),
      L(circ(5.75, 9.25, 1.5), { part: 'q0' }),
      L(quoteTail(5.75), { sw: K, part: 'q0' }),
      L(circ(10.25, 9.25, 1.5), { part: 'q1' }),
      L(quoteTail(10.25), { sw: K, part: 'q1' })
    ]
  },
  'bell-ring': {
    label: '响铃提醒',
    key: 'square',
    layers: [
      // bell with a smaller dome (radius 4.5), so two blue sound waves fit at its upper corners,
      // one gap out from the dome and concentric with it. Knob and clapper as bell's.
      L('M3.5 10.5V8a4.5 4.5 0 0 1 9 0V10.5Z' + pill(2.5, 9.75, 11, 1.5), Bt),
      L(circ(8, 3.75, 1.25) + rr(6.25, 12.25, 3.5, 1.75, [0.5, 0.5, 1.75, 1.75]), { gap: W }),
      L(ringArc(-1) + ringArc(1), { sw: K })
    ]
  },
  'file-code': {
    label: '代码文件',
    key: 'portrait',
    layers: [
      // file-text's sheet with code's pair of angle brackets centred on it.
      L(SHEET, Bt),
      L('M6.75 6L4.75 8L6.75 10', { sw: K }),
      L('M9.25 6L11.25 8L9.25 10', { sw: K })
    ]
  },
  'file-image': {
    label: '图片文件',
    key: 'portrait',
    layers: [
      // file-text's sheet holding image's picture: a blue hill rising from the bottom edge
      // (clipped to the sheet) and a sun 2.25 in from the right edge. The hill's top sits well
      // left of the sun; under it, a sun over a centred hill reads as a head and shoulders.
      L(SHEET, Bt),
      L(circ(4.5, 18, 8), { clip: SHEET }),
      L(circ(10.5, 5.5, 1.25))
    ]
  },
  'file-chart': {
    label: '报表文件',
    key: 'portrait',
    layers: [
      // file-text's sheet with three blue bars standing on one baseline, a gap of 1 apart; the
      // middle one is the tallest. One layer per bar, so they can grow in turn.
      L(SHEET, Bt),
      L(rr(4.75, 8, 1.5, 4, [0.75, 0.75, 0, 0])),
      L(rr(7.25, 5, 1.5, 7, [0.75, 0.75, 0, 0])),
      L(rr(9.75, 6.75, 1.5, 5.25, [0.75, 0.75, 0, 0]))
    ]
  },
  'file-video': {
    label: '视频文件',
    key: 'portrait',
    layers: [
      // file-text's sheet with play's triangle (width 0.78 of its height), centred by its centroid.
      L(SHEET, Bt),
      L(polygon([[6.7, 5.5], [10.6, 8], [6.7, 10.5]], 1))
    ]
  },
  'file-audio': {
    label: '音频文件',
    key: 'portrait',
    layers: [
      // file-text's sheet with a blue note: a round head, and a stem rising from its right side
      // that turns right into a short flag. Head and stem are one element.
      L(SHEET, Bt),
      L(circ(6.75, 10.25, 1.75), { part: 'note' }),
      L('M7.75 10.25V5H10.5', { sw: K, part: 'note' })
    ]
  }
});

// Group 2 of the same batch.
// file-spreadsheet's table: one blue block on the sheet cut by straight seams 1 wide into two
// columns and three rows (as table cuts the sheet), one layer per row.
const SHEET_TABLE = (y) => L(rr(4.5, 4.75, 7, 6.5, 1), { clip: rr(0, y, 16, 1.5), cut: [C(rr(7.5, 0, 1, 16))] });
Object.assign(ICONS, {
  'file-spreadsheet': {
    label: '表格文件',
    key: 'portrait',
    layers: [L(SHEET, Bt), SHEET_TABLE(4.75), SHEET_TABLE(7.25), SHEET_TABLE(9.75)]
  },
  'file-archive': {
    label: '压缩文件',
    key: 'portrait',
    layers: [
      // file-text's sheet with a zip: blue teeth hanging from the top edge, alternating either
      // side of the centre line, and one gap below them a pull with a hole.
      L(SHEET, Bt),
      L(rr(6.75, 1, 1.25, 1.25) + rr(8, 2.25, 1.25, 1.25) + rr(6.75, 3.5, 1.25, 1.25) + rr(8, 4.75, 1.25, 1.25)),
      L(rr(6.25, 7, 3.5, 4.5, 1), { cut: [C(pill(7.375, 8.75, 1.25, 1.5))] })
    ]
  },
  newspaper: {
    label: '报纸',
    key: 'landscape',
    layers: [
      // A light page: a blue headline across the top, and under it a picture block on the left
      // with two lines of text beside it. One layer per text line, so they can be printed in turn.
      L(rr(1, 2, 14, 12, R3), Bt),
      L(pill(3.5, 4.5, 9, D)),
      L(rr(3.5, 7.25, 3.5, 4.25, 1)),
      L(pill(8, 7.75, 4.5, D)),
      L(pill(8, 10.25, 3, D))
    ]
  },
  'filing-cabinet': {
    label: '文件柜',
    key: 'portrait',
    layers: [
      // A light cabinet cut straight across into two drawers by a gap of 1 (as server's rack
      // units, standing up), each with a blue handle on its centre.
      L(rr(2, 1, 12, 6.5, [M, M, 0, 0]), Bt),
      L(rr(2, 8.5, 12, 6.5, [0, 0, M, M]), Bt),
      L(pill(6, 3.625, 4, D)),
      L(pill(6, 11.125, 4, D))
    ]
  },
  'git-commit': {
    label: '提交',
    key: 'flat',
    layers: [
      // A blue line through a light node (a disc filling the height) that cuts a gap of W out of
      // it; a blue dot is printed on the node's centre.
      L('M1.75 8H14.25', { sw: K }),
      L(circ(8, 8, 4), { ...Bt, gap: W }),
      L(circ(8, 8, 1.75))
    ]
  },
  'git-branch': {
    label: '分支',
    key: 'square',
    layers: [
      // Light lines and blue nodes that cut a gap of W out of them: a trunk between two nodes on
      // the left, and a branch that leaves it at the bottom node and bends up to a node on the
      // right. Trunk and branch are one element (one part); the branch is drawn from the trunk
      // outward. Small nodes keep the blue under 60%.
      L('M3.5 3.5V12.5', { sw: 2, ...Bt, part: 'lines' }),
      L('M3.5 12.5H6A6.5 6.5 0 0 0 12.5 6V3.5', { sw: 2, ...Bt, part: 'lines' }),
      L(circ(3.5, 3.5, 1.5) + circ(3.5, 12.5, 1.5), { gap: W }),
      L(circ(12.5, 3.5, 1.5), { gap: W })
    ]
  },
  'git-merge': {
    label: '合并分支',
    key: 'square',
    layers: [
      // git-branch the other way: one node at the top of the trunk, and a branch from a node at
      // the lower right that bends round into the trunk under it. Drawn from the branch's node.
      L('M3.5 3.5V13', { sw: 2, ...Bt, part: 'lines' }),
      L('M12.5 12.5H10A6.5 6.5 0 0 1 3.5 6V3.5', { sw: 2, ...Bt, part: 'lines' }),
      L(circ(3.5, 3.5, 1.5), { gap: W }),
      L(circ(12.5, 12.5, 1.5), { gap: W })
    ]
  },
  bug: {
    label: '缺陷',
    key: 'square',
    layers: [
      // A beetle seen from above: a light body split down the middle into two wing cases, a blue
      // head one gap above it, and three blue legs a side, one gap out. The legs are two layers
      // (each a left, right, left set), so they can step in turn.
      L(rr(5.25, 5, 5.5, 9, 2.75), { ...Bt, cut: [C(rr(7.5, 0, 1, 16))] }),
      L(rr(6, 2, 4, 2, [2, 2, 0.5, 0.5])),
      L(pill(2, 6.125, 2.25, D) + pill(11.75, 8.875, 2.25, D) + pill(2, 11.625, 2.25, D)),
      L(pill(11.75, 6.125, 2.25, D) + pill(2, 8.875, 2.25, D) + pill(11.75, 11.625, 2.25, D))
    ]
  },
  rss: {
    label: '订阅',
    key: 'square',
    layers: [
      // code's tile with the feed mark in blue: a dot in the lower left corner, the same 1.75
      // in from the left and bottom edges, and two quarter rings about it in the D line, with
      // more than a gap of 1 of light between the rings.
      L(rr(2, 2, 12, 12, R), Bt),
      L(circ(5.25, 10.75, 1.5)),
      L('M5.25 7.5A3.25 3.25 0 0 1 8.5 10.75', { sw: D }),
      L('M5.25 5A5.75 5.75 0 0 1 11 10.75', { sw: D })
    ]
  },
  'wrap-text': {
    label: '自动换行',
    key: 'landscape',
    layers: [
      // menu's light bars at the top and a short one at the bottom; between them a blue line runs
      // to the end, turns down round a half circle and comes back as an arrow (the allowed 45°
      // head), pointing to where the next line starts.
      L('M2 3H14', { sw: 2, ...Bt }),
      L('M2 13H5', { sw: 2, ...Bt }),
      L('M2 7.5H12.25A2 2 0 0 1 12.25 11.5H9.25', { sw: K, part: 'arrow' }),
      L('M10.75 9.75L9 11.5L10.75 13.25', { sw: K, part: 'arrow' })
    ]
  }
});

// Group 3 of the same batch.
// The square arrows: code's tile with arrow-up-down's blue arrow (a K shaft and a 45° head),
// turned to each side. ARROW_IN gives the stroke for a direction: up, right, down or left.
const ARROW_IN = {
  up: 'M8 11.25V4.75M5.25 7.5L8 4.75L10.75 7.5',
  right: 'M4.75 8H11.25M8.5 5.25L11.25 8L8.5 10.75',
  down: 'M8 4.75V11.25M5.25 8.5L8 11.25L10.75 8.5',
  left: 'M11.25 8H4.75M7.5 5.25L4.75 8L7.5 10.75'
};
const squareArrow = (dir, label) => ({ label, key: 'square', layers: [L(rr(2, 2, 12, 12, R), Bt), L(ARROW_IN[dir], { sw: K })] });
// sync's two arrows: rotate-cw's light ring split into two arcs about (8, 8), each with its
// blue head at the clockwise end; the second is the first turned half round.
const SYNC_HEAD = [[15.008, 6.522], [9.768, 6.232], [14.718, 1.282]];
const half = (pts) => pts.map(([x, y]) => [f3(16 - x), f3(16 - y)]);
// layers' outlines: a diamond whose sides rise 2.75 over 7 (the stack's slope), and V-shaped
// bands under it that run parallel to its lower sides, each a gap of 1 below the last.
const LAYER_RISE = 2.75, LAYER_GAP = f3(1 / Math.cos(Math.atan2(2.75, 7)));
const layerBand = (a, th) => polygon([[1, a], [8, a + LAYER_RISE], [15, a], [15, a + th], [8, a + LAYER_RISE + th], [1, a + th]], [0.75, 1, 0.75, 0.75, 1, 0.75]);
Object.assign(ICONS, {
  'square-arrow-up': squareArrow('up', '方形向上箭头'),
  'square-arrow-right': squareArrow('right', '方形向右箭头'),
  'square-arrow-down': squareArrow('down', '方形向下箭头'),
  'square-arrow-left': squareArrow('left', '方形向左箭头'),
  sync: {
    label: '同步',
    key: 'circle',
    layers: [
      // Two light arcs of rotate-cw's ring, each running 130° clockwise to its blue head (the
      // same head as rotate-cw's), one arrow over the top and one under the bottom. Each arc
      // starts one gap clear of the other arrow's head.
      L('M2.023 7.477A6 6 0 0 1 12.243 3.757', { ...Bt, sw: 2, part: 'a0' }),
      L(polygon(SYNC_HEAD, 1), { part: 'a0' }),
      L('M13.977 8.523A6 6 0 0 1 3.757 12.243', { ...Bt, sw: 2, part: 'a1' }),
      L(polygon(half(SYNC_HEAD), 1), { part: 'a1' })
    ]
  },
  'cloud-fog': {
    label: '雾',
    key: 'landscape',
    layers: [
      // cloud-rain's cloud, and one gap below it two blue bands of mist set off from each other,
      // reaching the left and the right edge in turn.
      L(pill(1, 4, 14, 5) + circ(8.5, 5, 3), Bt),
      L(pill(1, 10, 10.5, K)),
      L(pill(4.5, 12.5, 10.5, K))
    ]
  },
  sunrise: {
    label: '日出',
    key: 'square',
    layers: [
      // Half of sun on a light horizon (a bar 2 thick) a gap of 1 below it, with two of sun's
      // dots one gap out; above it a blue arrow (arrow-up-down's) points up. The horizon cuts a gap round itself
      // for the motion, where the sun comes up from behind it.
      L('M4.75 11A3.25 3.25 0 0 1 11.25 11Z', Bt),
      L(circ(4.376, 7.376, 0.875) + circ(11.624, 7.376, 0.875)),
      L(pill(2, 12, 12, 2), { ...Bt, gap: W }),
      L('M8 6V2.75M6 4.75L8 2.75L10 4.75', { sw: K })
    ]
  },
  sunset: {
    label: '日落',
    key: 'square',
    layers: [
      // sunrise with the arrow pointing down, towards the horizon.
      L('M4.75 11A3.25 3.25 0 0 1 11.25 11Z', Bt),
      L(circ(4.376, 7.376, 0.875) + circ(11.624, 7.376, 0.875)),
      L(pill(2, 12, 12, 2), { ...Bt, gap: W }),
      L('M8 2.75V6M6 4L8 6L10 4', { sw: K })
    ]
  },
  layers: {
    label: '图层',
    key: 'landscape',
    layers: [
      // A stack seen from above: a light diamond on top and two V-shaped bands under it, the
      // first blue, the second light, each one gap below the last. A layer has no shape without
      // its slanted sides, so they are the slopes this object needs (GUIDE.md §1).
      L(polygon([[8, 1.9], [15, 1.9 + LAYER_RISE], [8, 1.9 + 2 * LAYER_RISE], [1, 1.9 + LAYER_RISE]], [1.25, 1, 1.25, 1]), Bt),
      L(layerBand(f3(1.9 + LAYER_RISE + LAYER_GAP), 2.25)),
      L(layerBand(f3(1.9 + LAYER_RISE + 2 * LAYER_GAP + 2.25), 2.25), Bt)
    ]
  },
  ghost: {
    label: '幽灵',
    key: 'square',
    layers: [
      // A light dome whose hem is receipt's three scallops (half circles of radius 2), and two
      // blue eyes.
      L(rr(2, 2, 12, 10, [6, 6, 0, 0]) + [4, 8, 12].map((x) => circ(x, 12, 2)).join(''), Bt),
      L(pill(5.875, 5.5, D, 2.5) + pill(8.875, 5.5, D, 2.5))
    ]
  }
});

// Group 4 of the same batch.
// component's four diamonds: squares turned 45° about points d out from the centre, side s, so
// neighbours are one gap apart and the outer tips reach the 12 box once rounded.
const COMP_D = 3.509, COMP_S = 3.962;
const diamond = (cx, cy) => rot(cx, cy, COMP_S, COMP_S, 45, 0.75);
// graduation-cap's board: a diamond twice as wide as tall, the side corners just past the live
// area so their rounded ends land on it.
const BOARD = polygon([[8, 2.38], [15.618, 6.189], [8, 9.998], [0.382, 6.189]], [1, 0.5, 1, 0.5]);
Object.assign(ICONS, {
  move: {
    label: '移动',
    key: 'circle',
    layers: [
      // A light disc with a blue D cross whose four ends carry small heads (the allowed 45°),
      // kept inside the central 8 so neighbouring heads stay well apart and clear of the rim.
      // Each head is its own layer (top, right, bottom, left).
      L(circ(8, 8, 7), Bt),
      L('M8 4.25V11.75M4.25 8H11.75', { sw: D }),
      L('M7 5.25L8 4.25L9 5.25', { sw: D }),
      L('M10.75 7L11.75 8L10.75 9', { sw: D }),
      L('M9 10.75L8 11.75L7 10.75', { sw: D }),
      L('M5.25 9L4.25 8L5.25 7', { sw: D })
    ]
  },
  'contact-book': {
    label: '通讯录',
    key: 'portrait',
    layers: [
      // A light book whose spine is a blue band of the body itself (clipped, as credit-card's
      // stripe), and user's head and shoulders in blue on the face, evenly inset from the spine
      // and the right edge.
      L(rr(2, 1, 12, 14, M), Bt),
      L(rr(2, 1, 12, 14, M), { clip: rr(0, 0, 4.5, 16) }),
      L(circ(9.25, 6, 1.75)),
      L(rr(6.25, 8.75, 6, 3.25, [3, 3, 1, 1]))
    ]
  },
  siren: {
    label: '警报',
    key: 'square',
    layers: [
      // A light dome on a blue base a gap of 1 below it, and three short blue rays a gap out:
      // one above, one either side.
      L(rr(5.25, 5, 5.5, 6, [2.75, 2.75, 0, 0]), Bt),
      L(rr(2, 12, 12, 2, t)),
      L(pill(7.25, 2, K, 2) + pill(2, 7.25, 2.25, K) + pill(11.75, 7.25, 2.25, K))
    ]
  },
  braces: {
    label: '花括号',
    key: 'square',
    layers: [
      // code's tile with a pair of blue curly braces built from quarter arcs of radius 1 in the D
      // line, their points facing out, 2 in from the tile's edges, with 1.25 of light between
      // them. One layer each.
      L(rr(2, 2, 12, 12, R), Bt),
      L('M6.75 4.75A1 1 0 0 0 5.75 5.75V7A1 1 0 0 1 4.75 8A1 1 0 0 1 5.75 9V10.25A1 1 0 0 0 6.75 11.25', { sw: D }),
      L('M9.25 4.75A1 1 0 0 1 10.25 5.75V7A1 1 0 0 0 11.25 8A1 1 0 0 0 10.25 9V10.25A1 1 0 0 1 9.25 11.25', { sw: D })
    ]
  },
  component: {
    label: '组件',
    key: 'square',
    layers: [
      // Four diamonds round the centre, a gap of 1 apart: light above and below, blue left and
      // right. The component mark is made of turned squares, so it needs their 45° sides.
      L(diamond(8, 8 - COMP_D), Bt),
      L(diamond(8 + COMP_D, 8)),
      L(diamond(8, 8 + COMP_D), Bt),
      L(diamond(8 - COMP_D, 8))
    ]
  },
  sitemap: {
    label: '站点地图',
    key: 'square',
    layers: [
      // A blue page on top and three light pages in a row below, joined by blue lines that stop
      // a gap of 1 short of each page.
      L('M8 7.125V8M3.667 8.875V8H12.333V8.875M8 8V8.875', { sw: D }),
      L(rr(5.5, 2, 5, 3.5, 1)),
      L(rr(2, 10.5, 3.333, 3.5, 1), Bt),
      L(rr(6.333, 10.5, 3.333, 3.5, 1), Bt),
      L(rr(10.667, 10.5, 3.333, 3.5, 1), Bt)
    ]
  },
  'graduation-cap': {
    label: '学士帽',
    key: 'wide',
    layers: [
      // A light board (a diamond: the board seen at an angle is known by its slanted sides) in
      // front of a blue band, cutting a gap of W out of it, and a blue tassel hanging on the right
      // one gap from the band.
      L(rr(4.5, 8, 7, 5.5, [0, 0, r, r])),
      L('M13.25 6.5V10.75', { sw: K }),
      L(BOARD, { ...Bt, gap: W })
    ]
  },
  'gallery-view': {
    label: '画廊视图',
    key: 'landscape',
    layers: [
      // A large light picture over a row of three blue thumbnails, each part a gap of 1 from the
      // next; the outer corners round as one outline (seams 1 inside). One layer per thumbnail.
      L(rr(1, 2, 14, 7.5, [R3, R3, S, S]), Bt),
      L(rr(1, 10.5, 4, 3.5, [S, S, S, r])),
      L(rr(6, 10.5, 4, 3.5, S)),
      L(rr(11, 10.5, 4, 3.5, [S, S, r, S]))
    ]
  }
});

// Group 5 of the same batch.
// heatmap's cells: grid's nine tiles, a gap of 1 apart, read across the rows.
const cell = (i, j) => rr(2 + (i * 13) / 3, 2 + (j * 13) / 3, 10 / 3, 10 / 3, 1);
const HOT = [[1, 0], [0, 1], [1, 1], [2, 2]];
// cube: a hexagon (corners turned 120°) split into three faces by seams 1 wide that run from the
// centre to three corners; each face is the hexagon clipped to its sector, so it keeps the
// hexagon's own corners.
const HEX_R = 7.2, hexPt = (deg) => [f3(8 + HEX_R * Math.cos((deg * Math.PI) / 180)), f3(8 + HEX_R * Math.sin((deg * Math.PI) / 180))];
const HEX_5 = polygon([-90, -30, 30, 90, 150, 210].map(hexPt), r);
const [HEX_UR, HEX_UL] = [hexPt(-30), hexPt(210)];
const CUBE_SEAMS = [C(`M8 8L${HEX_UL[0]} ${HEX_UL[1]}M8 8L${HEX_UR[0]} ${HEX_UR[1]}M8 8V16`, W)];
const face = (pts) => ({ clip: polygon(pts), cut: CUBE_SEAMS });
Object.assign(ICONS, {
  heatmap: {
    label: '热力图',
    key: 'square',
    layers: [
      // grid's nine tiles; four of them, the hot ones, are blue. One layer per hot tile, so they
      // can light up in turn.
      L([0, 1, 2].flatMap((j) => [0, 1, 2].map((i) => [i, j])).filter(([i, j]) => !HOT.some(([a, b]) => a === i && b === j)).map(([i, j]) => cell(i, j)).join(''), Bt),
      ...HOT.map(([i, j]) => L(cell(i, j)))
    ]
  },
  pilcrow: {
    label: '段落标记',
    key: 'square',
    layers: [
      // code's tile with a blue pilcrow: a half-round bowl against the first of two stems joined
      // across the top. Bowl and stems are one element.
      L(rr(2, 2, 12, 12, R), Bt),
      L('M8.5 4.125V8.75H7.125A2.3125 2.3125 0 0 1 7.125 4.125Z', { part: 'glyph' }),
      L('M8.5 11.25V4.75H10.75V11.25', { sw: D, part: 'glyph' })
    ]
  },
  cube: {
    label: '立方体',
    key: 'portrait',
    layers: [
      // A cube seen corner on: a hexagon cut into its three faces by seams 1 wide, the top and left
      // faces light and the right face blue. A cube has no outline without its slanted edges, so
      // the hexagon's sides are the slopes this object needs (GUIDE.md §1).
      L(HEX_5, { ...Bt, ...face([[8, 8], [17, 2.8], [17, -2], [-1, -2], [-1, 2.8]]) }),
      L(HEX_5, { ...Bt, ...face([[8, 8], [-1, 2.8], [-1, 18], [8, 18]]) }),
      L(HEX_5, face([[8, 8], [8, 18], [17, 18], [17, 2.8]]))
    ]
  },
  'git-fork': {
    label: '派生',
    key: 'square',
    layers: [
      // git-branch's lines and nodes: a line rising from a node at the bottom that splits in two,
      // each half turning with two quarter arcs up to a node at the top.
      L('M8 12.5V9.5A2 2 0 0 0 6 7.5H5.5A2 2 0 0 1 3.5 5.5V3.5M8 9.5A2 2 0 0 1 10 7.5H10.5A2 2 0 0 0 12.5 5.5V3.5', { sw: 2, ...Bt }),
      L(circ(8, 12.5, 1.5), { gap: W }),
      L(circ(3.5, 3.5, 1.5) + circ(12.5, 3.5, 1.5), { gap: W })
    ]
  },
  landmark: {
    label: '银行',
    key: 'square',
    allow: { spacing: '外侧两根立柱在檐角的圆角下方，离三角楣约 1.16；四根立柱拆成单独的层后才单独量到，图形没有变化' },
    layers: [
      // A bank: a light pediment (its shallow slopes are what tell a bank from a house), four
      // blue columns a gap of 1 below it, and a light base a gap below them. One layer per
      // column.
      L(polygon([[8, 1.85], [14, 5], [2, 5]], [1, 0.5, 0.5]), Bt),
      ...[3, 5.833, 8.667, 11.5].map((x) => L(pill(x, 6, K, 5))),
      L(rr(2, 12, 12, 2, t), Bt)
    ]
  },
  angry: {
    label: '生气',
    key: 'circle',
    layers: [
      // frown's face with the eyes drawn as two short strokes slanting down towards the nose (the
      // slope is the frowning brow; level eyes would read as meh).
      L(circ(8, 8, 7), Bt),
      L('M4.75 5.25L7 6.375M11.25 5.25L9 6.375', { sw: D }),
      L('M5.5 11.5a2.5 2.5 0 0 1 5 0', { sw: D })
    ]
  }
});

// Group 6 of the same batch.
// file's page: file-text's sheet with its upper right corner cut along a 45° fold, as sticky-note's.
const PAGE = polygon([[2, 1], [10, 1], [14, 5], [14, 15], [2, 15]], [M, 1, 1, M, M]);
// badge-verified's rosette: a disc ringed by twelve round scallops whose outer edge is the keyline.
const ROSETTE = circ(8, 8, 5.5) + Array.from({ length: 12 }, (_, i) => {
  const a = ((i * 30) * Math.PI) / 180;
  return circ(f3(8 + 5.75 * Math.cos(a)), f3(8 + 5.75 * Math.sin(a)), 1.25);
}).join('');
// folder-open's front cover: level along the top, its right side slanting in towards the bottom
// as the cover falls open. The top right corner sits past the live area so its rounded end lands on it.
const COVER = polygon([[1, 7.5], [15.85, 7.5], [13, 14], [1, 14]], [1, 1.5, 2, R]);
Object.assign(ICONS, {
  file: {
    label: '文档',
    key: 'portrait',
    layers: [
      // A blank page with its upper right corner folded down: the fold is a 45° cut (the page's
      // dog-ear is the one thing a blank page is known by), and the flap is the page clipped in
      // blue below and left of the fold, as sticky-note's.
      L(PAGE, Bt),
      L(PAGE, { clip: rr(10, -1, 6, 6, [0, 0, 0, 1]) })
    ]
  },
  'folder-open': {
    label: '打开的文件夹',
    key: 'landscape',
    layers: [
      // folder fallen open: the back with its tab stands up in blue, and the light front cover
      // lies in front of it, cutting a gap of W, its right side slanting in as it opens. The
      // cover's slanted side is what tells an open folder from a closed one.
      L(body(1, 4, 12.5, 10, R, [{ x: 1, w: 6, h: 2, c: r }])),
      L(COVER, { ...Bt, gap: W })
    ]
  },
  reply: {
    label: '回复',
    key: 'landscape',
    layers: [
      // message-square's bubble with a blue reply arrow centred on it: a stroke that comes up and
      // turns left on a quarter arc, ending in a 45° head. Shaft and head are one element.
      L(rr(1, 2, 14, 12, [R3, R3, R3, 0]), Bt),
      L('M11 11.25V9.5A2.5 2.5 0 0 0 8.5 7H5.5', { sw: K, part: 'arrow' }),
      L('M7 5L5 7L7 9', { sw: K, part: 'arrow' })
    ]
  },
  rainbow: {
    label: '彩虹',
    key: 'flat',
    layers: [
      // Two bands arching over a common centre a gap of 1 apart: the outer one light, the inner
      // one blue. Drawn from left to right, so the motion can paint them across the sky.
      L('M2 11A6 6 0 0 1 14 11', { sw: 2, ...Bt }),
      L('M5 11A3 3 0 0 1 11 11', { sw: 2 })
    ]
  },
  workflow: {
    label: '工作流',
    key: 'square',
    layers: [
      // Two steps: a blue box at the upper left and a light one at the lower right, joined by a
      // blue line that leaves the first, turns on a quarter arc and stops a gap of 1 short of the second.
      L(rr(2, 2, 5, 5, r)),
      L('M4.5 8.625V9.5A2 2 0 0 0 6.5 11.5H7.375', { sw: D }),
      L(rr(9, 9, 5, 5, r), Bt)
    ]
  },
  'corner-down-right': {
    label: '向右下转弯',
    key: 'square',
    layers: [
      // code's tile with a blue arrow that runs down, turns on a quarter arc and points right
      // (the allowed 45° head), as wide as it is tall and evenly inset from the tile's edges.
      L(rr(2, 2, 12, 12, R), Bt),
      L('M4.8125 4.8125V7.5625A2 2 0 0 0 6.8125 9.5625H11.1875M9.5625 7.9375L11.1875 9.5625L9.5625 11.1875', { sw: K })
    ]
  },
  'corner-up-left': {
    label: '向左上转弯',
    key: 'square',
    layers: [
      // corner-down-right turned half round: up, then left.
      L(rr(2, 2, 12, 12, R), Bt),
      L('M11.1875 11.1875V8.4375A2 2 0 0 0 9.1875 6.4375H4.8125M6.4375 8.0625L4.8125 6.4375L6.4375 4.8125', { sw: K })
    ]
  },
  'badge-verified': {
    label: '认证徽章',
    key: 'circle',
    layers: [
      // A light rosette (a disc with twelve round scallops, all circles) and a blue check, smaller
      // than circle-check's so it clears the scallops evenly.
      L(ROSETTE, Bt),
      L('M6 8L7.25 9.25L10 6.5', { sw: K })
    ]
  }
});

// Group 7 of the same batch.
// Moves a path drawn with absolute M, L, A and Z by (dx, dy): crescent() always centres on (8, 8).
const shiftPath = (d, dx, dy) => d.replace(/([MLA])([^MLAZ]*)/g, (_, c, a) => {
  const v = a.trim().split(/[\s,]+/).map(Number);
  if (c === 'A') return `A${v.slice(0, 5).join(' ')} ${f3(v[5] + dx)} ${f3(v[6] + dy)}`;
  return c + v.map((x, i) => f3(i % 2 ? x + dy : x + dx)).join(' ');
});
// sticky-notes' front note: sticky-note's shape, 8.5 square, at the lower left.
const NOTE_FRONT = polygon([[2, 5.5], [10.5, 5.5], [10.5, 11], [7.5, 14], [2, 14]], [M, M, 1, 1, M]);
Object.assign(ICONS, {
  'sticky-notes': {
    label: '便签组',
    key: 'square',
    layers: [
      // Two notes: a blue one behind at the upper right, and in front a light one with
      // sticky-note's folded corner (the 45° fold, its flap clipped in blue), cutting a gap of W
      // out of the one behind and covering about a third of it, as copy's sheets do.
      L(rr(5.5, 2, 8.5, 8.5, M)),
      L(NOTE_FRONT, { ...Bt, gap: W, part: 'front' }),
      L(NOTE_FRONT, { clip: rr(7.5, 11, 6, 6, [1, 0, 0, 0]), part: 'front' })
    ]
  },
  'cloud-moon': {
    label: '夜间多云',
    key: 'wide',
    layers: [
      // cloud with moon's crescent in place of the sun: a blue disc of radius 3.75 bitten at the
      // upper left, so the horns show above the cloud, which covers its lower left.
      L(shiftPath(crescent(3.75, 6.23, 6.23, 2.79), 3.25, -2.05)),
      L(pill(1, 8.5, 11.5, 5) + circ(6.25, 8.5, 3.5), { ...Bt, gap: W })
    ]
  },
  'file-diff': {
    label: '文件对比',
    key: 'portrait',
    layers: [
      // file-text's sheet with a blue plus over a minus: lines added and lines taken out.
      L(SHEET, Bt),
      L('M8 4.5V8.5M6 6.5H10', { sw: K }),
      L('M6 11H10', { sw: K })
    ]
  },
  'git-pull-request': {
    label: '合并请求',
    key: 'square',
    layers: [
      // git-branch's light lines and blue nodes: a trunk between two nodes on the left, and on the
      // right a line that rises from a node, turns left on a quarter arc and ends in a blue head
      // (the allowed 45°) pointing at the trunk. Line and head are one element.
      L('M3.5 3.5V12.5', { sw: 2, ...Bt }),
      L('M12.5 12.5V6A2 2 0 0 0 10.5 4H8.75', { sw: 2, ...Bt, part: 'arrow' }),
      L('M9.75 2.75L8.5 4L9.75 5.25', { sw: K, part: 'arrow' }),
      L(circ(3.5, 3.5, 1.5) + circ(3.5, 12.5, 1.5), { gap: W }),
      L(circ(12.5, 12.5, 1.5), { gap: W })
    ]
  }
});

// Group D3 of the 2026-11 batch.
// Points along an arc of radius rad about (cx, cy), from angle a0 to a1 in degrees (0 to the
// right, 90 down), n segments: for outlines that follow a circle and meet straight edges at
// rounded corners, so polygon can round those corners. The points are close enough that the
// run between them reads as the arc.
const arcPts = (cx, cy, rad, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => {
  const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180;
  return [f3(cx + rad * Math.cos(a)), f3(cy + rad * Math.sin(a))];
});
// A telephone handset, upright on the grid: a handle bent round the lower left (a quarter ring
// about the box's top right corner, 3 thick), an earpiece at the top left and a mouthpiece at
// the bottom right, each 3.5 deep and wider than the handle. All its edges run along the grid
// or the ring, so it needs no slope.
const HANDSET = (() => {
  const O = [14, 2], ro = 12, ri = 9, d = 3.5, ear = 7.5, mouth = 8.5;
  const yi = f3(O[1] + Math.sqrt(ri * ri - (O[0] - 10.5) ** 2)), xi = f3(O[0] - Math.sqrt(ri * ri - (d + O[1] - 2) ** 2));
  const deg = (x, y) => (Math.atan2(y - O[1], x - O[0]) * 180) / Math.PI;
  const inner = arcPts(O[0], O[1], ri, deg(xi, 2 + d), deg(10.5, yi), 6).slice(1, -1);
  const outer = arcPts(O[0], O[1], ro, 103, 167, 8);
  const pts = [[2, 2], [ear, 2], [ear, 2 + d], [xi, 2 + d], ...inner, [10.5, yi], [10.5, mouth], [14, mouth], [14, 14], ...outer];
  const c = [r, r, r, 0, ...inner.map(() => 0), 0, r, r, r, ...outer.map(() => 0)];
  return polygon(pts, c);
})();
// An envelope's flap in the primary: the body clipped by a circle about (cx, top - k), so the
// flap is round-bottomed, as mail's.
const flap = (cx, top, k, depth) => circ(cx, top - k, k + depth);
// An open arc of radius rad about (cx, cy) from angle a0 to a1 in degrees (0 to the right, 90
// down), drawn clockwise when a1 > a0: for stroked waves and rings.
const arcD = (cx, cy, rad, a0, a1) => {
  const p = (deg) => { const a = (deg * Math.PI) / 180; return `${f3(cx + rad * Math.cos(a))} ${f3(cy + rad * Math.sin(a))}`; };
  return `M${p(a0)}A${rad} ${rad} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 > a0 ? 1 : 0} ${p(a1)}`;
};
// The box of mailbox: round-topped at its front (left) end, as its door is.
const MAILBOX = rr(1, 4, 14, 6.5, [3.25, M, M, M]);
Object.assign(ICONS, {
  mails: {
    label: '多封邮件',
    key: 'landscape',
    layers: [
      // Two envelopes stacked like copy's sheets: one behind at the upper right, and in front
      // one at the lower left that cuts a gap of W out of it and covers about half of it. Each is
      // mail's light body with its round-bottomed flap in blue.
      L(rr(4, 2, 11, 8.5, M), Bt),
      L(rr(4, 2, 11, 8.5, M), { clip: flap(9.5, 2, 2.55, 4.3) }),
      L(rr(1, 5.5, 11, 8.5, M), { ...Bt, gap: W, part: 'front' }),
      L(rr(1, 5.5, 11, 8.5, M), { clip: flap(6.5, 5.5, 2.55, 4.3), part: 'front' })
    ]
  },
  'phone-call': {
    label: '来电',
    key: 'square',
    layers: [
      // A light handset, and in the corner it curls round two blue sound waves going out from
      // it, a gap of 1 apart and a gap clear of the ear and mouth pieces. One layer per wave.
      L(HANDSET, Bt),
      L(arcD(8.5, 7.5, 2, -82, -8), { sw: K }),
      L(arcD(8.5, 7.5, 4.5, -82, -8), { sw: K })
    ]
  },
  'video-call': {
    label: '视频通话',
    key: 'wide',
    layers: [
      // video's camcorder with the other caller on its body: user's head and shoulders in blue,
      // 2 in from the body's edges.
      L(rr(1, 2.5, 10, 11, R), Bt),
      L(camLens(3, 6.5)),
      L(circ(6, 6.25, 1.75)),
      L(rr(3, 9, 6, 2.5, [2.5, 2.5, 0.75, 0.75]))
    ]
  },
  'at-sign': {
    label: '提及',
    key: 'circle',
    layers: [
      // A light round tile with a blue @: a small ring, and a stroke that runs down its right
      // side, hooks round and sweeps back round the ring, stopping a gap short of the hook. Ring
      // and sweep are one element, drawn in the order the sign is written.
      L(circ(8, 8, 7), Bt),
      L('M9.75 8A1.75 1.75 0 1 1 6.25 8A1.75 1.75 0 1 1 9.75 8', { sw: D, part: 'at' }),
      L('M9.75 6.25V8.75A1.25 1.25 0 0 0 12.25 8.75V8A4.25 4.25 0 1 0 9.454 11.994', { sw: D, part: 'at' })
    ]
  },
  'dial-pad': {
    label: '拨号键盘',
    key: 'tall',
    layers: [
      // A telephone keypad: three rows of three light round keys and the 0 key in blue below the
      // middle column, all a gap of 1 apart. One layer per row, so keys can be pressed in turn.
      L([4.25, 8, 11.75].map((x) => circ(x, 2.375, 1.375)).join(''), Bt),
      L([4.25, 8, 11.75].map((x) => circ(x, 6.125, 1.375)).join(''), Bt),
      L([4.25, 8, 11.75].map((x) => circ(x, 9.875, 1.375)).join(''), Bt),
      L(circ(8, 13.625, 1.375))
    ]
  },
  podcast: {
    label: '播客',
    key: 'circle',
    layers: [
      // A blue microphone head on a blue stem, ringed by two waves open at the bottom round the
      // stem: an inner blue one and an outer light one (stroked 2), each a gap of 1 from the next
      // and from the stem.
      L(arcD(8, 8, 6, 117, 423), { sw: 2, ...Bt }),
      L(arcD(8, 8, 3.25, 140, 400), { sw: K }),
      L(circ(8, 8, 1.5)),
      L(pill(7.25, 10.5, 1.5, 4.5))
    ]
  },
  'radio-tower': {
    label: '信号塔',
    key: 'square',
    layers: [
      // A light mast widening to its foot (the slopes a lattice tower is known by), a blue beacon
      // one gap above it, and two blue waves on each side of the beacon, a gap of 1 apart and
      // clear of the mast. One layer per pair of waves.
      L(polygon([[6.75, 8], [9.25, 8], [11.5, 14], [4.5, 14]], [0.5, 0.5, 1, 1]), Bt),
      L(circ(8, 5.75, 1.2)),
      L(arcD(8, 5.75, 2.95, 215, 151) + arcD(8, 5.75, 2.95, -35, 29), { sw: K }),
      L(arcD(8, 5.75, 5.45, 215, 151) + arcD(8, 5.75, 5.45, -35, 29), { sw: K })
    ]
  },
  'mail-plus': badge(ICONS.mail, 'plus', { label: '写邮件' }),
  'mail-check': { ...badge(ICONS.mail, 'check', { label: '邮件已发送' }), allow: { spacing: '对勾角标按统一规格绘制，右上端离缺口边不足 1；落在整块矩形的角上时无法避免' } },
  mailbox: {
    label: '信箱',
    key: 'landscape',
    layers: [
      // A roadside mailbox seen from the side: a light box whose front end is round-topped, its
      // door a blue arch on that end (the box clipped), on a short light post one gap below.
      // On the side near the back, a blue flag raised on a straight stick, the flag reaching
      // back from the stick's top; it stands in front of the box and cuts a gap of W round
      // itself.
      L(MAILBOX, Bt),
      L(rr(1, 4, 6.5, 6.5, [3.25, 3.25, 0, 0]), { clip: MAILBOX }),
      L(pill(10.5, 2, 1.5, 4.5) + rr(10.5, 2, 4.5, 2.5, 0.75), { gap: W }),
      L(rr(6.75, 11.5, 2.5, 2.5, [0.5, 0.5, 1, 1]), Bt)
    ]
  },
  'inbox-arrow-down': {
    label: '收取',
    key: 'landscape',
    layers: [
      // inbox's tray with a blue arrow pointing down into its dip, printed on the light back and
      // a gap of 1 above the blue front.
      L(rr(1, 2, 14, 12, R3), Bt),
      L(rr(1, 2, 14, 12, R3), { clip: polygon([[-1, 8.5], [5, 8.5], [5, 10.5], [11, 10.5], [11, 8.5], [17, 8.5], [17, 17], [-1, 17]], [0, 1, 1, 1, 1, 0, 0, 0]) }),
      L('M8 4V8.75M5.5 6.25L8 8.75L10.5 6.25', { sw: K })
    ]
  }
});
// Scales a path drawn with absolute M, L, A and Z by k about (cx, cy) and moves that point to
// (tx, ty): to set a smaller copy of an existing outline (heart's) on another object's face.
const scaleD = (d, k, [cx, cy], [tx, ty]) => d.replace(/([MLA])([^MLAZ]*)/g, (_, c, a) => {
  const v = a.trim().split(/[\s,]+/).map(Number), X = (x) => f3(tx + (x - cx) * k), Y = (y) => f3(ty + (y - cy) * k);
  if (c === 'A') return `A${f3(v[0] * k)} ${f3(v[1] * k)} ${v[2]} ${v[3]} ${v[4]} ${X(v[5])} ${Y(v[6])}`;
  return c + v.map((x, i) => (i % 2 ? Y(x) : X(x))).join(' ');
});
const HEART = ICONS.heart.layers[0].d;
// send-horizontal's paper plane, pointing right: two wings meeting at a notch at the back.
const PLANE_H = polygon([[1.11, 1.07], [14.93, 8], [1.11, 14.93], [4.26, 8]], [0.75, 0.75, 0.75, 0.5]);
// The ballot box of vote.
const BALLOT_BOX = rr(2, 8.5, 12, 5.5, M);
// T-shirt for shirt: a body with sleeves that slope down from the neck (the slopes a T-shirt is
// known by), its neckline a half-circle notch.
const POPPER = polygon(AXIS(5, 11, -45, 4.75, -5.55, 6.5, null, true), [0.75, 0.75, 0.75]);
// The two lenses of glasses: straight along the top, round below.
const LENSES = rr(1, 4, 6.25, 8, [1.5, 1.5, 3.125, 3.125]) + rr(8.75, 4, 6.25, 8, [1.5, 1.5, 3.125, 3.125]);
const TEE = polygon([[5.5, 2], [10.5, 2], [14, 4.6], [14, 8], [11.75, 8], [11.75, 14], [4.25, 14], [4.25, 8], [2, 8], [2, 4.6]], [0.5, 0.5, 1, 1, 0, M, M, 0, 1, 1]);
Object.assign(ICONS, {
  'phone-off': badge(ICONS['phone-call'], 'off', { drop: [1, 2], label: '电话关闭' }),
  'message-square-plus': badge(ICONS['message-square'], 'plus', { at: [8, 8], drop: [1, 2], label: '新建消息' }),
  'message-circle-heart': {
    label: '暖心消息',
    key: 'circle',
    layers: [
      // message-circle's round bubble with a blue heart in place of the dots: heart's outline at
      // 0.43 of its size, centred on the bubble.
      L('M1 8A7 7 0 1 1 8 15H1Z', Bt),
      L(scaleD(HEART, 0.43, [8, 8.6], [8, 8]))
    ]
  },
  'send-horizontal': {
    label: '发送消息',
    key: 'square',
    layers: [
      // send's paper plane turned to fly level to the right: two wings folded along the middle
      // line from the notch at the back to the nose; the lower wing is the body clipped in blue.
      // The points are what a paper plane is known by (GUIDE §1); they sit past the box so the
      // rounded tips land on it.
      L(PLANE_H, Bt),
      L(PLANE_H, { clip: rr(0, 8, 16, 8) })
    ]
  },
  // bell with its knob and clapper as separate layers, so the corner notch can take the
  // clapper whole.
  'bell-plus': badge({ ...ICONS.bell, layers: [ICONS.bell.layers[0], L(circ(8, 3.25, 1.25), { gap: W }), L(rr(6.25, 12.25, 3.5, 1.75, [0.5, 0.5, 1.75, 1.75]), { gap: W })] }, 'plus', { drop: [2], label: '添加提醒' }),
  'megaphone-off': badge(ICONS.megaphone, 'off', { label: '关闭广播' }),
  sticker: {
    label: '贴纸',
    key: 'square',
    layers: [
      // sticky-note's square with its lower right corner peeling up along a 45° fold (the flap
      // clipped in blue), and a blue star on its face instead of lines.
      L(NOTE, Bt),
      L(NOTE, { clip: rr(10, 10, 6, 6, [1, 0, 0, 0]) }),
      L(polygon(starPts(7.25, 7.4, 3.2, 1.6), 0.5))
    ]
  },
  vote: {
    label: '投票',
    key: 'square',
    layers: [
      // A light ballot with a blue tick going into a light ballot box, which stands in front of
      // it and cuts a gap of W round itself; the box's lid is a blue band of the box itself.
      L(rr(3.75, 2, 8.5, 9, M), Bt),
      L('M6 5.25L7.5 6.75L10 4.25', { sw: K }),
      L(BALLOT_BOX, { ...Bt, gap: W }),
      L(BALLOT_BOX, { clip: rr(0, 8.5, 16, 2) })
    ]
  },
  forward: {
    label: '转发',
    key: 'landscape',
    layers: [
      // reply turned the other way: message-square's bubble with a blue arrow that comes up and
      // turns right on a quarter arc, ending in a 45° head. Shaft and head are one element.
      L(rr(1, 2, 14, 12, [R3, R3, R3, 0]), Bt),
      L('M5 11.25V9.5A2.5 2.5 0 0 1 7.5 7H10.5', { sw: K, part: 'arrow' }),
      L('M9 5L11 7L9 9', { sw: K, part: 'arrow' })
    ]
  },
  'share-2': {
    label: '分享 2',
    key: 'square',
    layers: [
      // git-branch's light lines and blue nodes: one node on the left linked to two on the right.
      // The two links run at a slant, the one thing this sign is known by (GUIDE §1). Nodes cut
      // a gap of W out of the links. One layer per link, drawn out from the left node.
      L('M3.5 8L12.5 3.5', { sw: 2, ...Bt, part: 'links' }),
      L('M3.5 8L12.5 12.5', { sw: 2, ...Bt, part: 'links' }),
      L(circ(3.5, 8, 1.5), { gap: W }),
      L(circ(12.5, 3.5, 1.5), { gap: W }),
      L(circ(12.5, 12.5, 1.5), { gap: W })
    ]
  },
  'rotary-phone': {
    label: '转盘电话',
    key: 'landscape',
    layers: [
      // A desk telephone: a blue handset lying on top (a bar with a piece hanging down at each
      // end), and one gap below it a light base with a blue round dial in the middle, its finger
      // hole and centre white. The dial sits 1.5 in from the base's top and bottom.
      L(polygon([[1, 2], [15, 2], [15, 5], [11.5, 5], [11.5, 3.75], [4.5, 3.75], [4.5, 5], [1, 5]], [r, r, 1, 1, 0, 0, 1, 1])),
      L(rr(2, 6, 12, 8, M), Bt),
      L(circ(8, 10, 2.5), { cut: [C(circ(8, 10, 0.875) + circ(9.25, 8.75, 0.5))] })
    ]
  },
  'users-round': {
    label: '成员头像',
    key: 'square',
    allow: {
      spacing: '前面头像的头部和后面圆面之间被前面的圆面盖住，看不见；后面头像的头部按 user-round 的比例放置，离白缝略大于 1',
      inset: '后面的头像按 user-round 的比例把头放在圆面上部，不居中，否则像一只眼睛'
    },
    layers: [
      // Two of user-round's avatars, stacked like copy's sheets: one behind at the upper right
      // with its head showing (its shoulders are hidden behind the other), and in front one at
      // the lower left that cuts a gap of W out of it and covers about a third of it. Each is a
      // light disc with user-round's blue head; the front one's blue shoulders are clipped to it.
      L(circ(10.25, 5.75, 3.75), Bt),
      L(circ(10.25, 4.81, 1.34)),
      L(circ(6, 10, 4), { ...Bt, gap: W, part: 'front' }),
      L(circ(6, 9, 1.5), { part: 'front' }),
      L(rr(2.5, 11.5, 7, 6, [3.5, 3.5, 0, 0]), { clip: circ(6, 10, 4), part: 'front' })
    ]
  },
  'user-group': {
    label: '群组',
    key: 'square',
    layers: [
      // Three people: two light ones behind, left and right, and between them in front users'
      // front person (blue head, light shoulders), lower down, cutting a gap of W out of both.
      L(circ(4.25, 3.75, 1.75) + rr(2, 6.5, 5.5, 7.5, [2.75, 2.75, 1, 1]), Bt),
      L(circ(11.75, 3.75, 1.75) + rr(8.5, 6.5, 5.5, 7.5, [2.75, 2.75, 1, 1]), Bt),
      L(circ(8, 7, 2.25), { gap: W, part: 'front' }),
      L(rr(4, 10.25, 8, 3.75, [3, 3, r, r]), { ...Bt, gap: W, part: 'front' })
    ]
  },
  'phone-incoming': {
    label: '呼入电话',
    key: 'square',
    layers: [
      // phone-call's handset with, in the corner it curls round, a blue arrow coming in towards
      // it at 45°: its head a right-angled corner whose legs run along the grid (the allowed 45°
      // head, as external-link's), a gap of 1 clear of the ear and mouth pieces. Shaft and head
      // are one element.
      L(HANDSET, Bt),
      L('M9.75 6.25L13.25 2.75', { sw: K, part: 'arrow' }),
      L(polygon([[8.5, 3], [8.5, 7.5], [13, 7.5]], [0.5, 1, 0.5]), { part: 'arrow' })
    ]
  },
  'phone-outgoing': {
    label: '呼出电话',
    key: 'square',
    layers: [
      // phone-incoming's arrow turned round: it leaves the handset for the corner, its head at
      // the top right.
      L(HANDSET, Bt),
      L('M8.875 7.125L12.5 3.5', { sw: K, part: 'arrow' }),
      L(polygon([[9.5, 2], [14, 2], [14, 6.5]], [0.5, 1, 0.5]), { part: 'arrow' })
    ]
  },
  accessibility: {
    label: '无障碍',
    key: 'circle',
    layers: [
      // The universal access figure in blue on a light round tile: a head, arms held out level,
      // and a body whose legs spread at a slant (the figure is known by its open stance). Each
      // arm is its own layer, so the motion can raise them.
      L(circ(8, 8, 7), Bt),
      L(circ(8, 3.75, 1.25)),
      L('M8 6.5H4.5', { sw: K }),
      L('M8 6.5H11.5', { sw: K }),
      L('M8 6.5V9.25L5.75 12M8 9.25L10.25 12', { sw: K })
    ]
  },
  'person-standing': {
    label: '站立的人',
    key: 'tall',
    layers: [
      // A pictogram person: a blue head, and one gap below it a light body whose legs are split
      // by a slit of 1, with a light arm a gap of 1 out on each side. The right arm is its own
      // layer, so it can wave.
      L(circ(8, 2.75, 1.75)),
      L(rr(5.5, 5.5, 5, 5, [2.5, 2.5, 0, 0]) + rr(5.5, 9, 2, 6, [0, 0, 1, 1]) + rr(8.5, 9, 2, 6, [0, 0, 1, 1]), Bt),
      L(pill(3, 5.75, 1.5, 5.25), Bt),
      L(pill(11.5, 5.75, 1.5, 5.25), Bt)
    ]
  },
  'user-minus': badge(ICONS.user, 'minus', { label: '移除用户' }),
  contact: {
    label: '联系人',
    key: 'square',
    layers: [
      // A contact card: calendar's light card and its two blue posts across the top edge, with
      // user's head and shoulders in blue on its face, 2 in from the sides and bottom.
      L(rr(2, 3.5, 12, 10.5, R), Bt),
      L(circ(8, 7.5, 1.75)),
      L(rr(4.75, 10.25, 6.5, 2.25, [2.25, 2.25, 0.75, 0.75])),
      L(pill(4.875, 2, D, 3) + pill(9.875, 2, D, 3), { gap: W })
    ]
  },
  glasses: {
    label: '眼镜',
    key: 'flat',
    layers: [
      // Browline glasses: two light lenses, straight along the top and round below, a little
      // apart; the brow of the frame is a blue band across the top of both (the lenses clipped),
      // joined over the nose by a blue bridge. Band and bridge are one frame.
      L(LENSES, { ...Bt, part: 'frame' }),
      L(LENSES, { clip: rr(0, 4, 16, 2), part: 'frame' }),
      L(rr(6.75, 4.5, 2.5, 1.25), { part: 'frame' })
    ]
  },
  shirt: {
    label: '衣服',
    key: 'square',
    layers: [
      // A light T-shirt with the back of its collar in blue inside the neckline (the shirt
      // clipped by a ring round the neck).
      L(TEE, { ...Bt, cut: [C(circ(8, 1.5, 2))] }),
      L(TEE, { clip: circ(8, 1.5, 3.25), cut: [C(circ(8, 1.5, 2))] })
    ]
  },
  balloon: {
    label: '气球',
    key: 'tall',
    layers: [
      // A party balloon: a light body rounder at the top, a short blue glint inside it, and one
      // gap below a blue knot with the string hanging from it.
      L(rr(3, 1, 10, 10.5, [5, 5, 4, 4]), Bt),
      L('M5.5 6A2.5 2.5 0 0 1 8 3.5', { sw: D }),
      L(rr(6.75, 12.5, 2.5, 1.25, [1.25, 1.25, 0.25, 0.25]) + pill(7.375, 13, D, 2))
    ]
  },
  'party-popper': {
    label: '庆祝',
    key: 'square',
    layers: [
      // A light popper cone aimed up and to the right (the cone and its slant are what a popper
      // is known by, GUIDE §1) with a blue band round its middle (the cone clipped), and three
      // blue dots of confetti flying out of its mouth.
      L(POPPER, Bt),
      L(POPPER, { clip: polygon(AXIS(5, 11, -45, 0.25, 2, 12)) }),
      L(circ(9.25, 2.75, 0.875) + circ(12.75, 4, 0.875) + circ(13.25, 7.25, 0.875))
    ]
  },
  fingerprint: {
    label: '指纹',
    key: 'portrait',
    layers: [
      // An oval light pad with three blue ridges about one centre, a gap of 1 apart, as a
      // whorl: a small loop open at the bottom, its ends at different heights as a print's
      // ridges run, an arc wrapping round it, and an outer arc over the top. One layer per
      // ridge.
      L(pill(2, 1, 12, 14), Bt),
      L('M7 11.5V9.75A1 1 0 0 1 9 9.75V10.75', { sw: D }),
      L(arcD(8, 9.75, 3.25, 160, 380), { sw: D }),
      L(arcD(8, 9.75, 5.5, 220, 320), { sw: D })
    ]
  },
  'scan-face': {
    label: '人脸识别',
    key: 'square',
    layers: [
      // focus's light viewfinder corners round smile's face drawn smaller in blue: two eyes and
      // a smile, a gap or more inside the corners.
      viewfinder(),
      L(pill(5, 5, D, 1.75) + pill(9.75, 5, D, 1.75)),
      L('M6 8.75A2 2 0 0 0 10 8.75', { sw: D })
    ]
  },
  cctv: {
    label: '监控摄像头',
    key: 'square',
    layers: [
      // A security camera seen from the side: the long light body facing left, a blue lens
      // ring at its front end, and under its back end a short blue arm down to the blue mount
      // plate at the lower right. The body and the ring each cut a gap of W round themselves.
      L(rr(10, 10.5, 4, 3.5, 1), { part: 'mount' }),
      L(pill(11.25, 6, 1.5, 5), { part: 'mount' }),
      L(rr(4.5, 2, 9.5, 5.5, r), { ...Bt, gap: W }),
      L(circ(4.75, 4.75, 2.75), { gap: W, cut: [C(circ(4.75, 4.75, 1.25))] })
    ]
  },
  radar: {
    label: '雷达',
    key: 'circle',
    layers: [
      // A light radar screen with a blue range ring left open in the upper right quarter, where
      // a blue sweep runs from a blue dot at the centre out towards the rim, turning about it.
      L(circ(8, 8, 7), Bt),
      L(arcD(8, 8, 3.75, 0, 270), { sw: K }),
      L('M8 8L12.24 3.76', { sw: K, part: 'sweep' }),
      L(circ(8, 8, 1.25), { part: 'sweep' })
    ]
  },
  detective: {
    label: '隐身侦探',
    key: 'landscape',
    layers: [
      // A hat over a pair of glasses: a light crown and, one gap below it, a blue brim; one gap
      // below the brim two light round lenses joined by a blue bridge.
      L(rr(4, 2, 8, 3.75, [2.5, 2.5, 0, 0]), Bt),
      L(pill(1, 6.75, 14, 1.75)),
      L(circ(4.75, 11.75, 2.25) + circ(11.25, 11.75, 2.25), { ...Bt, part: 'glasses' }),
      L(arcD(8, 12, 1.5, 200, 340), { sw: K, part: 'glasses' })
    ]
  },
  'shield-alert': {
    label: '安全警告',
    key: 'portrait',
    layers: [
      // shield with circle-alert's blue mark in place of the check: a stem over a dot.
      L(shieldPath(10, 1.25), Bt),
      L('M8 4.25V8', { sw: K }),
      L(circ(8, 10.75, 1.125))
    ]
  },
  'shield-off': badge(ICONS.shield, 'off', { drop: [1], label: '防护关闭' }),
  'shield-plus': badge(ICONS.shield, 'plus', { at: [8, 7.5], drop: [1], label: '添加防护' }),
  'shield-x': badge(ICONS.shield, 'x', { at: [8, 7.5], drop: [1], label: '防护失败' }),
  'shield-user': {
    label: '账户安全',
    key: 'portrait',
    layers: [
      // shield with user's head and shoulders in blue on its face, in place of the check.
      L(shieldPath(10, 1.25), Bt),
      L(circ(8, 5.25, 1.75)),
      L(rr(5, 8, 6, 3, [3, 3, 0.75, 0.75]))
    ]
  },
  'lock-keyhole-open': {
    label: '锁孔已解锁',
    key: 'portrait',
    layers: [
      // lock-open's shackle swung open over lock-keyhole's body and keyhole.
      L('M4.75 7V5a3.25 3.25 0 0 1 6.065 -1.625', { sw: K }),
      L(rr(2, 6.5, 12, 8.5, M), { ...Bt, gap: W }),
      L(circ(8, 10, 1.5) + rr(7.25, 10, 1.5, 3, [0, 0, 0.75, 0.75]))
    ]
  },
  passkey: {
    label: '通行密钥',
    key: 'square',
    layers: [
      // A person and an upright key side by side, a gap of 1 apart: user's blue head and light
      // shoulders, and a key whose light ring (stroked 2, as key's bow) sits level with the head
      // and whose blue shaft runs down past the shoulders, with one tooth on its outer side.
      L(circ(5.6875, 4.2, 2.2)),
      L(rr(2, 7.4, 7.375, 6.6, [3.5, 3.5, r, r]), Bt),
      L(polygon([[10.375, 6.5], [12.375, 6.5], [12.375, 10.5], [13.875, 10.5], [13.875, 12.25], [12.375, 12.25], [12.375, 14], [10.375, 14]], [0, 0, 0, 0.5, 0.5, 0, 1, 1])),
      L(circ(11.375, 4.625, 1.625), { sw: 2, ...Bt, gap: W })
    ]
  },
  vault: {
    label: '保险箱',
    key: 'square',
    layers: [
      // A light safe on two blue feet one gap below it, with a blue combination dial on its
      // door (a disc with a white spindle hole and a white index notch at its rim) and a blue
      // handle beside it.
      L(rr(2, 2, 12, 9.5, R), Bt),
      L(circ(6.75, 6.75, 2.5), { cut: [C(circ(6.75, 6.75, 0.875) + rr(6.25, 3.5, 1, 1.75, 0))] }),
      L(pill(10.75, 4.75, K, 4)),
      L(rr(3.5, 12.5, 2.5, 1.5, [0, 0, 0.75, 0.75]) + rr(10, 12.5, 2.5, 1.5, [0, 0, 0.75, 0.75]))
    ]
  },
  'key-card': {
    label: '门禁卡',
    key: 'tall',
    layers: [
      // An access card: a light card with a slot for its lanyard cut near the top, and blue
      // contactless waves rising from a blue dot near the bottom, a gap of 1 apart. One layer per
      // wave.
      L(rr(3, 1, 10, 14, M), { ...Bt, cut: [C(pill(6, 2.75, 4, D))] }),
      L(circ(8, 11.55, 1.125)),
      L(arcD(8, 11.55, 2.875, -135, -45), { sw: K }),
      L(arcD(8, 11.55, 5.375, -122, -58), { sw: K })
    ]
  }
});

// Group D2 of the 2026-11 batch.
// A small magnifier printed on a face: a blue ring of radius rad (K stroke) and a handle at 45°
// to its lower right, one stroke.
const lens2 = (cx, cy, rad = 2.25) => {
  const e = f3(rad * Math.SQRT1_2);
  return `M${f3(cx - rad)} ${cy}A${rad} ${rad} 0 1 1 ${f3(cx + rad)} ${cy}A${rad} ${rad} 0 1 1 ${f3(cx - rad)} ${cy}ZM${f3(cx + e)} ${f3(cy + e)}L${f3(cx + e + rad)} ${f3(cy + e + rad)}`;
};
// A small padlock printed on a face, centred on x = cx with its body's top at y: a blue shackle
// (K stroke, legs 2 x rs apart, standing leg above the body) and a blue body w x h with a keyhole.
const lockShackle = (cx, y, rs, leg) => `M${cx - rs} ${y}V${y - leg}A${rs} ${rs} 0 0 1 ${cx + rs} ${y - leg}V${y}`;
const lockBody = (cx, y, w, h) => L(rr(cx - w / 2, y, w, h, r), { cut: [C(pill(cx - 0.5, y + (h - 1.75) / 2, 1, 1.75))], part: 'lock' });
// cloud-upload's cloud: a long pill and one round top.
const CLOUD2 = pill(1, 7, 14, 6.5) + circ(8.5, 7, 4.5);
// A pen along a line through (cx, cy) at deg: a barrel w wide from tb back to tn, tapering from
// there to a point at t0 (the allowed slope of a pen laid at an angle).
const penAt = (cx, cy, deg, t0, tn, tb, w) => {
  const [a, b, c2, d] = AXIS(cx, cy, deg, tn, tb, w);
  return polygon([AXIS(cx, cy, deg, t0, tn, w, null, true)[1], a, b, c2, d], [0.5, 0, 1, 1, 0]);
};
// A fountain pen's nib along a line through (cx, cy) at deg: a point at t0, widening to w at tn,
// then straight sides back to tb.
const nibAt = (cx, cy, deg, t0, tn, tb, w) => {
  const [a, b, c2, d] = AXIS(cx, cy, deg, tb, tn, w);
  return polygon([a, b, AXIS(cx, cy, deg, tn, t0, w, null, true)[1], c2, d], [1, 1, 0.5, 1, 1]);
};
// files' page: file's page at 8.5 x 10, the fold 2.5 deep.
const pageAt = (x, y) => polygon([[x, y], [x + 6, y], [x + 8.5, y + 2.5], [x + 8.5, y + 10], [x, y + 10]], [M, 1, 1, M, M]);
// A fountain pen's nib, shieldPath's outline made narrower: straight sides hw either side of
// x = 8 from y0 down, then two arcs of radius R0 meeting in a point at y 15, rounded at rf (the
// point is what makes it a nib). Top corners c.
const nibPath = (hw, y0, R0, rf, c) => {
  const Fy = 15 - rf, ya = Fy - Math.sqrt((R0 - rf) ** 2 - (hw - R0) ** 2), k = rf / (R0 - rf);
  const tx = (hw - R0) * k, ty = (Fy - ya) * k;
  return poly([{ x: 8 - hw, y: ya, c: 0 }, { x: 8 - hw, y: y0, c }, { x: 8 + hw, y: y0, c }, { x: 8 + hw, y: ya, c: 0 }]).slice(0, -1) +
    `A${R0} ${R0} 0 0 1 ${f3(8 - tx)} ${f3(Fy + ty)}A${rf} ${rf} 0 0 1 ${f3(8 + tx)} ${f3(Fy + ty)}A${R0} ${R0} 0 0 1 ${8 - hw} ${f3(ya)}Z`;
};
// A squiggle of n half-circle arcs of radius a along y from x0, first up then down: a
// signature, or the wavy line under a misspelt word.
const squiggle = (x0, y, a, n) => `M${x0} ${y}` + Array.from({ length: n }, (_, i) => `A${a} ${a} 0 0 ${i % 2 ? 0 : 1} ${f3(x0 + 2 * a * (i + 1))} ${y}`).join('');
Object.assign(ICONS, {
  'file-plus': badge(ICONS.file, 'plus', { at: [8, 9], label: '新建文档' }),
  'file-minus': badge(ICONS.file, 'minus', { at: [8, 9], label: '移除文档' }),
  'file-check': badge(ICONS.file, 'check', { at: [8, 9], label: '文档已完成' }),
  'file-x': badge(ICONS.file, 'x', { at: [8, 9], label: '删除文档' }),
  'file-down': {
    label: '下载文件',
    key: 'portrait',
    layers: [
      // file's page with a blue arrow pointing down on its face (the allowed 45° head).
      ...ICONS.file.layers,
      L('M8 5.75V11.25M5.75 9L8 11.25L10.25 9', { sw: K })
    ]
  },
  'file-up': {
    label: '上传文件',
    key: 'portrait',
    layers: [
      ...ICONS.file.layers,
      L('M8 11.25V5.75M5.75 8L8 5.75L10.25 8', { sw: K })
    ]
  },
  'file-warning': {
    label: '文件异常',
    key: 'portrait',
    layers: [
      // file's page with circle-alert's mark: a stem over a dot, a gap of 1 apart.
      ...ICONS.file.layers,
      L('M8 4.75V8.75', { sw: K }),
      L(circ(8, 11.625, 1.125))
    ]
  },
  'file-search': {
    label: '搜索文件',
    key: 'portrait',
    layers: [
      ...ICONS.file.layers,
      L(lens2(7.25, 8.25), { sw: K })
    ]
  },
  'file-lock': {
    label: '加密文件',
    key: 'portrait',
    layers: [
      // file's page with a small blue padlock on its face; the shackle is its own layer so it
      // can lift and snap shut.
      ...ICONS.file.layers,
      L(lockShackle(8, 8.5, 1.75, 0.75), { sw: K, part: 'lock' }),
      lockBody(8, 8.5, 6, 4.5)
    ]
  },
  'clipboard-x': badge(ICONS.clipboard, 'x', { at: [8, 9.5], drop: [2, 3], label: '清单未通过' }),
  'clipboard-plus': badge(ICONS.clipboard, 'plus', { at: [8, 9.5], drop: [2, 3], label: '添加记录' }),
  'folder-check': badge(ICONS.folder, 'check', { at: [8, 9], drop: [0, 2], label: '文件夹已同步' }),
  'folder-x': badge(ICONS.folder, 'x', { at: [8, 9], drop: [0, 2], label: '删除文件夹' }),
  'folder-search': {
    label: '搜索文件夹',
    key: 'landscape',
    layers: [
      // folder's body (without its sheet and dash) with a small blue magnifier on its face.
      ICONS.folder.layers[1],
      L(lens2(7.5, 8.5, 1.75), { sw: K })
    ]
  },
  'folder-lock': {
    label: '加密文件夹',
    key: 'landscape',
    layers: [
      // folder's body with a small blue padlock on its face, as file-lock's.
      ICONS.folder.layers[1],
      L(lockShackle(8, 8.5, 1.5, 0.5), { sw: K, part: 'lock' }),
      lockBody(8, 8.5, 6, 3.75)
    ]
  },
  'cloud-download': {
    label: '从云端下载',
    key: 'wide',
    allow: { inset: '云由胶囊和圆两块拼成，检查只量到上面的圆；按整朵云量，箭头上下各留约 2，与上传到云端一致' },
    layers: [
      // cloud-upload with its arrow turned to point down, standing in the cloud the same way.
      L(CLOUD2, Bt),
      L(polygon([[7.25, 4.75], [8.75, 4.75], [8.75, 9], [10.5, 9], [8, 11.91], [5.5, 9], [7.25, 9]], [0.75, 0.75, 0, 0.5, 1, 0.5, 0]), { gap: W })
    ]
  },
  'cloud-check': badge({ key: 'wide', layers: [L(CLOUD2, Bt)] }, 'check', { at: [8, 9.25], label: '已同步到云端' }),
  files: {
    label: '多个文件',
    key: 'portrait',
    layers: [
      // Two of file's pages drawn like copy: the blue one behind at the top right, the light
      // one in front at the bottom left with its fold in blue, cutting a gap of W out of the
      // one behind and covering about a third of it.
      L(pageAt(5.5, 1)),
      L(pageAt(2, 5), { ...Bt, gap: W, part: 'front' }),
      L(pageAt(2, 5), { clip: rr(8, 3, 6, 6, [0, 0, 0, 1]), part: 'front' })
    ]
  },
  contract: {
    label: '合同',
    key: 'portrait',
    layers: [
      // file's page with two blue lines of terms and, under them, a signature: one stroke of
      // two half-circle arcs, curving up and then down.
      ...ICONS.file.layers,
      L(pill(5, 4.75, 4, D) + pill(5, 7.25, 6, D)),
      L(squiggle(5.5, 11, 1.25, 2), { sw: D })
    ]
  },
  certificate: {
    label: '证书',
    key: 'landscape',
    layers: [
      // A light sheet with two blue lines and, over its lower right corner, a blue seal with two
      // ribbon tails hanging from it, each ending in a V notch as award's; the seal cuts a gap of W round itself out of the sheet.
      L(rr(1, 2, 14, 9.5, R), Bt),
      L(pill(3.5, 4.5, 9, D) + pill(3.5, 7, 4, D)),
      L(polygon([[8.75, 10], [10.5, 10], [10.5, 14.6], [9.625, 13.7], [8.75, 14.6]], [0, 0, 0.5, 0.5, 0.5]) +
        polygon([[11.5, 10], [13.25, 10], [13.25, 14.6], [12.375, 13.7], [11.5, 14.6]], [0, 0, 0.5, 0.5, 0.5]), { gap: W, part: 'seal' }),
      L(circ(11, 9.25, 2.75), { gap: W, part: 'seal' })
    ]
  },
  scroll: {
    label: '卷轴',
    key: 'portrait',
    layers: [
      // A light sheet between two blue rollers that stand out past it on both sides; the
      // rollers lie over its ends and cut a gap of W round themselves. Two blue lines on the sheet.
      L(rr(3.5, 2.5, 9, 11, 0), Bt),
      L(pill(5.5, 6.375, 5, D) + pill(5.5, 8.375, 3.5, D)),
      L(pill(2, 1, 12, 2.5), { gap: W }),
      L(pill(2, 12.5, 12, 2.5), { gap: W })
    ]
  },
  'notebook-pen': {
    label: '记笔记',
    key: 'portrait',
    layers: [
      // notebook's cover and rings, with a blue pen laid across its lower right at 45°, point
      // down and to the left, cutting a gap of W round itself.
      L(rr(3.5, 1, 10.5, 14, M), Bt),
      L(pill(2, 3.375, 3, D) + pill(2, 7.375, 3, D) + pill(2, 11.375, 3, D), { gap: W }),
      L(penAt(13.35, 5.65, 135, 11, 8.5, 0, 3), { gap: W })
    ]
  },
  pen: {
    label: '钢笔',
    key: 'square',
    layers: [
      // A fountain pen's nib laid at 45°, point down and to the left: a light nib that widens
      // from its point (the slopes are what make it a nib) to a straight back, a blue breather
      // hole on its centre line with the slit running from it to the point, and, a gap of 1
      // behind it, the blue section it is held in.
      L(polygon(AXIS(8, 8, 135, -3.25, -6.9, 4.5), [S, S, r, r])),
      L(nibAt(8, 8, 135, 8.85, 1.25, -2.25, 6.5), Bt),
      L(circ(f3(8 - 1.25 * Math.SQRT1_2), f3(8 + 1.25 * Math.SQRT1_2), 1.125) + polygon(AXIS(8, 8, 135, 1.25, 6, D), [0, 0.625, 0.625, 0]))
    ]
  },
  'align-justify': {
    label: '两端对齐',
    key: 'wide',
    layers: [
      // menu's bars, four of them and all full width, so both edges line up; the middle two are
      // blue. Drawn as strokes, so each can gather in and spread out from its centre.
      L('M2 3.5H14', { sw: 2, ...Bt }),
      L('M2 6.5H14', { sw: 2 }),
      L('M2 9.5H14', { sw: 2 }),
      L('M2 12.5H14', { sw: 2, ...Bt })
    ]
  },
  'list-ordered': {
    label: '编号列表',
    key: 'landscape',
    layers: [
      // list-checks' two rows with a blue 1 and 2 in place of the checks (the 1's flag and the
      // 2's foot are the allowed slopes of a written figure), and light bars of two lengths.
      L('M3 3.75L4 2.75V6.75', { sw: K }),
      L('M1.75 10.25A1.25 1.25 0 1 1 4 11L1.75 13.25H4.25', { sw: K }),
      L(pill(5.75, 3.5, 9.25, 2.5), Bt),
      L(pill(5.75, 10.5, 6, 2.5), Bt)
    ]
  },
  'clipboard-paste': {
    label: '粘贴',
    key: 'portrait',
    layers: [
      // clipboard with a blue arrow pointing down onto its sheet and, under the arrow, the line
      // it puts there.
      ICONS.clipboard.layers[0],
      ICONS.clipboard.layers[1],
      L('M8 5.75V9.75M6 7.75L8 9.75L10 7.75', { sw: K }),
      L(pill(5.5, 11.25, 5, D))
    ]
  },
  'heading-1': {
    label: '一级标题',
    key: 'square',
    layers: [
      // heading's tile with a narrower H and, a gap of 1 to its right, a short 1 on the same
      // baseline (its flag the allowed 45°). One layer per stroke, written in order.
      L(rr(2, 2, 12, 12, R), Bt),
      L('M4.75 4.75V11.25M7.75 4.75V11.25M4.75 8H7.75', { sw: D }),
      L('M10.25 8.25L11.25 7.25V11.25', { sw: D })
    ]
  },
  superscript: {
    label: '上标',
    key: 'square',
    layers: [
      // type's tile with a blue x (the 45° cross) and, raised beside it, a small 2.
      L(rr(2, 2, 12, 12, R), Bt),
      L('M4.25 7L7.25 10M7.25 7L4.25 10', { sw: D }),
      L('M9.25 5.75A1 1 0 1 1 11.1 6.25L9.25 8H11.25', { sw: D })
    ]
  },
  'spell-check': {
    label: '拼写检查',
    key: 'square',
    layers: [
      // type's tile with a blue a (a ring and a stem down its right side) and, under it, a
      // wavy line of four half-circle arcs.
      L(rr(2, 2, 12, 12, R), Bt),
      L(circ(8, 6, 1.5) + 'M9.5 4.5V7.5', { sw: D }),
      L(squiggle(4.5, 10.625, 0.875, 4), { sw: D })
    ]
  },
  'remove-formatting': badge({
    key: 'square',
    layers: [
      // type's tile with a smaller T moved up and to the left, clear of the corner badge.
      L(rr(2, 2, 12, 12, R), Bt),
      L('M4.5 4.5H9.5M7 4.5V9.5', { sw: K })
    ]
  }, 'minus', { label: '清除格式' }),
  signature: {
    label: '签名',
    key: 'wide',
    layers: [
      // text-cursor's field with a sign-here cross at the left, a signature beside it and the
      // line they are written on, all blue and 2.25 or more in from the field's edges.
      L(rr(1, 2.5, 14, 11, R), Bt),
      L('M3.75 5.25L5.75 7.25M5.75 5.25L3.75 7.25', { sw: D }),
      L(squiggle(7.75, 6.25, 1.125, 2), { sw: D }),
      L(pill(3.25, 9.5, 9.5, D))
    ]
  },
  'text-quote': {
    label: '块引用',
    key: 'wide',
    layers: [
      // A blue quote bar down the left and, a gap of 1 to its right, three light lines of the
      // quoted text, the last one shorter. One layer per line, written in order.
      L('M2 3.5V12.5', { sw: 2 }),
      L('M5 3.5H14', { sw: 2, ...Bt }),
      L('M5 8H14', { sw: 2, ...Bt }),
      L('M5 12.5H10.5', { sw: 2, ...Bt })
    ]
  },
  'square-pen': {
    label: '编写',
    key: 'square',
    layers: [
      // A light square at the lower left and a blue pen laid across its upper right at 45°,
      // point down and to the left, cutting a gap of W round itself.
      L(rr(2, 4, 10, 10, R), Bt),
      L(penAt(13.36, 2.64, 135, 8.5, 6.5, 0, 3), { gap: W })
    ]
  },
  'list-todo': {
    label: '待办清单',
    key: 'landscape',
    layers: [
      // list-checks with its second check still to do: an empty blue box instead.
      L('M1.75 4L3.75 6L7 2.75', { sw: K }),
      L(rr(1.75, 9.75, 3.5, 3.5, 1), { sw: K }),
      L(pill(8.28, 3.125, 6.72, 2.5) + pill(8.28, 10.25, 6.72, 2.5), Bt)
    ]
  },
  'table-of-contents': {
    label: '目录',
    key: 'wide',
    layers: [
      // menu's three light lines, the middle one indented as a sub-entry, each ending a gap of 1
      // before its blue page number at the right edge. One layer per row.
      L('M2 3.5H9.5', { sw: 2, ...Bt }),
      L('M5 8H9.5', { sw: 2, ...Bt }),
      L('M2 12.5H9.5', { sw: 2, ...Bt }),
      L('M12.5 3.5H14', { sw: 2 }),
      L('M12.5 8H14', { sw: 2 }),
      L('M12.5 12.5H14', { sw: 2 })
    ]
  },
  highlighter: {
    label: '荧光笔',
    key: 'square',
    layers: [
      // A broad band of blue laid down along the bottom, and above it a highlighter at 45°: a
      // light barrel and a blue chisel tip a gap of 1 from it, the tip's end cut square.
      L(pill(2, 12, 7, 2)),
      L(polygon(AXIS(9.25, 6.75, -45, -0.75, 5.1, 5), [0, r, r, 0]), Bt),
      L(polygon(AXIS(9.25, 6.75, -45, -4.25, -1.75, 3.5), [0.5, 0, 0, 0.5]))
    ]
  },
  'chart-scatter': {
    label: '散点图',
    key: 'square',
    layers: [
      // Light axes (an L of stroke 2) and five blue dots scattered along a rising trend in the
      // quarter they bound, a gap of 1, or 2 or more, from them. One layer per dot, so they can move
      // into line.
      L('M3 3V13H13', { sw: 2, ...Bt }),
      L(circ(7, 9.95, 1.125)),
      L(circ(9.75, 8.75, 1.125)),
      L(circ(8.25, 6.5, 1.125)),
      L(circ(11.5, 6.75, 1.125)),
      L(circ(12, 3.75, 1.125))
    ]
  },
  'chart-column-increasing': {
    label: '递增柱状图',
    key: 'square',
    layers: [
      // chart-bar's three bars rising step by step from left to right; the tallest, at the right,
      // is blue. One layer per bar.
      L(rr(2, 9, 10 / 3, 5, 1), Bt),
      L(rr(2 + 13 / 3, 5.5, 10 / 3, 8.5, 1), Bt),
      L(rr(2 + 26 / 3, 2, 10 / 3, 12, 1))
    ]
  },
  'chart-bar-horizontal': {
    label: '条形图',
    key: 'square',
    layers: [
      // chart-bar turned on its side: three bars a gap of 1 apart running right from one edge;
      // the longest, in the middle, is blue. One layer per bar.
      L(rr(2, 2, 6.5, 10 / 3, 1), Bt),
      L(rr(2, 2 + 13 / 3, 12, 10 / 3, 1)),
      L(rr(2, 2 + 26 / 3, 9, 10 / 3, 1), Bt)
    ]
  },
  'chart-bar-stacked': {
    label: '堆叠条形图',
    key: 'square',
    layers: [
      // chart-column-stacked turned on its side: each bar cut by a straight seam 1 wide into a
      // blue part at the edge it runs from and a light part beyond, both clipped from the bar so
      // they keep its corners.
      ...[[2, 6.5, 3.5], [2 + 13 / 3, 12, 6], [2 + 26 / 3, 9, 4.5]].flatMap(([y, w, s]) => [
        L(rr(2, y, w, 10 / 3, 1), { clip: rr(0, y - 1, 2 + s, 6) }),
        L(rr(2, y, w, 10 / 3, 1), { ...Bt, clip: rr(3 + s, y - 1, 16, 6) })
      ])
    ]
  }
});

// Group D1 of the 2026-11 batch.
// A stop sign's octagon (the eight slopes are what make it a stop sign, GUIDE.md §1): flat sides 7
// from the centre, so it fills the circle keyline across its flats; corners rounded at R.
const OCTAGON = polygon(Array.from({ length: 8 }, (_, i) => {
  const a = ((-112.5 + 45 * i) * Math.PI) / 180, rc = 7 / Math.cos(Math.PI / 8);
  return [f3(8 + rc * Math.cos(a)), f3(8 + rc * Math.sin(a))];
}), R);
// The seal: badge-verified's light rosette with a small blue star on its face in place of the
// check, the star centred by its outline. Its variants put their mark where the star is.
const SEAL = {
  label: '认证',
  key: 'circle',
  layers: [L(ROSETTE, Bt), L(polygon(starPts(8, 8.3, 3.25, 1.6, 1.058), 0.5))]
};
// Scales a path drawn with absolute M, L, A and Z by k about (ox, oy) and moves that point to
// (cx, cy): heart's outline, set smaller on a disc.
const scalePath = (d, k, [ox, oy], [cx, cy]) => d.replace(/([MLA])([^MLAZ]*)/g, (_, c, a) => {
  const v = a.trim().split(/[\s,]+/).map(Number), P = (x, y) => `${f3(cx + (x - ox) * k)} ${f3(cy + (y - oy) * k)}`;
  if (c === 'A') return `A${f3(v[0] * k)} ${f3(v[1] * k)} ${v.slice(2, 5).join(' ')} ${P(v[5], v[6])}`;
  return c + P(v[0], v[1]);
});
// The backspace key: a light key whose left end comes to a point along two 45° slopes (the point
// is what tells it from a plain key), the tip past the keyline so its rounded end lands on it.
const BACKSPACE = polygon([[0.38, 8], [5.88, 2.5], [15, 2.5], [15, 13.5], [5.88, 13.5]], [1.5, 1.5, R, R, 1.5]);
// A push pin laid at 45°, head at the upper right and point at the lower left, the way pins are
// drawn to say "pinned" (upright, its parts stack up like a figure on a stand). P maps a point
// u along the pin from the top of the head and v across it to the canvas.
const PIN = (() => {
  const s = Math.SQRT1_2, H = [12.5, 3.45], k = 1.19;
  const P = (u, v) => [f3(H[0] + k * (-u + v) * s), f3(H[1] + k * (u + v) * s)];
  return {
    // The light head in one outline: a cap, a narrower grip and a wide collar, inner joints square.
    head: polygon([P(0, -2.25), P(0, 2.25), P(2, 2.25), P(2, 1.25), P(5, 1.25), P(5, 3.25), P(7, 3.25), P(7, -3.25), P(5, -3.25), P(5, -1.25), P(2, -1.25), P(2, -2.25)],
      [0.75, 0.75, 0.75, 0, 0, 0.75, 0.75, 0.75, 0.75, 0, 0, 0.75]),
    // The blue needle, a gap of 1 past the collar, its free end rounded off.
    needle: `M${P(8.52, 0).join(' ')}L${P(11.6, 0).join(' ')}`
  };
})();
// A mouse pointer: mouse-pointer-click's notched arrowhead, larger, tip at the upper left.
const pointerAt = (tx, ty, k) => polygon([[0, 0], [9.95, 4.1], [5.7, 5.7], [4.1, 9.95]].map(([x, y]) => [f3(tx + x * k), f3(ty + y * k)]), [1, 0.75, 0.5, 0.75].map((c) => c * Math.min(1, k)));
// layout-grid's four tiles, two by two: outer corners M, inner corners 1.
const GRID4 = [rr(2, 2, 5.5, 5.5, [M, 1, 1, 1]), rr(8.5, 2, 5.5, 5.5, [1, M, 1, 1]), rr(8.5, 8.5, 5.5, 5.5, [1, 1, M, 1]), rr(2, 8.5, 5.5, 5.5, [1, 1, 1, M])];
Object.assign(ICONS, {
  'circle-ellipsis': {
    label: '更多（圆形）',
    key: 'circle',
    layers: [
      // more-horizontal's three dots on the status marks' light disc, a gap of 1 apart.
      L(circ(8, 8, 7), Bt),
      L(circ(5, 8, 1)),
      L(circ(8, 8, 1)),
      L(circ(11, 8, 1))
    ]
  },
  'square-minus': {
    label: '移除（方形）',
    key: 'square',
    layers: [
      // plus-square without its upright stroke.
      L(rr(2, 2, 12, 12, R), Bt),
      L('M5 8H11', { sw: K })
    ]
  },
  'square-x': {
    label: '关闭（方形）',
    key: 'square',
    layers: [
      // circle-x's two strokes on plus-square's light box.
      L(rr(2, 2, 12, 12, R), Bt),
      L('M5.75 5.75L10.25 10.25', { sw: K }),
      L('M10.25 5.75L5.75 10.25', { sw: K })
    ]
  },
  'square-dot': {
    label: '选中（方形）',
    key: 'square',
    layers: [
      // circle-dot on a light box: a blue dot at the centre, 3 in from every edge.
      L(rr(2, 2, 12, 12, R), Bt),
      L(circ(8, 8, 3))
    ]
  },
  badge: SEAL,
  'badge-plus': badge(SEAL, 'plus', { at: [8, 8], drop: [1], label: '添加徽章' }),
  'octagon-alert': {
    label: '错误',
    key: 'circle',
    layers: [
      // A light octagon with circle-alert's exclamation mark.
      L(OCTAGON, Bt),
      L('M8 4.375V8.375', { sw: K }),
      L(circ(8, 11.25, 1.125))
    ]
  },
  'octagon-x': {
    label: '停止',
    key: 'circle',
    layers: [
      // octagon-alert's octagon with circle-x's cross.
      L(OCTAGON, Bt),
      L('M5.75 5.75L10.25 10.25', { sw: K }),
      L('M10.25 5.75L5.75 10.25', { sw: K })
    ]
  },
  crosshair: {
    label: '十字准星',
    key: 'circle',
    layers: [
      // A light disc with four blue ticks hanging in from its rim at the top, right, bottom and
      // left (cut by the disc, so they keep its edge), aimed at a blue dot in the middle. One
      // layer per tick, so the motion can close them in.
      L(circ(8, 8, 7), Bt),
      L(rr(7.25, 0, 1.5, 4.75, [0, 0, 0.75, 0.75]), { clip: circ(8, 8, 7) }),
      L(rr(11.25, 7.25, 4.75, 1.5, [0.75, 0, 0, 0.75]), { clip: circ(8, 8, 7) }),
      L(rr(7.25, 11.25, 1.5, 4.75, [0.75, 0.75, 0, 0]), { clip: circ(8, 8, 7) }),
      L(rr(0, 7.25, 4.75, 1.5, [0, 0.75, 0.75, 0]), { clip: circ(8, 8, 7) }),
      L(circ(8, 8, 1.25))
    ]
  },
  'bookmark-plus': {
    ...badge(ICONS.bookmark, 'plus', { label: '添加书签' }),
    allow: { overlap: '角标缺口切去丝带右下角一小块，丝带的切边与书身的缺口边重合，不是叠放' }
  },
  sparkle: {
    label: '闪光',
    key: 'square',
    layers: [
      // The badge's sparkle, large and light, with a small blue one at its heart (as star's). The
      // concave sides are flatter than the badge's, so the light body keeps some width at 16px.
      L(sparkleAt(8, 8, 6, 0.75, 6), Bt),
      L(sparkleAt(8, 8, 2.75, 0.5, 2.5))
    ]
  },
  delete: {
    label: '删除键',
    key: 'wide',
    layers: [
      // A light backspace key with circle-x's cross on its square part, 2.5 in from the top,
      // right and bottom edges.
      L(BACKSPACE, Bt),
      L('M7.25 5.75L11.75 10.25', { sw: K }),
      L('M11.75 5.75L7.25 10.25', { sw: K })
    ]
  },
  'star-circle': {
    label: '收藏（圆形）',
    key: 'circle',
    layers: [
      // star's blue star on the status marks' light disc, kept in the central circle of 8 and
      // centred by its outline.
      L(circ(8, 8, 7), Bt),
      L(polygon(starPts(8, 8.38, 3.75, 1.85, 1.058), 0.5))
    ]
  },
  'heart-circle': {
    label: '喜欢（圆形）',
    key: 'circle',
    layers: [
      // heart's outline, set small and blue on a light disc, its box centred a little high so it
      // looks centred (the lobes carry its weight).
      L(circ(8, 8, 7), Bt),
      L(scalePath(ICONS.heart.layers[0].d, 0.56, [8, 8.6], [8, 8.25]))
    ]
  },
  'sliders-vertical': {
    label: '竖向调节',
    key: 'portrait',
    layers: [
      // sliders stood upright: two blue tracks with light knobs in front cutting a gap of W out
      // of them, point-symmetric about the centre.
      L(pill(3.75, 1, K, 14) + pill(10.75, 1, K, 14)),
      L(circ(4.5, 9.5, 2.5), { ...Bt, gap: W }),
      L(circ(11.5, 6.5, 2.5), { ...Bt, gap: W })
    ]
  },
  // The circle arrows: the square arrows' blue arrow on the status marks' light disc.
  'circle-arrow-up': { label: '圆形向上箭头', key: 'circle', layers: [L(circ(8, 8, 7), Bt), L(ARROW_IN.up, { sw: K })] },
  'circle-arrow-down': { label: '圆形向下箭头', key: 'circle', layers: [L(circ(8, 8, 7), Bt), L(ARROW_IN.down, { sw: K })] },
  'circle-arrow-left': { label: '圆形向左箭头', key: 'circle', layers: [L(circ(8, 8, 7), Bt), L(ARROW_IN.left, { sw: K })] },
  'circle-arrow-right': { label: '圆形向右箭头', key: 'circle', layers: [L(circ(8, 8, 7), Bt), L(ARROW_IN.right, { sw: K })] },
  'square-arrow-up-right': {
    label: '方形右上箭头',
    key: 'square',
    layers: [
      // A light box and a blue arrow at 45° to its upper right corner: a K shaft and a right-angled
      // head whose legs run along the grid, 2.5 in from the box's edges.
      L(rr(2, 2, 12, 12, R), Bt),
      L('M5.25 10.75L10.5 5.5M6.25 5.25H10.75V9.75', { sw: K })
    ]
  },
  // The circle chevrons: a blue K chevron on the status marks' light disc, centred by its box.
  'circle-chevron-down': { label: '圆形向下折角', key: 'circle', layers: [L(circ(8, 8, 7), Bt), L('M5 6.5L8 9.5L11 6.5', { sw: K })] },
  'circle-chevron-right': { label: '圆形向右折角', key: 'circle', layers: [L(circ(8, 8, 7), Bt), L('M6.5 5L9.5 8L6.5 11', { sw: K })] },
  expand: {
    label: '展开',
    key: 'square',
    layers: [
      // A light box and two blue arrows from its centre out to opposite corners, each a D shaft
      // and a small right-angled head 2 in from the box's edges (as maximize's corner marks).
      L(rr(2, 2, 12, 12, R), Bt),
      L('M8 8L11 5M8.25 4.75H11.25V7.75', { sw: D }),
      L('M8 8L5 11M4.75 8.25V11.25H7.75', { sw: D })
    ]
  },
  'panel-left-close': {
    label: '收起左侧栏',
    key: 'landscape',
    layers: [
      // sidebar's window and blue side panel, with a blue K chevron pointing left centred on the
      // light content area, 2.25 in from the seam and the edges.
      L(rr(1, 2, 14, 12, R3), Bt),
      L(rr(1, 2, 4, 12, [R3, 0, 0, R3]), { gap: W }),
      L('M12 5L9 8L12 11', { sw: K })
    ]
  },
  'panel-right': {
    label: '右侧栏',
    key: 'landscape',
    layers: [
      // sidebar mirrored: a light window with a blue side panel 4 wide along its right edge,
      // whose gap cuts a straight seam 1 wide out of the window running on under it.
      L(rr(1, 2, 14, 12, R3), Bt),
      L(rr(11, 2, 4, 12, [0, R3, R3, 0]), { gap: W })
    ]
  },
  'layout-grid': {
    label: '宫格布局',
    key: 'square',
    layers: [
      // Four light tiles, two by two, a gap of 1 apart; outer corners M and inner corners 1 (as
      // layout-dashboard's cards), so the four keep one rounded outline. The top left tile is
      // blue, drawn over its light tile so the motion can move the highlight round.
      L(GRID4.join(''), Bt),
      L(GRID4[0])
    ]
  },
  'layout-list': {
    label: '列表布局',
    key: 'landscape',
    layers: [
      // Two rows, each a blue square thumbnail and, a gap of 1 to its right, two light text bars
      // a gap of 1 apart, the second shorter. One layer per row of bars, so the motion can lay
      // them out one after another.
      L(rr(1, 2, 5.5, 5.5, [R3, 1, 1, 1]) + rr(1, 8.5, 5.5, 5.5, [1, 1, 1, R3])),
      L(pill(7.5, 2, 7.5, 2.25) + pill(7.5, 5.25, 5, 2.25), Bt),
      L(pill(7.5, 8.5, 7.5, 2.25) + pill(7.5, 11.75, 5, 2.25), Bt)
    ]
  },
  'layout-template': {
    label: '版式模板',
    key: 'square',
    layers: [
      // A page laid out in three blocks a gap of 1 apart: a blue header across the top, a large
      // light block below on the left and a narrow one on the right. Outer corners M, inner 1.
      L(rr(2, 2, 12, 4, [M, M, 1, 1])),
      L(rr(2, 7, 7, 7, [1, 1, 1, M]), Bt),
      L(rr(10, 7, 4, 7, [1, 1, M, 1]), Bt)
    ]
  },
  'app-windows': {
    label: '多窗口',
    key: 'landscape',
    layers: [
      // Two of app-window's windows stacked as copy's sheets: one behind at the top right, one in
      // front at the bottom left cutting a gap of W out of it and covering about a third of it.
      // Each is light with a blue title bar clipped from its own outline.
      L(rr(5, 2, 10, 8, M), Bt),
      L(rr(5, 2, 10, 8, M), { clip: rr(0, 0, 16, 4.5) }),
      L(rr(1, 6, 10, 8, M), { ...Bt, gap: W, part: 'front' }),
      L(rr(1, 6, 10, 8, M), { clip: rr(0, 0, 16, 8.5), part: 'front' })
    ]
  },
  'grid-3x3': {
    label: '九宫格',
    key: 'square',
    layers: [
      // A light board ruled into three by three cells by two blue lines each way, cut by the
      // board so they run flush to its edges. Uprights and cross lines are separate layers, so
      // the motion can rule them one after the other.
      L(rr(2, 2, 12, 12, R), Bt),
      L('M6 0V16M10 0V16', { sw: D, clip: rr(2, 2, 12, 12, R) }),
      L('M0 6H16M0 10H16', { sw: D, clip: rr(2, 2, 12, 12, R) })
    ]
  },
  fullscreen: {
    label: '全屏显示',
    key: 'square',
    layers: [
      // focus's four light corners round a blue screen: the picture about to fill the frame.
      L('M3 6.5V5A2 2 0 0 1 5 3H6.5', { sw: 2, ...Bt }),
      L('M9.5 3H11A2 2 0 0 1 13 5V6.5', { sw: 2, ...Bt }),
      L('M13 9.5V11A2 2 0 0 1 11 13H9.5', { sw: 2, ...Bt }),
      L('M6.5 13H5A2 2 0 0 1 3 11V9.5', { sw: 2, ...Bt }),
      L(rr(5, 5.5, 6, 5, 1))
    ]
  },
  'split-view': {
    label: '分屏',
    key: 'landscape',
    layers: [
      // One window split down the middle (as sidebar): a blue page on the right half, whose gap
      // cuts a straight seam 1 wide out of the light window running on under it, so the divider
      // can be dragged.
      L(rr(1, 2, 14, 12, R3), Bt),
      L(rr(8.5, 2, 6.5, 12, [0, R3, R3, 0]), { gap: W })
    ]
  },
  'bring-to-front': {
    label: '移到最前',
    key: 'square',
    layers: [
      // Two light blocks at opposite corners behind a blue block in the middle, which cuts a gap
      // of W out of both and covers about a third of each.
      L(rr(2, 2, 5.5, 5.5, [M, 1, 1, 1]) + rr(8.5, 8.5, 5.5, 5.5, [1, 1, M, 1]), Bt),
      L(rr(5, 5, 6, 6, r), { gap: W })
    ]
  },
  pin: {
    label: '固定',
    key: 'square',
    layers: [
      // The needle is drawn first, so the head (with a gap of W) covers it when pushed in.
      L(PIN.needle, { sw: K, gap: W }),
      L(PIN.head, { ...Bt, gap: W })
    ]
  },
  cursor: {
    label: '指针',
    key: 'square',
    layers: [
      // A light pointer (two slopes meeting in a point, notched at the back) with a smaller
      // blue one on its face, as star carries a small star.
      L(pointerAt(1.1, 1.1, 1.427), Bt),
      L(pointerAt(4.9, 4.9, 0.55))
    ]
  },
  bomb: {
    label: '炸弹',
    key: 'square',
    layers: [
      // A light ball with a blue cap set on it at the upper right (cutting a gap of W out of
      // it), and a blue fuse curling up from the cap.
      L(circ(7, 9, 5), Bt),
      L(rot(10.71, 5.29, 3.5, 2.5, 45, 0.75), { gap: W, part: 'cap' }),
      L('M11.6 4.4A3 3 0 0 1 13.25 2.75', { sw: D, part: 'cap' })
    ]
  },
  shortcut: {
    label: '快捷方式',
    key: 'square',
    layers: [
      // A light box with the shortcut arrow: a blue K line rising from the lower left and turning
      // right on a quarter arc into a 45° head, 2.25 in from every edge.
      L(rr(2, 2, 12, 12, R), Bt),
      L('M5 11V10.25A3 3 0 0 1 8 7.25H11', { sw: K, part: 'arrow' }),
      L('M8.75 5L11 7.25L8.75 9.5', { sw: K, part: 'arrow' })
    ]
  },
  command: {
    label: '命令键',
    key: 'square',
    layers: [
      // A light key cap with the command sign in blue: a square whose sides run on into four
      // round loops.
      L(rr(2, 2, 12, 12, R), Bt),
      L('M9.08 5.84V10.16A1.08 1.08 0 1 0 10.16 9.08H5.84A1.08 1.08 0 1 0 6.92 10.16V5.84A1.08 1.08 0 1 0 5.84 6.92H10.16A1.08 1.08 0 1 0 9.08 5.84', { sw: D })
    ]
  },
  dock: {
    label: '程序坞',
    key: 'landscape',
    layers: [
      // A light desktop with a blue dock along its bottom, the same distance in from the bottom
      // and both sides, holding three light app tiles a gap of 1 apart and 0.5 in from its edges.
      // One layer per tile, so the motion can magnify the middle one.
      L(rr(1, 2, 14, 12, R3), Bt),
      L(rr(3.125, 8.625, 9.75, 3.25, 1.625)),
      L(rr(3.625, 9.125, 2.25, 2.25, 0.5), Bt),
      L(rr(6.875, 9.125, 2.25, 2.25, 0.5), Bt),
      L(rr(10.125, 9.125, 2.25, 2.25, 0.5), Bt)
    ]
  }
});

// Group D4 of the 2026-11 batch.
// battery-charging's bolt (slopes the bolt needs, GUIDE §1), scaled by k about its middle and
// centred on (cx, cy); its points stay rounded at 0.5.
const BOLT = [[9.25, 3.6], [8.5, 7], [10.5, 7], [5.25, 12.4], [6, 9], [4, 9]];
const bolt = (cx, cy, k) => polygon(BOLT.map(([x, y]) => [f3(cx + (x - 7.25) * k), f3(cy + (y - 8) * k)]), 0.5);
// Scales a path drawn with absolute M, L, H, V, A and Z by k about (ox, oy) and moves it to (cx, cy).
const scaleDevicePath = (d, k, ox, oy, cx, cy) => d.replace(/([MLHVAZ])([^MLHVAZ]*)/g, (_, c, a) => {
  const v = a.trim() ? a.trim().split(/[\s,]+/).map(Number) : [];
  const X = (x) => f3(cx + (x - ox) * k), Y = (y) => f3(cy + (y - oy) * k);
  if (c === 'H') return `H${X(v[0])}`;
  if (c === 'V') return `V${Y(v[0])}`;
  if (c === 'A') return `A${f3(v[0] * k)} ${f3(v[1] * k)} ${v[2]} ${v[3]} ${v[4]} ${X(v[5])} ${Y(v[6])}`;
  return c + v.map((x, i) => (i % 2 ? Y(x) : X(x))).join(' ');
});
// A fan's four blades: a white cross of slits through the hub, out past the rim.
const fanSlits = (cx, cy) => rot(cx, cy, 0.75, 6, 45) + rot(cx, cy, 0.75, 6, -45);
// A guitar leaning at 45° (as the long tools are laid), its body two overlapping circles (the
// lower and upper bouts) on the axis that runs up and to the right from the lower bout's centre.
const GUITAR = (() => {
  const u = [Math.SQRT1_2, -Math.SQRT1_2], v = [Math.SQRT1_2, Math.SQRT1_2];
  const at = (x, y, tt) => [f3(x + tt * u[0]), f3(y + tt * u[1])];
  const [bx, by] = [5.25, 10.75], r1 = 3.25, r2 = 2.25, d = 3.25, up = at(bx, by, d), hole = at(bx, by, 0.75);
  // One outline: the far arcs of both bouts, joined where the two circles cross.
  const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d), h = Math.sqrt(r1 * r1 - a * a);
  const P = (s) => `${f3(bx + a * u[0] + s * h * v[0])} ${f3(by + a * u[1] + s * h * v[1])}`;
  const outline = `M${P(1)}A${r2} ${r2} 0 1 0 ${P(-1)}A${r1} ${r1} 0 1 0 ${P(1)}Z`;
  return { at, up, hole, outline };
})();
Object.assign(ICONS, {
  scanner: {
    label: '扫描仪',
    key: 'landscape',
    layers: [
      // A blue page going into the feed of a light scanner, which cuts a gap of W round itself,
      // and the scan window across the body's front as a blue line, 3 in from its edges.
      L(rr(3.5, 2, 9, 5, [1, 1, 0, 0])),
      L(rr(1, 6, 14, 8, M), { ...Bt, gap: W }),
      L(pill(4, 9.375, 8, D))
    ]
  },
  battery: {
    label: '电池',
    key: 'wide',
    layers: [
      // An empty battery: battery-full's light body a little shorter, and one gap to its right the
      // blue terminal on its centre line.
      L(rr(1, 2.5, 11.5, 11, R), Bt),
      L(pill(13.5, 5.75, 1.5, 4.5))
    ]
  },
  'monitor-check': badge(ICONS.monitor, 'check', { at: [8, 6.25], label: '显示器已连接' }),
  'monitor-play': {
    label: '屏幕播放',
    key: 'landscape',
    layers: [
      // monitor with play's blue triangle (its usual proportions, centred by its centroid) in the
      // middle of the screen.
      ...ICONS.monitor.layers,
      L(polygon([[6.833, 4], [10.333, 6.25], [6.833, 8.5]], 0.75))
    ]
  },
  'smartphone-charging': {
    label: '手机充电',
    key: 'tall',
    layers: [
      // smartphone's light body and home bar, with the bolt in place of the notification card.
      L(rr(3, 1, 10, 14, R), Bt),
      L(bolt(8, 6.6, 0.8)),
      L(pill(6, 11.75, 4, D))
    ]
  },
  projector: {
    label: '投影仪',
    key: 'landscape',
    layers: [
      // A light box on two blue feet, one gap below it, and a large blue lens (its glass white)
      // at the upper right standing over the box's top edge, cutting a gap of W round itself.
      L(rr(1, 5, 14, 7, M), Bt),
      L(rr(2.5, 13, 2.5, 1, 0.5) + rr(11, 13, 2.5, 1, 0.5)),
      L(circ(10.5, 6, 4), { gap: W, cut: [C(circ(10.5, 6, 1.75))] })
    ]
  },
  charger: {
    label: '充电器',
    key: 'portrait',
    layers: [
      // plug's two blue prongs one gap above a deep light brick with the blue bolt on its face,
      // 2 in from its edges.
      L(pill(5.25, 1, 1.5, 2.5) + pill(9.25, 1, 1.5, 2.5)),
      L(rr(2, 4.5, 12, 10.5, R), Bt),
      L(bolt(8, 9.75, 0.74))
    ]
  },
  'wireless-charger': {
    label: '无线充电器',
    key: 'circle',
    layers: [
      // A light round pad with its blue magnet ring and the blue bolt inside it.
      L(circ(8, 8, 7), Bt),
      L(circ(8, 8, 5.25), { sw: D }),
      L(bolt(8, 8, 0.7))
    ]
  },
  'fitness-band': {
    label: '智能手环',
    key: 'tall',
    layers: [
      // watch's blue strap behind a light capsule tracker that cuts a gap of W round itself,
      // with heart's outline in blue on it.
      L(rr(5, 1, 6, 14, 1)),
      L(pill(3, 4, 10, 8), { ...Bt, gap: W }),
      L(scaleDevicePath(ICONS.heart.layers[0].d, 0.32, 8, 8.5, 8, 8.15))
    ]
  },
  'hard-drive-download': {
    label: '下载到硬盘',
    key: 'landscape',
    layers: [
      // download's blue arrow, shorter, pointing down at a light drive one gap below it, which
      // has hard-drive's blue slot and two blue lights along its middle.
      L(polygon([[7.25, 2], [8.75, 2], [8.75, 4], [10.5, 4], [8, 6.91], [5.5, 4], [7.25, 4]], [0.75, 0.75, 0, 0.5, 1, 0.5, 0])),
      L(rr(1, 7.5, 14, 6.5, M), Bt),
      L(pill(3.25, 10.125, 4, D)),
      L(circ(9.75, 10.75, 0.625)),
      L(circ(12, 10.75, 0.625))
    ]
  },
  'monitor-smartphone': {
    label: '电脑和手机',
    key: 'landscape',
    layers: [
      // monitor, narrower, on its blue stand, and in front of its lower right corner
      // tablet-smartphone's blue phone, cutting a gap of W round itself.
      L(rr(1, 2, 11, 8, M), Bt),
      L(body(4.5, 12.5, 4, 1.5, 0.5, [{ x: 5.75, w: 1.5, h: 1.5, c: 0 }])),
      L(rr(9.5, 5, 5.5, 9, r), { gap: W })
    ]
  },
  'wifi-off': {
    ...badge(ICONS.wifi, 'off', { label: '网络断开' }),
    allow: { size: '斜线切下的是内圈信号带的一端，属于整条信号带，不是单独的小标记' }
  },
  'action-camera': {
    label: '运动相机',
    key: 'landscape',
    layers: [
      // A blue shutter button one gap above a light box, a large blue lens ring (its glass white)
      // on the right and a small blue front screen on the left, each 2.25 in from the nearby edges.
      L(rr(3, 2, 3.5, 1.25, 0.5)),
      L(rr(1, 4.25, 14, 9.75, R), Bt),
      L(circ(10, 9.125, 2.625), { cut: [C(circ(10, 9.125, 1.25))] }),
      L(rr(3.25, 6.5, 2.5, 2.5, 0.75))
    ]
  },
  'brick-phone': {
    label: '大哥大',
    key: 'tall',
    layers: [
      // A stubby blue antenna rising from behind a tall light body, which cuts a gap of W round
      // itself; on the body flip-phone's blue screen and a keypad of six blue keys.
      L(pill(9.25, 1, 2, 5)),
      L(rr(3, 4.5, 10, 10.5, R), { ...Bt, gap: W }),
      L(rr(5, 6.5, 6, 2.5, 1)),
      L([5.125, 8, 10.875].map((x) => circ(x, 10.75, 0.625) + circ(x, 12.875, 0.625)).join(''))
    ]
  },
  'graphics-card': {
    label: '显卡',
    key: 'wide',
    layers: [
      // A light card with two blue fans (four blades split by a white cross) and, one gap below
      // it, the blue edge connector, set toward the left as on a real card.
      L(rr(1, 2.5, 14, 8, M), Bt),
      L(circ(5, 6.5, 2.5), { cut: [C(fanSlits(5, 6.5))] }),
      L(circ(11, 6.5, 2.5), { cut: [C(fanSlits(11, 6.5))] }),
      L(rr(3, 11.5, 9, 2, [0, 0, 0.75, 0.75]))
    ]
  },
  'handheld-console': {
    label: '掌上游戏机',
    key: 'wide',
    layers: [
      // One rounded outline cut straight down twice: a light screen in the middle and a blue
      // controller on each side, each with a light thumbstick (the left one high, the right one low).
      L(rr(1, 2.5, 3.5, 11), { clip: rr(1, 2.5, 14, 11, R), cut: [C(circ(2.75, 6, 0.875))] }),
      L(rr(5.5, 2.5, 5, 11), { ...Bt, clip: rr(1, 2.5, 14, 11, R) }),
      L(rr(11.5, 2.5, 3.5, 11), { clip: rr(1, 2.5, 14, 11, R), cut: [C(circ(13.25, 10, 0.875))] })
    ]
  },
  modem: {
    label: '调制解调器',
    key: 'landscape',
    layers: [
      // An up and a down arrow (the allowed 45° heads), one gap above a low light box with a row
      // of four blue status lights. One layer per arrow and per light.
      L(polygon([[5.75, 1.59], [7.5, 3.5], [6.5, 3.5], [6.5, 7.5], [5, 7.5], [5, 3.5], [4, 3.5]], [1, 0.5, 0, 0.75, 0.75, 0, 0.5])),
      L(polygon([[9.5, 2], [11, 2], [11, 6], [12, 6], [10.25, 7.91], [8.5, 6], [9.5, 6]], [0.75, 0.75, 0, 0.5, 1, 0.5, 0])),
      L(rr(1, 8.5, 14, 5.5, r), Bt),
      L(circ(3.75, 11.25, 0.75)),
      L(circ(6.583, 11.25, 0.75)),
      L(circ(9.417, 11.25, 0.75)),
      L(circ(12.25, 11.25, 0.75))
    ]
  },
  'printer-3d': {
    label: '3D 打印机',
    key: 'square',
    layers: [
      // A light gantry (two posts under a top bar) standing one gap above a blue bed, a blue
      // print head hanging one gap below the bar and, on the bed, the blue part it is printing.
      L(polygon([[2, 2], [14, 2], [14, 11.5], [12, 11.5], [12, 4], [4, 4], [4, 11.5], [2, 11.5]], [M, M, 1, 1, 0, 0, 1, 1]), Bt),
      L(rr(6, 5, 4, 2, 0.75) + rr(7.25, 6.5, 1.5, 1.5, [0, 0, 0.75, 0.75])),
      L(rr(2, 12.5, 12, 1.5, 0.5), { part: 'bed' }),
      L(rr(5, 9, 6, 3.5, [1, 1, 0, 0]), { part: 'bed' })
    ]
  },
  stylus: {
    label: '触控笔',
    key: 'square',
    layers: [
      // A slim light pen laid at 45° (as pencil) with a round blue nib printed on its tip, and a
      // blue quarter arc round the nib, a gap of 1 out: the tap (as mouse-pointer-click's).
      L('M12.5 3.5L5.75 10.25', { sw: 3, ...Bt, part: 'pen' }),
      L('M12.5 3.5L5.75 10.25', { sw: 3, clip: polygon([[-10, -6.914], [20, 23.086], [-10, 30]]), part: 'pen' }),
      L('M5.75 13.375A3.125 3.125 0 0 1 2.625 10.25', { sw: D })
    ]
  },
  'drawing-tablet': {
    label: '数位板',
    key: 'landscape',
    layers: [
      // A light pad with a column of three blue shortcut keys at its left and a blue wave drawn
      // on its surface (two half circles).
      L(rr(1, 2, 14, 12, R3), Bt),
      L(circ(3.75, 5.5, 0.75) + circ(3.75, 8, 0.75) + circ(3.75, 10.5, 0.75)),
      L('M6 9A1.5 1.5 0 0 1 9 9A1.5 1.5 0 0 0 12 9', { sw: K })
    ]
  },
  'play-pause': {
    label: '播放/暂停',
    key: 'circle',
    layers: [
      // play's disc with a smaller play triangle and, one gap past its tip, pause's two bars,
      // thinner; the three together are centred on the disc.
      L(circ(8, 8, 7), Bt),
      L(polygon([[4, 5.75], [7.5, 8], [4, 10.25]], 0.75)),
      L(rr(8.5, 5.75, D, 4.5, 0.625)),
      L(rr(10.75, 5.75, D, 4.5, 0.625))
    ]
  },
  'repeat-1': {
    label: '单曲循环',
    key: 'square',
    layers: [
      // repeat's loop with a blue 1 in the middle: a short stem and its flag at 45°.
      ...ICONS.repeat.layers,
      L('M7 7.33L8 6.33V9.69', { sw: D })
    ]
  },
  'volume-1': {
    label: '音量低',
    key: 'wide',
    layers: [
      // volume with only the inner wave in blue; the outer two are light (the level not reached),
      // as signal's light bars.
      ICONS.volume.layers[0],
      ICONS.volume.layers[1],
      { ...ICONS.volume.layers[2], ...Bt },
      { ...ICONS.volume.layers[3], ...Bt }
    ]
  },
  'volume-x': {
    label: '静音',
    key: 'wide',
    allow: { keyline: '喇叭口两个尖角倒圆后低于参考线，与音量的喇叭相同；音量靠最外圈声波填满，这里没有声波' },
    layers: [
      // volume's light speaker with a blue cross one gap past the cone's mouth, in place of the
      // waves. One layer per stroke.
      ICONS.volume.layers[0],
      L('M8.5 5.25L14 10.75', { sw: K }),
      L('M14 5.25L8.5 10.75', { sw: K })
    ]
  },
  'music-2': {
    label: '音符',
    key: 'square',
    layers: [
      // One eighth note: a blue stem 1.5 wide (as music's) with a flag 3.5 deep running right
      // from its top to the keyline, one outline with corners r and a square inner joint; a
      // light head over the stem's foot, cutting a gap of W round itself (as music's heads).
      L(polygon([[6.5, 2], [14, 2], [14, 5.5], [8, 5.5], [8, 11], [6.5, 11]], [r, r, r, 0, 0, 0])),
      L(circ(5, 11, 3), { ...Bt, gap: W })
    ]
  },
  'video-library': {
    label: '视频库',
    key: 'square',
    layers: [
      // music-library's two light sleeves with play's blue triangle on the front one in place of
      // the note.
      L(rr(5, 2, 9, 9, M), Bt),
      L(rr(2, 5, 9, 9, M), { ...Bt, gap: W, part: 'front' }),
      L(polygon([[5.467, 7.5], [8.567, 9.5], [5.467, 11.5]], 0.75), { gap: W, part: 'front' })
    ]
  },
  'audio-waveform': {
    label: '声波',
    key: 'wide',
    layers: [
      // A light panel with a blue waveform of five bars of different heights on it, a gap of 1
      // apart, centred. One layer per bar.
      L(rr(1, 2.5, 14, 11, R), Bt),
      L(pill(2.875, 6.5, D, 3)),
      L(pill(5.125, 5, D, 6)),
      L(pill(7.375, 4.5, D, 7)),
      L(pill(9.625, 6, D, 4)),
      L(pill(11.875, 6.5, D, 3))
    ]
  },
  airplay: {
    label: '无线投放',
    key: 'landscape',
    layers: [
      // A light screen and, at its bottom centre, the blue AirPlay triangle pointing up into it,
      // cutting a gap of W round itself. The triangle is the mark itself (GUIDE §1).
      L(rr(1, 2, 14, 9.5, M), Bt),
      L(polygon([[8, 8.25], [11.6, 14], [4.4, 14]], 1), { gap: W })
    ]
  },
  'screen-share': {
    label: '共享屏幕',
    key: 'landscape',
    layers: [
      // monitor with upload's blue arrow, smaller, standing in the middle of the screen, 2 from
      // its top and bottom edges.
      ...ICONS.monitor.layers,
      L(polygon([[8, 3.59], [10.25, 6.25], [8.625, 6.25], [8.625, 8.5], [7.375, 8.5], [7.375, 6.25], [5.75, 6.25]], [1, 0.5, 0, 0.625, 0.625, 0, 0.5]))
    ]
  },
  'square-play': {
    label: '播放（方形）',
    key: 'square',
    layers: [
      // play's triangle on a light rounded square instead of the disc.
      L(rr(2, 2, 12, 12, R), Bt),
      L(polygon([[6.18, 4.5], [11.65, 8], [6.18, 11.5]], 1))
    ]
  },
  'video-off': badge(ICONS.video, 'off', { label: '关闭摄像' }),
  'image-off': badge(ICONS.image, 'off', { label: '无图片' }),
  'image-plus': badge(ICONS.image, 'plus', { drop: [2], label: '添加图片' }),
  camcorder: {
    label: '摄像机',
    key: 'landscape',
    layers: [
      // video's light body and flared blue lens, set lower, with a blue carrying handle one gap
      // above the body.
      L(rr(3, 2, 6, 2, t)),
      L(rr(1, 5, 10, 9, M), Bt),
      L(scaleDevicePath(camLens(3, 6.5), 1, 0, 0, 0, 1.5))
    ]
  },
  guitar: {
    label: '吉他',
    key: 'square',
    layers: [
      // A blue neck and head running up to the right from behind the light body, which cuts a
      // gap of W round itself, and a blue sound hole on the body. The lean is what lets the long
      // neck fit (GUIDE §1, as pencil).
      L(`M${GUITAR.up.join(' ')}L${GUITAR.at(5.25, 10.75, 9).join(' ')}`, { sw: 1.75, part: 'neck' }),
      L(rot(...GUITAR.at(5.25, 10.75, 9.9), 2.75, 3, 45, 0.75), { part: 'neck' }),
      L(GUITAR.outline, { ...Bt, gap: W }),
      L(circ(...GUITAR.hole, 1.25))
    ]
  },
  earbuds: {
    label: '无线耳机',
    key: 'live',
    layers: [
      // Two earbuds facing each other: a light round head over a blue stem that hangs from its
      // inner side, the head cutting a gap of W round itself. One layer per part.
      L(pill(5, 6.5, 2, 8.5)),
      L(pill(9, 6.5, 2, 8.5)),
      L(circ(4.25, 4.25, 3.25), { ...Bt, gap: W }),
      L(circ(11.75, 4.25, 3.25), { ...Bt, gap: W })
    ]
  },
  'photo-frame': {
    label: '相框',
    key: 'landscape',
    layers: [
      // A thick light frame and, a gap of 1 inside it, a blue photo with a light hill rising from
      // its bottom edge (clipped to it, as image's hill).
      L(rr(1, 2, 14, 12, R3), { ...Bt, cut: [C(rr(3, 4, 10, 8, 1))] }),
      L(rr(4, 5, 8, 6, 1)),
      L(circ(7, 13.5, 4.5), { ...Bt, clip: rr(4, 5, 8, 6, 1) })
    ]
  },
  'mic-vocal': {
    label: '手持麦克风',
    key: 'square',
    layers: [
      // A handheld microphone at 45° (as pencil): a thick blue handle running down to the left
      // from behind a light ball head, which cuts a gap of W round itself, and a blue band across
      // the head where it meets the handle.
      L('M10.25 5.75L3.5 12.5', { sw: 3 }),
      L(circ(10.25, 5.75, 3.75), { ...Bt, gap: W, part: 'head' }),
      L(rot(8.659, 7.341, 7.5, 1.25, -45), { clip: circ(10.25, 5.75, 3.75), part: 'head' })
    ]
  },
});

// Group D5 of the 2026-11 batch.
// A coin's light face, shared by coins and the currency icons.
const COIN = circ(8, 8, 7);
// A price tag as tag's, h tall with its point at (x, y + h / 2): the slopes run 3.75 across.
const TAG = (x, y, w, h) => polygon([[x, y + h / 2], [x + 3.75, y], [x + w, y], [x + w, y + h], [x + 3.75, y + h]], [1.5, 1.5, M, M, 1.5]);
// The percent sign: two dots at the ends of a 45° stroke from the upper right to the lower left.
const PCT_DOTS = (a, b, rad) => circ(a, a, rad) + circ(b, b, rad);
// calendar's body and posts, for the calendar variants drawn here.
const CAL = L(rr(2, 3.5, 12, 10.5, R), Bt);
const CAL_POSTS = L(pill(4.875, 2, D, 3) + pill(9.875, 2, D, 3), { gap: W });
// stopwatch's and timer's light face, with a crown one gap above it.
const WATCH_FACE = circ(8, 9, 6);
const CROWN = rr(6, 1, 4, 1, 0.5);
// metronome's case: narrow at the top, wide at the foot (the slopes are how a metronome is known).
const METRO = polygon([[5.75, 3.5], [10.25, 3.5], [14.3, 15], [1.7, 15]], [1, 1, 1, 1]);
// The bolt of zap: a zigzag whose two points and two side corners need slopes. Its points sit
// past the keyline, so once rounded they land on it.
const D5_BOLT = polygon([[8.85, -0.42], [8.1, 6.6], [13.45, 6.6], [7.15, 16.42], [7.9, 9.4], [2.55, 9.4]], [0.5, 0.5, 0.5, 0.5, 0.5, 0.5]);
// bee: its body, a capsule standing upright.
const D5_BEE = pill(5, 5, 6, 10);
// The six arms of a snowflake, each with a V of two short branches pointing outwards, as strokes.
const FLAKE = [90, 30, -30, -90, -150, 150].map((deg) => {
  const u = (a, d) => [f3(8 + d * Math.cos((a * Math.PI) / 180)), f3(8 - d * Math.sin((a * Math.PI) / 180))];
  const p = u(deg, 3.5), q = (s) => { const v = u(deg + s * 50, 1.9); return [f3(p[0] + v[0] - 8), f3(p[1] + v[1] - 8)]; };
  return `M8 8L${u(deg, 6).join(' ')}M${q(1).join(' ')}L${p.join(' ')}L${q(-1).join(' ')}`;
}).join('');
// Scales a path drawn with absolute M, L, C, A and Z by k about (ox, oy), turns it by deg and
// moves (ox, oy) to (tx, ty). Arcs here are all circular, so only their radii scale.
const xform = (d, k, deg, tx, ty, ox = 8, oy = 8) => {
  const a = (deg * Math.PI) / 180, c = Math.cos(a), sn = Math.sin(a);
  const T = (x, y) => { const u = (x - ox) * k, v = (y - oy) * k; return `${f3(tx + u * c - v * sn)} ${f3(ty + u * sn + v * c)}`; };
  return d.replace(/([MLCAZ])([^MLCAZ]*)/g, (_, cmd, args) => {
    const v = args.trim() ? args.trim().split(/[\s,]+/).map(Number) : [];
    if (cmd === 'Z') return 'Z';
    if (cmd === 'A') return `A${f3(v[0] * k)} ${f3(v[1] * k)} ${v[2]} ${v[3]} ${v[4]} ${T(v[5], v[6])}`;
    const out = [];
    for (let i = 0; i < v.length; i += 2) out.push(T(v[i], v[i + 1]));
    return cmd + out.join(' ');
  });
};
// flame's outline: a round foot (centre (8, 10), radius 5) whose sides run up in straight lines
// to two tongues, a tall one leaning left and a short one at the right, with a dip between them.
// The foot is traced as many short sides, so the whole flame is one outline whose tips and dip
// are rounded by polygon.
const FLAME = (() => {
  const c = [8, 10], rad = 5, T1 = [6.4, 0.25], V = [9.4, 5.1], T2 = [12.9, 2.9];
  // The angle of the point where a line from P touches the circle: s = 1 on the far side going
  // clockwise from P's direction, s = -1 going anticlockwise.
  const touch = (P, s) => {
    const dx = P[0] - c[0], dy = P[1] - c[1], d = Math.hypot(dx, dy), a = Math.atan2(dy, dx), b = Math.acos(rad / d);
    return a + s * b;
  };
  const aR = touch(T2, 1), aL = touch(T1, -1) + 2 * Math.PI;
  const pts = [[...T1, 0.75], [...V, 1], [...T2, 0.6]];
  const n = 40;
  for (let i = 0; i <= n; i++) {
    const a = aR + ((aL - aR) * i) / n;
    pts.push([f3(c[0] + rad * Math.cos(a)), f3(c[1] + rad * Math.sin(a)), 0]);
  }
  return polygon(pts.map(([x, y]) => [x, y]), pts.map((p) => p[2]));
})();
// heart's outline, its tip at (8, 14).
const D5_HEART = 'M8 3.354A4 4 0 0 1 14.695 7.531A12 12 0 0 1 8.511 13.891A1.25 1.25 0 0 1 7.489 13.891A12 12 0 0 1 1.305 7.531A4 4 0 0 1 8 3.354Z';
Object.assign(ICONS, {
  basket: {
    label: '购物篮',
    key: 'landscape',
    layers: [
      // A blue arched handle whose feet stand behind a light basket (the basket cuts a gap of W
      // round itself); the basket's rim is the body clipped in blue, and three blue slats are
      // printed below it.
      L('M4 7.75V6.75A4 4 0 0 1 12 6.75V7.75', { sw: K }),
      L(rr(1, 6, 14, 8, [1, 1, R, R]), { ...Bt, gap: W }),
      L(rr(1, 6, 14, 8, [1, 1, R, R]), { clip: rr(0, 0, 16, 8) }),
      L(pill(4.375, 9.75, D, 2.25) + pill(7.375, 9.75, D, 2.25) + pill(10.375, 9.75, D, 2.25))
    ]
  },
  coins: {
    label: '硬币堆',
    key: 'landscape',
    layers: [
      // Two coins of one size: a blue one behind at the upper left, and a light one in front at
      // the lower right with a blue star, cutting a gap of W out of the one behind and covering
      // about a third of it.
      L(circ(5.75, 6.75, 4.75)),
      L(circ(10.25, 9.25, 4.75), { ...Bt, gap: W }),
      L(polygon(starPts(10.25, 9.53, 2.6, 1.32), 0.5))
    ]
  },
  'piggy-bank': {
    label: '存钱罐',
    key: 'landscape',
    layers: [
      // A light pig seen from the side: a round body with a snout at the right and an ear standing
      // on its back (the ear's slopes make it a pig's), two blue legs one gap below it and a blue
      // coin slot printed on its back.
      L(pill(1, 3.5, 12.5, 7.5) + rr(12.5, 5.5, 2.5, 3.5, [0, 1, 1, 0]) + polygon([[7.75, 4], [10.25, 1.25], [12, 4.75]], [0, 1, 0]), { ...Bt, gap: W }),
      L(rr(3.25, 12, 2.25, 2, [0, 0, 1, 1]) + rr(9, 12, 2.25, 2, [0, 0, 1, 1])),
      L(pill(4.5, 5.5, 3.5, D))
    ]
  },
  invoice: {
    label: '发票',
    key: 'portrait',
    layers: [
      // file's page with its folded corner, two blue lines at the top left, and the total, a
      // shorter blue line, at the lower right.
      L(PAGE, Bt),
      L(PAGE, { clip: rr(10, -1, 6, 6, [0, 0, 0, 1]) }),
      L(pill(5, 5, 3.5, D) + pill(5, 7.625, 6, D)),
      L(pill(7.5, 11, 3.5, D))
    ]
  },
  tags: {
    label: '多个标签',
    key: 'landscape',
    layers: [
      // Two of tag's price tags: a blue one behind at the upper right, and a light one in front at
      // the lower left with a blue eyelet, cutting a gap of W out of the one behind.
      L(TAG(3.5, 2, 11.5, 8.5)),
      L(TAG(0.5, 5.5, 11.5, 8.5), { ...Bt, gap: W }),
      L(circ(5.25, 9.75, 1.25))
    ]
  },
  'badge-percent': {
    label: '折扣',
    key: 'circle',
    layers: [
      // badge-verified's light rosette with a blue percent sign: two dots and a 45° stroke (the
      // sign is known by its slash).
      L(ROSETTE, Bt),
      L(PCT_DOTS(6, 10, 1)),
      L('M10.25 5.75L5.75 10.25', { sw: D })
    ]
  },
  barcode: {
    label: '条形码',
    key: 'wide',
    layers: [
      // A light label with four blue bars of two widths, 2.5 in from every edge, one gap apart.
      L(rr(1, 2.5, 14, 11, R), Bt),
      L(rr(3.5, 5, 1.5, 6) + rr(6, 5, D, 6) + rr(8.25, 5, 2, 6) + rr(11.25, 5, D, 6))
    ]
  },
  'currency-dollar': {
    label: '美元',
    key: 'circle',
    layers: [
      // The light coin face with a blue dollar sign in the D line, inside the central 8: an S of
      // two three-quarter arcs and an upright stroke through it.
      L(COIN, Bt),
      L('M8 4.25V11.75', { sw: D }),
      L('M9.714 6.5A1.5 1.5 0 1 0 8 8A1.5 1.5 0 1 1 6.286 9.5', { sw: D })
    ]
  },
  'currency-yuan': {
    label: '人民币',
    key: 'circle',
    layers: [
      // The light coin face with a blue yuan sign in the D line: two arms that slope in to meet
      // at the upper bar (the sign is known by them), an upright stroke below, and two cross bars
      // with a gap of 1 between them.
      L(COIN, Bt),
      L('M5.75 4.5L8 7.75L10.25 4.5M8 7.75V11.75', { sw: D }),
      L('M6 8.25H10M6 10.5H10', { sw: D })
    ]
  },
  banknotes: {
    label: '一叠纸币',
    key: 'landscape',
    layers: [
      // Two notes: a blue one behind at the upper right, and in front at the lower left banknote's
      // light note with its blue round mark and two dots, cutting a gap of W out of the one behind.
      L(rr(3, 2, 12, 8.5, M)),
      L(rr(1, 5.5, 12, 8.5, M), { ...Bt, gap: W }),
      L(circ(7, 9.75, 2)),
      L(circ(3.75, 9.75, 0.75) + circ(10.25, 9.75, 0.75))
    ]
  },
  percent: {
    label: '百分比',
    key: 'circle',
    layers: [
      // hash's light disc with a blue percent sign: two dots and a 45° D stroke (the sign is known
      // by its slash), kept inside the central 8. One layer per dot.
      L(COIN, Bt),
      L(circ(5.5, 5.5, 1.25)),
      L(circ(10.5, 10.5, 1.25)),
      L('M10.75 5.25L5.25 10.75', { sw: D })
    ]
  },
  'qr-code': {
    label: '二维码',
    key: 'square',
    layers: [
      // A light card with a blue code 2 in from its edges: three finder squares, each with a white
      // centre, one gap apart, and three small modules in the fourth corner.
      L(rr(2, 2, 12, 12, R), Bt),
      L(rr(4, 4, 3.5, 3.5, 1), { cut: [C(rr(5.125, 5.125, 1.25, 1.25, 0.25))] }),
      L(rr(8.5, 4, 3.5, 3.5, 1), { cut: [C(rr(9.625, 5.125, 1.25, 1.25, 0.25))] }),
      L(rr(4, 8.5, 3.5, 3.5, 1), { cut: [C(rr(5.125, 9.625, 1.25, 1.25, 0.25))] }),
      L(rr(8.5, 8.5, D, D, 0.25) + rr(10.75, 8.5, D, D, 0.25) + rr(10.75, 10.75, D, D, 0.25))
    ]
  },
  scale: {
    label: '天平',
    key: 'square',
    layers: [
      // A light balance: a beam across the top of a post on a base, one element. From each end of
      // the beam hangs a blue pan (a bowl, flat on top) on two cords that meet one gap below the
      // beam (the slopes of the cords are how a balance's pans are known); cords and bowl are one
      // element.
      L(pill(2, 2, 12, 2), { ...Bt, part: 'stand' }),
      L(rr(7, 4, 2, 8) + pill(4, 12, 8, 2), { ...Bt, part: 'stand' }),
      L('M3.25 8.5L4 5.625M4 5.625L4.75 8.5', { sw: D, part: 'left' }),
      L(rr(2, 8.75, 4, 2, [0, 0, 2, 2]), { part: 'left' }),
      L('M11.25 8.5L12 5.625M12 5.625L12.75 8.5', { sw: D, part: 'right' }),
      L(rr(10, 8.75, 4, 2, [0, 0, 2, 2]), { part: 'right' })
    ],
    allow: { spacing: '吊绳和秤盘是同一个元素，秤盘离立柱正好 1；吊绳向上收拢到挂点，离立柱更远' }
  },
  handbag: {
    label: '手提包',
    key: 'landscape',
    layers: [
      // A blue handle arching over a light bag (the bag cuts a gap of W round itself); the flap is
      // the top of the bag clipped in blue by a circle, round at the bottom, as mail's.
      L('M5 7.25V5.5A3 3 0 0 1 11 5.5V7.25', { sw: K }),
      L(rr(1, 6, 14, 8, R), { ...Bt, gap: W }),
      L(rr(1, 6, 14, 8, R), { clip: circ(8, 2.5, 7) })
    ]
  },
  'calendar-days': {
    label: '月历',
    key: 'square',
    layers: [
      // calendar with a month of days: four columns of blue dots in three rows, and today a blue
      // rounded square in place of one dot.
      CAL,
      L([4.625, 6.875, 9.125, 11.375].flatMap((x) => [7, 9.25, 11.5].map((y) => (x === 6.875 && y === 9.25 ? '' : circ(x, y, 0.625)))).join('')),
      L(rr(5.875, 8.25, 2, 2, 0.75)),
      CAL_POSTS
    ]
  },
  wristwatch: {
    label: '腕表',
    key: 'tall',
    layers: [
      // watch's blue strap behind a round light face that cuts a gap of W round itself, and on the
      // face clock's two blue hands, 2 clear of the rim.
      L(rr(5, 1, 6, 14, 1)),
      L(circ(8, 8, 5), { ...Bt, gap: W }),
      L('M8 5.75V8', { sw: K }),
      L('M8 8H10.25', { sw: K })
    ]
  },
  stopwatch: {
    label: '秒表',
    key: 'portrait',
    layers: [
      // A round light face with a blue crown one gap above it, and one blue hand pointing up to the
      // right (an upright hand under the crown would read as an upside-down info mark).
      L(CROWN),
      L(WATCH_FACE, Bt),
      L('M8 9L10.25 6.75', { sw: K })
    ]
  },
  timer: {
    label: '计时器',
    key: 'portrait',
    layers: [
      // stopwatch's face and crown; the time left is a blue wedge from twelve round to three,
      // clipped from a disc on the face.
      L(CROWN),
      L(WATCH_FACE, Bt),
      L(circ(8, 9, 3.5), { clip: rr(8, 0, 8, 9) })
    ]
  },
  metronome: {
    label: '节拍器',
    key: 'portrait',
    layers: [
      // A light case that narrows to the top; its foot is the case clipped in blue. A blue arm
      // swings from a pivot above the foot and stands out of the top of the case, a weight on it;
      // arm and weight cut a gap of W round themselves.
      L(METRO, Bt),
      L(METRO, { clip: rr(0, 12.5, 16, 4) }),
      L('M8 11L9.75 1.75', { sw: K, gap: W, part: 'arm' }),
      L(rot(9.1, 5.2, 2.5, 2.5, 10.7, 0.75), { gap: W, part: 'arm' })
    ]
  },
  // On a round face the corner notch ends in two points on the rim; the nearer one sits 0.7 from
  // the check's upper arm.
  'clock-check': { ...badge(ICONS.clock, 'check', { label: '准时' }), allow: { spacing: '圆形表盘上的角标缺口与表盘外缘交成尖端，尖端离对勾上端 0.7，与其他角标的缺口一致' } },
  // The notch reaches both hands, so they are left out (GUIDE 12); the two bells still say alarm.
  'alarm-clock-check': badge(ICONS['alarm-clock'], 'check', { drop: [2, 3], label: '闹钟已设定' }),
  'calendar-x': badge(ICONS.calendar, 'x', { at: [8, 9.75], drop: [1], label: '取消日程' }),
  'calendar-plus': badge(ICONS.calendar, 'plus', { at: [8, 9.75], drop: [1], label: '添加日程' }),
  'calendar-clock': {
    label: '日程时间',
    key: 'square',
    layers: [
      // calendar with a light clock face in front of its lower right, cutting a gap of W out of it;
      // the clock's blue hands are one stroke from its centre.
      CAL,
      CAL_POSTS,
      L(circ(10.75, 10.75, 3.25), { ...Bt, gap: W }),
      L('M10.75 9.25V10.75H12', { sw: D })
    ],
    allow: { inset: '两根指针从小表盘的中心画出，按时钟的画法不居中' }
  },
  'calendar-range': {
    label: '日期范围',
    key: 'square',
    layers: [
      // calendar's face with one row of blue dots, and below it the range: a blue capsule running
      // from the first day to the last.
      CAL,
      L([5.25, 8, 10.75].map((x) => circ(x, 8.5, 0.625)).join('')),
      L(pill(4, 10, 8, 2)),
      CAL_POSTS
    ]
  },
  'cloud-sun': {
    label: '天气',
    key: 'landscape',
    layers: [
      // sun behind cloud: a blue disc with sun's blue dots round it, one gap out, at the upper
      // right; the light cloud in front covers its lower left and the dots there.
      L(circ(10.75, 6.25, 2)),
      L([0, 45, 90, 135, -45].map((a) => circ(f3(10.75 + 3.625 * Math.cos((a * Math.PI) / 180)), f3(6.25 - 3.625 * Math.sin((a * Math.PI) / 180)), 0.65)).join('')),
      L(pill(1, 8.5, 11.5, 5.5) + circ(6.25, 8.5, 3.5), { ...Bt, gap: W })
    ]
  },
  thermometer: {
    label: '温度计',
    key: 'tall',
    layers: [
      // A light glass tube on a round bulb in one outline, with blue mercury filling the bulb and
      // rising up the tube, 1.25 in from the glass; three blue ticks one gap to the right of the
      // tube.
      L('M4.5 3A2 2 0 0 1 8.5 3V8.628A3.5 3.5 0 1 1 4.5 8.628Z', Bt),
      L('M5.75 5.75A0.75 0.75 0 0 1 7.25 5.75V9.379A2.25 2.25 0 1 1 5.75 9.379Z'),
      L(pill(9.5, 2.25, 3.5, D) + pill(9.5, 4.625, 3.5, D) + pill(9.5, 7, 3.5, D))
    ]
  },
  zap: {
    label: '闪电',
    key: 'tall',
    layers: [
      // A light bolt whose lower half is the bolt clipped in blue.
      L(D5_BOLT, Bt),
      L(D5_BOLT, { clip: rr(0, 8, 16, 9) })
    ]
  },
  snowflake: {
    label: '雪花',
    key: 'circle',
    layers: [
      // Six light arms, each with a V of two branches near its end (strokes 2, as light strokes
      // are), and a blue hexagonal hub where they meet, cutting a gap of W round itself.
      L(FLAKE, { ...Bt, sw: 2 }),
      L(polygon([0, 60, 120, 180, 240, 300].map((a) => [f3(8 + 2 * Math.cos((a * Math.PI) / 180)), f3(8 + 2 * Math.sin((a * Math.PI) / 180))]), 0.5), { gap: W })
    ],
    allow: { keyline: '六条臂互成 60°，上下两臂到达参考线时，斜向的臂左右只能到 1.8' }
  },
  wind: {
    label: '风',
    key: 'wide',
    layers: [
      // Three gusts: a light one that curls up at its end, a long blue one that curls up past it,
      // and a short light one; light strokes 2, the blue K, one gap apart.
      L('M2 7H7.5A1.75 1.75 0 1 0 5.75 5.25', { ...Bt, sw: 2 }),
      L('M1.75 9.75H12.75A1.5 1.5 0 1 0 11.25 8.25', { sw: K }),
      L('M2 12.5H9', { ...Bt, sw: 2 })
    ]
  },
  tornado: {
    label: '龙卷风',
    key: 'landscape',
    layers: [
      // A funnel of five bands one gap apart, each narrower than the one above, drifting right and
      // then back left as the tail bends: the three upper bands light, the two lower blue.
      L(pill(1, 2, 14, 1.6) + pill(3, 4.6, 11, 1.6) + pill(5.5, 7.2, 8, 1.6), Bt),
      L(pill(6, 9.8, 5.5, 1.6)),
      L(pill(4.5, 12.4, 3, 1.6))
    ]
  },
  'cloud-sun-rain': {
    label: '阵雨',
    key: 'landscape',
    layers: [
      // A blue sun behind a light cloud at its upper right, the cloud covering its lower left, and
      // three blue drops one gap below the cloud, as cloud-rain's.
      L(circ(12, 5, 3)),
      L(pill(1, 5.5, 12, 4.5) + circ(6, 5.5, 3), { ...Bt, gap: W }),
      L(pill(3.375, 11, D, 3)),
      L(pill(6.875, 11, D, 3)),
      L(pill(10.375, 11, D, 3))
    ]
  },
  droplets: {
    label: '湿度',
    key: 'square',
    layers: [
      // Two drops: a small blue one behind at the upper right, and droplet's light drop in front at
      // the lower left with its blue glint, cutting a gap of W out of the one behind.
      L(shiftPath(dropPath(7.5, 2.5, 1.2, 0.6), 3.5, 0)),
      L(shiftPath(dropPath(9.75, 4.25, 1.0, 0.75), -1.75, 0), { ...Bt, gap: W }),
      L('M4.25 9.75A2 2 0 0 0 6.25 11.75', { sw: D })
    ]
  },
  snowman: {
    label: '雪人',
    key: 'tall',
    layers: [
      // A blue top hat (crown and brim, one element) one gap above a light snowman of two balls in
      // one outline; two blue twig arms reach up and out from behind the body, which cuts a gap of
      // W round itself.
      L(rr(6, 1, 4, 2.5, [0.75, 0.75, 0, 0]) + pill(4.5, 2.75, 7, 1.25)),
      L('M6.25 9.75L3.75 7.75', { sw: K }),
      L('M9.75 9.75L12.25 7.75', { sw: K }),
      L(circ(8, 7.25, 2.25) + circ(8, 11.75, 3.25), { ...Bt, gap: W })
    ]
  },
  flame: {
    label: '火焰',
    key: 'tall',
    layers: [
      // A light flame of two tongues in one outline (the points are what make it a flame), and a
      // blue core: a drop round the same centre as the flame's round foot, 2.5 in from its edge.
      L(FLAME, Bt),
      L(dropPath(10, 2.5, 6.25, 0.5))
    ]
  },
  cat: {
    label: '猫',
    key: 'square',
    layers: [
      // A light head, wider than tall, with two pointed ears (the ears need their slopes), and two
      // blue upright eyes.
      L(rr(2, 4.5, 12, 9.5, [4, 4, 4.75, 4.75]) + polygon([[2.2, 7], [2.45, 1.45], [7.25, 4.75]], [0, 0.75, 0]) + polygon([[8.75, 4.75], [13.55, 1.45], [13.8, 7]], [0, 0.75, 0]), Bt),
      L(pill(5.375, 8, D, 2.75) + pill(9.375, 8, D, 2.75))
    ]
  },
  dog: {
    label: '狗',
    key: 'square',
    layers: [
      // A light head with two blue floppy ears hanging over its sides and splaying out at the
      // bottom, cutting a gap of W out of it; two blue eyes and a blue nose.
      L(rr(3.5, 2, 9, 12, [4.5, 4.5, 4, 4]), Bt),
      L(rot(4, 6, 3.25, 7, 15, 1.625) + rot(12, 6, 3.25, 7, -15, 1.625), { gap: W }),
      L(circ(6.875, 7.5, 0.625) + circ(9.125, 7.5, 0.625)),
      L(rr(6.75, 10, 2.5, 1.75, 0.875))
    ]
  },
  fish: {
    label: '鱼',
    key: 'wide',
    layers: [
      // A light body of two arcs meeting in rounded points, facing left, with a blue eye; behind
      // its rear point a blue tail (two slopes and a straight end), which the body cuts a gap of
      // W out of.
      L(polygon([[9.5, 8], [15, 0.55], [15, 15.45]], [0.5, 1, 1])),
      L(lens(6.75, 8, 11.5, 8.5, 1, 0), { ...Bt, gap: W }),
      L(circ(4.5, 7.5, 1.125))
    ]
  },
  butterfly: {
    label: '蝴蝶',
    key: 'square',
    layers: [
      // A blue body between two light wings, one gap from each; each wing is a large round upper
      // lobe and a smaller lower one, cut straight along the side next to the body.
      L(pill(7.25, 3, 1.5, 10)),
      L(circ(5.25, 5.25, 3.25) + circ(5.25, 11.25, 2.75), { ...Bt, clip: rr(0, 0, 6.25, 16) }),
      L(circ(10.75, 5.25, 3.25) + circ(10.75, 11.25, 2.75), { ...Bt, clip: rr(9.75, 0, 7, 16) })
    ]
  },
  'flower-tulip': {
    label: '郁金香',
    key: 'portrait',
    layers: [
      // A light tulip head, round at the bottom with three pointed petal tips at the top (the
      // points need slopes), one gap above a blue stem with a blue leaf to each side of its foot.
      L(polygon([[3.5, 1.4], [6, 3.75], [8, 0.4], [10, 3.75], [12.5, 1.4], [12.5, 6.5], [12.5, 10], [3.5, 10]], [0.75, 0, 0.75, 0, 0.75, 0, 4, 4]), Bt),
      L('M8 11.75V14.25', { sw: K }),
      L(lens(4.4, 12.9, 5, 2.5, 0.5, 20) + lens(11.6, 12.9, 5, 2.5, 0.5, -20))
    ]
  },
  clover: {
    label: '四叶草',
    key: 'circle',
    layers: [
      // Four of heart's light leaves, their tips towards the centre, and behind them a blue stem
      // running out at 45° between the two lower right leaves, which cut a gap of W out of it.
      L('M9.5 9.5L14.25 14.25', { sw: K }),
      L([0, 90, 180, 270].map((deg) => xform(D5_HEART, 0.48, deg, 8 + 1.25 * Math.sin((deg * Math.PI) / 180), 8 - 1.25 * Math.cos((deg * Math.PI) / 180), 8, 14)).join(''), { ...Bt, gap: W })
    ]
  },
  trees: {
    label: '树林',
    key: 'landscape',
    layers: [
      // Two light trees side by side: tree-pine's pointed tiers, narrower, at the left, and tree's
      // round crown at the right; each one gap above a blue trunk.
      L(polygon([[4.5, 0.85], [7.1, 5.25], [6.3, 5.25], [7.9, 10.5], [0.6, 10.5], [2.7, 5.25], [1.9, 5.25]], [1, 0.5, 0, 1, 1, 0, 0.5]), Bt),
      L(rr(3.6, 11.5, 1.5, 2.5, [S, S, 0.75, 0.75])),
      L(circ(11.5, 7, 3.5), Bt),
      L(rr(10.75, 11.5, 1.5, 2.5, [S, S, 0.75, 0.75]))
    ]
  },
  rabbit: {
    label: '兔子',
    key: 'tall',
    layers: [
      // A light round head with two blue dot eyes, and one gap above it two long blue ears
      // standing straight up, nearly as tall as the head (long round ears are what tell a rabbit
      // from a cat). One layer per ear, so each can move about its foot.
      L(rr(3, 8, 10, 7, 3.5), Bt),
      L(pill(4.5, 1, 2.5, 6)),
      L(pill(9, 1, 2.5, 6)),
      L(circ(6, 11, 0.875) + circ(10, 11, 0.875))
    ]
  },
  // The mark goes on the basket's face, centred on it: a corner notch would take the frame's foot
  // and a wheel. The basket is wider than tall, so the side and the top clearances differ.
  'shopping-cart-plus': { ...badge(ICONS['shopping-cart'], 'plus', { at: [10.167, 6.375], label: '加入购物车' }), allow: { inset: '车筐宽 8、高 6，加号居中放在车筐正面，左右、上下边距各自相等' } },
  'shopping-cart-check': { ...badge(ICONS['shopping-cart'], 'check', { at: [10.167, 6.375], label: '已加入购物车' }), allow: { inset: '车筐宽 8、高 6，对勾居中放在车筐正面，左右、上下边距各自相等' } },
  bee: {
    label: '蜜蜂',
    key: 'portrait',
    layers: [
      // A bee seen from above: two light wings spread level to the sides behind a light body
      // that cuts a gap of W round itself, two blue stripes across the body (the body clipped),
      // and a blue head one gap above it.
      L(pill(2, 4.25, 5.5, 4) + pill(8.5, 4.25, 5.5, 4), Bt),
      L(D5_BEE, { ...Bt, gap: W }),
      L(D5_BEE, { clip: rr(0, 8.5, 16, 1.5) + rr(0, 11, 16, 1.5) }),
      L(circ(8, 2.5, 1.5))
    ]
  }
});
// Variants of icons drawn in this block.
Object.assign(ICONS, {
  // The slash runs through the wedge, so the wedge is left out (GUIDE 12).
  'timer-off': badge(ICONS.timer, 'off', { drop: [2], label: '计时关闭' })
});

// Group D6 of the 2026-11 batch.
// A strip of polygon points laid along a line through (cx, cy) at deg (0 is to the right): each
// [t, s] is t along the line and s across it.
const d6Along = (cx, cy, deg, pts) => {
  const a = (deg * Math.PI) / 180, u = [Math.cos(a), Math.sin(a)], v = [-u[1], u[0]];
  return pts.map(([tt, s]) => [f3(cx + tt * u[0] + s * v[0]), f3(cy + tt * u[1] + s * v[1])]);
};
// school's outline: a wide light block with a 45° gable over its middle third.
const d6School = polygon([[8, 1.38], [11.75, 5.13], [11.75, 6.5], [14, 6.5], [14, 14], [2, 14], [2, 6.5], [4.25, 6.5], [4.25, 5.13]], [1.5, 1, 0, 1.5, M, M, 1.5, 0, 1]);
// A fan's three blades: lenses running out from the hub, 120° apart.
const d6Blades = (cx, cy, len, w) => [-90, 30, 150].map((a) => {
  const rad = (a * Math.PI) / 180, m = 1 + len / 2;
  return lens(f3(cx + m * Math.cos(rad)), f3(cy + m * Math.sin(rad)), len, w, 0.75, a);
}).join('');
// garage's outline: home's.
const d6House = polygon([[8, 1.38], [14, 7.38], [14, 14], [2, 14], [2, 7.38]], [1.5, 1, M, M, 1]);
// door-open's leaf, swung in on its left hinge: the free edge is shorter, so top and bottom slope.
const d6Leaf = polygon([[5.25, 3.25], [9.5, 4.5], [9.5, 14], [5.25, 15]], [0, 0.75, 0.75, 0]);
// Two equal circles side by side, (x1, cy) and (x2, cy), joined into one outline; the dip where
// they meet at the top and at the bottom is rounded by a circle of radius f touching both.
const d6Lobes = (x1, x2, cy, rad, f) => {
  const mx = (x1 + x2) / 2, h = Math.sqrt((rad + f) ** 2 - ((x2 - x1) / 2) ** 2);
  const on = (cx, F) => [cx + ((F[0] - cx) * rad) / (rad + f), cy + ((F[1] - cy) * rad) / (rad + f)];
  const Ft = [mx, cy - h], Fb = [mx, cy + h];
  const p = (pt) => `${f3(pt[0])} ${f3(pt[1])}`;
  const [a, b, c, d] = [on(x1, Ft), on(x2, Ft), on(x2, Fb), on(x1, Fb)];
  return `M${p(a)}${arcTo(Ft, f, a, b, Math.PI / 2)}${arcTo([x2, cy], rad, b, c, 0)}${arcTo(Fb, f, c, d, -Math.PI / 2)}${arcTo([x1, cy], rad, d, a, Math.PI)}Z`;
};
// An egg, after Moss: a half circle of radius a below (8, cy), side arcs of radius 2a up to 45°,
// and a small top arc of radius a(2 - √2).
const d6Egg = (cy, a) => {
  const s = Math.SQRT1_2, rt = a * (2 - Math.SQRT2), p = (x, y) => `${f3(x)} ${f3(y)}`;
  const L1 = [8 - a + 2 * a * (1 - s), cy - 2 * a * s], R1 = [8 + a - 2 * a * (1 - s), cy - 2 * a * s];
  return `M${p(8 - a, cy)}A${f3(2 * a)} ${f3(2 * a)} 0 0 1 ${p(...L1)}A${f3(rt)} ${f3(rt)} 0 0 1 ${p(...R1)}` +
    `A${f3(2 * a)} ${f3(2 * a)} 0 0 1 ${p(8 + a, cy)}A${f3(a)} ${f3(a)} 0 0 1 ${p(8 - a, cy)}Z`;
};
// The lightbulb's glass and screw base.
const d6Glass = 'M5.5 11V10.33A5 5 0 1 1 10.5 10.33V11Z';
// coffee-machine's body: a head along the top with a spout under it, a column down the left and a
// drip tray along the bottom, in one outline.
const d6Espresso = poly([{ x: 2, y: 2, c: M }, { x: 14, y: 2, c: M }, { x: 14, y: 6.5, c: 1 }, { x: 11, y: 6.5, c: 0 }, { x: 11, y: 7.5, c: 0.5 }, { x: 9, y: 7.5, c: 0.5 }, { x: 9, y: 6.5, c: 0 }, { x: 6, y: 6.5, c: 0 },
  { x: 6, y: 12, c: 0 }, { x: 14, y: 12, c: 0.5 }, { x: 14, y: 14, c: 0.5 }, { x: 2, y: 14, c: M }]);
// Two circles on the line x = 8, (8, y1, r1) above (8, y2, r2), joined by their outer tangents
// into one smooth outline: a pear, an avocado.
const d6Pear = (y1, r1, y2, r2) => {
  const sn = (r2 - r1) / (y2 - y1), cs = Math.sqrt(1 - sn * sn), p = (x, y) => `${f3(x)} ${f3(y)}`;
  return `M${p(8 - r1 * cs, y1 - r1 * sn)}A${r1} ${r1} 0 0 1 ${p(8 + r1 * cs, y1 - r1 * sn)}` +
    `L${p(8 + r2 * cs, y2 - r2 * sn)}A${r2} ${r2} 0 1 1 ${p(8 - r2 * cs, y2 - r2 * sn)}Z`;
};
// A map pin: a circle (cx, cy, rad) with two straight sides running down to a point at (cx, tip),
// the point rounded at f (dropPath turned upside down).
const d6Pin = (cx, cy, rad, tip, f) => {
  const d = tip - cy, al = Math.asin(rad / d), b = Math.acos(rad / d), k = f / Math.tan(al);
  const P = (s) => [cx + s * rad * Math.sin(b), cy + rad * Math.cos(b)];
  const Q = (s) => { const [px, py] = P(s), l = Math.hypot(px - cx, py - tip); return [cx + ((px - cx) * k) / l, tip + ((py - tip) * k) / l]; };
  const p = (pt) => `${f3(pt[0])} ${f3(pt[1])}`;
  return `M${p(Q(1))}A${f} ${f} 0 0 1 ${p(Q(-1))}L${p(P(-1))}A${rad} ${rad} 0 1 1 ${p(P(1))}Z`;
};
// location-arrow: navigation's arrow turned 45° to point up and to the right, scaled by k and
// centred on (8, 8). Its points: tip, right foot, notch, left foot.
const d6Loc = (() => {
  const k = 0.56, a = Math.PI / 4, pts = [[0, -8.5], [5.8, 8.2], [0, 4.25], [-5.8, 8.2]];
  return pts.map(([x, y]) => [f3(8 + 1.95 * k + k * (x * Math.cos(a) - y * Math.sin(a))), f3(8 - 1.95 * k + k * (x * Math.sin(a) + y * Math.cos(a)))]);
})();
// A ticket with its stub: the stub cut straight off the body; the notches are half circles.
const d6Pass = rr(1, 2.5, 14, 11, R);
// plane's top view turned by deg (clockwise from nose up) and scaled by k about its centre, then
// centred on (cx, cy): the light outline, and the region that clips its wings in blue (the tail
// stays light: at this size its halves are too small to stand alone).
const d6Plane = (cx, cy, deg, k) => {
  const a = (deg * Math.PI) / 180, m = (x, y) => [f3(cx + k * ((x - 8) * Math.cos(a) - (y - 8) * Math.sin(a))), f3(cy + k * ((x - 8) * Math.sin(a) + (y - 8) * Math.cos(a)))];
  const shape = (pts, c) => polygon(pts.map(([x, y]) => m(x, y)), c);
  const body = shape([[6.75, 2], [9.25, 2], [9.25, 14], [6.75, 14]], 1.25 * k) +
    shape([[2, 8.25], [8, 4.5], [14, 8.25], [14, 11.25], [8, 9], [2, 11.25]], [0.75, 0, 0.75, 0.75, 0, 0.75]) +
    shape([[4.5, 12.25], [8, 10.5], [11.5, 12.25], [11.5, 14], [8, 12.5], [4.5, 14]], [0.5, 0, 0.5, 0.5, 0, 0.5]);
  const wings = shape([[-10, -10], [6.75, -10], [6.75, 10.5], [-10, 10.5]]) + shape([[9.25, -10], [26, -10], [26, 10.5], [9.25, 10.5]]);
  return { body, wings };
};
const d6Up = d6Plane(8, 6.25, 60, 0.85), d6Down = d6Plane(8, 7.25, 120, 0.85);
// The two flames of campfire: a light flame (a drop) with a blue tongue inside.
const d6Flame = dropPath(6.5, 3, 1.55, 0.75);
// van's body: a cargo box whose front slopes down to a short bonnet (the slope tells it from
// camper-van and truck).
const d6Van = polygon([[1, 2.5], [9.5, 2.5], [13, 6.5], [15, 7], [15, 11.5], [1, 11.5]], [M, 1, 1, 1, r, r]);
// construction's board.
const d6Board = rr(1, 2, 14, 6, r);
Object.assign(ICONS, {
  school: {
    label: '学校',
    key: 'square',
    allow: { inset: '时钟的指针从圆心画出，不是居中的嵌入部件' },
    layers: [
      // A wide light schoolhouse with a 45° gable over its middle (home's roof), a blue clock with
      // light hands in the gable, a blue window on each wing and a blue door standing on the
      // bottom edge below the clock.
      L(d6School, Bt),
      L(circ(8, 5.75, 2)),
      L('M8 4.5V5.75H9', { sw: 1, ...Bt }),
      L(rr(3.75, 9, 1.5, 2.5, 0.5) + rr(10.75, 9, 1.5, 2.5, 0.5)),
      L(rr(6.75, 10.5, 2.5, 3.5, [1.25, 1.25, 0, 0]))
    ]
  },
  fan: {
    label: '风扇',
    key: 'portrait',
    layers: [
      // A desk fan from the front: a blue stem behind a light round cage (which cuts a gap of W
      // round itself), three blue blades on the cage, and a blue foot.
      L(rr(7.25, 9, 1.5, 5)),
      L(circ(8, 6.75, 5.75), { ...Bt, gap: W }),
      L(d6Blades(8, 6.75, 2.75, 2.25) + circ(8, 6.75, 1.25)),
      L(rr(2, 13.5, 12, 1.5, [0.75, 0.75, 0.5, 0.5]))
    ]
  },

  socket: {
    label: '插座',
    key: 'square',
    layers: [
      // A light wall plate, a round blue recess in the middle, and two light pin slots in it.
      L(rr(2, 2, 12, 12, R), Bt),
      L(circ(8, 8, 4)),
      L(pill(6, 6.125, D, 3.75) + pill(8.75, 6.125, D, 3.75), Bt)
    ]
  },
  shower: {
    label: '淋浴',
    key: 'square',
    layers: [
      // A blue pipe comes out of the wall and turns down into a light shower head (a half disc,
      // cutting a gap of W round itself); three blue streams fall one gap below it.
      L('M2.75 2.75H7A2 2 0 0 1 9 4.75V6', { sw: K }),
      L(rr(4, 5.5, 10, 4.5, [4.5, 4.5, 0.75, 0.75]), { ...Bt, gap: W }),
      L(pill(5.875, 11, D, 3)),
      L(pill(8.375, 11, D, 3)),
      L(pill(10.875, 11, D, 3))
    ]
  },
  'door-open': {
    label: '开门',
    key: 'tall',
    layers: [
      // door's light frame with the dark doorway in blue, standing on the bottom edge, and the
      // light leaf swung in on its left hinge (its free edge shorter, so top and bottom slope),
      // cutting a gap of W round itself.
      L(rr(3, 1, 10, 14, R), Bt),
      L(rr(5.25, 3.25, 5.5, 11.75, [1, 1, 0, 0]), { clip: rr(3, 1, 10, 14, R) }),
      L(d6Leaf, { ...Bt, gap: W })
    ]
  },
  garage: {
    label: '车库',
    key: 'square',
    layers: [
      // home's outline with a wide blue roller door standing on the bottom edge, crossed by two
      // light slats (warehouse's door, under home's steeper roof).
      L(d6House, Bt),
      L(rr(4, 8, 8, 6, [1, 1, 0, 0]), { clip: d6House }),
      L(rr(4, 9.75, 8, D) + rr(4, 12, 8, D), { ...Bt, clip: rr(4, 8, 8, 6, [1, 1, 0, 0]) })
    ]
  },
  'desk-lamp': {
    label: '摇臂台灯',
    key: 'square',
    layers: [
      // A jointed lamp: a blue foot, a blue arm in two straight pieces (its angles are what make
      // it a desk lamp), and a light shade at its end tipped down towards the desk, cutting a gap
      // of W round itself.
      L(rr(2, 12.5, 7, 1.5, [0.75, 0.75, 0.5, 0.5])),
      L('M5.5 11.75L3.75 6.5L8.5 3.5', { sw: K }),
      L(polygon(d6Along(9.25, 3.25, 45, [[-0.5, -1.25], [0.75, -1.25], [4.5, -3.25], [4.5, 3.25], [0.75, 1.25], [-0.5, 1.25]]), [0.5, 0, 0.75, 0.75, 0, 0.5]), { ...Bt, gap: W })
    ]
  },
  'air-conditioner': {
    label: '空调',
    key: 'wide',
    layers: [
      // A light wall unit with a blue vent slot across its middle, and one gap below it three
      // blue streams of air.
      L(rr(1, 2.5, 14, 6.5, M), Bt),
      L(pill(3.5, 5.125, 9, D)),
      L(pill(4.375, 10, D, 3.5)),
      L(pill(7.375, 10, D, 3.5)),
      L(pill(10.375, 10, D, 3.5))
    ]
  },
  armchair: {
    label: '扶手椅',
    key: 'square',
    layers: [
      // sofa drawn for one: a light back and seat cushion between two blue arms, which stand in
      // front of the back and cut a gap of W out of it, one gap from the seat on either side.
      L(rr(3.5, 2, 9, 6.5, M), Bt),
      L(rr(5.5, 9.5, 5, 4.5, r), Bt),
      L(rr(2, 6.5, 2.5, 7.5, 1) + rr(11.5, 6.5, 2.5, 7.5, 1), { gap: W })
    ]
  },
  'bed-double': {
    label: '双人床',
    key: 'landscape',
    layers: [
      // A double bed from its foot: a blue headboard with two blue feet, two light pillows side
      // by side in front of the headboard, and a light mattress one gap below them; pillows and
      // mattress cut a gap of W out of the headboard.
      L(rr(2, 2, 12, 9, [M, M, 0, 0]) + rr(1.5, 13, 2.5, 1, [0, 0, 0.5, 0.5]) + rr(12, 13, 2.5, 1, [0, 0, 0.5, 0.5])),
      L(rr(3.5, 5, 4, 2.25, 1) + rr(8.5, 5, 4, 2.25, 1), { ...Bt, gap: W }),
      L(rr(1, 8.25, 14, 3.75, [S, S, 1, 1]), { ...Bt, gap: W })
    ]
  },
  toilet: {
    label: '马桶',
    key: 'square',
    layers: [
      // A toilet from the side in one light outline: a cistern at the back, the bowl in front
      // rounded down to its foot, and a blue seat one gap above the bowl.
      L(poly([{ x: 2, y: 2, c: 1 }, { x: 6, y: 2, c: 1 }, { x: 6, y: 9, c: 0 }, { x: 14, y: 9, c: 0.5 }, { x: 14, y: 10.5, c: 3 },
        { x: 10.5, y: 12, c: 0 }, { x: 10.5, y: 14, c: 0.5 }, { x: 4.5, y: 14, c: 0.5 }, { x: 4.5, y: 12, c: 0 }, { x: 2, y: 12, c: 1 }]), Bt),
      L(pill(7, 6.5, 7, K))
    ]
  },
  'coffee-machine': {
    label: '咖啡机',
    key: 'square',
    layers: [
      // An espresso machine in one light outline (a head with a spout under it, a column and a
      // drip tray), a blue button on the head, and a blue cup on the tray one gap below the spout.
      L(d6Espresso, Bt),
      L(circ(11.75, 4.25, 1.15)),
      L(rr(7.5, 8.5, 5, 2.5, [0.5, 0.5, 1.25, 1.25]))
    ]
  },
  'hair-dryer': {
    label: '吹风机',
    key: 'landscape',
    layers: [
      // A hair dryer from the side: a light round motor housing with a barrel running forward to
      // the left, a blue fan in the housing, a blue nozzle one gap ahead of the barrel and a blue
      // handle one gap below the housing. The round housing tells it from drill.
      L(circ(11, 6, 4) + rr(3.5, 3.75, 5.5, 4.5, [0.5, 0, 0, 0.5]), Bt),
      L(rr(1, 3.75, 1.5, 4.5, [0.5, 0, 0, 0.5])),
      L(circ(11, 6, 1.5)),
      L(rr(9.5, 11, 3, 3, [S, S, 1.5, 1.5]))
    ]
  },
  'smart-bulb': {
    label: '智能灯泡',
    key: 'tall',
    layers: [
      // lightbulb's glass and base, with a blue wireless signal in the glass: a dot and two arcs
      // a gap of 1 apart.
      L(d6Glass, Bt),
      L(rr(5.5, 12, 5, 1.5, [0, 0, 0.5, 0.5]) + rr(6.25, 13, 3.5, 2, [0, 0, 0.75, 0.75])),
      L(circ(8, 9.25, 1.125)),
      L(`M${f3(8 - 2.75 * Math.sin(0.7))} ${f3(9.25 - 2.75 * Math.cos(0.7))}A2.75 2.75 0 0 1 ${f3(8 + 2.75 * Math.sin(0.7))} ${f3(9.25 - 2.75 * Math.cos(0.7))}`, { sw: D }),
      L(`M${f3(8 - 5 * Math.sin(0.55))} ${f3(9.25 - 5 * Math.cos(0.55))}A5 5 0 0 1 ${f3(8 + 5 * Math.sin(0.55))} ${f3(9.25 - 5 * Math.cos(0.55))}`, { sw: D })
    ]
  },
  apple: {
    label: '苹果',
    key: 'square',
    layers: [
      // An apple: two round lobes in one light outline, the dips between them rounded, a blue
      // stalk behind it (the apple cuts a gap of W) and a blue leaf (two arcs) beside the stalk.
      L('M8 6.25L8.5 2.75', { sw: K }),
      L(d6Lobes(6.25, 9.75, 9.75, 4.25, 0.75), { ...Bt, gap: W }),
      L(lens(11.25, 3.25, 4.25, 2.25, 0.5, -25))
    ]
  },
  'glass-water': {
    label: '水杯',
    key: 'tall',
    layers: [
      // A tumbler narrowing slightly to its foot (the slopes), its lower half the water: the glass
      // clipped in blue.
      L(polygon([[3, 1], [13, 1], [11.75, 15], [4.25, 15]], [1, 1, M, M]), Bt),
      L(polygon([[3, 1], [13, 1], [11.75, 15], [4.25, 15]], [1, 1, M, M]), { clip: rr(0, 7.5, 16, 9) })
    ]
  },
  donut: {
    label: '甜甜圈',
    key: 'circle',
    allow: { inset: '糖粒随意撒在糖霜上，不按边距居中' },
    layers: [
      // A donut from above with a bite out of its upper right: a light ring of dough, blue icing
      // over its middle (a smooth edge: a dripping one read as a gear) stopping short of the
      // hole, and light sprinkles scattered on the icing.
      L(circ(8, 8, 7), { ...Bt, cut: [C(circ(8, 8, 2.25)), C(circ(14.5, 1.5, 3))] }),
      L(circ(8, 8, 5.25), { cut: [C(circ(8, 8, 3)), C(circ(14.5, 1.5, 4))] }),
      L([200, 135, 80, 20].map((a) => rot(f3(8 + 4.125 * Math.cos((a * Math.PI) / 180)), f3(8 + 4.125 * Math.sin((a * Math.PI) / 180)), 1.75, 0.75, a + 90 + (a % 40) - 20, 0.375)).join(''), Bt)
    ]
  },
  carrot: {
    label: '胡萝卜',
    key: 'tall',
    layers: [
      // A light carrot narrowing to its point (the slopes), and three blue leaves (two arcs each)
      // fanning out one gap above it.
      L(polygon([[2.6, 5.5], [13.4, 5.5], [13, 7.5], [8, 16.1], [3, 7.5]], [1.5, 1.5, 2, 1, 2]), Bt),
      L(lens(8, 2.75, 3.5, 2, 0.5, 90) + lens(5.5, 3, 3.75, 1.75, 0.5, 45) + lens(10.5, 3, 3.75, 1.75, 0.5, -45))
    ]
  },
  egg: {
    label: '鸡蛋',
    key: 'tall',
    layers: [
      // A light egg (circular arcs: a half circle below, wide arcs at the sides and a small one on
      // top) sitting in a blue egg cup that stands in front of it and cuts a gap of W.
      L(d6Egg(7.4, 4), Bt),
      L(rr(3, 8.5, 10, 4.25, [1, 1, 4.25, 4.25]) + body(4.5, 13.5, 7, 1.5, [t, t, 0.5, 0.5], [{ x: 7, w: 2, h: 1.5, c: 0 }]), { gap: W })
    ]
  },
  salad: {
    label: '沙拉',
    key: 'landscape',
    layers: [
      // soup's light bowl with two blue leaves (two arcs each) leaning out and a blue cherry
      // tomato between them, standing up behind the rim, which cuts a gap of W.
      L(lens(4, 5.5, 5.5, 2.5, 0.5, -50) + lens(12, 5.5, 5.5, 2.5, 0.5, 50) + circ(8, 4, 1.75)),
      L(rr(1, 7.5, 14, 6.5, [S, S, 6.5, 6.5]), { ...Bt, gap: W })
    ]
  },
  avocado: {
    label: '牛油果',
    key: 'tall',
    layers: [
      // Half an avocado: a small circle over a big one joined by their outer tangents (a pear),
      // light, with the round blue stone in the big end.
      L(d6Pear(4, 3, 10, 5), Bt),
      L(circ(8, 10, 2.5))
    ]
  },
  grape: {
    label: '葡萄',
    key: 'square',
    layers: [
      // A bunch: rows of three, two and one light grapes, each a gap of 1 from its neighbours and
      // each lower row in front of the one above, cutting a gap of W; a blue stalk and a blue
      // leaf (two arcs) on top.
      L('M8 6.25V2.75', { sw: K }),
      L(lens(10.9, 4.55, 4, 2, 0.5, -20)),
      L([3.6, 8, 12.4].map((x) => circ(x, 7.9, 1.7)).join(''), { ...Bt, gap: W }),
      L([5.8, 10.2].map((x) => circ(x, 10.1, 1.7)).join(''), { ...Bt, gap: W }),
      L(circ(8, 12.3, 1.7), { ...Bt, gap: W })
    ]
  },
  strawberry: {
    label: '草莓',
    key: 'square',
    layers: [
      // A light berry with round shoulders narrowing to a rounded point (the slopes), blue seeds in
      // two staggered rows, and a blue leafy cap (two leaves and a stalk) one gap above it.
      L(polygon([[1.6, 6], [14.4, 6], [13.8, 9.25], [8, 14.75], [2.2, 9.25]], [2.5, 2.5, 3, 1.5, 3]), Bt),
      L([[5.75, 8.5], [8, 8.5], [10.25, 8.5], [6.875, 10.75], [9.125, 10.75]].map(([x, y]) => circ(x, y, 0.625)).join('')),
      L(lens(5.5, 3.75, 4.5, 2, 0.5, 15) + lens(10.5, 3.75, 4.5, 2, 0.5, -15) + rr(7.25, 2, 1.5, 3, 0.75))
    ]
  },
  'map-pinned': {
    label: '地图标记',
    key: 'landscape',
    layers: [
      // map's folded outline, all light, with a blue pin standing on it (a circle running down to
      // a point, with a white hole), cutting a gap of W round itself.
      L(MAP, Bt),
      L(d6Pin(8, 5.75, 3.5, 12.9, 0.75), { gap: W, cut: [C(circ(8, 5.75, 1.25))] })
    ]
  },
  'boarding-pass': {
    label: '登机牌',
    key: 'wide',
    layers: [
      // ticket's outline with a blue plane (seen from above, flying right) on the light body and
      // a blue stub cut straight off its right end.
      L(d6Pass, { ...Bt, clip: rr(0, 0, 11, 16) }),
      L(d6Pass, { clip: rr(12, 0, 4, 16) }),
      L(pill(3.25, 7.375, 6, D) + polygon([[5.5, 4.5], [6.75, 4.5], [8.25, 8], [6.75, 11.5], [5.5, 11.5], [6, 8]], [0.5, 0.5, 0, 0.5, 0.5, 0]) +
        polygon([[3.25, 6], [4, 6], [4.75, 8], [4, 10], [3.25, 10], [3.5, 8]], [0.25, 0.25, 0, 0.25, 0.25, 0]))
    ]
  },
  hotel: {
    label: '酒店',
    key: 'square',
    layers: [
      // hospital's building with a blue H sign in place of the cross, and a blue door standing on
      // the bottom edge one gap below it.
      L(rr(2, 2, 12, 12, R), Bt),
      L('M5.75 4.25V8.75M10.25 4.25V8.75M5.75 6.5H10.25', { sw: K }),
      L(rr(6.5, 11, 3, 3, [1.5, 1.5, 0, 0]))
    ]
  },
  'map-pin-plus': badge(ICONS['map-pin'], 'plus', { at: [8, 8], drop: [2], label: '添加位置' }),
  'map-pin-check': badge(ICONS['map-pin'], 'check', { at: [7.9, 8.3], drop: [2], label: '已到达' }),
  'location-arrow': {
    label: '当前位置',
    key: 'circle',
    layers: [
      // navigation's arrow turned 45° to point up and to the right, in blue on a light disc (on its
      // own, the turned arrow reads as send).
      L(circ(8, 8, 7), Bt),
      L(polygon(d6Loc, 0.5))
    ]
  },
  waypoints: {
    label: '途经点',
    key: 'square',
    layers: [
      // route with a stop on the way: its light winding path, start and end, and a blue stop in
      // the middle of the path, cutting a gap of W round itself.
      L('M4 12H10A2 2 0 0 0 10 8H6A2 2 0 0 1 6 4H12', { ...Bt, sw: 2 }),
      L(circ(4, 12, 2), { gap: W, cut: [C(circ(4, 12, 0.75))] }),
      L(circ(8, 8, 1.5), { gap: W }),
      L(circ(12, 4, 2), { gap: W, cut: [C(circ(12, 4, 0.75))] })
    ]
  },
  directions: {
    label: '路线指引',
    key: 'square',
    allow: { inset: '转弯箭头不是方形，按路牌的中心摆放' },
    layers: [
      // A light road sign turned 45° (a diamond), with a blue arrow that goes up, turns right on a
      // quarter arc and ends in a 45° head.
      L(rot(8, 8, 9.4, 9.4, 45, 2), Bt),
      L('M6.55 10.85V8.6A1.75 1.75 0 0 1 8.3 6.85H11.05', { sw: K, part: 'arrow' }),
      L('M9.55 5.35L11.05 6.85L9.55 8.35', { sw: K, part: 'arrow' })
    ]
  },
  bridge: {
    label: '桥',
    key: 'landscape',
    layers: [
      // An arch bridge: a light span with a round arch cut out of it from the ground, and above
      // it, one gap clear, a blue railing of a top rail on three posts.
      L(rr(1, 7.5, 14, 6.5, [1, 1, 0, 0]), { ...Bt, cut: [C('M3.5 16V13A4.5 4.5 0 0 1 12.5 13V16Z')] }),
      L(pill(1, 2, 14, K) + pill(2.25, 2, D, 4.5) + pill(7.375, 2, D, 4.5) + pill(12.5, 2, D, 4.5))
    ]
  },
  tickets: {
    label: '多张票',
    key: 'wide',
    layers: [
      // Two tickets: a blue one behind at the upper right and, covering most of it, a light one
      // with a round notch in each end, cutting a gap of W round itself.
      L(rr(4, 2.5, 11, 7.5, M)),
      L(rr(1, 6, 11, 7.5, M), { ...Bt, gap: W, cut: [C(circ(1, 9.75, 1.25)), C(circ(12, 9.75, 1.25))] })
    ]
  },
  'concierge-bell': {
    label: '前台服务铃',
    key: 'landscape',
    layers: [
      // A front-desk bell: a light dome on a blue base one gap below it, and on top the blue
      // plunger (a flat button on a short stem) whose stem the dome covers, cutting a gap of W.
      L(pill(5.75, 2, 4.5, 1.5) + rr(7.25, 2.5, 1.5, 3.5)),
      L(rr(2.5, 5.5, 11, 5.5, [5.5, 5.5, 0.5, 0.5]), { ...Bt, gap: W }),
      L(pill(1, 12, 14, 2))
    ]
  },
  campfire: {
    label: '篝火',
    key: 'square',
    layers: [
      // Two blue logs crossed at the bottom (slopes: the cross is what makes it a campfire), the
      // front one cutting a gap of W out of the other, and one gap above them a light flame (a
      // drop) with a blue tongue in it.
      L(rot(8, 11.5, 12.5, 1.5, -17, 0.75)),
      L(rot(8, 11.5, 12.5, 1.5, 17, 0.75), { gap: W }),
      L(d6Flame, Bt),
      L(dropPath(6.6, 1.4, 4.25, 0.5))
    ]
  },
  motorcycle: {
    label: '摩托车',
    key: 'wide',
    layers: [
      // A motorcycle from the side, facing right: a light body (seat, tank and engine in one
      // outline), a blue fork and handlebar at the front, and the vehicles' blue wheels.
      L(polygon([[1.5, 6.25], [6.5, 6.25], [7.5, 4.75], [10.5, 4.75], [11.75, 8], [9.75, 9.75], [5, 9.75], [1.5, 8.25]], [1, 0.5, 1, 1, 1, 1, 1, 1]), Bt),
      L('M12.75 11L11.5 3.25H13.25', { sw: K, gap: W }),
      wheels([3.25, 12.75])
    ]
  },
  scooter: {
    label: '滑板车',
    key: 'landscape',
    layers: [
      // A kick scooter facing right: a light deck, a blue stem rising from its front end to a blue
      // handlebar, and two small blue wheels with white hubs one gap below the deck.
      L(rr(1, 8, 10.75, 2, 1), Bt),
      L('M13.5 11V2.75H11.5', { sw: K }),
      L(circ(2.5, 12.5, 1.5) + circ(13.5, 12.5, 1.5), { gap: W, cut: [C(circ(2.5, 12.5, 0.5)), C(circ(13.5, 12.5, 0.5))] })
    ]
  },
  'plane-takeoff': {
    label: '起飞',
    key: 'landscape',
    layers: [
      // plane turned to climb away up and to the right (the slope is the meaning), over a light
      // runway along the bottom.
      L(d6Up.body, Bt),
      L(d6Up.body, { clip: d6Up.wings }),
      L(pill(1, 12.5, 14, K), Bt)
    ]
  },
  'plane-landing': {
    label: '降落',
    key: 'landscape',
    layers: [
      // plane turned to come in nose down to the right, over plane-takeoff's light runway.
      L(d6Down.body, Bt),
      L(d6Down.body, { clip: d6Down.wings }),
      L(pill(1, 12.5, 14, K), Bt)
    ]
  },
  rocket: {
    label: '火箭',
    key: 'tall',
    layers: [
      // A rocket on the pad: a light body whose nose curves in to a point (the slopes), a blue
      // round window, and two blue fins sloping out from its sides, one gap away.
      L(polygon([[8, -0.1], [10.25, 4.25], [10.25, 12.5], [5.75, 12.5], [5.75, 4.25]], [1, 3, 1, 1, 3]), Bt),
      L(circ(8, 6.75, 1.25)),
      L(polygon([[3, 12], [4.75, 8.5], [4.75, 15], [3, 15]], [0.75, 0.5, 0.5, 0.5]) + polygon([[11.25, 8.5], [13, 12], [13, 15], [11.25, 15]], [0.5, 0.75, 0.5, 0.5]))
    ]
  },
  'bus-front': {
    label: '公交车正面',
    key: 'tall',
    layers: [
      // A bus from the front: a tall light body with a big blue windscreen, two blue headlights,
      // and two blue tyres one gap below, as car-front's.
      L(rr(3, 1, 10, 11.5, M), Bt),
      L(rr(4.75, 2.75, 6.5, 4.75, 1)),
      L(circ(5.75, 9.75, 1) + circ(10.25, 9.75, 1)),
      L(rr(4, 13.5, 2.5, 1.5, [0, 0, 0.75, 0.75]) + rr(9.5, 13.5, 2.5, 1.5, [0, 0, 0.75, 0.75]))
    ]
  },
  van: {
    label: '厢式车',
    key: 'wide',
    layers: [
      // A van from the side: one light body, its sloping windscreen in blue (the body clipped), no
      // side windows, and the vehicles' blue wheels.
      L(d6Van, Bt),
      L(d6Van, { clip: rr(9.75, 0, 7, 7.25) }),
      wheels([4.5, 11.5])
    ]
  },
  forklift: {
    label: '叉车',
    key: 'landscape',
    layers: [
      // A forklift facing right: a light body with a tall cab and a blue cab window, a blue mast
      // one gap ahead of it, the blue carriage with its fork one gap below the mast, and the
      // vehicles' blue wheels.
      L(body(1, 6.5, 8.5, 5, [r, r, r, r], [{ x: 1, w: 5.5, h: 4.5, c: r }]), Bt),
      L(rr(2.5, 3.5, 2.5, 2.25, 0.75)),
      L(pill(10.5, 2, K, 6)),
      L(rr(10.5, 9, K, 5, [0.75, 0.75, 0, 0.75]) + rr(10.5, 12.75, 4.5, 1.25, [0, 0.625, 0.625, 0.625])),
      wheels([3.5, 7.75], 12, 2)
    ]
  },
  'ship-wheel': {
    label: '船舵',
    key: 'circle',
    allow: { overlap: '轮缘和轮毂与辐条是一体的，直接印在辐条上，不留白缝' },
    layers: [
      // A ship's wheel: four light bars through the hub at 45° steps make eight spokes whose round
      // ends past the rim are the handles; a blue rim and a blue hub are fixed on them, joined
      // without a gap as the wheel is one piece of wood.
      L([0, 45, 90, 135].map((a) => rot(8, 8, 14, 2, a, 1)).join(''), Bt),
      L(circ(8, 8, 4.5), { sw: K }),
      L(circ(8, 8, 1.75))
    ]
  },
  'car-key': {
    label: '车钥匙',
    key: 'flat',
    layers: [
      // A car key laid flat: a light fob with two blue buttons in place of key's ring, and one
      // gap from it key's blue blade with its two square teeth.
      L(rr(1, 4, 6.5, 8, r), Bt),
      L(pill(3, 6, 2.5, D) + pill(3, 8.75, 2.5, D)),
      L(polygon([[8.5, 6.75], [15, 6.75], [15, 12], [13.5, 12], [13.5, 9.25], [12.5, 9.25], [12.5, 12], [11, 12], [11, 9.25], [8.5, 9.25]], [0, 1, 0.5, 0.5, 0, 0, 0.5, 0.5, 0, 0]))
    ]
  },
  construction: {
    label: '施工路栏',
    key: 'landscape',
    layers: [
      // A road barrier: a light board with blue stripes at 45° (the board clipped: the stripes are
      // what make it a barrier), on two blue legs one gap below.
      L(d6Board, Bt),
      L(d6Board, { clip: [-1.5, 2.5, 6.5, 10.5].map((x) => polygon([[x, 8], [x + 2, 8], [x + 8, 2], [x + 6, 2]])).join('') }),
      L(rr(3, 9, 1.5, 5, [0.75, 0.75, 0.5, 0.5]) + rr(11.5, 9, 1.5, 5, [0.75, 0.75, 0.5, 0.5]))
    ]
  },
  'gas-station': {
    label: '加油站',
    key: 'landscape',
    layers: [
      // fuel's pump, smaller, under a blue forecourt canopy one gap above it: a light pump with a
      // blue screen and fuel's blue hose.
      L(pill(1, 2, 14, 2)),
      L(rr(3, 5, 7, 9, [M, M, S, S]), Bt),
      L(rr(4.5, 6.5, 4, 2.5, 0.75)),
      L('M11.75 7.75H12.25A1 1 0 0 1 13.25 8.75V12.5A1 1 0 0 1 12.25 13.5H11.75', { sw: K })
    ]
  }
});

// Group D7 of the 2026-11 batch.
// A frame turned deg about (cx, cy): t runs along the turned axis, v across it (to its right),
// so an object laid at a slant can be drawn as if it stood level.
const d7At = (deg, cx = 8, cy = 8) => {
  const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  return (t, v) => [f3(cx + t * c - v * s), f3(cy + t * s + v * c)];
};
const d7Turned = (deg, pts, c, cx, cy) => { const P = d7At(deg, cx, cy); return polygon(pts.map(([t, v]) => P(t, v)), c); };
// scissors: a blade from its finger ring through the pivot (8, 8) to its point, widest at the pivot.
const D7_BLADE = [[-2.9, -1], [0, -1.4], [7.6, -0.7], [9, 0], [7.6, 0.7], [0, 1.4], [-2.9, 1]];
// magnet: two arms and the round bend between them, one outline.
const D7_MAGNET = rr(2, 2, 4, 6.5, [r, r, 0, 0]) + rr(10, 2, 4, 6.5, [r, r, 0, 0]) + 'M14 8A6 6 0 0 1 2 8H6A2 2 0 0 0 10 8Z';
// paint-bucket: the can; the paint on its lid is a band with two drips running down from it.
const D7_CAN = rr(2, 5.5, 12, 9.5, M);
// pen-tool: the nib, square at the top and closing to a point at the bottom.
const D7_NIB = polygon([[2, 5], [14, 5], [14, 8.5], [8, 15.7], [2, 8.5]], [1, 1, r, 1, r]);
// flashlight and pipette lie at 45°, their working end at the upper right.
const D7_TORCH_HEAD = d7Turned(-45, [[1.75, -1.75], [3.75, -3], [5.95, -3], [5.95, 3], [3.75, 3], [1.75, 1.75]], [0.5, 1, 1, 1, 1, 0.5]);
const D7_TUBE = d7Turned(-45, [[-5.25, -1.5], [0.25, -1.5], [0.25, 1.5], [-5.25, 1.5], [-8.15, 0.625], [-8.15, -0.625]], [S, 0, 0, S, 0.5, 0.5]);
// saw: a blade that narrows towards its tip.
const D7_SAW = polygon([[5.75, 1.4], [15, 6.5], [15, 12], [5.75, 12]], [1, 1, 0.5, 0]);
// triangle-ruler: a set square, its right angle at the lower left, with a triangular window.
const D7_SET = polygon([[2, 0.5], [15.5, 14], [2, 14]], [1, 1, M]);
// puzzle: the seam between two pieces runs down the middle with a round knob bulging right.
const D7_SEAM = 'M8 0V6.677A2 2 0 1 1 8 9.323V16';
const D7_PIECE_L = 'M0 0H8V6.677A2 2 0 1 1 8 9.323V16H0Z', D7_PIECE_R = 'M8 0H16V16H8V9.323A2 2 0 1 0 8 6.677Z';
// inspect: mouse-pointer-click's pointer, smaller, its tip on the centre of a window.
const D7_POINTER = polygon([[7.5, 7.5], [14.95, 10.55], [11.75, 11.75], [10.55, 14.95]], [0.75, 0.5, 0.5, 0.5]);
// radiation: one blade of the trefoil, the ring between radii r0 and r1 about (8, 8) from angle
// a0 to a1 (degrees, clockwise from the right), each corner rounded at c with the fillet circles
// fitted to the arcs and the radii (as wifi's bands are).
const d7Sector = (r0, r1, a0, a1, c) => {
  const rad = (d) => (d * Math.PI) / 180, P = (rr0, a) => `${f3(8 + rr0 * Math.cos(a))} ${f3(8 + rr0 * Math.sin(a))}`;
  const corner = (rr0, a, side, outer) => {
    const d = outer ? rr0 - c : rr0 + c, phi = Math.asin(c / d), along = Math.sqrt(d * d - c * c);
    return { arc: P(rr0, a + side * phi), line: P(along, a) };
  };
  const A0 = rad(a0), A1 = rad(a1);
  const o0 = corner(r1, A0, 1, true), o1 = corner(r1, A1, -1, true), i1 = corner(r0, A1, -1, false), i0 = corner(r0, A0, 1, false);
  return `M${o0.arc}A${r1} ${r1} 0 0 1 ${o1.arc}A${c} ${c} 0 0 1 ${o1.line}L${i1.line}A${c} ${c} 0 0 1 ${i1.arc}` +
    `A${r0} ${r0} 0 0 0 ${i0.arc}A${c} ${c} 0 0 1 ${i0.line}L${o0.line}A${c} ${c} 0 0 1 ${o0.arc}Z`;
};
// The book: bookmark's and contact-book's body, its spine a blue band, and the page edges at its
// foot cut off the cover by a seam.
const D7_BOOK = rr(2, 1, 12, 14, M);
const D7_BOOK_SEAM = C('M4.5 12.25H16', W);
// library: the leaning book.
const D7_LEAN = rot(12.15, 8.1, 3, 11, 18, 1);
// school-bell: bell's dome and brim, the dome's straight sides shorter so the handle stands
// clear above it.
const D7_HANDBELL = 'M3 10.5V9a5 5 0 0 1 10 0V10.5Z' + pill(2, 9.75, 12, 1.5);
// american-football: the ball, a lens with rounded tips, laid at 45°.
const D7_FOOTBALL = lens(8, 8, 15.6, 9.2, 1.25, -45);
// bowling: a pin (a round head, a neck and a full body) behind the ball.
const D7_PIN = circ(10.75, 4, 2) + rr(9.75, 5, 2, 2.5, 0) + circ(10.75, 10, 3.25) + rr(7.5, 10, 6.5, 4, [0, 0, 1, 1]);
// chess-king: the body flares out from its collar to the base.
const D7_KING = polygon([[6.25, 8.5], [9.75, 8.5], [11, 12], [5, 12]], [0.5, 0.5, 0.5, 0.5]);
// kettlebell: the bell, a circle of radius 5 about (8, 11) cut flat at y 15, the two corners of
// its foot rounded at 1.
const KETTLE_BELL = (() => {
  const pts = arcPts(8, 11, 5, 126.87, 413.13, 48);
  return polygon(pts, pts.map((_, i) => (i === 0 || i === pts.length - 1 ? 1 : 0)));
})();
Object.assign(ICONS, {
  scissors: {
    label: '剪刀',
    key: 'square',
    layers: [
      // Two light blades crossing at the pivot, each running down to a blue finger ring on the
      // other side; the front blade cuts a gap of W out of the back one. Blade and ring are one
      // element each, so each half can turn about the pivot.
      L(d7Turned(-45, D7_BLADE, [0, 1, 1, 0.5, 1, 1, 0]), { ...Bt, part: 'back' }),
      L(circ(4.535, 11.465, 1.75), { sw: K, part: 'back' }),
      L(d7Turned(-135, D7_BLADE, [0, 1, 1, 0.5, 1, 1, 0]), { ...Bt, part: 'front', gap: W }),
      L(circ(11.465, 11.465, 1.75), { sw: K, part: 'front' })
    ]
  },
  'paint-bucket': {
    label: '油漆桶',
    key: 'portrait',
    layers: [
      // bucket's blue handle arching behind a straight light can, and blue paint on the lid: a
      // band across the top (the can clipped) with two drips running down from it.
      L('M2.75 7A5.25 5.25 0 0 1 13.25 7', { sw: K }),
      L(D7_CAN, { ...Bt, gap: W }),
      L(D7_CAN, { clip: rr(0, 0, 16, 7.75), part: 'paint' }),
      L(D7_CAN, { clip: pill(4.25, 6, 2, 5.75) + pill(9.25, 6, 2, 3.75), part: 'paint' })
    ]
  },
  'pen-tool': {
    label: '钢笔工具',
    key: 'portrait',
    layers: [
      // A vector pen's nib standing on its point: a blue holder on top and, a gap below, the
      // light nib (the point is what makes it a nib), split up the middle from the point by a
      // slit that ends in a round breather hole. Each half of the nib is a layer.
      L(rr(4.5, 1, 7, 3, 1)),
      L(D7_NIB, { ...Bt, clip: rr(0, 0, 8, 16), cut: [C('M8 9.5V16', W), C(circ(8, 9.25, 1.25))], part: 'nib' }),
      L(D7_NIB, { ...Bt, clip: rr(8, 0, 8, 16), cut: [C('M8 9.5V16', W), C(circ(8, 9.25, 1.25))], part: 'nib' })
    ]
  },
  crop: {
    label: '裁剪',
    key: 'square',
    layers: [
      // Two light crop marks, each an L that runs past the other's corner, and the blue area kept
      // between them, a gap of 1 inside.
      L('M4 3V10A2 2 0 0 0 6 12H13', { sw: 2, ...Bt, part: 'marks' }),
      L('M3 4H10A2 2 0 0 1 12 6V13', { sw: 2, ...Bt, part: 'marks' }),
      L(rr(6, 6, 4, 4, 1))
    ]
  },
  magnet: {
    label: '磁铁',
    key: 'square',
    layers: [
      // A light horseshoe magnet, open at the top, its two poles in blue (the magnet clipped).
      L(D7_MAGNET, Bt),
      L(D7_MAGNET, { clip: rr(0, 0, 16, 4.5) })
    ]
  },
  flashlight: {
    label: '手电筒',
    key: 'square',
    layers: [
      // A torch laid at 45°, lamp to the upper right: a light barrel with a blue switch on it and,
      // one gap past its end, a wider light head that flares out to a blue rim.
      L(polygon(AXIS(8, 8, -45, -7.6, 0.75, 3.5), [r, 0, 0, r]), Bt),
      L(rot(5.7, 10.3, 3, 1.5, -45, 0.75)),
      L(D7_TORCH_HEAD, Bt),
      L(D7_TORCH_HEAD, { clip: polygon(AXIS(8, 8, -45, 4.7, 9, 9)) })
    ]
  },
  pipette: {
    label: '取色器',
    key: 'square',
    layers: [
      // An eyedropper laid at 45°: a light glass tube narrowing to its tip at the lower left and,
      // one gap past its top, a blue collar and rubber bulb.
      L(D7_TUBE, Bt),
      L(polygon(AXIS(8, 8, -45, 1.25, 2.75, 6), 0.5) + polygon(AXIS(8, 8, -45, 2.5, 7.75, 4), [0, 2, 2, 0]))
    ]
  },
  shovel: {
    label: '铲子',
    key: 'square',
    layers: [
      // A spade laid at 45°, as paintbrush: a light blade with a rounded point at the lower left
      // and, one gap past its shoulders, a blue shaft ending in a T-grip.
      L(d7Turned(-45, [[-5.5, -2.5], [-1.75, -2.5], [-1.75, 2.5], [-5.5, 2.5], [-8.6, 0]], [M, 1, 1, M, 1]), Bt),
      L(polygon(AXIS(8, 8, -45, -0.75, 5.5, 1.75), [0.75, 0, 0, 0.75]) + polygon(AXIS(8, 8, -45, 5, 6.3, 4.5), 0.5))
    ]
  },
  'spray-can': {
    label: '喷漆',
    key: 'square',
    layers: [
      // A light aerosol can and, one gap above its shoulder, a blue cap with a nozzle facing
      // right; a cloud of three blue dots of paint beyond the nozzle.
      L(rr(2, 6.25, 7.5, 7.75, M), Bt),
      L(rr(3.25, 3.25, 5, 2, [0.75, 0.75, 0, 0]) + rr(6.5, 2, 1.75, 1.5, [0.5, 0.5, 0, 0])),
      L(circ(10.75, 2.75, 0.75) + circ(13.25, 4.25, 0.75) + circ(12.25, 6.75, 0.75))
    ]
  },
  'triangle-ruler': {
    label: '三角尺',
    key: 'square',
    layers: [
      // A light set square with a triangular window (a set square is known by its slopes), and
      // three blue ticks running in from its left edge beside the window.
      L(D7_SET, { ...Bt, cut: [C(polygon([[5.25, 7.4], [9.85, 12], [5.25, 12]], 0.75))] }),
      ...[7.75, 10, 12.25].map((y) => L(rr(1, y - 0.625, 3.25, D, [0, 0.625, 0.625, 0]), { clip: D7_SET }))
    ]
  },
  saw: {
    label: '锯子',
    key: 'landscape',
    layers: [
      // A hand saw: a blue handle with a grip hole on the left and, one gap to its right, a light
      // blade narrowing to the tip, its blue teeth along the bottom edge.
      L(rr(1, 4, 3.75, 10, r), { cut: [C(pill(2.25, 6, 1.25, 5))] }),
      L(D7_SAW, Bt),
      L(D7_SAW, { clip: rr(0, 10.25, 16, 6), cut: [7, 9, 11, 13].map((x) => C(circ(x, 12, 0.75))) })
    ]
  },
  variable: {
    label: '变量',
    key: 'square',
    layers: [
      // code's tile with a blue x between a pair of round brackets, all in the D line with clear
      // light between the x and each bracket. One layer for the brackets, one for the x.
      L(rr(2, 2, 12, 12, R), Bt),
      L('M5.75 4.75A5.78 5.78 0 0 0 5.75 11.25M10.25 4.75A5.78 5.78 0 0 1 10.25 11.25', { sw: D }),
      L('M7.125 7.125L8.875 8.875M8.875 7.125L7.125 8.875', { sw: D })
    ]
  },
  regex: {
    label: '正则表达式',
    key: 'square',
    layers: [
      // code's tile with the dot and star of a regular expression in blue: a square dot at the
      // lower left and a six-armed star at the upper right (its slanted arms are what make it a
      // star).
      L(rr(2, 2, 12, 12, R), Bt),
      L(rr(4.75, 8.75, 2.5, 2.5, 0.75)),
      L('M10 4.25V8.75M8.05 5.375L11.95 7.625M8.05 7.625L11.95 5.375', { sw: K })
    ]
  },
  puzzle: {
    label: '拼图',
    key: 'square',
    layers: [
      // A tile cut into two jigsaw pieces by a seam 1 wide with a round knob: the left piece light,
      // the right one blue, fitted round the left one's knob.
      L(rr(2, 2, 12, 12, R), { ...Bt, clip: D7_PIECE_L, cut: [C(D7_SEAM, W)] }),
      L(rr(2, 2, 12, 12, R), { clip: D7_PIECE_R, cut: [C(D7_SEAM, W)] })
    ]
  },
  network: {
    label: '网络',
    key: 'square',
    layers: [
      // A blue hub joined to four light nodes at the corners by light lines; the hub cuts a gap
      // of W out of the lines. Nodes and lines are one element.
      L('M3.75 3.75L12.25 12.25M12.25 3.75L3.75 12.25', { sw: 2, ...Bt, part: 'net' }),
      L(circ(3.75, 3.75, 1.75) + circ(12.25, 3.75, 1.75) + circ(3.75, 12.25, 1.75) + circ(12.25, 12.25, 1.75), { ...Bt, part: 'net' }),
      L(circ(8, 8, 2.25), { gap: W })
    ]
  },
  'git-compare': {
    label: '比较',
    key: 'square',
    layers: [
      // Two of git-pull-request's right halves, the second turned half round: a light line rises
      // from a blue node at the lower right and turns left to a blue head, and a line falls from
      // a node at the upper left and turns right to a head. Line and head are one element.
      L('M12.5 12.5V6A2 2 0 0 0 10.5 4H8.75', { sw: 2, ...Bt, part: 'right' }),
      L('M9.75 2.75L8.5 4L9.75 5.25', { sw: K, part: 'right' }),
      L('M3.5 3.5V10A2 2 0 0 0 5.5 12H7.25', { sw: 2, ...Bt, part: 'left' }),
      L('M6.25 13.25L7.5 12L6.25 10.75', { sw: K, part: 'left' }),
      L(circ(12.5, 12.5, 1.5), { gap: W }),
      L(circ(3.5, 3.5, 1.5), { gap: W })
    ]
  },
  'database-plus': badge(ICONS.database, 'plus', { label: '添加数据库' }),
  binary: {
    label: '二进制',
    key: 'square',
    layers: [
      // code's tile with the digits 1 and 0 in blue, in the D line: a stroke with a short flag
      // (the slope is the digit's) and a capsule outline with an open counter. One layer each.
      L(rr(2, 2, 12, 12, R), Bt),
      L('M4.75 5.75L6.25 4.75V11.25', { sw: D }),
      L(rr(8.5, 4.75, 2.75, 6.5, 1.375), { sw: D })
    ]
  },
  blocks: {
    label: '积木',
    key: 'square',
    layers: [
      // Three light blocks joined in an L, a gap of 1 apart, and a blue block set loose above
      // and to the right of the empty corner.
      L(rr(2, 3, 5, 5, r) + rr(2, 9, 5, 5, r) + rr(8, 9, 5, 5, r), Bt),
      L(rr(9, 2, 5, 5, r))
    ]
  },
  'circuit-board': {
    label: '电路板',
    key: 'square',
    layers: [
      // A light board with blue traces: one runs from a pad at the upper left, along and down
      // round a quarter arc to a pad at the lower right; a short one leaves a pad at the lower left.
      L(rr(2, 2, 12, 12, R), Bt),
      L('M5 5H9A2 2 0 0 1 11 7V11', { sw: D }),
      L('M5 11H8', { sw: D }),
      L(circ(5, 5, 1.25) + circ(11, 11, 1.25) + circ(5, 11, 1.25))
    ]
  },
  inspect: {
    label: '检查元素',
    key: 'square',
    layers: [
      // A light window and, on it, a smaller copy of mouse-pointer-click's pointer in blue, its tip
      // on the window's centre; the pointer cuts a gap of W round itself.
      L(rr(2, 2, 10, 10, M), Bt),
      L(D7_POINTER, { gap: W })
    ]
  },
  orbit: {
    label: '轨道',
    key: 'circle',
    layers: [
      // A blue planet in the middle of a light orbit, and a blue moon on the orbit at the upper
      // right that cuts a gap of W out of it.
      L(circ(8, 8, 6.25), { sw: K, ...Bt }),
      L(circ(8, 8, 2.75)),
      L(circ(12.42, 3.58, 1.75), { gap: W })
    ]
  },
  'test-tubes': {
    label: '试管架',
    key: 'square',
    layers: [
      // Two light tubes with round bottoms, blue liquid in each (the tube clipped), and a light
      // rack across their tops that cuts a gap of W out of them.
      L(rr(3, 2, 3.5, 12, [0.75, 0.75, 1.75, 1.75]) + rr(9.5, 2, 3.5, 12, [0.75, 0.75, 1.75, 1.75]), Bt),
      L(rr(3, 2, 3.5, 12, [0.75, 0.75, 1.75, 1.75]), { clip: rr(0, 10, 16, 8) }),
      L(rr(9.5, 2, 3.5, 12, [0.75, 0.75, 1.75, 1.75]), { clip: rr(0, 8.5, 16, 9) }),
      L(rr(2, 4, 12, 1.75, 0.75), { ...Bt, gap: W })
    ]
  },
  radiation: {
    label: '辐射',
    key: 'circle',
    allow: { inset: '扇叶的外沿与圆盘同心，沿半径距边缘处处为 1；左右两侧的距离是扇叶斜边到圆周的距离，不是边距' },
    layers: [
      // The radiation trefoil on a light disc: three blue blades 60° wide, a gap of 1 round a blue
      // centre dot (the blades' radial sides are what make the sign).
      L(circ(8, 8, 7), Bt),
      L(d7Sector(2.75, 6, -120, -60, 0.75) + d7Sector(2.75, 6, 0, 60, 0.75) + d7Sector(2.75, 6, 120, 180, 0.75)),
      L(circ(8, 8, 1.75))
    ]
  },
  book: {
    label: '书本',
    key: 'portrait',
    layers: [
      // A closed book: contact-book's light cover with its blue spine, and the page edges at the
      // foot cut off the cover by a seam of 1.
      L(D7_BOOK, { ...Bt, cut: [D7_BOOK_SEAM] }),
      L(D7_BOOK, { clip: rr(0, 0, 4.5, 16) })
    ]
  },
  'book-text': {
    label: '文本书',
    key: 'portrait',
    layers: [
      // book with two blue lines of text on its cover, evenly inset from the spine and the right edge.
      L(D7_BOOK, { ...Bt, cut: [D7_BOOK_SEAM] }),
      L(D7_BOOK, { clip: rr(0, 0, 4.5, 16) }),
      L(pill(6.75, 4.25, 5, D)),
      L(pill(6.75, 7, 3.5, D))
    ]
  },
  whiteboard: {
    label: '白板',
    key: 'landscape',
    layers: [
      // A light board and, one gap below it, two blue legs splayed out (the easel's slope); a blue
      // wave is drawn across the board.
      L(rr(1, 2, 14, 9, R), Bt),
      L('M4.5 6.5A1.75 1.75 0 0 1 8 6.5A1.75 1.75 0 0 0 11.5 6.5', { sw: K }),
      L(polygon([[4, 12], [5.75, 12], [4.75, 14], [3, 14]], 0.5) + polygon([[10.25, 12], [12, 12], [13, 14], [11.25, 14]], 0.5))
    ]
  },
  library: {
    label: '书架',
    key: 'landscape',
    layers: [
      // Books on a shelf from the front: a tall light one, a shorter blue one, and a light one
      // leaning on it (the slant is what makes them stand loose on a shelf), each a gap of 1 apart.
      L(rr(1, 2, 3.31, 12, 1), Bt),
      L(rr(5.31, 4, 3, 10, 1)),
      L(D7_LEAN, Bt)
    ]
  },
  'book-stack': {
    label: '书堆',
    key: 'landscape',
    layers: [
      // Three books lying flat, a gap of 1 apart and set off from each other: light, blue, light,
      // the light ones with a blue band across the spine end.
      L(rr(1.5, 2, 12, 3.333, 1), Bt),
      L(rr(1.5, 2, 12, 3.333, 1), { clip: rr(10.75, 0, 1.25, 16) }),
      L(rr(3, 6.333, 12, 3.333, 1)),
      L(rr(1, 10.667, 13, 3.333, 1), Bt),
      L(rr(1, 10.667, 13, 3.333, 1), { clip: rr(11.25, 0, 1.25, 16) })
    ]
  },
  'school-bell': {
    label: '上课铃',
    key: 'square',
    layers: [
      // A hand bell: bell's light dome and brim, a blue handle standing up from the top (cutting a
      // gap of W out of the dome) and the blue clapper one gap under the brim.
      L(D7_HANDBELL, Bt),
      L(rr(6.75, 2, 2.5, 4.5, 1.25), { gap: W }),
      L(rr(6.25, 12.25, 3.5, 1.75, [0.5, 0.5, 1.75, 1.75]))
    ]
  },
  abacus: {
    label: '算盘',
    key: 'landscape',
    layers: [
      // A light frame with three blue rods across it, each carrying a group of round beads, the
      // groups set to different sides.
      L(rr(1, 2, 14, 12, R3), Bt),
      ...[4.75, 8, 11.25].map((y) => L(`M3.75 ${y}H12.25`, { sw: D })),
      L([[4.5, 4.75], [6.75, 8], [5.25, 11.25]].flatMap(([x, y]) => [0, 1, 2].map((k) => pill(x + k * 2.25, y - 1.375, 1.75, 2.75))).join(''))
    ]
  },
  ambulance: {
    label: '救护车',
    key: 'wide',
    layers: [
      // camper-van's light van and blue windscreen, with a blue cross on its side in place of the
      // window, and the vehicles' blue wheels.
      L(VAN, Bt),
      L(VAN, { clip: rr(11.25, 0, 5, 6.5) }),
      L(polygon(PLUS(6, 5.75, 4, 1.5), PLUS_R(0.5))),
      wheels([4.5, 11.5])
    ]
  },
  kettlebell: {
    label: '壶铃',
    key: 'tall',
    layers: [
      // A round light bell cut flat at its foot (the foot's corners rounded), and standing on
      // it a blue handle narrower than the bell: a ring 2 thick, heavier than lock's shackle,
      // with straight sides and its hole open. The bell cuts a gap of W out of the handle's feet.
      L(rr(4, 1, 8, 9, [3, 3, 0, 0]), { cut: [C(rr(6, 3, 4, 9, [1, 1, 0, 0]))] }),
      L(KETTLE_BELL, { ...Bt, gap: W })
    ]
  },
  'american-football': {
    label: '橄榄球',
    key: 'square',
    layers: [
      // A light ball (two arcs meeting in rounded tips) laid at 45°, with its blue laces across
      // the middle: a seam along the ball and three short stitches over it.
      L(D7_FOOTBALL, Bt),
      L(`M${d7At(-45)(-2.25, 0).join(' ')}L${d7At(-45)(2.25, 0).join(' ')}` + [-1.5, 0, 1.5].map((t) => `M${d7At(-45)(t, -1.25).join(' ')}L${d7At(-45)(t, 1.25).join(' ')}`).join(''), { sw: D })
    ]
  },
  bowling: {
    label: '保龄球',
    key: 'square',
    layers: [
      // A light pin standing behind a blue ball at the lower left that cuts a gap of W out of it;
      // three finger holes in the ball.
      L(D7_PIN, Bt),
      L(circ(6.25, 9.75, 4.25), { gap: W, cut: [C(circ(4.75, 8.5, 0.875)), C(circ(7.25, 7.75, 0.875)), C(circ(5.5, 10.75, 0.875))] })
    ]
  },
  'boxing-glove': {
    label: '拳击手套',
    key: 'portrait',
    layers: [
      // One light glove: a round fist with the thumb joined to its left side, the two told
      // apart by a straight seam 1 wide that runs up from the bottom edge and stops below the
      // top of the thumb, so the thumb stays attached. A blue cuff one gap below.
      L(rr(4.5, 1, 9.5, 10, [4.75, 4.75, M, M]) + rr(2, 4.5, 5, 6.5, [2.5, 2.5, 0, M]), { ...Bt, cut: [C(rr(6, 7, 1, 5))] }),
      L(rr(3, 12, 10, 3, [S, S, 1, 1]))
    ]
  },
  'chess-king': {
    label: '国王',
    key: 'tall',
    layers: [
      // A chess king: a blue cross on top, a light crown and a light body flaring out to a blue
      // base, each part one gap from the next.
      L(polygon(PLUS(8, 2.5, 3.5, 1.5), PLUS_R(0.5))),
      L(rr(4.75, 5.25, 6.5, 2.25, [1, 1, 0.5, 0.5]), Bt),
      L(D7_KING, Bt),
      L(rr(3, 13, 10, 2, t))
    ]
  },
  stethoscope: {
    label: '听诊器',
    key: 'square',
    layers: [
      // Two blue ear tips on a light tube that bends down round a U, then runs on round a turn to a
      // blue chest piece at the right, which cuts a gap of W out of it.
      L('M3 3.5V6.5A3 3 0 0 0 9 6.5V3.5M6 9.5V10.125A2.875 2.875 0 0 0 11.75 10.125V9.75', { sw: 2, ...Bt }),
      L(rr(2.25, 2, 1.5, 2.25, 0.75) + rr(8.25, 2, 1.5, 2.25, 0.75), { gap: W }),
      L(circ(11.75, 7.5, 2.25), { gap: W, cut: [C(circ(11.75, 7.5, 0.875))] })
    ]
  },
  wheelchair: {
    label: '轮椅',
    key: 'square',
    layers: [
      // A wheelchair from the side: a light wheel ring with a blue hub, and in front of it a blue
      // frame (back, seat and footrest) that cuts a gap of W out of the ring, and a small blue
      // front wheel.
      L(circ(6.15, 9.85, 3.15), { sw: 2, ...Bt }),
      L(circ(6.15, 9.85, 1.15)),
      L('M3.25 2.75V6.5H10.25L12 10.75', { sw: K, gap: W }),
      L(circ(12.8, 12.8, 1.2))
    ]
  },
  'weight-scale': {
    label: '体重秤',
    key: 'square',
    layers: [
      // A light bathroom scale with a blue dial window at the top (a half disc) and a light
      // needle on it.
      L(rr(2, 2, 12, 12, R), Bt),
      L('M4.75 7.25A3.25 3.25 0 0 1 11.25 7.25Z'),
      L('M8 6.75L9.5 5', { sw: D, ...Bt })
    ]
  },
  'hospital-bed': {
    label: '病床',
    key: 'landscape',
    layers: [
      // bed with a blue cross above its foot, one gap over the mattress.
      ...ICONS.bed.layers,
      L(polygon(PLUS(12.5, 4.5, 4.5, 1.5), PLUS_R(0.5)))
    ]
  }
});

// Batch: beauty and salon
const PERFUME_BOTTLE = body(3, 7, 10, 8, M, [{ x: 6.5, w: 3, h: 2, c: 0.5 }]);
const LIP_BULLET = polygon([[5.5, 4], [10.5, 0.6], [10.5, 7.5], [5.5, 7.5]], [1, 0.5, S, S]);
// A stand under a round head (mirror, ring light): a short blue stem on a blue foot, one gap
// below the head.
const VANITY_STAND = body(4.5, 13.5, 7, 1.5, 0.5, [{ x: 7.25, w: 1.5, h: 1.5, c: 0 }]);
Object.assign(ICONS, {
  lipstick: {
    label: '口红',
    key: 'tall',
    layers: [
      // A blue bullet cut on a slant (the one slope: a flat-topped bullet reads as a crayon or a
      // glue stick), one gap above a light tube with a narrower collar on top.
      L(LIP_BULLET),
      L(body(3, 10, 10, 5, r, [{ x: 4.5, w: 7, h: 1.5, c: S }]), { ...Bt, gap: W })
    ]
  },
  'nail-polish': {
    label: '指甲油',
    key: 'tall',
    layers: [
      // A tall slim blue cap one gap above a light, short, wide bottle.
      L(rr(6, 1, 4, 6.5, [r, r, S, S])),
      L(rr(3, 8.5, 10, 6.5, M), Bt)
    ]
  },
  perfume: {
    label: '香水',
    key: 'tall',
    layers: [
      // A blue spray head with a short nozzle facing right, one gap above a light square bottle
      // with a short neck; the scent fills its lower part (the bottle clipped in blue).
      L(rr(5.75, 1, 4.5, 3, 0.75) + rr(10.25, 1.75, 1.25, 1.5, [0, 0.5, 0.5, 0])),
      L(PERFUME_BOTTLE, Bt),
      L(PERFUME_BOTTLE, { clip: rr(0, 11, 16, 5) })
    ]
  },
  mirror: {
    label: '镜子',
    key: 'tall',
    layers: [
      // A light round glass with a blue glint arc in its upper left, on a blue stand.
      L(circ(8, 6, 5), Bt),
      L('M5 6A3 3 0 0 1 8 3', { sw: D }),
      L(VANITY_STAND)
    ]
  },
  'ring-light': {
    label: '补光灯',
    key: 'tall',
    layers: [
      // A light ring (a band 2.25 wide round an open middle) on a blue stand.
      L(circ(8, 6, 3.875), { sw: 2.25, ...Bt }),
      L(VANITY_STAND)
    ]
  },
  'cream-jar': {
    label: '面霜',
    key: 'wide',
    layers: [
      // A short wide jar: a blue screw lid one gap above a light jar a little narrower than it.
      L(rr(1, 2.5, 14, 4, r)),
      L(rr(2, 7.5, 12, 6, [S, S, M, M]), Bt)
    ]
  }
});

// Batch: security and privacy
// The seams of brick-wall: two between its three courses, one joint in the top and bottom
// courses and two in the middle one, so the bricks are laid in a stagger. Its corners are
// those of a tall body (M), so the bricks keep square shoulders.
const WALL = rr(1, 2, 14, 12, M);
const WALL_SEAMS = 'M0 5.833H16M0 10.167H16M8 0V5.833M8 10.167V16M4.5 5.833V10.167M11.5 5.833V10.167';
Object.assign(ICONS, {
  'brick-wall': {
    label: '防火墙',
    key: 'landscape',
    layers: [
      // A wall of three courses cut apart by white seams, the joints staggered; the top and
      // bottom courses light, the middle one blue.
      L(WALL, { ...Bt, clip: rr(0, 0, 16, 5.833) + rr(0, 10.167, 16, 5.833), cut: [C(WALL_SEAMS, W)] }),
      L(WALL, { clip: rr(0, 6.333, 16, 3.333), cut: [C(WALL_SEAMS, W)] })
    ]
  },
  'key-round': {
    label: '密钥',
    key: 'portrait',
    layers: [
      // key's blue shaft and teeth turned to 45°, head top right and teeth to the lower right, as
      // the layered key-round; the slant is what tells it from key, which lies flat. A short, wide
      // shaft and a large head keep it stout. The solid light round head cuts a gap of W round
      // itself and carries a blue dot at its centre; the shaft starts flat just outside that gap,
      // so the gap never cuts it, and runs a little way before the teeth.
      L(polygon([[5.769, 7.113], [1.385, 11.497], [5.097, 15.209], [6.193, 14.113], [4.814, 12.734], [5.557, 11.992], [6.936, 13.371], [8.032, 12.275], [6.653, 10.896], [8.102, 9.446]], [0, 1, 0.5, 0.5, 0, 0, 0.5, 0.5, 0, 0])),
      L(circ(10.365, 4.85, 3.85), { ...Bt, gap: W }),
      L(circ(10.365, 4.85, 1.5))
    ]
  },
  locker: {
    label: '储物柜',
    key: 'tall',
    layers: [
      // A tall light locker door with three short blue vent slats near the top, a gap of 1 apart
      // and centred, and a blue latch on its right side lower down.
      L(rr(3, 1, 10, 14, M), Bt),
      L('M6.625 3.625H9.375M6.625 5.875H9.375M6.625 8.125H9.375', { sw: D }),
      L(pill(9.5, 10, 1.5, 3))
    ]
  },
  'smart-lock': {
    label: '智能门锁',
    key: 'portrait',
    layers: [
      // A tall light door plate with a 2×2 blue keypad near its top and, in front of it, a blue
      // lever handle on a round rose at the plate's centre line, reaching out to the left.
      L(rr(6, 1, 8, 14, M), Bt),
      L(circ(9, 4, 0.75)),
      L(circ(11, 4, 0.75)),
      L(circ(9, 6, 0.75)),
      L(circ(11, 6, 0.75)),
      L(pill(2, 10, 8, 2) + circ(10, 11, 2), { gap: W })
    ]
  },
  'security-key': {
    label: '安全密钥',
    key: 'flat',
    layers: [
      // A light key body with a key-ring hole cut near its left end and a blue round touch pad
      // in the middle, the same distance from the top, bottom and right; one gap to the right a
      // short blue USB plug.
      L(rr(1, 4, 11, 8, M), { ...Bt, cut: [C(circ(3.125, 8, 0.875))] }),
      L(circ(8, 8, 2.25)),
      L(rr(13, 5.75, 2, 4.5, [0, 0.75, 0.75, 0]))
    ]
  },
  'combination-lock': {
    label: '密码锁',
    key: 'portrait',
    layers: [
      // lock's shackle and body with three blue code dots in a row in place of the slot, spaced
      // as password's masked characters. One layer per dot.
      L('M4.75 7V5a3.25 3.25 0 0 1 6.5 0V7', { sw: K }),
      L(rr(2, 6.5, 12, 8.5, M), { ...Bt, gap: W }),
      L(circ(5.25, 10.75, 0.875)),
      L(circ(8, 10.75, 0.875)),
      L(circ(10.75, 10.75, 0.875))
    ]
  }
});
