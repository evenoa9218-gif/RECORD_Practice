// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// layout: icons of this catalogue category (catalog.mjs), drawn by the rules in GUIDE.md.
// To draw: app-window kanban layout-dashboard columns rows grid sidebar panel-bottom list-view gallery-view
import { n, P, S, D, cup, arch, heart, pin, cloud, hill, flagCloth, star, gear, speaker, shell, line, solid } from '../parts.mjs';
import { counterOf, cornerOf } from '../kit.mjs';
import { tidied } from '../tidy.mjs';

// One window frame for the whole family: the landscape key shape with the corner of image, mail
// and inbox (4.25). Dividers sit on whole pixels at the same places in every icon:
//   thirds   x 9 and 15 (cells 5, 4 and 5 wide inside), y 9 and 15 (a bar 3 high top or bottom)
//   halves   x 12, y 12
// A divider runs from the inside of the frame on one side to the other, so it joins the frame.
const frame = (g) => shell(g.box(1, 3, 22, 18, 4.25), { n: 'frame', role: P });
const hz = (g, y, n0, x0 = 1 + g.s, x1 = 23 - g.s) => line(g.seg(x0, y, x1, y), { n: n0, role: D, on: 'frame' });
const vt = (g, x, n0, y0 = 3 + g.s, y1 = 21 - g.s) => line(g.seg(x, y0, x, y1), { n: n0, role: D, on: 'frame' });
// The square frame of the grids and sheets: the square key shape.
const BOX = (g) => g.box(2, 2, 20, 20, 5);

// A small chevron in a pane (open or close a panel): legs a along and 3 across, its vertex at
// (cx, cy) shifted half its depth forward, pointing along u. In the short panes of the top and
// bottom panels the depth gives way at heavy weights, so it keeps the counter clear of the lines.
const paneChev = (g, cx, cy, u, a = 3) => {
  const v = [-u[1], u[0]], V = [cx + (u[0] * a) / 2, cy + (u[1] * a) / 2], B = [V[0] - u[0] * a, V[1] - u[1] * a];
  return line(`M${n(B[0] + v[0] * 3)} ${n(B[1] + v[1] * 3)}L${n(V[0])} ${n(V[1])}L${n(B[0] - v[0] * 3)} ${n(B[1] - v[1] * 3)}`, { n: 'chev', role: D, on: 'frame' });
};
// (outline: the counter clear of the lines; fill: a stroke of ink between the holes and the edge)
const shortDepth = (g) => Math.min(3, 12 - 2.5 * g.s - 2 * counterOf(g.s), 12 - 3.5 * g.s);
// A side panel (divider at x) with a chevron in the main pane pointing along dx: the panel opens
// (the chevron points away from it) or closes (toward it).
function sidePanel(x, dx, label, open) {
  const cx = x < 12 ? 15.5 : 8.5;
  return {
    label, key: 'landscape', ends: 'in',
    plan: `主体：窗口外框；细节：${x < 12 ? '左' : '右'}侧边栏的竖线（x ${x}），以及主区域中间的小折角（指向${dx > 0 ? '右' : '左'}，表示${open ? '展开' : '收起'}侧边栏）`,
    weights: { [P]: 0.76, [D]: 0.24 },
    draw(g) { return [frame(g), vt(g, x, 'v'), paneChev(g, cx, 12, [dx, 0])]; },
    // the panel slides out to its place (open) or folds away and back (close); the chevron points
    fx: [open ? { t: 'from', on: ['v'], x: x < 12 ? -4 : 4 } : { t: 'keys', on: ['v'], x: [x < 12 ? -3.5 : 3.5, 0.3] }, { t: 'keys', on: ['chev'], x: [dx * 1.2, -dx * 0.2] }]
  };
}
// A top or bottom panel (divider at y) with a chevron in the other pane pointing along dy.
function endPanel(y, dy, label, open) {
  return {
    label, key: 'landscape', ends: 'in',
    plan: `主体：窗口外框；细节：${y < 12 ? '顶部' : '底部'}面板的横线（y ${y}），以及另一块区域中间的小折角（指向${dy > 0 ? '下' : '上'}，表示${open ? '展开' : '收起'}面板）；区域矮，粗字重下折角变浅，与横线和外框仍留 2（粗字重 1.75）`,
    weights: { [P]: 0.7, [D]: 0.3 },
    draw(g, ctx) {
      // the chevron sits in the middle of the free pane: between the divider and the frame's
      // inner edge, or in the fill between the divider's hole and the outer edge
      const { h } = g, e = ctx?.variant === 'fill' ? 0 : g.s, cy = y < 12 ? (y + h + 21 - e) / 2 : (3 + e + y - h) / 2;
      return [frame(g), hz(g, y, 'h'), paneChev(g, 12, cy, [0, dy], shortDepth(g))];
    },
    fx: [open ? { t: 'from', on: ['h'], y: y < 12 ? -4 : 4 } : { t: 'keys', on: ['h'], y: [y < 12 ? -3 : 3, 0.3] }, { t: 'keys', on: ['chev'], y: [dy * 0.8, -dy * 0.15] }]
  };
}

// Tiles: rounded squares and bars laid out in the square 2..22 with 2 between them.
const tile = (g, x0, y0, x1, y1, nm, role = P) => shell(g.box(x0, y0, x1 - x0, y1 - y0, cornerOf(Math.min(x1 - x0, y1 - y0))), { n: nm, role });
function tiles(label, plan, boxes, weights = { [P]: 1 }) {
  return {
    label, key: 'square', plan, weights,
    draw(g) { return boxes.map(([a, b, c, d, r], i) => tile(g, a, b, c, d, `t${i}`, r)); },
    // the tiles fall into place one after another
    fx: { t: 'keys', on: boxes.map((_, i) => [`t${i}`]), by: true, stagger: 70, o: [12, 12], s: [0.86, 1.03] }
  };
}


