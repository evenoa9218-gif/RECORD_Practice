// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// arrows: icons of this catalogue category (catalog.mjs), drawn by the rules in GUIDE.md.
// To draw: arrow-up arrow-down arrow-left arrow-right arrow-up-right arrow-up-left arrow-down-right arrow-down-left arrow-up-down arrow-left-right chevron-up chevron-down chevron-left chevron-right chevrons-up chevrons-down corner-down-right corner-up-left expand shrink external-link log-in log-out redo undo rotate-ccw sync merge split move import export
import { n, P, S, D, cup, arch, heart, pin, cloud, hill, flagCloth, star, gear, speaker, shell, line, solid } from '../parts.mjs';
import { enclose } from '../kit.mjs';

// --- Arrow family -------------------------------------------------------------------------------
// A straight arrowhead is two legs at 90°, each reaching L back along the shaft and L across it
// (download and upload in icons.mjs use L = 5.5). One arrow alone takes L1; two arrows sharing the
// box take L2 so they keep clear of each other; four heads round a centre, or two heads side by
// side, take L4.
const L1 = 5.5, L2 = 4.5, L4 = 3.5;
// The chevron: one shape for every chevron, legs 7 along and 7 across, 90° opening.
const CV = 7;
// The arrowhead on a curve (rotate-cw in icons.mjs): legs 3.85 long, turned back along the chord.
const LC = 3.85, R_ARC = 9.25;

const unit = (x, y) => { const l = Math.hypot(x, y); return [x / l, y / l]; };
/** Head legs at tip t for direction u (unit), reach L along and across. */
const headPts = ([x, y], [ux, uy], L) => { const vx = -uy, vy = ux; return [[x - L * (ux + vx), y - L * (uy + vy)], [x, y], [x - L * (ux - vx), y - L * (uy - vy)]]; };
/** A straight arrow: shaft from tail to tip, then the head; one path. */
const arrow = (g, tail, tip, L) => { const u = unit(tip[0] - tail[0], tip[1] - tail[1]); return g.seg(tail[0], tail[1], tip[0], tip[1]) + g.pl(headPts(tip, u, L)); };
/** The head at angle a (degrees) of an arc round (cx, cy), radius r, moving clockwise or not:
 *  as rotate-cw, it is turned back along the chord by half the angle its length covers. */