// Align and distribute objects: rounded bars by an axis line, drawn with the axis upright (the
// bars lie across it, one longer than the other) and transposed for the horizontal axis.
const TR = { v: (p) => p, h: ([x, y]) => [y, x] };
const bar = (g, T, x0, y0, x1, y1, nm) => { const [a, b] = [T([x0, y0]), T([x1, y1])]; return shell(g.box(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 2), { n: nm, role: P }); };
const axisLine = (g, T, x, y0, y1, nm) => { const [a, b] = [T([x, y0]), T([x, y1])]; return line(g.seg(a[0], a[1], b[0], b[1]), { n: nm, role: S }); };
// align: the bars (8 thick, 2 apart) laid against the axis at the start, across it at the centre,
// or against it at the end.
function alignTo(axis, at, label) {
  const T = TR[axis], d = axis === 'v' ? 'x' : 'y';
  const [top, bot, ax] = { start: [[5, 23], [5, 14], 1], center: [[1, 23], [5, 19], 12], end: [[1, 19], [10, 19], 23] }[at];
  const side = { start: axis === 'v' ? '左' : '上', center: '中', end: axis === 'v' ? '右' : '下' }[at];
  return {
    label, key: 'live',
    plan: `主体：一长一短两根圆角条（厚 8，相距 2）；辅助：${axis === 'v' ? '竖' : '横'}向的对齐线（${side}${at === 'center' ? '线穿过两根条' : '侧，两根条贴着它'}）`,
    weights: at === 'center' ? { [P]: 0.8, [S]: 0.2 } : { [P]: 0.76, [S]: 0.24 },
    draw(g) {
      const { h } = g;
      // the axis at an end is placed by its outer edge, so it stays inside 1..23 at every weight
      const x = ax === 1 ? 1 + h : ax === 23 ? 23 - h : ax;
      return [axisLine(g, T, x, 1 + h, 23 - h, 'axis'), bar(g, T, top[0], 3, top[1], 11, 'b0'), bar(g, T, bot[0], 13, bot[1], 21, 'b1')];
    },
    // the shorter bar comes in from out of line and settles against the axis
    fx: { t: 'from', on: ['b1'], [d]: { start: 4, center: 3, end: -4 }[at] }
  };
}
// distribute: two bars (8 thick, 6 apart, one longer) standing across the axis, spread out
// (center: a line through the middle of each), pushed to the ends (between: a line at each end,
// on the bars' outer sides) or gathered about a centre line (justify).
function distribute(axis, how, label) {
  const T = TR[axis], d = axis === 'v' ? 'y' : 'x';
  // points are given as [along, across]: the bars stand upright side by side in the horizontal
  // family and lie one above the other in the vertical one
  const H = (p) => T(p);
  const plans = {
    center: '主体：一高一矮两根竖条（宽 8，相距 6）；辅助：每根条中线上下伸出的短线，表示按中心等距分布',
    between: '主体：一高一矮两根竖条，分别贴着两端；辅助：两端的竖线，与竖条外侧重合，表示两端分布',
    justify: '主体：一高一矮两根竖条，分在中线两侧；辅助：中间的竖线，表示向中间排列'
  };
  const across = axis === 'v' ? (s) => s.replace(/竖条/g, '横条').replace(/竖线/g, '横线').replace('上下伸出', '左右伸出') : (s) => s;
  return {
    label, key: 'live',
    plan: across(plans[how]),
    weights: { center: { [P]: 0.78, [S]: 0.22 }, between: { [P]: 0.78, [S]: 0.22 }, justify: { [P]: 0.8, [S]: 0.2 } }[how],
    draw(g) {
      const { h } = g;
      // bars by their outer edges: [x0, x1] across, [y0, y1] along
      const B = { center: [[1, 9, 4, 20], [15, 23, 6, 18]], between: [[1, 9, 4, 20], [15, 23, 6, 18]], justify: [[1, 9, 4, 20], [15, 23, 6, 18]] }[how];
      const bars = B.map(([x0, x1, y0, y1], i) => { const [a, b] = [H([y0, x0]), H([y1, x1])]; return shell(g.box(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 2), { n: `b${i}`, role: P }); });
      const seg = (x, y0, y1, nm) => { const [a, b] = [H([y0, x]), H([y1, x])]; return line(g.seg(a[0], a[1], b[0], b[1]), { n: nm, role: S }); };
      const lines = how === 'center' ? B.map(([x0, x1, y0, y1], i) => { const c = (x0 + x1) / 2, a = H([1 + h, c]), b = H([y0 + h, c]), e = H([y1 - h, c]), f = H([23 - h, c]); return line(g.seg(a[0], a[1], b[0], b[1]) + g.seg(e[0], e[1], f[0], f[1]), { n: `l${i}`, role: S }); })
        : how === 'between' ? [seg(1 + h, 1 + h, 23 - h, 'l0'), seg(23 - h, 1 + h, 23 - h, 'l1')] : [seg(12, 1 + h, 23 - h, 'l0')];
      return [...lines, ...bars];
    },
    fx: how === 'center' ? [{ t: 'keys', on: ['b0', 'l0'], [d]: [-1, 0] }, { t: 'keys', on: ['b1', 'l1'], [d]: [1, 0] }]
      : how === 'between' ? [{ t: 'from', on: ['b0'], [d]: 4 }, { t: 'from', on: ['b1'], [d]: -4 }]
        : [{ t: 'from', on: ['b0'], [d]: -1 }, { t: 'from', on: ['b1'], [d]: 1 }]
  };
}


// The four corners of a selection or a screen (group, fullscreen): an L in each corner of the
// square 2..22, legs 6 by the ink, rounded with the corner of the square.
const corners4 = (g) => {
  const { h } = g, r = 4 - h, K = 6 - 2 * h;
  return [[2 + h, 2 + h, 1, 1], [22 - h, 2 + h, -1, 1], [22 - h, 22 - h, -1, -1], [2 + h, 22 - h, 1, -1]].map(([x, y, sx, sy], i) =>
    line(`M${n(x)} ${n(y + sy * K)}V${n(y + sy * r)}A${n(r)} ${n(r)} 0 0 ${sx * sy > 0 ? 1 : 0} ${n(x + sx * r)} ${n(y)}H${n(x + sx * K)}`, { n: `c${i}`, role: S }));
};
// Dots of a drag handle, centres given; a little larger than list dots so the grid reads.
const dots = (g, xs, ys) => xs.flatMap((x) => ys.map((y) => [x, y])).map(([x, y], i) => solid(g.dot(x, y, 1.25), { n: `d${i}`, role: P }));
function gripOf(xs, ys, label, plan, fx, fit) {
  return { label, key: 'square', ...(fit ? { fit } : {}), plan, weights: { [P]: 1 }, draw(g) { return dots(g, xs, ys); }, fx };
}
// Half a square split in two: a bracket open toward the split, its ends 4 from the centre line.
const halfBox = (g, T, right) => {
  const { h } = g, c = 5 - h, x0 = right ? 22 - h : 2 + h, sx = right ? -1 : 1, xe = right ? 16 : 8, y0 = 2 + h, y1 = 22 - h;
  const P0 = [[xe, y0], [x0 + sx * c, y0], [x0, y0 + c], [x0, y1 - c], [x0 + sx * c, y1], [xe, y1]].map(T);
  const sw = right ? 1 : 0, t = (p) => `${n(p[0])} ${n(p[1])}`, flip = T([0, 1])[0] === 1;
  const w = flip ? 1 - sw : sw;
  return `M${t(P0[0])}L${t(P0[1])}A${n(c)} ${n(c)} 0 0 ${w} ${t(P0[2])}L${t(P0[3])}A${n(c)} ${n(c)} 0 0 ${w} ${t(P0[4])}L${t(P0[5])}`;
};
function splitSquare(vertical, label) {
  const T = vertical ? ([x, y]) => [y, x] : (p) => p;
  return {
    label, key: 'square',
    plan: `主体：方块分成${vertical ? '上下' : '左右'}两半（两个开口相对的半框，与方块同圆角）；辅助：中间的分隔线，与两半各相距 4`,
    weights: { [P]: 0.72, [S]: 0.28 },
    draw(g) {
      const { h } = g, a = T([12, 2 + h]), b = T([12, 22 - h]);
      return [line(halfBox(g, T, false), { n: 'p0', role: P }), line(halfBox(g, T, true), { n: 'p1', role: P }), line(g.seg(a[0], a[1], b[0], b[1]), { n: 'split', role: S })];
    },
    area: (g) => [{ n: 'p0', d: BOX(g) }],
    // the halves part from the split and come back
    fx: [{ t: 'keys', on: ['p0'], [vertical ? 'y' : 'x']: [-1.2, 0] }, { t: 'keys', on: ['p1'], [vertical ? 'y' : 'x']: [1.2, 0] }]
  };
}
// Three squares in a stack: two at opposite corners and one across the middle, either the middle
// one in front (bring to front) or behind both (send to back).
function stack3(front, label) {
  return {
    label, key: 'square',
    plan: front ? '主体：中间的方块（10），在最前面；辅助：左上和右下两个方块（10），被它挡住一角'
      : '主体：左上和右下两个方块（10，角对角），在前面；辅助：中间的方块（12），在最后面，只露出右上和左下两小角，墨量少',
    weights: front ? { [P]: 0.5, [S]: 0.5 } : { [P]: 0.86, [S]: 0.14 },
    draw(g) {
      // send to back: the two front squares are one layer, so they never cut each other
      const k = 10, c = 2.5, o = front ? {} : { occ: true, part: 'front' };
      const tl = shell(g.box(2, 2, k, k, c), { n: 'tl', role: front ? S : P, ...o }), br = shell(g.box(22 - k, 22 - k, k, k, c), { n: 'br', role: front ? S : P, ...o });
      const mid = front ? shell(g.box(7, 7, 10, 10, 2.5), { n: 'mid', role: P, occ: true }) : shell(g.box(6, 6, 12, 12, 3), { n: 'mid', role: S });
      return front ? [tl, br, mid] : [mid, tl, br];
    },
    fx: front ? { t: 'keys', on: ['mid'], o: [12, 12], s: [1.12, 0.98] } : { t: 'keys', on: ['mid'], o: [12, 12], s: [0.8, 1.02] },
    // send to back: the middle square shows only two small corners, each a piece of it on its own
    ...(front ? {} : { tidy: { scrap: 0 } })
  };
}