function curveHead(cx, cy, r, a, cw, L = LC) {
  const k = Math.SQRT1_2, rad = (a * Math.PI) / 180, E = [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
  const turn = (L * k) / (2 * r), dir = cw ? rad + Math.PI / 2 - turn : rad - Math.PI / 2 + turn;
  const t = [Math.cos(dir), Math.sin(dir)], nr = [-t[1], t[0]];
  return [[E[0] - L * k * (t[0] + nr[0]), E[1] - L * k * (t[1] + nr[1])], E, [E[0] - L * k * (t[0] - nr[0]), E[1] - L * k * (t[1] - nr[1])]];
}
const mirror = (pts) => pts.map(([x, y]) => [24 - x, y]);

// One straight arrow along an axis: 20 long by its ink (2..22), pushed back along the shaft by
// OPT so the head, where the weight is, sits on the optical centre.
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const OPT = 0.7; // the straight arrow's optical shift toward its tail
function straight(dir, label) {
  const u = DIRS[dir];
  return {
    label, key: 'square', fit: u[0] ? 'x' : 'y', nudge: [-u[0] * OPT, -u[1] * OPT],
    plan: '主体：箭头（杆和头一笔画成），头部两条腿各沿杆和横向 5.5，与下载相同；整体向尾部挪 0.7，让头部的分量落在中心',
    weights: { [P]: 1 },
    draw(g) {
      const { h } = g, k = 10 - h, at = (m) => [12 + u[0] * (m - OPT), 12 + u[1] * (m - OPT)];
      return [line(arrow(g, at(-k), at(k), L1), { n: 'arrow', role: P })];
    },
    // 指向: the arrow darts the way it points and springs back
    fx: { t: 'keys', on: 'all', x: [u[0] * 1.2, -u[0] * 0.3], y: [u[1] * 1.2, -u[1] * 0.3] },
    allow: { size: '直箭头是一根杆加一个头，凸包是细长的风筝形，撑满方框也到不了 16' }
  };
}

// A diagonal arrow is the straight one turned 45°: the same head (its legs now lie along the
// axes, 5.5√2 long); its tip sits on whole pixels, so the legs do.
const DIAG = { 'up-right': [1, -1], 'up-left': [-1, -1], 'down-right': [1, 1], 'down-left': [-1, 1] };
function diagonal(dir, label) {
  const [sx, sy] = DIAG[dir], u = unit(sx, sy);
  return {
    label, key: 'square', nudge: [-sx * 0.5, -sy * 0.5],
    plan: '主体：斜向箭头，即直箭头转 45°（头部相同，两条腿落在横竖方向）；尖端在整像素上，整体向尾部挪，让头部落在光学中心',
    weights: { [P]: 1 },
    draw(g) {
      const tip = [12 + sx * 6, 12 + sy * 6], tail = [12 - sx * 7, 12 - sy * 7];
      return [line(arrow(g, tail, tip, L1), { n: 'arrow', role: P })];
    },
    fx: { t: 'keys', on: 'all', x: [sx * 1.2, -sx * 0.25], y: [sy * 1.2, -sy * 0.25] },
    allow: { keyline: '斜放的箭头按光学中心摆放，外框约 15', size: '斜向箭头是一根杆加一个头，凸包是细长的风筝形' }
  };
}

// Chevrons: the vertex on the optical centre of the open angle.
function chevron(dir, label) {
  const u = DIRS[dir], v = [-u[1], u[0]];
  return {
    label, key: 'square',
    plan: '主体：折角，两条腿各沿方向和横向 7，开口 90°（所有折角同一个形状）',
    weights: { [P]: 1 },
    draw() {
      const c = 4, V = [12 + u[0] * c, 12 + u[1] * c], B = [V[0] - u[0] * CV, V[1] - u[1] * CV];
      return [line(`M${n(B[0] + v[0] * CV)} ${n(B[1] + v[1] * CV)}L${n(V[0])} ${n(V[1])}L${n(B[0] - v[0] * CV)} ${n(B[1] - v[1] * CV)}`, { n: 'chev', role: P })];
    },
    fx: { t: 'keys', on: 'all', x: [u[0] * 1.6, -u[0] * 0.3], y: [u[1] * 1.6, -u[1] * 0.3] },
    allow: { keyline: '折角本身小，宽 16，所有折角同一个形状', size: '折角是一笔折线，凸包是扁的三角形' }
  };
}
// Two chevrons 6 apart: their legs keep 1.5 clear at every weight.
function chevrons(dir, label) {
  const u = DIRS[dir], v = [-u[1], u[0]], gap = 6;
  const one = (m) => { const V = [12 + u[0] * m, 12 + u[1] * m], B = [V[0] - u[0] * CV, V[1] - u[1] * CV]; return `M${n(B[0] + v[0] * CV)} ${n(B[1] + v[1] * CV)}L${n(V[0])} ${n(V[1])}L${n(B[0] - v[0] * CV)} ${n(B[1] - v[1] * CV)}`; };
  return {
    label, key: 'square',
    plan: '主体：两个相同的折角（与单个折角同形），前后相距 6，粗字重下仍留 1.5',
    weights: { [P]: 1 },
    draw() { return [line(one(7 - gap), { n: 'c1', role: P }), line(one(7), { n: 'c2', role: P })]; },
    fx: { t: 'keys', on: [['c1'], ['c2']], by: true, stagger: 80, x: [u[0] * 1.5, -u[0] * 0.3], y: [u[1] * 1.5, -u[1] * 0.3] },
    allow: { keyline: '与单个折角同宽 16', size: '两笔折线前后排开，凸包是三角形' }
  };
}

// A turn: down the left, round a corner, out to the right with the head (corner-down-right);
// corner-up-left is the same turned half round.
function corner(flip, label) {
  const T = (pts) => (flip ? pts.map(([x, y]) => [24 - x, 24 - y]) : pts);
  return {
    label, key: 'square',
    plan: '主体：转弯的箭头（竖段、圆角、横段和头部一笔画成），头部与直箭头相同',
    weights: { [P]: 1 },
    draw(g) {
      const { h } = g, x0 = 3, y0 = 15, r = 5.5, tip = [22 - h, y0];
      const [a, b, c, d] = T([[x0, 2 + h], [x0, y0 - r], [x0 + r, y0], tip]);
      const hd = T(headPts(tip, [1, 0], L1));
      return [line(`M${n(a[0])} ${n(a[1])}L${n(b[0])} ${n(b[1])}A${r} ${r} 0 0 0 ${n(c[0])} ${n(c[1])}L${n(d[0])} ${n(d[1])}` + g.pl(hd), { n: 'arrow', role: P })];
    },
    fx: { t: 'keys', on: 'all', x: [flip ? -1.2 : 1.2, flip ? 0.25 : -0.25] },
    allow: { keyline: '横段在整像素 15 上，头部与单支箭头相同，下缘到 21.5', size: '转弯箭头是一笔折线，凸包缺一角' }
  };
}

// Two diagonal arrows, out to the corners (expand) or in from them (shrink).
function corners(out, label) {
  return {
    label, key: 'square',
    plan: out ? '主体：两支斜向箭头，从中间指向左上和右下两角；两支并用时箭头头部短一些（与上下排序相同）'
      : '主体：两支斜向箭头，从左上和右下两角指向中间；头部与展开相同',
    weights: { [P]: 1 },
    draw(g) {
      const one = (sg) => {
        const far = [12 + sg * 9, 12 + sg * 9], near = [12 + sg * (out ? 1.5 : 2), 12 + sg * (out ? 1.5 : 2)];
        return out ? arrow(g, near, far, L2) : arrow(g, far, near, L2);
      };
      return [line(one(-1), { n: 'a1', role: P }), line(one(1), { n: 'a2', role: P })];
    },
    fx: [{ t: 'keys', on: ['a1'], x: [out ? -1 : 1, 0], y: [out ? -1 : 1, 0] }, { t: 'keys', on: ['a2'], x: [out ? 1 : -1, 0], y: [out ? 1 : -1, 0] }],
    allow: { size: '两支斜向箭头在对角上，中间空出，凸包差一点到 16' }
  };
}

// Two straight arrows side by side, opposite ways.
function pair(vertical, label, plan) {
  const sw = (p) => (vertical ? p : [p[1], p[0]]);
  return {
    label, key: 'square', plan, weights: { [P]: 1 },
    draw(g) {
      const { h } = g, a = 2 + h, b = 22 - h;
      // vertical: up at x 7, down at x 17; across: left on top, right below
      const one = vertical ? [[7, b], [7, a]] : [[b, 7], [a, 7]], two = vertical ? [[17, a], [17, b]] : [[a, 17], [b, 17]];
      return [line(arrow(g, one[0], one[1], L2), { n: 'a1', role: P }), line(arrow(g, two[0], two[1], L2), { n: 'a2', role: P })];
    },
    fx: vertical ? [{ t: 'keys', on: ['a1'], y: [-1.2, 0.3] }, { t: 'keys', on: ['a2'], y: [1.2, -0.3] }]
      : [{ t: 'keys', on: ['a1'], x: [-1.2, 0.3] }, { t: 'keys', on: ['a2'], x: [1.2, -0.3] }],
    allow: { keyline: '两支箭头的杆在整像素 7 和 17 上，头部伸到 1.5 和 22.5' }
  };
}

// The hump of undo and redo: an arc over the top and the curved head at one end.
function hump(back, label) {
  return {
    label, key: 'square', light: [],
    plan: '主体：约 200° 的圆弧（从一侧越过顶部到另一侧）；辅助：箭头头部，与刷新同一做法：在弧端，沿弦回转',
    weights: { [P]: 0.8, [S]: 0.2 },
    draw(g) {
      const { h } = g, cx = 13.25, cy = 15.15, r = R_ARC - h;
      // undo: from the right end, counter-clockwise over the top, head at the left end
      const a0 = 12, a1 = -192;
      let arc = g.arc(cx, cy, r, a0, a1), hd = curveHead(cx, cy, r, a1, false);
      if (!back) { arc = g.arc(24 - cx, cy, r, 180 - a0, 180 - a1); hd = mirror(hd); }
      return [line(arc, { n: 'arc', role: P }), line(g.pl(hd), { n: 'head', role: S })];
    },
    // the hump swings the way its head points, about the arc's own centre, and springs home
    fx: { t: 'keys', on: 'all', o: [back ? 13.25 : 10.75, 15.15], r: back ? [-28, 4] : [28, -4] },
    allow: { keyline: '圆弧与刷新同径 18.5，头部在弧端向下伸出', size: '圆弧只越过顶部，凸包是扁的半圆' }
  };
}

// --- Arrows to and from a line, chevron pairs -----------------------------------------------------
// A drawing made pointing up, turned to face another way about the centre.
const TURN = { up: ([x, y]) => [x, y], right: ([x, y]) => [24 - y, x], down: ([x, y]) => [24 - x, 24 - y], left: ([x, y]) => [y, 24 - x] };
/** A chevron with its vertex at V, pointing along u, legs L along and across (CV, the one shape). */
const chev = (V, u, L = CV) => { const v = [-u[1], u[0]], B = [V[0] - u[0] * L, V[1] - u[1] * L]; return `M${n(B[0] + v[0] * L)} ${n(B[1] + v[1] * L)}L${n(V[0])} ${n(V[1])}L${n(B[0] - v[0] * L)} ${n(B[1] - v[1] * L)}`; };
// Two chevrons facing on one axis share the box: their legs are 6, as two arrows take a shorter head.
const CV2 = 6;

// An arrow up to a bar (to-line) or up from a bar (from-line), drawn pointing up and turned. The
// bar is 18 long, a little wider than the head; 4 lies between the bar and the arrow (centre lines).
function barArrow(dir, to, label) {
  const T = TURN[dir], u = DIRS[dir];
  // to: the bar and the head both sit at the front, so the whole moves 1 back toward the tail
  const d = to ? 1 : 0;
  return {
    label, key: 'square', fit: u[0] ? 'x' : 'y', ...(to ? { nudge: [-u[0] * d, -u[1] * d] } : {}),
    plan: to ? '主体：箭头（头部与单支箭头相同），指向前方的横线；辅助：横线，比箭头头部略宽。箭头尖与横线相距 4；横线和头部都在前端，整体向尾部挪 1'
      : '主体：箭头（头部与单支箭头相同），从横线出发；辅助：箭尾后方的横线，比箭头头部略宽。箭尾与横线相距 4',
    weights: to ? { [P]: 0.66, [S]: 0.34 } : { [P]: 0.64, [S]: 0.36 },
    draw(g) {
      const { h } = g, by = to ? 2 + h + d : 22 - h, tip = to ? by + 4 : 2 + h, tail = to ? 22 - h + d : by - 4;
      const [b0, b1] = [T([3, by]), T([21, by])];
      return [line(g.span(b0[0], b0[1], b1[0], b1[1]), { n: 'bar', role: S }), line(arrow(g, T([12, tail]), T([12, tip]), L1), { n: 'arrow', role: P })];
    },
    light: ['arrow'],
    // to: the arrow darts at the bar; from: it leaves the bar and springs back
    fx: { t: 'keys', on: ['arrow'], x: [u[0] * (to ? 1.2 : 1.6), -u[0] * 0.25], y: [u[1] * (to ? 1.2 : 1.6), -u[1] * 0.25] },
    allow: { size: '一支直箭头加一条横线，凸包是梯形，差一点到 16' }
  };
}

// Two chevrons on one axis, pointing apart (open) or toward each other (closed), legs CV2. The
// vertices (open) or the leg ends (closed) stay at 3 and 21 at every weight; 6 lies between them.
function chevPair(vertical, open, label) {
  const T = vertical ? (p) => p : ([x, y]) => [y, x];
  return {
    label, key: 'square', fit: vertical ? 'y' : 'x',
    plan: open ? '主体：两个相背的折角，尖端在两端，中间相距 6；两个折角对放时腿短一些（各 6），像两支箭头并用时头部短一些'
      : '主体：两个相向的折角，尖端在中间相对，相距 6，开口朝外；腿各 6，与上下折角相同',
    weights: { [P]: 1 },
    draw() {
      const a = open ? 3 : 3 + CV2, b = open ? 21 : 21 - CV2, ua = T(open ? [0, -1] : [0, 1]), ub = T(open ? [0, 1] : [0, -1]);
      return [line(chev(T([12, a]), ua, CV2), { n: 'c1', role: P }), line(chev(T([12, b]), ub, CV2), { n: 'c2', role: P })];
    },
    // the two move apart (open) or close in (closed) and spring back
    fx: [{ t: 'keys', on: ['c1'], ...(vertical ? { y: [open ? -1.2 : 1.2, 0] } : { x: [open ? -1.2 : 1.2, 0] }) }, { t: 'keys', on: ['c2'], ...(vertical ? { y: [open ? 1.2 : -1.2, 0] } : { x: [open ? 1.2 : -1.2, 0] }) }],
    allow: { keyline: '对放的折角腿各 6，宽 14', size: '两笔折线上下对放，凸包是窄的六边形' }
  };
}

// A chevron against a bar: to the first (left) or the last (right). The bar is as tall as the
// chevron and 4 from its vertex.
function chevEnd(last, label) {
  const M = last ? ([x, y]) => [24 - x, y] : (p) => p;
  return {
    label, key: 'square',
    plan: '主体：折角（与单个折角同形），指向一侧；辅助：折角尖前方的竖线，与折角同高，相距 4',
    weights: { [P]: 0.6, [S]: 0.4 },
    draw(g) {
      const [bx] = M([7, 0]), V = M([11, 12]);
      return [line(g.seg(bx, 5, bx, 19), { n: 'bar', role: S }), line(chev(V, [last ? 1 : -1, 0]), { n: 'chev', role: P })];
    },
    fx: { t: 'keys', on: ['chev'], x: [last ? 1.2 : -1.2, last ? -0.2 : 0.2] },
    allow: { keyline: '折角本身小，与单个折角同高 16', size: '一笔折线加一条竖线，凸包本来就窄' }
  };
}


// --- Block arrows, arrows at a dot, turns, double-headed arrows -----------------------------------
/** A clockwise polygon given by its outer edge, moved in by d along every edge (its centre line). */
function inset(pts, d) {
  const N = pts.length, off = pts.map((p, i) => {
    const q = pts[(i + 1) % N], [ux, uy] = unit(q[0] - p[0], q[1] - p[1]);
    return [[p[0] - uy * d, p[1] + ux * d], [ux, uy]];
  });
  return off.map((_, i) => {
    const [a, u] = off[(i + N - 1) % N], [b, v] = off[i], det = u[0] * v[1] - u[1] * v[0];
    if (Math.abs(det) < 1e-9) return b;
    const t = ((b[0] - a[0]) * v[1] - (b[1] - a[1]) * v[0]) / det;
    return [a[0] + u[0] * t, a[1] + u[1] * t];
  });
}
// The block arrow, pointing up, by its outer edge: a head with 45° sides from the tip down to its
// base at y hb, and a shaft x 7..17 down to y sb (straight edges on whole pixels). The rounded tip
// takes back 0.85, so the tip is drawn out to 1.15 and its ink reaches 2.
const blockPts = (hb, sb) => { const t = 1.15, w = hb - t; return [[12, t], [12 + w, hb], [17, hb], [17, sb], [7, sb], [7, hb], [12 - w, hb]]; };
const BLOCK_R = [1.1, 1, 0, 1.75, 1.75, 0, 1];
const block = (g, T, hb, sb) => g.polygon(inset(blockPts(hb, sb), g.h).map(T), BLOCK_R);

function big(dir, label) {
  const T = TURN[dir], u = DIRS[dir];
  return {
    label, key: 'square', fit: u[0] ? 'x' : 'y',
    plan: '主体：空心的粗箭头（一个闭合外形）：45° 斜边的头部高 12、宽 20，杆宽 10；尖角圆角 1，凹角为 0',
    weights: { [P]: 1 },
    draw(g) { return [shell(block(g, T, 14, 22), { n: 'arrow', role: P })]; },
    fx: { t: 'keys', on: 'all', x: [u[0] * 1.4, -u[0] * 0.3], y: [u[1] * 1.4, -u[1] * 0.3] }
  };
}
// The block arrow shortened, with a dash behind its tail, as wide as the shaft.
function bigDash(dir, label) {
  const T = TURN[dir], u = DIRS[dir];
  return {
    label, key: 'square', fit: u[0] ? 'x' : 'y',
    plan: '主体：空心的粗箭头（与粗箭头同形，头部矮一些、宽 18，杆短一些）；辅助：杆尾后方的一条短横线，与杆同宽，相距 2',
    weights: { [P]: 0.84, [S]: 0.16 },
    draw(g) {
      const a = T([7, 21]), b = T([17, 21]);
      return [shell(block(g, T, 13, 18), { n: 'arrow', role: P }), line(g.span(a[0], a[1], b[0], b[1]), { n: 'dash', role: S })];
    },
    fx: { t: 'keys', on: ['arrow'], x: [u[0] * 1.3, -u[0] * 0.25], y: [u[1] * 1.3, -u[1] * 0.25] },
    allow: { keyline: '头部矮一些，宽 18，给横线留出位置', size: '头部矮一些给横线留出位置，凸包差一点到 16' }
  };
}

// An arrow leaving a dot (from: drawn up from a dot below) or arriving at it (to: drawn up to a
// dot above), turned to face dir. The dot is larger than a list dot, as it is half the sign; 2 lies between it and the
// shaft at every weight.
function dotArrow(dir, from, label) {
  const T = TURN[dir], u = DIRS[dir];
  return {
    label, key: 'square', fit: u[0] ? 'x' : 'y', ...(from ? { nudge: [-u[0] * 0.5, -u[1] * 0.5] } : {}),
    plan: from ? '主体：箭头（头部与单支箭头相同），从圆点出发；辅助：箭尾后方的实心圆点（比列表圆点大，是符号的一半），相距 2。头部在前端，整体向尾部挪 0.5'
      : '主体：箭头（头部与单支箭头相同），指向前方的实心圆点；辅助：圆点，相距 2',
    weights: { [P]: 0.8, [S]: 0.2 },
    draw(g) {
      const { h } = g, R = g.dr * 1.375;
      // the to-drawing is the from-drawing turned half round, its arrow reversed
      const W = from ? ([x, y]) => T([x, y + 0.5]) : (p) => TURN.down(T(p));
      const end = 22 - 2 * R - 2 - h, dc = W([12, 22 - R]);
      return [solid(g.circ(dc[0], dc[1], n(R)), { n: 'dot', role: S }), line(from ? arrow(g, W([12, end]), W([12, 2 + h]), L1) : arrow(g, W([12, 2 + h]), W([12, end]), L1), { n: 'arrow', role: P })];
    },
    light: ['arrow'],
    fx: { t: 'keys', on: ['arrow'], x: [u[0] * 1.2, -u[0] * 0.25], y: [u[1] * 1.2, -u[1] * 0.25] },
    allow: { size: '一支直箭头加一个圆点，凸包是细长的风筝形' }
  };
}

// The turn of corner-down-right (down the left, round a corner, out to the right) mapped by m;
// a reflection (det -1) reverses the arc.
function turnAs(m, flip, label) {
  return {
    label, key: 'square',
    plan: '主体：转弯的箭头（竖段、圆角、横段和头部一笔画成），与向右下转弯同形，转到另一个方向',
    weights: { [P]: 1 },
    draw(g) {
      const { h } = g, x0 = 3, y0 = 15, r = 5.5, tip = [22 - h, y0];
      const [a, b, c, d] = [[x0, 2 + h], [x0, y0 - r], [x0 + r, y0], tip].map(m);
      const hd = headPts(tip, [1, 0], L1).map(m);
      return [line(`M${n(a[0])} ${n(a[1])}L${n(b[0])} ${n(b[1])}A${r} ${r} 0 0 ${flip ? 1 : 0} ${n(c[0])} ${n(c[1])}L${n(d[0])} ${n(d[1])}` + g.pl(hd), { n: 'arrow', role: P })];
    },
    // the arrow pushes on the way its head points
    fx: (() => { const o = m([0, 0]), e = m([1, 0]), dx = e[0] - o[0], dy = e[1] - o[1]; return { t: 'keys', on: 'all', x: [dx * 1.2, -dx * 0.25], y: [dy * 1.2, -dy * 0.25] }; })(),
    allow: { keyline: '横段在整像素上，头部与单支箭头相同，外缘到 21.5', size: '转弯箭头是一笔折线，凸包缺一角' }
  };
}

// One line with a head at each end: across (horizontal), up and down, or along a diagonal.
function twoWay(kind, label) {
  const D2 = { h: [1, 0], v: [0, 1], d: [1, -1], d2: [1, 1] }[kind], diag = kind[0] === 'd';
  return {
    label, key: diag ? 'square' : 'live', ...(diag ? {} : { fit: kind === 'h' ? 'x' : 'y' }),
    plan: diag ? '主体：一条斜线，两端各一个箭头头部（与斜向箭头同法，腿落在横竖方向）；两个头时头部短一些'
      : '主体：一条直线，两端各一个箭头头部；两个头时头部短一些（腿各 4.5）',
    weights: { [P]: 1 },
    draw(g) {
      const { h } = g, u = unit(D2[0], D2[1]);
      // straight: ends at 1..23 by the ink; diagonal: tips in the corners of the square 2..22
      const r = diag ? 10 - h : 11 - h, A = diag ? [12 - D2[0] * r, 12 - D2[1] * r] : [12 - u[0] * r, 12 - u[1] * r], B = diag ? [12 + D2[0] * r, 12 + D2[1] * r] : [12 + u[0] * r, 12 + u[1] * r];
      return [line(g.seg(A[0], A[1], B[0], B[1]) + g.pl(headPts(B, u, L2)) + g.pl(headPts(A, [-u[0], -u[1]], L2)), { n: 'arrow', role: P })];
    },
    // 移动: slides one way, then the other, and settles
    fx: { t: 'keys', on: 'all', x: [D2[0] * 0.9, -D2[0] * 0.9, 0], y: [D2[1] * 0.9, -D2[1] * 0.9, 0] },
    allow: { size: diag ? '一条斜线两端各一个头，凸包差一点到 16' : '一条直线两端各一个头，凸包是细长的六边形' }
  };
}


// --- U-turns, folds, enclosed arrows --------------------------------------------------------------
// A U-turn: the head points back along the top line (y 9), which turns down round a half circle
// of radius 6 on the right and comes back along the bottom (y 21). back: the head on the left.
function uTurn(back, label) {
  const M = back ? (p) => p : ([x, y]) => [24 - x, y];
  return {
    label, key: 'square', light: [],
    plan: '主体：掉头的箭头（上横段、右侧半圆、下横段和头部一笔画成），头部与单支箭头相同',
    weights: { [P]: 1 },
    draw(g) {
      const { h } = g, r = 6, x1 = 22 - h - r, tip = M([2 + h, 9]), [a, b, c] = [[x1, 9], [x1, 9 + 2 * r], [10, 9 + 2 * r]].map(M);
      return [line(`M${n(tip[0])} ${n(tip[1])}L${n(a[0])} ${n(a[1])}A${r} ${r} 0 0 ${back ? 1 : 0} ${n(b[0])} ${n(b[1])}L${n(c[0])} ${n(c[1])}` + g.pl(headPts(tip, [back ? -1 : 1, 0], L1)), { n: 'arrow', role: P })];
    },
    fx: { t: 'keys', on: 'all', x: [back ? -1.2 : 1.2, back ? 0.25 : -0.25] },
    allow: { keyline: '上横段在整像素 9 上，头部与单支箭头相同，上缘到 2.5' }
  };
}

// Folding or unfolding about a dashed line across the middle: two arrows point at it (fold) or
// away from it (unfold), with the shorter head of two arrows. Drawn for the vertical fold and
// turned a quarter for the horizontal one.
function fold(vertical, closing, label) {
  const T = vertical ? (p) => p : ([x, y]) => [y, x];
  return {
    label, key: 'live',
    plan: closing ? '主体：上下两支箭头，指向中间；辅助：中间的虚线（三段短线，约占四分之一），表示折线。两支并用，头部用短的一种'
      : '主体：上下两支箭头，从中间指向两端；辅助：中间的虚线（三段短线，约占四分之一），表示折线。两支并用，头部用短的一种',
    weights: { [P]: 0.75, [S]: 0.25 },
    draw(g) {
      const { h } = g, far = 1 + h, near = 8;
      const one = (sg) => { const F = T([12, 12 + sg * (12 - far)]), N = T([12, 12 + sg * (12 - near)]); return closing ? arrow(g, F, N, L2) : arrow(g, N, F, L2); };
      const dash = [[1, 5], [10, 14], [19, 23]].map(([a, b]) => { const A = T([a, 12]), B = T([b, 12]); return g.span(A[0], A[1], B[0], B[1]); }).join('');
      return [line(dash, { n: 'line', role: S }), line(one(-1), { n: 'a1', role: P }), line(one(1), { n: 'a2', role: P })];
    },
    light: ['line'],
    fx: (() => { const k = closing ? 1.2 : -0.9, ax = vertical ? 'y' : 'x'; return [{ t: 'keys', on: ['a1'], [ax]: [k, 0] }, { t: 'keys', on: ['a2'], [ax]: [-k, 0] }]; })()
  };
}

// Arrows and chevrons in a circle or a rounded square (kit.mjs enclose): the symbol moves the
// way it points.
const encl = (icon, name, shape, label, k, u, on) => ({ ...enclose({ ...icon, name }, shape, { label, k }), fx: { t: 'keys', on, x: [u[0] * 1.1, -u[0] * 0.2], y: [u[1] * 1.1, -u[1] * 0.2] } });
// An arrow knocked out of a disc or a square (fill) would leave thin wedges of ink between the
// legs of its head and the shaft: in the fill the head is knocked out whole, a triangle squared
// off half a stroke behind the leg ends.
const solidHead = (icon) => ({
  ...icon,
  draw(g, ctx) {
    const L = icon.draw(g, ctx);
    const [a, t, b] = L.find((l) => l.n === 'arrow').d.match(/M[^M]*$/)[0].match(/-?[\d.]+/g).map(Number).reduce((r, v, i) => (i % 2 ? (r[r.length - 1].push(v), r) : [...r, [v]]), []);
    const [bx, by] = unit((a[0] + b[0]) / 2 - t[0], (a[1] + b[1]) / 2 - t[1]), k = g.h;
    // the other variants keep it hidden (ghost), so the motion finds it in every variant
    return [...L, solid(g.pl([t, a, [a[0] + bx * k, a[1] + by * k], [b[0] + bx * k, b[1] + by * k], b], true), { n: 'head', role: P, ...(ctx?.variant === 'fill' ? {} : { ghost: true }) })];
  }
});


// --- Loops, rings in space, arrows at an axis ------------------------------------------------------
// An iteration: a loop of 255° about (10, 10) that runs into a straight arrow along its
// bottom to the right (counter-clockwise), or mirrored (clockwise, out to the left).
function iteration(cw, label) {
  const M = cw ? ([x, y]) => [24 - x, y] : (p) => p;
  return {
    label, key: 'square', light: [],
    plan: `主体：一支箭头：${cw ? '顺' : '逆'}时针绕过一圈的圆弧和接着它的横段（一笔画成，圆弧 255°，横段沿圆的底边伸向${cw ? '左' : '右'}），以及头部（腿各 4.5，圆弧占去了下方的位置）。头部和圆弧是同一支箭头，不分角色`,
    weights: { [P]: 1 },
    draw(g) {
      const { h } = g, cx = 10, cy = 10, r = 8 - h, tip = [22 - h, cy + r], L = L2;
      const at = (a) => [cx + r * Math.cos((a * Math.PI) / 180), cy + r * Math.sin((a * Math.PI) / 180)];
      const [a, b] = [at(-15), tip].map(M), p = (q) => `${n(q[0])} ${n(q[1])}`;
      // from the loop's open end round to its bottom, then straight along the bottom
      const loop = `M${p(a)}A${n(r)} ${n(r)} 0 1 ${cw ? 1 : 0} ${p(M([cx, cy + r]))}L${p(b)}`;
      return [line(loop, { n: 'loop', role: P }), line(g.pl(headPts(tip, [1, 0], L).map(M)), { n: 'head', role: P })];
    },
    // 迭代: the whole loop is pushed on round its centre the way the arrow runs, and settles back
    fx: { t: 'keys', on: 'all', o: [cw ? 14 : 10, 10], r: [cw ? 16 : -16, cw ? -3 : 3], ms: 380 },
    allow: { keyline: '横段在整像素 17 上，头部下缘到 22.5' }
  };
}
// Arrows on one horizontal line pointing at a vertical axis through the middle (to) or away from it
// (from); the head of two arrows sharing the box (legs 4).
function axisArrows(to, label) {
  return {
    label, key: 'live', fit: 'x',
    plan: to ? '主体：左右两支箭头，指向中间；辅助：中间的竖线（轴），箭头尖离它 1.5' : '主体：左右两支箭头，从中间的竖线出发指向两端；辅助：中间的竖线（轴），箭尾离它 1.5',
    weights: { [P]: 0.66, [S]: 0.34 },
    draw(g) {
      const { h } = g, far = 1 + h, near = 12 - h - g.clear - h;
      const one = (sg) => { const F = [12 + sg * (12 - far), 12], N = [12 + sg * (12 - near), 12]; return to ? arrow(g, F, N, L2) : arrow(g, N, F, L2); };
      return [line(g.span(12, 2, 12, 22), { n: 'axis', role: S }), line(one(-1), { n: 'a1', role: P }), line(one(1), { n: 'a2', role: P })];
    },
    // the arrows push in to the axis (to) or out from it (from) and spring back
    fx: [{ t: 'keys', on: ['a1'], x: [to ? 0.9 : -0.9, 0] }, { t: 'keys', on: ['a2'], x: [to ? -0.9 : 0.9, 0] }],
    allow: { size: '左右两支箭头和一条竖线，凸包差一点到 16' }
  };
}


export default {
  'arrow-up': straight('up', '向上箭头'),
  'arrow-down': straight('down', '向下箭头'),
  'arrow-left': straight('left', '向左箭头'),
  'arrow-right': straight('right', '向右箭头'),
  'arrow-up-right': diagonal('up-right', '向右上箭头'),
  'arrow-up-left': diagonal('up-left', '向左上箭头'),
  'arrow-down-right': diagonal('down-right', '向右下箭头'),
  'arrow-down-left': diagonal('down-left', '向左下箭头'),
  'arrow-up-down': pair(true, '上下排序', '主体：左边向上、右边向下的两支箭头，相距 10；两支并排时头部的腿各 4.5（比单支的 5.5 短，才能与另一支的杆隔开）'),
  'arrow-left-right': pair(false, '左右互换', '主体：上面向左、下面向右的两支箭头，相距 10；头部与上下排序相同'),
  'chevron-up': chevron('up', '向上折角'),
  'chevron-down': chevron('down', '向下折角'),
  'chevron-left': chevron('left', '向左折角'),
  'chevron-right': chevron('right', '向右折角'),
  'chevrons-up': chevrons('up', '双上折角'),
  'chevrons-down': chevrons('down', '双下折角'),
  'corner-down-right': corner(false, '向右下转弯'),
  'corner-up-left': corner(true, '向左上转弯'),
  expand: corners(true, '展开'),
  shrink: corners(false, '收起'),
  'external-link': {
    label: '外部链接', key: 'square', anchor: 'base',
    plan: '主体：斜向箭头（从盒子里向右上伸出）；辅助：右上角开口的盒子。两者并用，头部用短的一种',
    weights: { [P]: 0.4, [S]: 0.6 },
    draw(g) {
      const { h } = g, c = 4 - h, x0 = 2 + h, x1 = 19 - h, y0 = 5 + h, y1 = 22 - h;
      return [
        line(`M11 ${n(y0)}H${n(x0 + c)}A${n(c)} ${n(c)} 0 0 0 ${n(x0)} ${n(y0 + c)}V${n(y1 - c)}A${n(c)} ${n(c)} 0 0 0 ${n(x0 + c)} ${n(y1)}H${n(x1 - c)}A${n(c)} ${n(c)} 0 0 0 ${n(x1)} ${n(y1 - c)}V13`, { n: 'box', role: S }),
        line(arrow(g, [10, 14], [22 - h, 2 + h], L2), { n: 'arrow', role: P })
      ];
    },
    area: (g) => [{ n: 'box', d: g.rr(2 + g.h, 5 + g.h, 17 - g.s, 17 - g.s, 4 - g.h) }],
    light: ['arrow'],
    fx: { t: 'keys', on: ['arrow'], x: [1.2, -0.2], y: [-1.2, 0.2] }
  },
  'log-in': {
    label: '登录', key: 'square', nudge: [-1, 0],
    plan: '主体：向右的箭头（走进门里）；辅助：右侧的门框（开口朝左）。箭头头部与单支箭头相同',
    weights: { [P]: 0.45, [S]: 0.55 },
    draw(g) {
      const { h } = g, c = 4.5 - h, xr = 21 - h, y0 = 2 + h, y1 = 22 - h;
      return [
        line(`M13 ${n(y0)}H${n(xr - c)}A${n(c)} ${n(c)} 0 0 1 ${n(xr)} ${n(y0 + c)}V${n(y1 - c)}A${n(c)} ${n(c)} 0 0 1 ${n(xr - c)} ${n(y1)}H13`, { n: 'door', role: S }),
        line(arrow(g, [1 + h, 12], [14, 12], L1), { n: 'arrow', role: P })
      ];
    },
    area: (g) => [{ n: 'door', d: g.rr(13, 2 + g.h, 8 - g.h, 20 - g.s, [0, 4.5 - g.h, 4.5 - g.h, 0]) }],
    light: ['arrow'],
    fx: { t: 'keys', on: ['arrow'], x: [1.6, -0.2] }
  },
  'log-out': {
    label: '退出', key: 'square', nudge: [1, 0],
    plan: '主体：向右的箭头（走出门外）；辅助：左侧的门框（开口朝右）。箭头头部与单支箭头相同',
    weights: { [P]: 0.45, [S]: 0.55 },
    draw(g) {
      const { h } = g, c = 4.5 - h, xl = 3 + h, y0 = 2 + h, y1 = 22 - h;
      return [
        line(`M11 ${n(y0)}H${n(xl + c)}A${n(c)} ${n(c)} 0 0 0 ${n(xl)} ${n(y0 + c)}V${n(y1 - c)}A${n(c)} ${n(c)} 0 0 0 ${n(xl + c)} ${n(y1)}H11`, { n: 'door', role: S }),
        line(arrow(g, [10, 12], [23 - h, 12], L1), { n: 'arrow', role: P })
      ];
    },
    area: (g) => [{ n: 'door', d: g.rr(3 + g.h, 2 + g.h, 8 - g.h, 20 - g.s, [4.5 - g.h, 0, 0, 4.5 - g.h]) }],
    light: ['arrow'],
    fx: { t: 'keys', on: ['arrow'], x: [0.8, -0.2] }
  },
  redo: hump(false, '重做'),
  undo: hump(true, '撤销'),
  'rotate-ccw': {
    label: '逆时针旋转', key: 'square', light: [],
    plan: '刷新的镜像：主体：300° 的圆弧，缺口在左上；辅助：箭头头部（在弧端，沿弦回转）',
    weights: { [P]: 0.8, [S]: 0.2 },
    draw(g) {
      const { h } = g, a1 = 235, cx = 12.25, cy = 12.75, r = R_ARC - h;
      return [line(g.arc(cx, cy, r, a1 + 300, a1), { n: 'arc', role: P }), line(g.pl(curveHead(cx, cy, r, a1, false)), { n: 'head', role: S })];
    },
    area: (g) => [{ n: 'arc', d: g.circ(12.25, 12.75, R_ARC - g.h) }],
    fx: { t: 'rotate', on: 'all', deg: -360, dip: 0.07 },
    allow: { keyline: '与刷新相同：箭头头部伸出圆弧，圆直径 18.5' }
  },
  sync: {
    label: '同步', key: 'square', light: [],
    plan: '主体：两段 120° 的圆弧，首尾相随；辅助：两个箭头头部，与刷新同一做法（两个头，比刷新多占一些）',
    weights: { [P]: 0.66, [S]: 0.34 },
    draw(g) {
      const { h } = g, r = R_ARC - h;
      return [
        line(g.arc(12, 12, r, -165, -45), { n: 'arc1', role: P }),
        line(g.pl(curveHead(12, 12, r, -45, true)), { n: 'head1', role: S }),
        line(g.arc(12, 12, r, 15, 135), { n: 'arc2', role: P }),
        line(g.pl(curveHead(12, 12, r, 135, true)), { n: 'head2', role: S })
      ];
    },
    area: (g) => [{ n: 'arc1', d: g.circ(12, 12, R_ARC - g.h) }],
    // 同步: the two arrows chase each other half a turn, landing on themselves
    fx: { t: 'rotate', on: 'all', deg: 180, dip: 0.07 },
    allow: { keyline: '与刷新同径 18.5，箭头头部伸出圆弧' }
  },
  merge: {
    label: '合并', key: 'square', light: [], nudge: [0, -0.5],
    plan: '主体：向上的箭头（合并后的去向），头部与单支箭头相同；辅助：从两个下角斜向汇入的两条支路。两条支路张开在下方，整体上移 0.5',
    weights: { [P]: 0.48, [S]: 0.52 },
    draw(g) {
      const { h } = g, up = 0.5, fy = 12 - up, by = 22 - h - up, dx = by - fy;
      return [
        line(g.seg(12 - dx, by, 12, fy), { n: 'left', role: S }),
        line(g.seg(12 + dx, by, 12, fy), { n: 'right', role: S }),
        line(arrow(g, [12, fy], [12, 2 + h - up], L1), { n: 'arrow', role: P })
      ];
    },
    fx: { t: 'draw', on: [['left', 'right'], 'arrow'] },
    allow: { keyline: '两条支路按 45° 汇入；按光学中心上移 0.5' }
  },
  split: {
    label: '拆分', key: 'square', light: [], nudge: [0, 1.5],
    plan: '主体：分向左上和右上的两支斜向箭头（两支并用，头部用短的一种）；辅助：下方的主干（只是一条短线，占一成多）。两支箭头张开在上方，分量偏上，整体下移到光学中心',
    weights: { [P]: 0.85, [S]: 0.15 },
    draw(g) {
      const { h } = g, dx = 9, ty = 5, fy = ty + dx;
      return [
        line(g.seg(12, 23 - h, 12, fy), { n: 'stem', role: S }),
        line(arrow(g, [12, fy], [12 - dx, ty], L2), { n: 'left', role: P }),
        line(arrow(g, [12, fy], [12 + dx, ty], L2), { n: 'right', role: P })
      ];
    },
    fx: { t: 'draw', on: ['stem', ['left', 'right']] },
    allow: { keyline: '两支箭头按 45° 张开；按光学中心下移' }
  },
  move: {
    label: '移动', key: 'live',
    plan: '主体：十字和四个方向的箭头头部；四个头在角上相邻，头部只能用最短的一种（腿各 3.5）',
    weights: { [P]: 1 },
    draw(g) {
      // one layer per arm (half shaft and head), so each can push out its own way
      const { h } = g, a = 1 + h, b = 23 - h, hd = (t, u) => g.pl(headPts(t, u, L4));
      return [
        line(g.seg(12, 12, 12, a) + hd([12, a], [0, -1]), { n: 'up', role: P, part: 'cross' }),
        line(g.seg(12, 12, 12, b) + hd([12, b], [0, 1]), { n: 'down', role: P, part: 'cross' }),
        line(g.seg(12, 12, a, 12) + hd([a, 12], [-1, 0]), { n: 'left', role: P, part: 'cross' }),
        line(g.seg(12, 12, b, 12) + hd([b, 12], [1, 0]), { n: 'right', role: P, part: 'cross' })
      ];
    },
    // 移动: the four arms push out each its own way and spring back
    fx: [
      { t: 'keys', on: ['up'], y: [-1, 0.2] }, { t: 'keys', on: ['down'], y: [1, -0.2] },
      { t: 'keys', on: ['left'], x: [-1, 0.2] }, { t: 'keys', on: ['right'], x: [1, -0.2] }
    ]
  },
  import: {
    anchor: 'base',
    label: '导入', key: 'square',
    plan: '主体：向下伸进盒子的箭头；辅助：上沿开口的盒子（与分享相同的做法）。箭头在盒子里，头部用短的一种，并像分享一样随字重略缩，粗字重下与盒沿仍留间距',
    weights: { [P]: 0.36, [S]: 0.64 },
    draw(g) {
      const { h, s } = g, x0 = 3 + h, x1 = 21 - h, y0 = 7 + h, yb = 22 - h, c = 4 - h, tip = 20.5 - 1.75 * s;
      return [
        line(`M7 ${n(y0)}H${n(x0 + c)}A${n(c)} ${n(c)} 0 0 0 ${n(x0)} ${n(y0 + c)}V${n(yb - c)}A${n(c)} ${n(c)} 0 0 0 ${n(x0 + c)} ${n(yb)}H${n(x1 - c)}A${n(c)} ${n(c)} 0 0 0 ${n(x1)} ${n(yb - c)}V${n(y0 + c)}A${n(c)} ${n(c)} 0 0 0 ${n(x1 - c)} ${n(y0)}H17`, { n: 'box', role: S }),
        line(arrow(g, [12, 2 + h], [12, tip], L2 - 1.2 * (s - 2)), { n: 'arrow', role: P })
      ];
    },
    area: (g) => [{ n: 'box', d: g.rr(3 + g.h, 7 + g.h, 18 - g.s, 15 - g.s, 4 - g.h) }],
    light: ['arrow'],
    fx: { t: 'keys', on: ['arrow'], y: [1.3, -0.2] },
    allow: { keyline: '盒子宽 18，与分享相同' }
  },
  export: {
    label: '导出', key: 'live', fit: 'y',
    plan: '主体：向右伸出的箭头（从页面里出发，头部用短的一种）；辅助：折角的文档页（右边中间开口，箭头从这里出去）。折角让它读作文档，与退出的门框区分',
    weights: { [P]: 0.4, [S]: 0.6 },
    draw(g) {
      // the page: 4..13 by centre line, its top-right corner folded off, its right edge open
      // from y 10 to 18 where the arrow leaves; the head keeps 2 clear of the page
      const { h } = g, x0 = 3 + h, x1 = 14 - h, y0 = 1 + h, y1 = 23 - h, c = 3 - h, f = 4, ay = 14;
      return [
        line(`M${n(x1)} 10V${n(y0 + f)}L${n(x1 - f)} ${n(y0)}H${n(x0 + c)}A${n(c)} ${n(c)} 0 0 0 ${n(x0)} ${n(y0 + c)}V${n(y1 - c)}A${n(c)} ${n(c)} 0 0 0 ${n(x0 + c)} ${n(y1)}H${n(x1 - c)}A${n(c)} ${n(c)} 0 0 0 ${n(x1)} ${n(y1 - c)}V18`, { n: 'page', role: S }),
        line(arrow(g, [8, ay], [23 - h, ay], L2), { n: 'arrow', role: P })
      ];
    },
    area: (g) => { const { h } = g, x0 = 3 + h, x1 = 14 - h, y0 = 1 + h, y1 = 23 - h, c = 3 - h; return [{ n: 'page', d: `M${n(x1)} ${n(y0 + 4)}L${n(x1 - 4)} ${n(y0)}H${n(x0 + c)}A${n(c)} ${n(c)} 0 0 0 ${n(x0)} ${n(y0 + c)}V${n(y1 - c)}A${n(c)} ${n(c)} 0 0 0 ${n(x0 + c)} ${n(y1)}H${n(x1 - c)}A${n(c)} ${n(c)} 0 0 0 ${n(x1)} ${n(y1 - c)}Z` }]; },
    light: ['arrow'],
    fx: { t: 'keys', on: ['arrow'], x: [0.9, -0.2] }
  },
  'chevrons-left': chevrons('left', '双左折角'),
  'chevrons-right': chevrons('right', '双右折角'),
  'chevrons-up-down': chevPair(true, true, '上下折角'),
  'chevrons-down-up': chevPair(true, false, '上下收拢'),
  'chevrons-left-right': chevPair(false, true, '左右折角'),
  'chevrons-right-left': chevPair(false, false, '左右收拢'),
  'chevron-first': chevEnd(false, '到最前'),
  'chevron-last': chevEnd(true, '到最后'),
  'arrow-up-to-line': barArrow('up', true, '移到顶部'),
  'arrow-down-to-line': barArrow('down', true, '移到底部'),
  'arrow-left-to-line': barArrow('left', true, '移到最左'),
  'arrow-right-to-line': barArrow('right', true, '移到最右'),
  'arrow-up-from-line': barArrow('up', false, '从底部向上'),
  'arrow-down-from-line': barArrow('down', false, '从顶部向下'),
  'arrow-left-from-line': barArrow('left', false, '从右侧向左'),
  'arrow-right-from-line': barArrow('right', false, '从左侧向右'),
  'arrow-big-up': big('up', '粗向上箭头'),
  'arrow-big-down': big('down', '粗向下箭头'),
  'arrow-big-left': big('left', '粗向左箭头'),
  'arrow-big-right': big('right', '粗向右箭头'),
  'arrow-big-up-dash': bigDash('up', '粗向上箭头（横线）'),
  'arrow-big-down-dash': bigDash('down', '粗向下箭头（横线）'),
  'arrow-up-from-dot': dotArrow('up', true, '从圆点向上'),
  'arrow-down-to-dot': dotArrow('down', false, '向下到圆点'),
  'corner-down-left': turnAs(([x, y]) => [24 - x, y], true, '换行'),
  'corner-up-right': turnAs(([x, y]) => [x, 24 - y], true, '向右上转弯'),
  'corner-right-down': turnAs(([x, y]) => [y, x], true, '向右下折返'),
  'corner-left-down': turnAs(([x, y]) => [24 - y, x], false, '向左下转弯'),
  'corner-right-up': turnAs(([x, y]) => [y, 24 - x], false, '向右上折返'),
  'corner-left-up': turnAs(([x, y]) => [24 - y, 24 - x], true, '向左上折返'),
  'move-horizontal': twoWay('h', '左右移动'),
  'move-vertical': twoWay('v', '上下移动'),
  'move-diagonal': twoWay('d', '斜向移动'),
  'move-diagonal-2': twoWay('d2', '反斜向移动'),
  'undo-2': uTurn(true, '返回'),
  'redo-2': uTurn(false, '前进'),
  'fold-vertical': fold(true, true, '上下折叠'),
  'unfold-vertical': fold(true, false, '上下展开'),
  'fold-horizontal': fold(false, true, '左右折叠'),
  'unfold-horizontal': fold(false, false, '左右展开'),
  'circle-arrow-up': encl(solidHead(straight('up', '向上箭头')), 'arrow-up', 'circle', '圆形向上箭头', 0.5, DIRS.up, ['arrow', 'head']),
  'circle-arrow-down': encl(solidHead(straight('down', '向下箭头')), 'arrow-down', 'circle', '圆形向下箭头', 0.5, DIRS.down, ['arrow', 'head']),
  'circle-arrow-left': encl(solidHead(straight('left', '向左箭头')), 'arrow-left', 'circle', '圆形向左箭头', 0.5, DIRS.left, ['arrow', 'head']),
  'circle-arrow-right': encl(solidHead(straight('right', '向右箭头')), 'arrow-right', 'circle', '圆形向右箭头', 0.5, DIRS.right, ['arrow', 'head']),
  'circle-arrow-up-right': encl(solidHead(diagonal('up-right', '向右上箭头')), 'arrow-up-right', 'circle', '圆形右上箭头', 0.5, [0.75, -0.75], ['arrow', 'head']),
  'square-arrow-up': encl(solidHead(straight('up', '向上箭头')), 'arrow-up', 'square', '方形向上箭头', 0.5, DIRS.up, ['arrow', 'head']),
  'square-arrow-down': encl(solidHead(straight('down', '向下箭头')), 'arrow-down', 'square', '方形向下箭头', 0.5, DIRS.down, ['arrow', 'head']),
  'square-arrow-left': encl(solidHead(straight('left', '向左箭头')), 'arrow-left', 'square', '方形向左箭头', 0.5, DIRS.left, ['arrow', 'head']),
  'square-arrow-right': encl(solidHead(straight('right', '向右箭头')), 'arrow-right', 'square', '方形向右箭头', 0.5, DIRS.right, ['arrow', 'head']),
  'square-arrow-up-right': encl(solidHead(diagonal('up-right', '向右上箭头')), 'arrow-up-right', 'square', '方形右上箭头', 0.5, [0.75, -0.75], ['arrow', 'head']),
  'circle-chevron-up': encl(chevron('up', '向上折角'), 'chevron-up', 'circle', '圆形向上折角', 0.52, DIRS.up, ['chev']),
  'circle-chevron-down': encl(chevron('down', '向下折角'), 'chevron-down', 'circle', '圆形向下折角', 0.52, DIRS.down, ['chev']),
  'circle-chevron-left': encl(chevron('left', '向左折角'), 'chevron-left', 'circle', '圆形向左折角', 0.52, DIRS.left, ['chev']),
  'circle-chevron-right': encl(chevron('right', '向右折角'), 'chevron-right', 'circle', '圆形向右折角', 0.52, DIRS.right, ['chev']),
  'square-chevron-up': encl(chevron('up', '向上折角'), 'chevron-up', 'square', '方形向上折角', 0.52, DIRS.up, ['chev']),
  'square-chevron-down': encl(chevron('down', '向下折角'), 'chevron-down', 'square', '方形向下折角', 0.52, DIRS.down, ['chev']),
  'square-chevron-left': encl(chevron('left', '向左折角'), 'chevron-left', 'square', '方形向左折角', 0.52, DIRS.left, ['chev']),
  'square-chevron-right': encl(chevron('right', '向右折角'), 'chevron-right', 'square', '方形向右折角', 0.52, DIRS.right, ['chev']),
  'iteration-cw': iteration(true, '顺时针迭代'),
  'iteration-ccw': iteration(false, '逆时针迭代'),
  'arrows-up-from-line': {
    label: '向上发布', key: 'square',
    light: ['a0', 'a1'],
    plan: '主体：并排的两支向上箭头（两个头并排，用最短的一种，腿各 3.5）；辅助：箭尾下方的横线（与从底部向上的横线同位），与箭尾相距 4',
    weights: { [P]: 0.7, [S]: 0.3 },
    draw(g) {
      const { h } = g, by = 22 - h, tail = by - 4, tip = 2 + h;
      return [line(g.span(2, by, 22, by), { n: 'bar', role: S }), ...[6, 18].map((x, i) => line(arrow(g, [x, tail], [x, tip], L4), { n: `a${i}`, role: P }))];
    },
    // the arrows rise from the line one after the other and settle back
    fx: { t: 'keys', on: [['a0'], ['a1']], by: true, stagger: 90, y: [-1.5, 0.25] },
    allow: { keyline: '两支箭头并排，杆在整像素 6 和 18 上，头部伸到 1.5 和 22.5' }
  },
  'rotate-3d': {
    label: '三维旋转', key: 'circle', nudge: [0, -1.2],
    plan: '主体：横放的椭圆环（与圆同宽，高 13），右前方留口，口前是箭头头部，表示绕竖直轴向右转',
    fit: 'x',
    weights: { [P]: 1 },
    draw(g) {
      const { h } = g, rx = 10.75 - h, ry = 6.5 - h, T = 60;
      const at = (t) => [12 + rx * Math.cos((t * Math.PI) / 180), 10.8 + ry * Math.sin((t * Math.PI) / 180)], p = (q) => `${n(q[0])} ${n(q[1])}`;
      // the ring runs counter-clockwise (its front to the right) from 10° over the top and round
      // the front to T, where the head points along it
      const E = at(T), tr = unit(rx * Math.sin((T * Math.PI) / 180), -ry * Math.cos((T * Math.PI) / 180));
      const ring = `M${p(at(10))}A${n(rx)} ${n(ry)} 0 1 0 ${p(E)}` + g.pl(headPts(E, tr, 3.85));
      return [line(ring, { n: 'ring', role: P })];
    },
    // 三维旋转: the arrow is drawn round the ring once, the way a turn about the axis runs
    fx: { t: 'draw', on: ['ring'] },
    allow: { size: '横放的椭圆环，凸包本来就扁' }
  },
  'arrows-to-axis-horizontal': axisArrows(true, '水平收拢'),
  'arrows-from-axis-horizontal': axisArrows(false, '水平展开')
};