// --- Gaps, separators, galleries --------------------------------------------------------------------
// Drawings made for one axis and turned to the other by swapping x and y.
const SWAP = ([x, y]) => [y, x];
const boxT = (g, T, x, y, w, hh, c) => { const [a, b] = [T([x, y]), T([x + w, y + hh])]; return g.box(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), c); };
const spanT = (g, T, x1, y1, x2, y2) => { const [a, b] = [T([x1, y1]), T([x2, y2])]; return g.span(a[0], a[1], b[0], b[1]); };
// gap: two edges (full-height lines) with the space between them marked by a line across it,
// drawn for the horizontal gap and turned for the vertical one.
function gapOf(vertical, label) {
  const T = vertical ? SWAP : (p) => p, ax = vertical ? 'y' : 'x', g0 = vertical ? 'gy' : 'gx';
  return {
    label, key: 'square',
    light: ['mark'],
    plan: `主体：${vertical ? '上下两条横线' : '左右两条竖线'}（两个元素的边，与方块同长），相距 18；辅助：两者之间的${vertical ? '竖' : '横'}线，标出间距，离两边 1.5`,
    weights: { [P]: 0.76, [S]: 0.24 },
    draw(g) {
      const e = 3 + g.h + g.clear;
      return [line(spanT(g, T, 3, 2, 3, 22), { n: 'a', role: P }), line(spanT(g, T, 21, 2, 21, 22), { n: 'b', role: P }), line(spanT(g, T, e, 12, 24 - e, 12), { n: 'mark', role: S })];
    },
    // 间距: the bars move apart and the mark between them stretches with the space
    fx: [{ t: 'keys', on: ['a'], [ax]: [-0.8, 0] }, { t: 'keys', on: ['b'], [ax]: [0.8, 0] }, { t: 'keys', on: ['mark'], o: [12, 12], [g0]: [1.45, 1] }]
  };
}
// separator: a line across the middle with a chevron on each side pointing away from it.
function separator(vertical, label) {
  const T = vertical ? SWAP : (p) => p, ax = vertical ? 'x' : 'y';
  return {
    label, key: 'live',
    light: ['line'],
    plan: `主体：两侧各一个背向中线的折角（腿各 6，离线 2），说明把两边分开这个动作；辅助：中间的${vertical ? '竖' : '横'}线（分隔线，撑满可用区域）`,
    weights: { [P]: 0.58, [S]: 0.42 },
    draw(g) {
      const { h } = g, L = 6, v = 1 + h;
      const chev = (V, u) => { const [a, b, c] = [[V[0] - u[1] * 0 - L, V[1] - u[1] * L], V, [V[0] + L, V[1] - u[1] * L]].map(T); return g.pl([a, b, c]); };
      return [line(spanT(g, T, 1, 12, 23, 12), { n: 'line', role: S }), line(chev([12, v], [0, -1]), { n: 'c1', role: P }), line(chev([12, 24 - v], [0, 1]), { n: 'c2', role: P })];
    },
    // 分隔: the two sides are pushed apart by the line and come back
    fx: [{ t: 'keys', on: ['c1'], [ax]: [-1, 0] }, { t: 'keys', on: ['c2'], [ax]: [1, 0] }]
  };
}
// gallery at its end: the last card, with the two before it stacked behind as shorter lines
// (vertical: above it; horizontal: to its left).
function galleryEnd(vertical, label) {
  const T = vertical ? (p) => p : SWAP, ax = vertical ? 'y' : 'x';
  return {
    label, key: 'square',
    nudge: vertical ? [0, -1] : [-1, 0],
    plan: `主体：${vertical ? '下面' : '右边'}的卡片（20×12）；辅助：${vertical ? '上面' : '左边'}两条逐层变短的线（前面卡片的边，层层后退），间距 2。边线墨少，整体向边线一侧移 1，让重心居中`,
    weights: { [P]: 0.66, [S]: 0.34 },
    draw(g) {
      return [line(spanT(g, T, 6, 1 + g.h, 18, 1 + g.h), { n: 'l0', role: S }), line(spanT(g, T, 4, 6, 20, 6), { n: 'l1', role: S }), shell(boxT(g, T, 2, 9, 20, 12, 3), { n: 'card', role: P })];
    },
    // the last card slides in at the end and the ones behind settle after it
    fx: { t: 'from', on: [['card'], ['l1'], ['l0']], by: true, stagger: 70, [ax]: 2 }
  };
}
// The corners and middles of a dashed square (shapes.mjs square-dashed): four corner arcs and a
// short dash in the middle of each side.
function dashedSquare(g) {
  const { h } = g, a = 2 + h, b = 22 - h, c = 5 - h, m = Math.max(0.5, 12 - (a + c) - g.s - g.clear), R = n(c);
  const corner = (x0, y0, x1, y1) => `M${n(x0)} ${n(y0)}A${R} ${R} 0 0 1 ${n(x1)} ${n(y1)}`;
  return corner(a, a + c, a + c, a) + corner(b - c, a, b, a + c) + corner(b, b - c, b - c, b) + corner(a + c, b, a, b - c) +
    g.seg(12 - m, a, 12 + m, a) + g.seg(b, 12 - m, b, 12 + m) + g.seg(12 - m, b, 12 + m, b) + g.seg(a, 12 - m, a, 12 + m);
}


// --- Sheets, panels, boolean shapes -------------------------------------------------------------
// A rounded rectilinear polygon by its OUTER corners, clockwise: each edge moves in by half the
// stroke along its inward normal, so convex and concave corners both keep their outer place.
// Outer corner radii are given; the centre line takes them less half the stroke.
function outline(g, pts, radii) {
  const N = pts.length, h = g.h;
  const inN = (a, b) => { const dx = Math.sign(b[0] - a[0]), dy = Math.sign(b[1] - a[1]); return [-dy, dx]; };
  const cl = pts.map((p, i) => { const a = inN(pts[(i + N - 1) % N], p), b = inN(p, pts[(i + 1) % N]); return [p[0] + h * (a[0] + b[0]), p[1] + h * (a[1] + b[1])]; });
  return g.polygon(cl, radii.map((r) => Math.max(r - h, 0)));
}
// Two squares 13 across (corner 3.25) overlapping by 6: A at 2..15, B at 9..22. The corners where
// their edges cross are cut corners (1.5); the inner corners of a union are square.
// Corner brackets of a square's outline that is not part of the result (dashed in Figma and the
// like): an L at each named corner, legs 4.75 by the ink along each side, rounded with the
// square's corner.
function brackets(g, corners) {
  const { h } = g, c = 3.25 - h, K = 4.75 - 2 * h;
  return corners.map(([x, y, sx, sy]) => {
    const X = x + sx * h, Y = y + sy * h;
    return `M${n(X)} ${n(Y + sy * K)}V${n(Y + sy * c)}A${n(c)} ${n(c)} 0 0 ${sx * sy > 0 ? 1 : 0} ${n(X + sx * c)} ${n(Y)}H${n(X + sx * K)}`;
  }).join('');
}
const UNION = [[2, 2], [15, 2], [15, 9], [22, 9], [22, 22], [9, 22], [9, 15], [2, 15]];
const UNION_R = [3.25, 3.25, 0, 3.25, 3.25, 3.25, 0, 3.25];
const BOOL = '两个 13 的方块错开 7、重叠 6（与 Figma 的布尔运算图标同法）';


export default tidied({
  'app-window': {
    label: '应用窗口', key: 'landscape',
    ends: 'in',
    plan: '主体：窗口外框；细节：标题栏的分隔线（y 9）',
    weights: { [P]: 0.84, [D]: 0.16 },
    draw(g) { return [frame(g), hz(g, 9, 'bar')]; },
    // 打开窗口: the window grows open from its title bar
    fx: { t: 'keys', on: 'all', o: [12, 6], sy: [0.82], s: [0.96], ms: 220 }
  },
  kanban: {
    label: '看板', key: 'landscape',
    plan: '主体：窗口外框；细节：三列长短不一的卡片条（从同一条顶线往下，上下离外框内缘留出中宫）',
    weights: { [P]: 0.72, [D]: 0.28 },
    draw(g) {
      // the columns keep the counter clear of the frame at the top and below the longest one
      const { s, h } = g, c = counterOf(s), y0 = 3 + s + c + h, y1 = 21 - s - c - h;
      return [frame(g), ...[[7, 1], [12, 0.56], [17, 0.81]].map(([x, k], i) => line(g.seg(x, y0, x, y0 + (y1 - y0) * k), { n: `c${i}`, role: D, on: 'frame' }))];
    },
    fx: { t: 'keys', on: ['c0', 'c1', 'c2'], by: true, o: [12, 8], sy: [0.35, 1.04], stagger: 80 }
  },
  'layout-dashboard': {
    label: '数据看板', key: 'landscape',
    ends: 'in',
    plan: '主体：窗口外框；细节：中间一条竖线（x 12），左栏在 y 15、右栏在 y 9 各分一格，四格错开',
    weights: { [P]: 0.66, [D]: 0.34 },
    draw(g) { return [frame(g), vt(g, 12, 'v'), hz(g, 15, 'hl', 1 + g.s, 12), hz(g, 9, 'hr', 12, 23 - g.s)]; },
    fx: [{ t: 'keys', on: ['hl'], y: [-2.5, 0.3] }, { t: 'keys', on: ['hr'], y: [2.5, -0.3] }]
  },
  columns: {
    label: '分栏', key: 'landscape',
    ends: 'in',
    plan: '主体：窗口外框；细节：两条竖线（x 9 和 15），分成三栏等宽',
    weights: { [P]: 0.67, [D]: 0.33 },
    draw(g) { return [frame(g), vt(g, 9, 'v1'), vt(g, 15, 'v2')]; },
    fx: { t: 'draw', on: ['v1', 'v2'] }
  },
  rows: {
    label: '分行', key: 'landscape',
    ends: 'in',
    plan: '主体：窗口外框；细节：中间一条横线（y 12），分成上下两行',
    weights: { [P]: 0.84, [D]: 0.16 },
    draw(g) { return [frame(g), hz(g, 12, 'h')]; },
    fx: { t: 'draw', on: ['h'] }
  },
  grid: {
    label: '网格', key: 'landscape',
    ends: 'in',
    plan: '主体：窗口外框；细节：中间的竖线和横线（x 12、y 12），分成四格',
    weights: { [P]: 0.72, [D]: 0.28 },
    draw(g) { return [frame(g), vt(g, 12, 'v'), hz(g, 12, 'h')]; },
    fx: { t: 'draw', on: ['v', 'h'] }
  },
  sidebar: {
    label: '侧边栏', key: 'landscape',
    ends: 'in',
    plan: '主体：窗口外框；细节：左侧边栏的竖线（x 9，与分栏的第一条线同位）',
    weights: { [P]: 0.87, [D]: 0.13 },
    draw(g) { return [frame(g), vt(g, 9, 'v')]; },
    // 收起再展开侧边栏
    fx: { t: 'keys', on: ['v'], x: [-3.5, 0.3] }
  },
  'panel-bottom': {
    label: '底部面板', key: 'landscape',
    ends: 'in',
    plan: '主体：窗口外框；细节：底部面板的横线（y 15，与标题栏上下对称）',
    weights: { [P]: 0.84, [D]: 0.16 },
    draw(g) { return [frame(g), hz(g, 15, 'h')]; },
    // 收起再拉起底部面板
    fx: { t: 'keys', on: ['h'], y: [2, -0.3] }
  },
  'list-view': {
    label: '列表视图', key: 'landscape',
    plan: '主体：窗口外框；细节：两行，每行一个实心圆点和一条字线',
    weights: { [P]: 0.7, [D]: 0.3 },
    draw(g, ctx) {
      const { s } = g, r = Math.min(g.dr * 0.7, 1.15), fill = ctx?.variant === 'fill';
      // fill: the holes keep one stroke apart: the rows move apart, and the dot and its line
      // move apart evenly
      const dy = fill ? Math.max(2, s) : 2, ys = [12 - dy, 12 + dy], e = fill ? Math.max(0, s + r - 3) / 2 : 0;
      return [frame(g), ...ys.map((y, i) => solid(g.circ(6.5 - e, y, r), { n: `p${i}`, role: D, on: 'frame' })), ...ys.map((y, i) => line(g.span(9.5 + e, y, 18.5, y), { n: `l${i}`, role: D, on: 'frame' }))];
    },
    fx: { t: 'draw', on: ['l0', 'l1'] }
  },
  'gallery-view': {
    label: '画廊视图', key: 'landscape',
    ends: 'in',
    plan: '主体：窗口外框；细节：两条竖线（x 9、15）和一条横线（y 12），分成三列两行六格',
    weights: { [P]: 0.57, [D]: 0.43 },
    draw(g) { return [frame(g), vt(g, 9, 'v1'), vt(g, 15, 'v2'), hz(g, 12, 'h')]; },
    fx: { t: 'draw', on: ['h', 'v1', 'v2'] }
  },
  'panel-left-open': sidePanel(9, 1, '展开左侧栏', true),
  'panel-left-close': sidePanel(9, -1, '收起左侧栏', false),
  'panel-right': {
    label: '右侧栏', key: 'landscape',
    ends: 'in',
    plan: '主体：窗口外框；细节：右侧边栏的竖线（x 15，与分栏的第二条线同位）',
    weights: { [P]: 0.87, [D]: 0.13 },
    draw(g) { return [frame(g), vt(g, 15, 'v')]; },
    // 收起再展开右侧栏
    fx: { t: 'keys', on: ['v'], x: [3.5, -0.3] }
  },
  'panel-right-open': sidePanel(15, -1, '展开右侧栏', true),
  'panel-right-close': sidePanel(15, 1, '收起右侧栏', false),
  'panel-top-open': endPanel(9, 1, '展开顶部面板', true),
  'panel-top-close': endPanel(9, -1, '收起顶部面板', false),
  'panel-bottom-open': endPanel(15, -1, '展开底部面板', true),
  'panel-bottom-close': endPanel(15, 1, '收起底部面板', false),
  'tab-group': {
    label: '标签组', key: 'landscape', ends: 'in',
    plan: '主体：浏览器窗口外框；细节：上沿的一排标签：左边是当前标签，与下面的页面连通；右边两个标签下有一条横线把它们和页面隔开，中间一条竖线把两个标签分开',
    weights: { [P]: 0.72, [D]: 0.28 },
    draw(g) {
      const { h } = g, y = 10, top = 3 + h;
      return [
        frame(g),
        // the active tab's right side runs down to the tab bar, which runs on to the frame's right side
        line(`M10 ${n(top)}V${y}H${n(23 - h)}`, { n: 'bar', role: D, on: 'frame' }),
        line(g.seg(16, top, 16, y), { n: 'tab', role: D, on: 'frame' })
      ];
    },
    // 标签组: a tab is dragged along the bar and drops back into place
    fx: { t: 'keys', on: ['tab'], x: [2, 0], ms: 360 }
  },
  'panels-left-bottom': {
    label: '左栏和底栏', key: 'landscape', ends: 'in',
    plan: '主体：窗口外框；细节：左侧边栏的竖线（x 9，通到底），右边区域的底部面板横线（y 15，从竖线到右边）',
    weights: { [P]: 0.76, [D]: 0.24 },
    draw(g) { return [frame(g), vt(g, 9, 'v'), hz(g, 15, 'h', 9)]; },
    // the bar the other line ends on comes back without overshooting, so that line's end never
    // pokes past it
    fx: [{ t: 'keys', on: ['v'], x: [-3, 0] }, { t: 'keys', on: ['h'], y: [2, -0.3] }]
  },
  'panels-right-bottom': {
    label: '右栏和底栏', key: 'landscape', ends: 'in',
    plan: '主体：窗口外框；细节：右侧边栏的竖线（x 15，通到底），左边区域的底部面板横线（y 15，从左边到竖线）',
    weights: { [P]: 0.76, [D]: 0.24 },
    draw(g) { return [frame(g), vt(g, 15, 'v'), hz(g, 15, 'h', undefined, 15)]; },
    fx: [{ t: 'keys', on: ['v'], x: [3, 0] }, { t: 'keys', on: ['h'], y: [2, -0.3] }]
  },
  'panels-top-left': {
    label: '顶栏和左栏', key: 'landscape', ends: 'in',
    plan: '主体：窗口外框；细节：顶栏横线（y 9，通到两边），顶栏下方左侧边栏的竖线（x 9）',
    weights: { [P]: 0.76, [D]: 0.24 },
    draw(g) { return [frame(g), hz(g, 9, 'h'), vt(g, 9, 'v', 9)]; },
    fx: [{ t: 'keys', on: ['h'], y: [-2, 0] }, { t: 'keys', on: ['v'], x: [-3, 0.3] }]
  },
  'layout-grid': tiles('宫格布局', '主体：四个圆角方块（各 9，间距 2），排成两行两列', [[2, 2, 11, 11], [13, 2, 22, 11], [2, 13, 11, 22], [13, 13, 22, 22]]),
  'layout-list': {
    label: '列表布局', key: 'square', nudge: [1, 0],
    plan: '主体：左边上下两个圆角方块（各 9，间距 2）；辅助：每个方块右边两条字线，与方块上下居中。方块的分量在左，整体右移 1',
    weights: { [P]: 0.6, [S]: 0.4 },
    draw(g) {
      return [tile(g, 3, 2, 12, 11, 't0'), tile(g, 3, 13, 12, 22, 't1'), ...[4, 9, 15, 20].map((y, i) => line(g.span(15, y, 23, y), { n: `l${i}`, role: S }))];
    },
    fx: { t: 'draw', on: [['t0', 'l0', 'l1'], ['t1', 'l2', 'l3']] }
  },
  'layout-template': tiles('版式模板', '主体：上面一整条（20×9），下面左宽右窄两块（11×9、7×9），间距 2', [[2, 2, 22, 11], [2, 13, 13, 22], [15, 13, 22, 22]]),
  'layout-panel-left': tiles('左大右小布局', '主体：左边一条竖长块（9×20），右边上下两块（各 9），间距 2', [[2, 2, 11, 22], [13, 2, 22, 11], [13, 13, 22, 22]]),
  'layout-panel-top': tiles('上大下小布局', '主体：上面一条横长块（20×9），下面左右两块（各 9），间距 2', [[2, 2, 22, 11], [2, 13, 11, 22], [13, 13, 22, 22]]),
  'columns-2': {
    label: '两栏', key: 'landscape',
    ends: 'in',
    plan: '主体：窗口外框；细节：中间一条竖线（x 12），分成左右两栏',
    weights: { [P]: 0.87, [D]: 0.13 },
    draw(g) { return [frame(g), vt(g, 12, 'v')]; },
    fx: { t: 'draw', on: ['v'] }
  },
  'align-start-vertical': alignTo('v', 'start', '左对齐对象'),
  'align-center-vertical': alignTo('v', 'center', '水平居中对象'),
  'align-end-vertical': alignTo('v', 'end', '右对齐对象'),
  'align-start-horizontal': alignTo('h', 'start', '顶对齐对象'),
  'align-center-horizontal': alignTo('h', 'center', '垂直居中对象'),
  'align-end-horizontal': alignTo('h', 'end', '底对齐对象'),
  'align-horizontal-distribute-center': distribute('h', 'center', '水平等距分布'),
  'align-vertical-distribute-center': distribute('v', 'center', '垂直等距分布'),
  'align-horizontal-space-between': distribute('h', 'between', '水平两端分布'),
  'align-vertical-space-between': distribute('v', 'between', '垂直两端分布'),
  'align-horizontal-justify-center': distribute('h', 'justify', '水平居中排列'),
  'align-vertical-justify-center': distribute('v', 'justify', '垂直居中排列'),
  'grid-3x3': {
    label: '九宫格', key: 'square', ends: 'in',
    plan: '主体：方形外框（20）；细节：两条竖线和两条横线（x、y 各在 9 和 15），分成九格，每格内宽 4',
    weights: { [P]: 0.55, [D]: 0.45 },
    draw(g) {
      const { s } = g, f = shell(BOX(g), { n: 'frame', role: P });
      const l = (d, nm) => line(d, { n: nm, role: D, on: 'frame' });
      return [f, l(g.seg(9, 2 + s, 9, 22 - s), 'v1'), l(g.seg(15, 2 + s, 15, 22 - s), 'v2'), l(g.seg(2 + s, 9, 22 - s, 9), 'h1'), l(g.seg(2 + s, 15, 22 - s, 15), 'h2')];
    },
    fx: { t: 'draw', on: [['v1', 'h1'], ['v2', 'h2']] }
  },
  'app-windows': {
    label: '多窗口', key: 'live',
    plan: '主体：前面的窗口（17×13），带标题栏横线（细节）；辅助：后面错开的窗口（被前面的挡住，只露出上边和右边）',
    weights: { [P]: 0.5, [S]: 0.36, [D]: 0.14 },
    draw(g) {
      return [
        shell(g.box(6, 1, 17, 13, 3.25), { n: 'back', role: S }),
        shell(g.box(1, 10, 17, 13, 3.25), { n: 'front', role: P, occ: true }),
        line(g.seg(1 + g.s, 15, 18 - g.s, 15), { n: 'bar', role: D, on: 'front' })
      ];
    },
    ends: 'in',
    fx: [{ t: 'keys', on: ['front', 'bar'], x: [-0.9], y: [0.9] }, { t: 'keys', on: ['back'], x: [0.9], y: [-0.9] }]
  },
  ratio: {
    label: '比例', key: 'live',
    plan: '主体：前面的竖向矩形（10×22）；辅助：后面的横向矩形（22×10），被前面的挡住，只露出两侧。两种画幅交叉，表示切换比例',
    weights: { [P]: 0.72, [S]: 0.28 },
    draw(g) {
      return [shell(g.box(1, 7, 22, 10, 2.5), { n: 'wide', role: S }), shell(g.box(7, 1, 10, 22, 2.5), { n: 'tall', role: P, occ: true })];
    },
    // the tall frame steps back and the wide one comes forward, then they settle
    fx: [{ t: 'keys', on: ['tall'], o: [12, 12], s: [0.9, 1.02] }, { t: 'keys', on: ['wide'], o: [12, 12], s: [1.06, 0.99] }]
  },
  group: {
    label: '编组', key: 'square',
    plan: '主体：两个错开叠放的方块（8，错开 4，前面的挡住后面的一角）；辅助：四角的选框折角',
    weights: { [P]: 0.55, [S]: 0.45 },
    draw(g, ctx) {
      // In the fill only an L of the back square shows past the front one's clear band; the two
      // corners where it ends are no rounder than half the strip is wide, so no thin tip is left.
      // The corners come last, so the front square's clear band does not cut them.
      const e = ctx?.variant === 'fill' ? Math.min(2, (4 - g.g) / 2) : 2;
      return [shell(g.box(6, 6, 8, 8, [2, e, 2, e]), { n: 'a', role: P }), shell(g.box(10, 10, 8, 8, 2), { n: 'b', role: P, occ: true }), ...corners4(g)];
    },
    // the selection closes round the two objects
    fx: [{ t: 'keys', on: ['c0'], x: [-0.8, 0], y: [-0.8, 0] }, { t: 'keys', on: ['c1'], x: [0.8, 0], y: [-0.8, 0] }, { t: 'keys', on: ['c2'], x: [0.8, 0], y: [0.8, 0] }, { t: 'keys', on: ['c3'], x: [-0.8, 0], y: [0.8, 0] }]
  },
  ungroup: {
    label: '取消编组', key: 'square',
    plan: '主体：两个分开的横向方块（12×9），左上一个、右下一个，上下相距 2',
    weights: { [P]: 1 },
    draw(g) { return [shell(g.box(2, 2, 12, 9, 2.25), { n: 'a', role: P }), shell(g.box(10, 13, 12, 9, 2.25), { n: 'b', role: P })]; },
    fx: [{ t: 'keys', on: ['a'], x: [-1], y: [-0.8] }, { t: 'keys', on: ['b'], x: [1], y: [0.8] }]
  },
  frame: {
    label: '画框', key: 'live',
    plan: '主体：两条横线和两条竖线（在 6 和 18）交叉成井字，各伸出 5，表示设计稿的画框',
    weights: { [P]: 1 },
    draw(g) { return [line(g.span(1, 6, 23, 6) + g.span(1, 18, 23, 18), { n: 'h', role: P }), line(g.span(6, 1, 6, 23) + g.span(18, 1, 18, 23), { n: 'v', role: P })]; },
    fx: { t: 'draw', on: ['h', 'v'] }
  },
  fullscreen: {
    label: '全屏显示', key: 'square',
    plan: '主体：中间的屏幕（12×10 圆角矩形）；辅助：四角的折角，表示铺满',
    weights: { [P]: 0.45, [S]: 0.55 },
    draw(g) { return [...corners4(g), shell(g.box(6, 7, 12, 10, 2.5), { n: 'screen', role: P })]; },
    // the corners push out to the edges and the screen grows to meet them
    fx: [{ t: 'keys', on: ['screen'], o: [12, 12], s: [1.12, 0.99] }, { t: 'keys', on: ['c0'], x: [-0.6, 0], y: [-0.6, 0] }, { t: 'keys', on: ['c1'], x: [0.6, 0], y: [-0.6, 0] }, { t: 'keys', on: ['c2'], x: [0.6, 0], y: [0.6, 0] }, { t: 'keys', on: ['c3'], x: [-0.6, 0], y: [0.6, 0] }]
  },
  'square-split-horizontal': splitSquare(false, '左右分屏'),
  'square-split-vertical': splitSquare(true, '上下分屏'),
  'app-window-mac': {
    label: '桌面窗口', key: 'landscape',
    plan: '主体：窗口外框；细节：左上角的三个圆点（窗口按钮），间距 1.5',
    weights: { [P]: 0.84, [D]: 0.16 },
    draw(g) { return [frame(g), ...[6.5, 10.5, 14.5].map((x, i) => solid(g.circ(x, 8.5, 1.25), { n: `b${i}`, role: D, on: 'frame' }))]; },
    fx: { t: 'keys', on: [['b0'], ['b1'], ['b2']], by: true, stagger: 70, y: [-0.8, 0] }
  },
  dock: {
    label: '程序坞', key: 'landscape', ends: 'in',
    plan: '主体：屏幕外框；细节：顶部的菜单栏横线（y 9）和底部居中的一段短横线（程序坞，不碰边）',
    weights: { [P]: 0.75, [D]: 0.25 },
    draw(g) { return [frame(g), hz(g, 9, 'bar'), line(g.span(7, 15, 17, 15), { n: 'dock', role: D, on: 'frame' })]; },
    // the dock rises into view
    fx: { t: 'keys', on: ['dock'], y: [-1.2, 0.2] }
  },
  grip: gripOf([4, 12, 20], [4, 12, 20], '拖动手柄', '主体：九个实心圆点排成三行三列（间距 8），比列表圆点大一些', { t: 'orbit', on: 'all', R: 0.8 }),
  'grip-vertical': gripOf([7, 17], [4, 12, 20], '竖向拖动手柄', '主体：六个实心圆点排成三行两列，竖向拖动的手柄', { t: 'keys', on: 'all', y: [-0.9, 0.8, 0] }, 'y'),
  'grip-horizontal': gripOf([4, 12, 20], [7, 17], '横向拖动手柄', '主体：六个实心圆点排成两行三列，横向拖动的手柄', { t: 'keys', on: 'all', x: [-0.9, 0.8, 0] }, 'x'),
  'gallery-horizontal': {
    label: '横向轮播', key: 'live', fit: 'x',
    plan: '主体：中间的卡片（14×20）；辅助：两侧的竖线（左右两张卡片的边，露出一点）',
    weights: { [P]: 0.58, [S]: 0.42 },
    draw(g) { return [line(g.span(1 + g.h, 2, 1 + g.h, 22), { n: 'l', role: S }), line(g.span(23 - g.h, 2, 23 - g.h, 22), { n: 'r', role: S }), shell(g.box(5, 2, 14, 20, 3.5), { n: 'card', role: P })]; },
    // the card swipes aside and springs back
    fx: { t: 'keys', on: ['card'], x: [-1.6, 0.3] }
  },
  'gallery-thumbnails': {
    label: '缩略图', key: 'square',
    plan: '主体：上面的大图框（20×16）；辅助：下面一排三段短线（缩略图）',
    weights: { [P]: 0.78, [S]: 0.22 },
    draw(g) { return [shell(g.box(2, 2, 20, 16, 3.75), { n: 'big', role: P }), ...[[2, 7], [9.5, 14.5], [17, 22]].map(([a, b], i) => line(g.span(a, 21, b, 21), { n: `t${i}`, role: S }))]; },
    fx: { t: 'keys', on: [['t0'], ['t1'], ['t2']], by: true, stagger: 80, y: [-1, 0] }
  },
  'stretch-horizontal': {
    label: '横向拉伸', key: 'landscape',
    plan: '主体：上下两根横条（22×7，相距 4），撑满宽度',
    weights: { [P]: 1 },
    draw(g) { return [shell(g.box(1, 3, 22, 7, 1.75), { n: 'a', role: P }), shell(g.box(1, 14, 22, 7, 1.75), { n: 'b', role: P })]; },
    fx: { t: 'from', on: ['a', 'b'], o: [12, 12], sx: 0.7 }
  },
  'stretch-vertical': {
    label: '纵向拉伸', key: 'portrait',
    plan: '主体：左右两根竖条（7×22，相距 4），撑满高度',
    weights: { [P]: 1 },
    draw(g) { return [shell(g.box(3, 1, 7, 22, 1.75), { n: 'a', role: P }), shell(g.box(14, 1, 7, 22, 1.75), { n: 'b', role: P })]; },
    fx: { t: 'from', on: ['a', 'b'], o: [12, 12], sy: 0.7 }
  },
  'bring-to-front': stack3(true, '移到最前'),
  'send-to-back': stack3(false, '移到最后'),
  'split-view': {
    label: '分屏', key: 'landscape', ends: 'in',
    plan: '主体：左右并排的两个窗口（各 10×18，与窗口同高），相距 2；细节：每个窗口的标题栏横线（y 9，与应用窗口同位）',
    weights: { [P]: 0.82, [D]: 0.18 },
    draw(g) {
      const { s } = g;
      return [
        shell(g.box(1, 3, 10, 18, 3), { n: 'left', role: P }), shell(g.box(13, 3, 10, 18, 3), { n: 'right', role: P }),
        line(g.seg(1 + s, 9, 11 - s, 9), { n: 'barL', role: D, on: 'left' }), line(g.seg(13 + s, 9, 23 - s, 9), { n: 'barR', role: D, on: 'right' })
      ];
    },
    // 分屏: the one page splits down the middle and the two halves spring apart into place
    fx: [{ t: 'from', on: ['left', 'barL'], x: 1 }, { t: 'from', on: ['right', 'barR'], x: -1 }]
  },
  'gap-horizontal': gapOf(false, '水平间距'),
  'gap-vertical': gapOf(true, '垂直间距'),
  margin: {
    label: '外边距', key: 'square',
    plan: '主体：中间的方块（12×12），是元素本身；辅助：外圈的虚线方框（与虚线方框同形），表示元素外面留出的边距，与方块相距 2',
    weights: { [P]: 0.41, [S]: 0.59 },
    draw(g) { return [line(dashedSquare(g), { n: 'edge', role: S }), shell(g.box(6, 6, 12, 12, 3), { n: 'box', role: P })]; },
    area: (g) => [{ n: 'edge', d: BOX(g) }],
    // 外边距: the element draws in and the margin round it widens, then it settles back
    fx: { t: 'keys', on: ['box'], o: [12, 12], gx: [0.7, 1.03], gy: [0.7, 1.03], ms: 320 }
  },
  'separator-horizontal': separator(false, '水平分隔'),
  'separator-vertical': separator(true, '垂直分隔'),
  'gallery-vertical': {
    label: '纵向画廊', key: 'live', fit: 'y',
    plan: '主体：中间的卡片（20×14）；辅助：上下两条横线（上下两张卡片的边，露出一点），与横向轮播同法',
    weights: { [P]: 0.58, [S]: 0.42 },
    draw(g) { return [line(g.span(2, 1 + g.h, 22, 1 + g.h), { n: 't', role: S }), line(g.span(2, 23 - g.h, 22, 23 - g.h), { n: 'b', role: S }), shell(g.box(2, 5, 20, 14, 3.5), { n: 'card', role: P })]; },
    // the card swipes up and springs back
    fx: { t: 'keys', on: ['card'], y: [-1.6, 0.3] }
  },
  'gallery-vertical-end': galleryEnd(true, '纵向画廊末页'),
  'gallery-horizontal-end': galleryEnd(false, '横向画廊末页'),
  'rectangle-ellipsis': {
    label: '输入框', key: 'landscape', fit: 'x',
    plan: '主体：横向的圆角矩形（与横向矩形同形）；细节：中间一排三个实心圆点（输入的内容，太小，画不出线框）',
    weights: { [P]: 0.84, [D]: 0.16 },
    draw(g, ctx) {
      // fill: the dots are holes and keep most of a stroke of ink between them
      // the dots keep the counter clear of the field's inside
      const r = n(Math.min(g.dr, 6 - g.s - counterOf(g.s), ctx?.variant === 'fill' ? (5 - 0.9 * g.s) / 2 : Infinity));
      return [shell(g.box(1, 4, 22, 16, 4), { n: 'field', role: P }), ...[7, 12, 17].map((x, i) => solid(g.circ(x, 12, r), { n: `d${i}`, role: D, on: 'field', vc: i }))];
    },
    // 输入: the dots light one after another, as characters are typed
    fx: { t: 'variable', on: ['d0', 'd1', 'd2'], mode: 'iterative' }
  },
  form: {
    label: '表单', key: 'square',
    plan: '主体：上下两个输入框（20×7，相距 2）；辅助：右下的一段横线（提交按钮，长 10）',
    weights: { [P]: 0.86, [S]: 0.14 },
    draw(g) {
      return [shell(g.box(2, 2, 20, 7, 1.75), { n: 'f0', role: P, vc: 0 }), shell(g.box(2, 11, 20, 7, 1.75), { n: 'f1', role: P, vc: 1 }), line(g.span(12, 21, 22, 21), { n: 'button', role: S, vc: 2 })];
    },
    // 填表: the focus moves from field to field and on to the button
    fx: { t: 'variable', on: ['f0', 'f1', 'button'], mode: 'iterative', step: 200 }
  },
  sheet: {
    label: '工作表', key: 'square', ends: 'in',
    plan: '主体：方形外框（与九宫格同框）；细节：表头下沿的横线（y 9）和表头以下的一条竖线（x 9，行号列），与表格的十字分隔区分',
    weights: { [P]: 0.7, [D]: 0.3 },
    draw(g) {
      const { s } = g, l = (d, nm) => line(d, { n: nm, role: D, on: 'frame' });
      return [shell(BOX(g), { n: 'frame', role: P }), l(g.seg(2 + s, 9, 22 - s, 9), 'h1'), l(g.seg(9, 9, 9, 22 - s), 'v1')];
    },
    // 工作表: the header is ruled, then the column
    fx: { t: 'draw', on: ['h1', 'v1'], stagger: 130 }
  },
  'squares-unite': {
    label: '合并形状', key: 'square',
    plan: `主体：${BOOL}合并后的外形（一个闭合形，两处凹角为直角）`,
    weights: { [P]: 1 },
    draw(g) { return [shell(outline(g, UNION, UNION_R), { n: 'shape', role: P })]; },
    // 合并: the outline of the joined shape is traced round
    fx: { t: 'draw', on: ['shape'] }
  },
  'squares-subtract': {
    nudge: [1, 1],
    label: '减去形状', key: 'square',
    plan: `主体：${BOOL}，左上的方块减去右下的方块后剩下的 L 形（一个闭合形）；辅助：被减去的方块其余部分，只画三个角（像虚线框）。L 在左上、分量偏左上，整体向右下移 1`,
    weights: { [P]: 0.7, [S]: 0.3 },
    draw(g) {
      return [
        shell(outline(g, [[3, 3], [16, 3], [16, 10], [10, 10], [10, 16], [3, 16]], [3.25, 3.25, 1.5, 0, 1.5, 3.25]), { n: 'shape', role: P }),
        line(brackets(g, [[23, 10, -1, 1], [23, 23, -1, -1], [10, 23, 1, -1]]), { n: 'cut', role: S })
      ];
    },
    // 减去: the square that is taken away moves off and comes back
    fx: { t: 'keys', on: ['cut'], x: [0.9, 0], y: [0.9, 0] }
  },
  'squares-intersect': {
    label: '相交形状', key: 'square',
    plan: `主体：${BOOL}，两个方块的其余部分，各只画三个角（像虚线框），撑满方框；辅助：相交的部分（6×6，两角是原来方块的圆角，两角是交点的尖角）。相交的部分本身小，占不到四成，按辅助计；线性双色中两个方块用浅色，相交的部分保持深色`,
    weights: { [P]: 0.7, [S]: 0.3 },
    light: ['a', 'b'],
    draw(g) {
      return [
        line(brackets(g, [[2, 2, 1, 1], [15, 2, -1, 1], [2, 15, 1, -1]]), { n: 'a', role: P }),
        line(brackets(g, [[22, 9, -1, 1], [22, 22, -1, -1], [9, 22, 1, -1]]), { n: 'b', role: P }),
        shell(outline(g, [[9, 9], [15, 9], [15, 15], [9, 15]], [3.25, 1.5, 3.25, 1.5]), { n: 'shape', role: S })
      ];
    },
    // 相交: the two squares draw apart and back, leaving what they share
    fx: [{ t: 'keys', on: ['a'], x: [-0.9, 0], y: [-0.9, 0] }, { t: 'keys', on: ['b'], x: [0.9, 0], y: [0.9, 0] }]
  },
  'squares-exclude': {
    label: '排除形状', key: 'square',
    light: [], // one shape
    plan: `主体：${BOOL}合并后的外形（与合并形状同形），中间相交的部分挖空（线性中画出它的边，面性中镂空，两个 L 在凹角处分开）`,
    weights: { [P]: 1 },
    draw(g, ctx) {
      const { h } = g, fill = ctx?.variant === 'fill';
      return [
        shell(outline(g, UNION, UNION_R), { n: 'shape', role: P }),
        fill ? solid(g.rr(9 - h, 9 - h, 6 + 2 * h, 6 + 2 * h, [3.25 + h, 0, 3.25 + h, 0]), { n: 'hole', role: P, on: 'shape' })
          : line(g.polygon([[9 + h, 9 + h], [15 - h, 9 + h], [15 - h, 15 - h], [9 + h, 15 - h]], [3.25 - h, 0, 3.25 - h, 0]), { n: 'hole', role: P, on: 'shape' })
      ];
    },
    // 排除: the shared part is cut out again
    fx: { t: 'draw', on: ['hole'] }
  }
});
