// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// devices: icons of this catalogue category (catalog.mjs), drawn by the rules in GUIDE.md.
// To draw: tablet laptop desktop monitor tv watch keyboard mouse printer scanner server hard-drive cpu usb router bluetooth signal antenna nfc battery-medium battery-low battery-empty battery-charging plug save webcam game-console gamepad earbuds cast scan-qr
import { n, P, S, D, cup, arch, heart, pin, cloud, cloudAt, hill, flagCloth, star, gear, speaker, shell, line, solid } from '../parts.mjs';
import { slash, badge, keyBox, circ, gapOf, counterOf } from '../kit.mjs';
import { off, notched } from '../variants.mjs';
import { tidy } from '../tidy.mjs';
import { flatten, distance } from '../ends.mjs';

// Every screen (laptop, desktop, monitor, tv, cast) has the same outer corner radius.
const SCR = 3.5;

// A watch strap by its centre line: two legs w apart (x 8 and 16 by default) from the case (y0)
// to the edge of the portrait key shape, joined by a short bar with small corners. top: the strap
// above the case, or below it.
export function strap(g, y0, top = true, w = 8) {
  const { h } = g, e = top ? 1 + h : 23 - h, k = top ? 1 : -1, sw = top ? 1 : 0, a = 12 - w / 2, b = 12 + w / 2;
  return `M${n(a)} ${n(y0)}V${n(e + k)}A1 1 0 0 ${sw} ${n(a + 1)} ${n(e)}H${n(b - 1)}A1 1 0 0 ${sw} ${n(b)} ${n(e + k)}V${n(y0)}`;
}

// The battery of icons.mjs: case, positive terminal and up to three cells (2 wide, 2 apart).
function battery(g, cells) {
  const { s } = g, my = 3 - s / 2, x0 = 6, y0 = 5 + s + my, y1 = 19 - s - my, w = 2;
  return [
    shell(g.box(1, 5, 20, 14, 3.75), { n: 'body', role: P }),
    solid(g.rr(20, 10, 3, 4, [0, 1.25, 1.25, 0]), { n: 'nub', role: S }),
    ...Array.from({ length: cells }, (_, i) => solid(g.rr(x0 + i * 2 * w, y0, w, y1 - y0, 0.9), { n: `c${i}`, role: D, vc: i, on: 'body' }))
  ];
}

// The bluetooth rune by its centre line, moved dx across.
// Its top and bottom points are joins, which reach half a stroke past them.
const rune = (g, dx = 0) => { const t = 1 + g.h, b = 23 - g.h; return [[7, t + 5], [17, b - 5], [12, b], [12, t], [17, t + 5], [7, b - 5]].map(([x, y]) => [x + dx, y]); };
// The wifi of icons.mjs with only its first k arcs, each where it is in the full sign.
const wifi = (g, k) => {
  const cy = 20.8, q = (11 - g.h) / 10;
  return [
    solid(g.dot(12, cy, 1.1), { n: 'dot', role: D, vc: 0 }),
    ...[5.81, 11.3, 16.8].slice(0, k).map((r, i) => line(g.arc(12, cy, r * q, 233.5, 306.5), { n: `a${i + 1}`, role: P, vc: i + 1 }))
  ];
};
// The bars of signal: 3 wide and 3 apart on whole pixels (x 1..22), the first `lit` at full
// height, the rest a square stub on the base line (the primary part when none is lit). At heavy
// strokes the bars widen into the gaps, the outer edges staying on 1 and 22.
function bars(g, lit) {
  const w = 3 + (g.s - 2) * 0.6;
  return [14, 10, 6, 2].map((top, i) => {
    const x = 1 + i * 6 - ((w - 3) * i) / 3;
    return i < lit ? solid(g.area(x, top, w, 22 - top, 1), { n: `b${i}`, role: P, vc: i }) : solid(g.area(x, 22 - w, w, w, 1), { n: `b${i}`, role: lit ? S : P });
  });
}
// The body and earpiece of smartphone (icons.mjs).
const phone = (g) => { const y = 1 + g.s + 2 + g.h + Math.max(0, g.s - 2); return [shell(g.box(4, 1, 16, 22, 4.5), { n: 'phone', role: P }), line(g.seg(10, y, 14, y), { n: 'island', role: D, on: 'phone' })]; };
// A memory card by its outer edge: x 3..21, the top-right corner cut at 45° (as save's disk).
const card = (g) => { const { h } = g; return g.polygon([[3 + h, 1 + h], [15.5, 1 + h], [21 - h, 6.5], [21 - h, 23 - h], [3 + h, 23 - h]], [3.5 - h, 1, 1, 3.5 - h, 3.5 - h]); };
// The bolt of battery-charging, scaled by k about (cx, cy); a solid shape.
export const bolt = (g, cx, cy, k) => g.polygon([[13, 4], [7, 13], [10.5, 13], [9, 20], [15, 11], [11.5, 11]].map(([x, y]) => [cx + (x - 11) * k, cy + (y - 12) * k]), [0.8 * k, 0.8 * k, 0, 0.8 * k, 0.8 * k, 0]);
// A hard drive laid low (y 11..23), with the light and the read bar of hard-drive.
const drive = (g) => [
  shell(g.box(1, 11, 22, 12, 3.5), { n: 'case', role: P }),
  solid(g.circ(6.5, 17, Math.min(g.dr * 0.7, 1.15)), { n: 'led', role: D, on: 'case' }),
  line(g.seg(11, 17, 23 - g.s - counterOf(g.s) - g.h, 17), { n: 'bar', role: D, on: 'case' })
];
// The four corners of scan-qr's viewfinder (centre line).
function viewfinder(g) {
  const { h } = g, c = 5 - h, a = 2 + h, b = 22 - h, e = 9, f = 15;
  return `M${n(a)} ${e}V${n(a + c)}A${n(c)} ${n(c)} 0 0 1 ${n(a + c)} ${n(a)}H${e}` +
    `M${f} ${n(a)}H${n(b - c)}A${n(c)} ${n(c)} 0 0 1 ${n(b)} ${n(a + c)}V${e}` +
    `M${n(b)} ${f}V${n(b - c)}A${n(c)} ${n(c)} 0 0 1 ${n(b - c)} ${n(b)}H${f}` +
    `M${e} ${n(b)}H${n(a + c)}A${n(c)} ${n(c)} 0 0 1 ${n(a)} ${n(b - c)}V${f}`;
}
// The screen and stand of monitor.
const monitorParts = (g) => [
  shell(g.box(1, 2, 22, 15, SCR), { n: 'screen', role: P }),
  line(g.seg(12, 17 - g.h, 12, 21) + g.span(7, 21, 17, 21), { n: 'stand', role: S })
];

// A polygon given by its outer edge, moved in by d (half a stroke): its centre line. Each corner is
// where the two moved edges meet, so slanted sides keep the same width as upright ones.
function inset(pts, d) {
  const N = pts.length, A = pts.reduce((a, p, i) => a + p[0] * pts[(i + 1) % N][1] - pts[(i + 1) % N][0] * p[1], 0), k = A > 0 ? 1 : -1;
  const nrm = (p, q) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(-k * (q[1] - p[1])) / L, (k * (q[0] - p[0])) / L]; };
  return pts.map((p, i) => {
    const a = nrm(pts[(i - 1 + N) % N], p), b = nrm(p, pts[(i + 1) % N]), c = 1 + a[0] * b[0] + a[1] * b[1];
    return [p[0] + (d * (a[0] + b[0])) / c, p[1] + (d * (a[1] + b[1])) / c];
  });
}
// A slim pen by its outer edge, from its tip T to the end E: a short cone, then a body w across
// with a rounded end.
function penShape(g, T, E, w, cone) {
  const { h } = g, L = Math.hypot(E[0] - T[0], E[1] - T[1]), u = [(E[0] - T[0]) / L, (E[1] - T[1]) / L], v = [-u[1], u[0]], r = w / 2;
  const at = (a, b) => [T[0] + u[0] * a + v[0] * b, T[1] + u[1] * a + v[1] * b];
  const pts = inset([at(0, 0), at(cone, r), at(L, r), at(L, -r), at(cone, -r)], h);
  return g.polygon(pts, [0.6, 0.6, r - h, r - h, 0.6]);
}

// A badge (kit.mjs) whose mark is drawn here: mark(g, x, y) draws it about the centre of the 8 box
// in the bottom-right corner of the key shape, and it sits in the same round notch. The box stays
// inside 22 (the square key shape), so a mark that grows outward with the stroke keeps on the
// canvas, and its centre is on whole pixels.
export function markBadge(icon, mark, { label } = {}) {
  return {
    ...icon, label, base: icon.name, kind: 'badge', weights: null,
    draw(g, ctx) {
      const [, , x1, y1] = keyBox(icon.key), x = Math.min(x1, 22) - 4, y = Math.min(y1, 22) - 4;
      return [...icon.draw(g, ctx), { ...mark(g, x, y), n: 'badge', role: 'primary', part: 'badge', cutD: circ(x, y, 4 + 0.4 + gapOf(g.s)), at: [x, y] }];
    }
  };
}
// Badge marks for markBadge, outlined as the full-size icons are. Their centre lines are fixed, so
// a heavier stroke grows them outward and the inside stays open.
// The play triangle (play's proportions) about the centre of its smallest enclosing circle, its
// base on a whole pixel.
export const playMark = (g, x, y) => shell(g.polygon([[x - 2, y - 3.3], [x + 3.4, y], [x - 2, y + 3.3]], [0.8, 0.8, 0.8]));
// A bolt too small to stay open as zap's closed outline: an open zigzag, two slants joined by a
// level bar.
export const boltMark = (g, x, y) => line(g.pl([[x + 0.55, y - 3.3], [x - 1.65, y], [x + 1.65, y], [x - 0.55, y + 3.3]]));

// A rounded box (g.box, every corner rounded) left open along one side, as a line from the corner
// after that side round to the corner before it: for a box whose side lies wholly behind a part in
// front, so no short end of the side is left between that part's clear band and a corner.
const SIDES = { top: 3, right: 6, bottom: 9, left: 12 };
export function openBox(d, side) {
  // M, then a corner of two curves before each of the top, right, bottom and left (Z) sides
  const q = d.split(/(?=[LCZ])/), at = (k) => q[k].slice(1).trim().split(/\s+/).slice(-2).join(' ');
  const parts = [...q.slice(1, 12), `L${q[0].slice(1)}`, ...q.slice(1, 12)], i = SIDES[side] - 1;
  return `M${side === 'left' ? q[0].slice(1) : at(SIDES[side])}${parts.slice(i + 1, i + 12).join('')}`;
}

// Slash variants (kit.mjs slash, GUIDE.md §4.4). The slash's clear band runs along x = y and
// covers, measured across it (d = (x - y) / √2, up and right positive), from the slash's lower edge
// to a clear space past its upper edge.
const band = (s) => [-s / 2, s / 2 + gapOf(s)];
/** The object of a slash variant changed in the line variants only: fix(L, g) returns its layers. */
export const lineFix = (icon, fix) => ({ ...icon, draw: (g, ctx) => (ctx?.variant === 'fill' ? icon.draw(g, ctx) : fix(icon.draw(g, ctx), g, ctx)) });
/**
 * A ring (outer radius R) crossed by the slash, as the arcs the band leaves on its two sides; an arc
 * shorter than min is left out, so no scrap of the ring is left beside the slash. The arcs end in
 * the middle of the band, which cuts them clean. null when nothing is left.
 */
export function ringSide(g, cx, cy, R, min = 2.5) {
  const r = R - g.h, d0 = (cx - cy) / Math.SQRT2, [lo, hi] = band(g.s), mid = (lo + hi) / 2;
  const acos = (v) => Math.acos(Math.max(-1, Math.min(1, v))), deg = 180 / Math.PI;
  // u: the angle from the direction up and right across the slash; θ = u - 45°
  const up = 2 * r * acos((hi - d0) / r), down = 2 * r * (Math.PI - acos((lo - d0) / r)), m = acos((mid - d0) / r) * deg;
  if ((up >= min && down >= min) || m <= 0 || m >= 180) return g.ring(cx, cy, R);
  if (up >= min) return g.arc(cx, cy, r, -m - 45, m - 45);
  if (down >= min) return g.arc(cx, cy, r, m - 45, 315 - m);
  return null;
}
/**
 * A layer that draws nothing and cuts what lies in the given box above and right of the slash's
 * band out of the object (its cutD): a short leftover of the object there goes, its ends lying
 * along the band's edge like the band's own cuts. (Its own edge lies inside the band, so the two
 * cuts never share an edge.)
 */
export function eraseUp(g, [x0, y0, x1, y1]) {
  const [lo, hi] = band(g.s), k = Math.SQRT2 * (lo + hi) / 2, inside = ([x, y]) => x - y >= k, pts = [];
  const box = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  box.forEach((p, i) => {
    const q = box[(i + 1) % 4];
    if (inside(p)) pts.push(p);
    if (inside(p) !== inside(q)) { const t = (k - (p[0] - p[1])) / ((q[0] - q[1]) - (p[0] - p[1])); pts.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
  });
  return line('M12 12', { n: 'erase', role: P, part: 'erase', cutD: g.polygon(pts) });
}

// For notched (variants.mjs): in the fill, the straight lines named here stop a stroke short of the
// badge's notch, or go when nothing of them is left, so no wedge of ink is left between a line's
// hole and the notch. Each 'M x y L x y' piece of a line is trimmed from its end nearer the notch.
// The lines in drop (a seam that would meet the notch at a shallow angle) are left out of the fill.
export const clearNotch = (names, drop = []) => (L, g, { x, y, R }) => L.filter((l) => !drop.includes(l.n)).map((l) => {
  if (!names.includes(l.n)) return l;
  const lim = R + g.h + g.s + g.h, far = (p) => Math.hypot(p[0] - x, p[1] - y) >= lim, out = [];
  for (const m of l.d.matchAll(/M(-?[\d.]+) (-?[\d.]+)L(-?[\d.]+) (-?[\d.]+)/g)) {
    let a = [+m[1], +m[2]], b = [+m[3], +m[4]];
    if (Math.hypot(a[0] - x, a[1] - y) < Math.hypot(b[0] - x, b[1] - y)) [a, b] = [b, a];
    if (!far(a)) continue;
    let t = 1; while (t > 0 && !far([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t])) t -= 0.01;
    if (t > 0.05) out.push(g.seg(a[0], a[1], a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t));
  }
  return { ...l, d: out.join('') || 'M0 0', ...(out.length ? {} : { only: 'outline' }) };
});

const icons = {
  tablet: {
    label: '平板', key: 'portrait',
    plan: '主体：机身（与手机同样的做法，加宽到纵向参考线）；细节：顶部听筒条（与手机相同）',
    weights: { [P]: 0.9, [D]: 0.1 },
    draw(g) {
      // the island keeps clear of the corners' curve as the stroke grows
      const y = 1 + g.s + 2 + g.h + Math.max(0, g.s - 2);
      return [shell(g.box(3, 1, 18, 22, 4), { n: 'tablet', role: P }), line(g.seg(10, y, 14, y), { n: 'island', role: D, on: 'tablet' })];
    },
    // 平板转成横屏，再转回来
    fx: { t: 'keys', on: 'all', o: [12, 12], r: [-90, -90], s: [0.9, 0.9], ms: 620 }
  },
  laptop: {
    label: '笔记本电脑', key: 'landscape',
    light: [], // one object (GUIDE.md §4.2)
    plan: '主体：屏幕；辅助：底座（比屏幕宽，铺满横向参考线）',
    weights: { [P]: 0.7, [S]: 0.3 },
    draw(g) { return [shell(g.box(3, 3, 18, 14, SCR), { n: 'screen', role: P }), line(g.span(1, 20, 23, 20), { n: 'base', role: S })]; },
    // 合上屏幕再打开：屏幕绕底边的铰链折下，高度按转角收窄，线宽不变（GUIDE.md §5.1）
    fx: { t: 'keys', on: ['screen'], o: [12, 17], gy: [0.12], ms: 340 }
  },
  desktop: {
    anchor: 'base',
    label: '台式电脑', key: 'landscape', fit: 'x',
    ends: 'in',
    plan: '主体：屏幕；辅助：支架（立杆和底座，与显示器相同）；细节：屏幕下沿的下巴线',
    weights: { [P]: 0.6, [S]: 0.22, [D]: 0.18 },
    draw(g) {
      const { s, h } = g, y = 17 - s - 2 - h;
      return [
        shell(g.box(1, 2, 22, 15, SCR), { n: 'screen', role: P }),
        line(g.seg(1 + s, y, 23 - s, y), { n: 'chin', role: D, on: 'screen' }),
        line(g.seg(12, 17 - h, 12, 21) + g.span(7, 21, 17, 21), { n: 'stand', role: S })
      ];
    },
    fx: { t: 'bounce', on: 'all', o: [12, 22], amp: 0.7 }
  },
  monitor: {
    anchor: 'base',
    label: '显示器', key: 'landscape', fit: 'x',
    light: [], // one object (GUIDE.md §4.2)
    plan: '主体：屏幕；辅助：支架（立杆和底座）',
    weights: { [P]: 0.75, [S]: 0.25 },
    draw(g) {
      return monitorParts(g);
    },
    // 屏幕在支架上转动，再回正
    fx: { t: 'wiggle', on: ['screen'], o: [12, 17], deg: 6, hz: 2.2 }
  },
  tv: {
    label: '电视', key: 'landscape', fit: 'x',
    light: [], // one object (GUIDE.md §4.2)
    plan: '主体：屏幕；辅助：V 形天线（从屏幕上沿中点伸出）',
    weights: { [P]: 0.8, [S]: 0.2 },
    draw(g) {
      const { h } = g;
      return [shell(g.box(1, 7, 22, 15, SCR), { n: 'screen', role: P }), line(g.pl([[7.5, 1 + h], [12, 7 + h], [16.5, 1 + h]]), { n: 'antenna', role: S })];
    },
    fx: { t: 'wiggle', on: ['antenna'], o: [12, 8], deg: 12, hz: 2.6 }
  },
  watch: {
    label: '智能手表', key: 'portrait', fit: 'y',
    light: [], // one object (GUIDE.md §4.2)
    plan: '主体：表壳（圆角方形）；辅助：上下两段表带（与腕表相同）',
    weights: { [P]: 0.62, [S]: 0.38 },
    draw(g) {
      const { h } = g;
      return [
        line(strap(g, 5 + h, true), { n: 'top', role: S }),
        line(strap(g, 19 - h, false), { n: 'bottom', role: S }),
        shell(g.box(4, 5, 16, 14, 4), { n: 'case', role: P })
      ];
    },
    area: (g) => [{ n: 'top', d: g.rr(8, 1 + g.h, 8, 4, [1, 1, 0, 0]) }, { n: 'bottom', d: g.rr(8, 19, 8, 4 - g.h, [0, 0, 1, 1]) }],
    // 来消息时轻轻振动
    fx: { t: 'shake', on: 'all', x: 0.6, ms: 480 }
  },
  keyboard: {
    label: '键盘', key: 'landscape', fit: 'x',
    plan: '主体：键盘外壳；细节：一排按键（实心点）和空格键',
    weights: { [P]: 0.8, [D]: 0.2 },
    draw(g, ctx) {
      const { s } = g, fill = ctx?.variant === 'fill', e = Math.max(0, s - 2);
      // fill: the holes keep one stroke between them; at heavy strokes the keys get a little
      // smaller and the key row and the space bar move apart
      // outline: at heavy strokes the key row and the space bar move in, keeping the counter
      const r = fill ? 1 - e * 0.2 : 1, sp0 = 4 - (s - 2) * 0.5, sp = fill ? Math.max(sp0, s + 2 * r) : sp0;
      const yk = fill ? 9 - e * 0.6 : 9 + e * 0.5, ys = fill ? 15 + e * 0.7 : 15 - e;
      return [
        shell(g.box(1, 4, 22, 16, 4), { n: 'case', role: P }),
        ...[0, 1, 2, 3].map((i) => solid(g.circ(12 + (i - 1.5) * sp, yk, r), { n: `k${i}`, role: D, on: 'case', vc: i })),
        line(g.seg(7, ys, 17, ys), { n: 'space', role: D, on: 'case', vc: 4 })
      ];
    },
    // 依次按下各个键
    fx: { t: 'variable', on: ['k0', 'k1', 'k2', 'k3', 'space'], mode: 'iterative', step: 120 }
  },
  mouse: {
    label: '鼠标', key: 'portrait', fit: 'y',
    plan: '主体：胶囊形外壳；细节：滚轮',
    weights: { [P]: 0.9, [D]: 0.1 },
    draw(g) {
      const { s, h } = g, y0 = 1 + s + counterOf(s) + h;
      return [shell(g.box(4, 1, 16, 22, 8), { n: 'body', role: P }), line(g.seg(12, y0, 12, y0 + 3.5), { n: 'wheel', role: D, on: 'body' })];
    },
    // 滚轮向下滚动两下
    fx: { t: 'keys', on: ['wheel'], y: [1.2, 0, 1.2], ms: 560 }
  },
  printer: {
    label: '打印', key: 'square',
    plan: '主体：机身；辅助：上方的进纸和下方送出的纸（送出的纸挡住机身下沿）。两张纸合起来比机身略多',
    weights: { [P]: 0.44, [S]: 0.56 },
    draw(g, ctx) {
      const { h } = g;
      // fill: the body beside the sheet's clear band is a narrow strip. At heavy strokes the sheet
      // gets a little narrower so the strip stays one stroke wide, and the body's bottom corners
      // get a smaller round (its curve ends before the band), so the strip ends square, not in a
      // wedge
      const fill = ctx?.variant === 'fill', e = fill ? Math.max(0, g.s + g.g - 4) : 0, w = 4 - g.g + e;
      const cb = fill ? Math.min(3, h + (w - h) / 1.8) : 3;
      // outline: the body's bottom edge lies wholly behind the sheet, so it is left out and the
      // body is open there (nothing of it shows where a badge trims the sheet)
      const body = g.box(2, 8, 20, 11, [3.5, 3.5, cb, cb]);
      return [
        line(`M${n(6 + h)} ${n(8 + h)}V${n(2 + h + 1)}A1 1 0 0 1 ${n(7 + h)} ${n(2 + h)}H${n(17 - h)}A1 1 0 0 1 ${n(18 - h)} ${n(2 + h + 1)}V${n(8 + h)}`, { n: 'paper', role: S }),
        line(openBox(body, 'bottom'), { n: 'body', role: P, only: 'outline' }),
        shell(body, { n: 'body', role: P, only: 'fill' }),
        shell(g.box(6 + e, 14, 12 - 2 * e, 8, [0, 0, 1.5, 1.5]), { n: 'sheet', role: S, occ: true })
      ];
    },
    area: (g) => [{ n: 'paper', d: g.rr(6 + g.h, 2 + g.h, 12 - g.s, 6, [1, 1, 0, 0]) }],
    // 打印好的纸向下送出
    fx: { t: 'keys', on: ['sheet'], y: [1.5], ms: 380 }
  },
  scanner: {
    anchor: 'base',
    label: '扫描仪', key: 'landscape',
    plan: '主体：机身；辅助：掀开的盖板（从左上角的铰链斜向右上）；细节：稿台上的一行文稿；扫描灯条只在动效中出现',
    weights: { [P]: 0.6, [S]: 0.25, [D]: 0.15 },
    draw(g) {
      const { h } = g;
      return [
        shell(g.box(1, 9, 22, 12, 3.5), { n: 'body', role: P }),
        line(g.seg(4.5, 9 + h, 23 - h, 3 + h), { n: 'lid', role: S }),
        line(g.seg(1 + g.s + counterOf(g.s) + h, 15, 23 - g.s - counterOf(g.s) - h, 15), { n: 'light', role: D, on: 'body' }),
        // the lamp: upright inside the bed, hidden at rest
        line(g.seg(12, 13, 12, 17), { n: 'lamp', role: D, ghost: true })
      ];
    },
    // The lamp travels across the bed under the still lid, wiping the line away, and comes back
    // reading it in (GUIDE.md §5.1, scan along the bed).
    fx: { t: 'scan', on: ['lamp', ['light']], x0: 4, x1: 20 }
  },
  server: {
    label: '服务器', key: 'square',
    plan: '主体：机柜；细节：中间的分隔线，每层一个指示灯（实心点）和一条槽线',
    weights: { [P]: 0.62, [D]: 0.38 },
    draw(g, ctx) {
      const { s, h } = g, r = Math.min(g.dr * 0.7, 1.15);
      // fill: each row sits in the middle of its unit, and the light keeps one stroke from the
      // slot (it moves left, not past one stroke from the side)
      const fill = ctx?.variant === 'fill', dy = fill ? 1 + h / 2 : 0, xs = 22 - s - counterOf(s) - h;
      const x = fill ? Math.max(Math.min(8, 12 - 1.5 * s - r), 2 + s + r) : 8, y0 = 8 - dy, y1 = 16 + dy;
      return [
        shell(g.box(2, 2, 20, 20, 4.5), { n: 'rack', role: P }),
        // two units stacked: in the fill variant the shelf line cuts the rack in two, and the
        // slots keep one stroke from the round corners
        line(g.seg(2 + s, 12, 22 - s, 12), { n: 'shelf', role: D, on: 'rack', ends: 'out' }),
        solid(g.circ(x, y0, r), { n: 'd0', role: D, on: 'rack', vc: 0 }),
        solid(g.circ(x, y1, r), { n: 'd1', role: D, on: 'rack', vc: 1 }),
        line(g.seg(12, y0, xs, y0) + g.seg(12, y1, xs, y1), { n: 'slots', role: D, on: 'rack', ends: 'in' })
      ];
    },
    // 两个指示灯轮流闪
    fx: { t: 'variable', on: ['d0', 'd1'], mode: 'iterative' }
  },
  'hard-drive': {
    label: '硬盘', key: 'landscape', fit: 'x',
    plan: '主体：外壳；细节：指示灯（实心点）和读写条',
    weights: { [P]: 0.82, [D]: 0.18 },
    draw(g) {
      const r = Math.min(g.dr * 0.7, 1.15);
      return [
        shell(g.box(1, 5, 22, 14, 4), { n: 'case', role: P }),
        solid(g.circ(6.5, 12, r), { n: 'led', role: D, on: 'case' }),
        line(g.seg(11, 12, 23 - g.s - counterOf(g.s) - g.h, 12), { n: 'bar', role: D, on: 'case' })
      ];
    },
    // 读写：读写条画出，指示灯闪两下
    fx: [{ t: 'draw', on: ['bar'] }, { t: 'keys', on: ['led'], a: [0.2, 1, 0.2, 1] }]
  },
  cpu: {
    label: '处理器', key: 'square',
    plan: '主体：芯片外壳；辅助：四边各两根引脚；细节：中间的核心（小方框）',
    weights: { [P]: 0.6, [S]: 0.2, [D]: 0.2 },
    draw(g) {
      const { h } = g, e = Math.max(0, g.s - 2) * 0.5, pins = [9, 15].flatMap((v) => [g.seg(v, 2 + h, v, 5 + h), g.seg(v, 22 - h, v, 19 - h), g.seg(2 + h, v, 5 + h, v), g.seg(22 - h, v, 19 - h, v)]).join('');
      return [
        line(pins, { n: 'pins', role: S }),
        shell(g.box(5, 5, 14, 14, 3.5), { n: 'chip', role: P }),
        // the core keeps the counter from the chip at heavy strokes
        shell(g.box(9 + e, 9 + e, 6 - 2 * e, 6 - 2 * e, 1.5), { n: 'core', role: D, on: 'chip' })
      ];
    },
    // 核心跳动两下，表示正在运算
    fx: { t: 'beat', on: ['core'], o: [12, 12], amp: 0.16 }
  },
  usb: {
    label: 'U 盘', key: 'portrait', fit: 'y',
    light: [], // one object (GUIDE.md §4.2)
    plan: '主体：盘身；辅助：上方的接口（比盘身窄）',
    weights: { [P]: 0.7, [S]: 0.3 },
    draw(g) {
      const { h } = g;
      return [
        line(`M8 ${n(9 + h)}V${n(2 + h)}A1 1 0 0 1 9 ${n(1 + h)}H15A1 1 0 0 1 16 ${n(2 + h)}V${n(9 + h)}`, { n: 'plug', role: S, only: 'outline' }),
        shell(g.box(7, 1, 10, 10, [2, 2, 0, 0]), { n: 'plug', role: S, only: 'fill' }),
        shell(g.box(4, 9, 16, 14, 4), { n: 'body', role: P })
      ];
    },
    // 向上插进接口，再回到原位
    fx: { t: 'keys', on: 'all', y: [-0.9, 0.3] }
  },
  router: {
    anchor: 'base',
    label: '路由器', key: 'landscape', fit: 'x',
    plan: '主体：机身；辅助：上方两道信号弧（与无线网络同一做法）；细节：三个指示灯（实心点）',
    weights: { [P]: 0.62, [S]: 0.3, [D]: 0.08 },
    draw(g) {
      const { s } = g, r = Math.min(1, 1 - (s - 2) * 0.5);
      return [
        shell(g.box(1, 12, 22, 10, 3.5), { n: 'box', role: P }),
        ...[8, 12, 16].map((x, i) => solid(g.circ(x, 17, r), { n: `l${i}`, role: D, on: 'box' })),
        line(g.arc(12, 12, 5, 232, 308), { n: 'w1', role: S, vc: 0 }),
        line(g.arc(12, 12, 11 - g.h, 232, 308), { n: 'w2', role: S, vc: 1 })
      ];
    },
    fx: { t: 'variable', on: ['w1', 'w2'], mode: 'cumulative' }
  },
  bluetooth: {
    label: '蓝牙', key: 'portrait', fit: 'y',
    plan: '主体：蓝牙符号（一笔画成的竖线和两个折角）',
    weights: { [P]: 1 },
    allow: { size: '蓝牙符号本身窄长，宽 12' },
    draw(g) {
      return [
        line(g.pl(rune(g)), { n: 'rune', role: P }),
        line(g.arc(12, 12, 10, -25, 25), { n: 'wr', role: S, ghost: true }),
        line(g.arc(12, 12, 10, 155, 205), { n: 'wl', role: S, ghost: true })
      ];
    },
    // 连接：两侧出现信号弧
    fx: { t: 'keys', on: ['wl', 'wr'], ghost: true, a: [1, 1, 1], ms: 460 }
  },
  signal: {
    anchor: 'base',
    label: '信号', key: 'square',
    plan: '主体：四根由低到高的信号柱（实心：柱宽 3，画成线框在粗字重下内部会闭合）。柱宽 3、间隔 3 落在整像素上，总宽 21，左边伸到 1；右边高、分量在右，最矮的一根也留到 8 高',
    weights: { [P]: 1 },
    allow: { keyline: '柱宽 3、间隔 3 落在整像素上，总宽 21，左边伸出方形参考线 1，分量偏右' },
    draw(g) { return bars(g, 4); },
    fx: { t: 'variable', on: ['b0', 'b1', 'b2', 'b3'], mode: 'cumulative' }
  },
  antenna: {
    anchor: 'base',
    label: '天线', key: 'square',
    plan: '主体：天线杆和顶端的发射点；辅助：左右各两道信号弧（与无线网络同一做法）。内弧较短，给天线杆留出间距',
    weights: { [P]: 0.3, [S]: 0.7 },
    draw(g) {
      const { s, h } = g, cy = 9, Ro = 10.25 - h, Ri = Ro - s - g.clear, ai = 28, ao = 40;
      const both = (R, a) => g.arc(12, cy, R, -a, a) + g.arc(12, cy, R, 180 - a, 180 + a);
      return [
        line(g.seg(12, cy, 12, 22 - h), { n: 'mast', role: P }),
        solid(g.dot(12, cy, 1.05 - (s - 2) * 0.4), { n: 'tip', role: P }),
        line(both(Ri, ai), { n: 'w1', role: S, vc: 0 }),
        line(both(Ro, ao), { n: 'w2', role: S, vc: 1 })
      ];
    },
    fx: { t: 'variable', on: ['w1', 'w2'], mode: 'cumulative' }
  },
  nfc: {
    label: 'NFC 感应', key: 'portrait', fit: 'y',
    plan: '主体：四道同心弧，向右展开（非接触感应的通用记号，与无线网络的弧同一做法）',
    weights: { [P]: 1 },
    allow: { size: '四道弧排成扇形，凸包是窄的扇面' },
    draw(g) {
      // the arcs narrow a little with the stroke, so the outer one ends on the key shape
      const cx = 2, q = (11 - g.h) / 10;
      return [0, 1, 2, 3].map((i) => line(g.arc(cx, 12, (3 + i * 4.413) * q, -38, 38), { n: `a${i}`, role: P, vc: i }));
    },
    fx: { t: 'variable', on: ['a0', 'a1', 'a2', 'a3'], mode: 'cumulative' }
  },
  'battery-medium': {
    label: '电量中', key: 'landscape', fit: 'x',
    plan: '同电池，电量格两格',
    weights: { [P]: 0.77, [S]: 0.1, [D]: 0.13 },
    draw(g) { return battery(g, 2); },
    fx: { t: 'variable', on: ['c0', 'c1'], mode: 'cumulative', step: 220 }
  },
  'battery-low': {
    label: '电量低', key: 'landscape', fit: 'x',
    plan: '同电池，电量格一格',
    weights: { [P]: 0.83, [S]: 0.1, [D]: 0.07 },
    draw(g) { return battery(g, 1); },
    // 电量低：仅剩的一格闪烁
    fx: { t: 'variable', on: ['c0'], mode: 'iterative', step: 220 }
  },
  'battery-empty': {
    label: '电量耗尽', key: 'landscape', fit: 'x',
    plan: '同电池，没有电量格',
    weights: { [P]: 0.9, [S]: 0.1 },
    draw(g) { return battery(g, 0); },
    // 电量耗尽：整个电池闪烁
    fx: { t: 'variable', on: [['body', 'nub']], mode: 'iterative', step: 260 }
  },
  'battery-charging': {
    label: '电池', key: 'landscape', fit: 'x',
    light: ['bolt'],
    plan: '主体：电池壳和闪电（闪电说明正在充电，伸出壳的上下沿，切开壳）；辅助：正极。闪电太窄，画成实心',
    weights: { [P]: 0.9, [S]: 0.1 },
    draw(g, ctx) {
      const pts = [[13.25, 3], [6.5, 13], [10.5, 13], [8.75, 21], [15.5, 11], [11.5, 11]];
      if (ctx?.variant !== 'fill') return [...battery(g, 0), solid(g.polygon(pts, [0.8, 0.8, 0, 0.8, 0.8, 0]), { n: 'bolt', role: P, occ: true })];
      // Fill: the solid bolt is too thin to stand alone in its clear band at heavy strokes. Here it
      // is a closed form (its outline grows by h, so no part is thinner than a stroke): the same
      // bolt made smaller, its tips on the case's top and bottom edges, so the band cuts the case
      // square there. On the side where the band leaves the edge at a slant, an arc stroke round
      // a fillet (radius h) clears the ink's sharp corner.
      const { h } = g, c = [11, 12], q = pts.map(([x, y]) => [c[0] + (x - c[0]) * 7 / 9, c[1] + (y - c[1]) * 7 / 9]);
      const fillet = (A, B, y, e1) => {
        const L = Math.hypot(B[0] - A[0], B[1] - A[1]), e2 = [(B[0] - A[0]) / L, (B[1] - A[1]) / L];
        // the band's edge: the bolt's edge AB moved out by h + g, away from the bolt's middle
        const nx = e2[1], ny = -e2[0], sg = Math.sign((c[0] - A[0]) * nx + (c[1] - A[1]) * ny) || 1, o = h + g.g;
        const P0 = [A[0] - sg * nx * o, A[1] - sg * ny * o], P = [P0[0] + (e2[0] * (y - P0[1])) / e2[1], y];
        const th = Math.acos(e1[0] * e2[0] + e1[1] * e2[1]), bl = Math.hypot(e1[0] + e2[0], e1[1] + e2[1]);
        const b = [(e1[0] + e2[0]) / bl, (e1[1] + e2[1]) / bl], dO = h / Math.sin(th / 2), O = [P[0] + b[0] * dO, P[1] + b[1] * dO];
        const foot = (e) => { const t = (O[0] - P[0]) * e[0] + (O[1] - P[1]) * e[1], F = [P[0] + e[0] * t, P[1] + e[1] * t], m = Math.hypot(F[0] - O[0], F[1] - O[1]); return [(F[0] - O[0]) / m, (F[1] - O[1]) / m]; };
        const n1 = foot(e1), n2 = foot(e2), at = (u) => `${n(O[0] + 2 * h * u[0])} ${n(O[1] + 2 * h * u[1])}`;
        return `M${at(n1)}A${n(2 * h)} ${n(2 * h)} 0 0 ${n1[0] * n2[1] - n1[1] * n2[0] > 0 ? 1 : 0} ${at(n2)}`;
      };
      return [
        ...battery(g, 0),
        shell(g.polygon(q), { n: 'bolt', role: P, occ: true }),
        line(fillet(q[0], q[1], 5, [-1, 0]) + fillet(q[3], q[4], 19, [1, 0]), { n: 'fillets', role: P, on: 'body' })
      ];
    },
    fx: { t: 'variable', on: ['bolt'], mode: 'iterative', step: 260 }
  },
  plug: {
    label: '插头', key: 'portrait', fit: 'y',
    light: [], // one object (GUIDE.md §4.2)
    plan: '主体：插头外壳（下方圆角大）；辅助：两根插脚和电线',
    weights: { [P]: 0.68, [S]: 0.32 },
    draw(g) {
      const { h } = g;
      return [
        line(g.seg(9, 1 + h, 9, 8 + h) + g.seg(15, 1 + h, 15, 8 + h), { n: 'prongs', role: S }),
        shell(g.box(4, 8, 16, 11, [1.5, 1.5, 5.5, 5.5]), { n: 'body', role: P }),
        line(g.seg(12, 19 - h, 12, 23 - h), { n: 'cable', role: S })
      ];
    },
    // 向上插进插座
    fx: { t: 'keys', on: 'all', y: [-0.9, 0.3] }
  },
  save: {
    label: '保存', key: 'square',
    // the shutter and the label are separate pieces on the disk: in the fill variant their
    // frames run out through its edges
    ends: 'out',
    plan: '主体：软盘（右上角切角）；细节：上方的金属滑盖和下方的标签。滑盖和标签都是开口的框，墨量约占四成',
    weights: { [P]: 0.6, [D]: 0.4 },
    draw(g, ctx) {
      const { h } = g;
      // fill: at heavy strokes the shutter's right side moves in, clear of the cut corner, so
      // the piece of disk beside it doesn't end in a wedge under the slope
      const xr = ctx?.variant === 'fill' ? 15 - Math.max(0, g.s - 2) * 1.6 : 15;
      return [
        shell(g.polygon([[2 + h, 2 + h], [17, 2 + h], [22 - h, 7], [22 - h, 22 - h], [2 + h, 22 - h]], [4.5 - h, 1.25, 1.25, 4.5 - h, 4.5 - h]), { n: 'disk', role: P }),
        line(`M7 ${n(2 + h)}V7A1 1 0 0 0 8 8H${n(xr - 1)}A1 1 0 0 0 ${n(xr)} 7V${n(2 + h)}`, { n: 'shutter', role: D, on: 'disk' }),
        line(`M7 ${n(22 - h)}V15A1 1 0 0 1 8 14H16A1 1 0 0 1 17 15V${n(22 - h)}`, { n: 'label', role: D, on: 'disk' })
      ];
    },
    // 滑盖向左滑开再合上
    fx: { t: 'keys', on: ['shutter'], x: [-1.25], ms: 300 }
  },
  webcam: {
    anchor: 'base',
    label: '摄像头', key: 'portrait',
    plan: '主体：圆形机头；辅助：镜头（圆环，与相机相同，随字重缩小）和支架（立杆和底座，与显示器相同）',
    weights: { [P]: 0.55, [S]: 0.45 },
    draw(g, ctx) {
      const { s, h } = g, R = 4 - (s - 2) * 0.5;
      return [
        shell(g.ring(12, 10, 9), { n: 'head', role: P }),
        // fill: the ink dot in the middle of the lens stays one stroke across
        line(g.ring(12, 10, ctx?.variant === 'fill' ? Math.max(R, 1.5 * s) : R), { n: 'lens', role: S, on: 'head' }),
        line(g.seg(12, 19 - h, 12, 23 - h) + g.span(7, 23 - h, 17, 23 - h), { n: 'stand', role: S })
      ];
    },
    fx: { t: 'keys', on: ['lens'], o: [12, 10], s: [0.55, 1.08], ms: 520 }
  },
  'game-console': {
    label: '游戏机', key: 'portrait',
    plan: '主体：掌机机身；细节：屏幕、方向键和一个按键（实心点）',
    weights: { [P]: 0.68, [D]: 0.32 },
    draw(g) {
      // the screen, the pad and the button keep the counter from the body at heavy strokes
      const { s } = g, a = 1 - (s - 2) * 0.5, e = Math.max(0, s - 2) * 0.5;
      return [
        shell(g.box(3, 1, 18, 22, 4.5), { n: 'body', role: P }),
        shell(g.box(7 + e, 5 + e, 10 - 2 * e, 7 - e, 2), { n: 'screen', role: D, on: 'body' }),
        line(g.seg(9 + e - a, 16, 9 + e + a, 16) + g.seg(9 + e, 16 - a, 9 + e, 16 + a), { n: 'pad', role: D, on: 'body' }),
        solid(g.circ(15 - e, 16, 1.3 - (s - 2) * 0.4), { n: 'btn', role: D, on: 'body' })
      ];
    },
    // 按方向键，再按下按键
    fx: [{ t: 'keys', on: ['pad'], x: [0.6, -0.6], ms: 360 }, { t: 'keys', on: ['btn'], o: [15, 16], s: [0.55], ms: 260 }]
  },
  gamepad: {
    label: '游戏手柄', key: 'landscape',
    plan: '主体：手柄外形（下方两个握把，中间凹进）；细节：左边方向键，右边两个按键（实心点）',
    weights: { [P]: 0.85, [D]: 0.15 },
    draw(g) {
      // the buttons keep the counter from the right side at heavy strokes
      const { s, h } = g, a = 1.5 - (s - 2), e = Math.max(0, s - 2) * 0.5;
      const pts = [[1 + h, 3 + h], [23 - h, 3 + h], [23 - h, 21 - h], [16, 21 - h], [14.5, 16], [9.5, 16], [8, 21 - h], [1 + h, 21 - h]];
      return [
        shell(g.polygon(pts, [4.5 - h, 4.5 - h, 4 - h, 1.2, 1.5, 1.5, 1.2, 4 - h]), { n: 'pad', role: P }),
        line(g.seg(8 - a, 10, 8 + a, 10) + g.seg(8, 10 - a, 8, 10 + a), { n: 'dpad', role: D, on: 'pad' }),
        solid(g.circ(15.5 - e, 11.5 + e, 1), { n: 'b0', role: D, on: 'pad' }),
        solid(g.circ(18 - e, 9 + e, 1), { n: 'b1', role: D, on: 'pad' })
      ];
    },
    // 振动一下，同时按下一个按键
    fx: [{ t: 'shake', on: 'all', x: 0.5, ms: 420 }, { t: 'keys', on: ['b1'], o: [18, 9], s: [0.5], ms: 240 }]
  },
  earbuds: {
    nudge: [0, 0.8],
    label: '无线耳机', key: 'square',
    light: [], // each bud is one object (GUIDE.md §4.2)
    plan: '主体：左右两个耳机头（圆环）；辅助：向下的耳机柄（在两只耳机靠里的一侧）',
    weights: { [P]: 0.55, [S]: 0.45 },
    draw(g) {
      const { h } = g, R = 4.5, cy = 7.3, dy = Math.sqrt((R - h) ** 2 - 6.25);
      return [
        shell(g.ring(6.5, cy, R), { n: 'lh', role: P }),
        line(g.seg(9, cy + dy, 9, 22.8 - h), { n: 'ls', role: S }),
        shell(g.ring(17.5, cy, R), { n: 'rh', role: P }),
        line(g.seg(15, cy + dy, 15, 22.8 - h), { n: 'rs', role: S })
      ];
    },
    // 两只耳机从盒中取出时向两边分开
    fx: [{ t: 'keys', on: ['lh', 'ls'], o: [9, 22.8], r: [-6], y: [-0.6] }, { t: 'keys', on: ['rh', 'rs'], o: [15, 22.8], r: [6], y: [-0.6] }]
  },
  cast: {
    label: '投屏', key: 'landscape',
    plan: '主体：屏幕（左下角断开）；辅助：左下角的发射点和两道信号弧（与无线网络同一做法）',
    weights: { [P]: 0.62, [S]: 0.38 },
    draw(g) {
      const { s, h } = g, ox = 1 + h, oy = 21 - h, r2 = 9, r1 = r2 - s - g.clear, cr = SCR - h;
      const ye = oy - r2 - h - g.clear - h, xe = ox + r2 + s + g.clear;
      return [
        line(`M${n(ox)} ${n(ye)}V${n(3 + h + cr)}A${n(cr)} ${n(cr)} 0 0 1 ${n(1 + h + cr)} ${n(3 + h)}H${n(23 - h - cr)}A${n(cr)} ${n(cr)} 0 0 1 ${n(23 - h)} ${n(3 + h + cr)}V${n(21 - h - cr)}A${n(cr)} ${n(cr)} 0 0 1 ${n(23 - h - cr)} ${n(21 - h)}H${n(xe)}`, { n: 'screen', role: P }),
        // the dot is wider than the stroke: it moves in from the corner to stay on the key shape
        solid(g.dot(Math.max(ox, 1 + 0.75 * g.dr), Math.min(oy, 21 - 0.75 * g.dr), 0.75), { n: 'dot', role: S, vc: 0 }),
        line(g.arc(ox, oy, r1, -90, 0), { n: 'w1', role: S, vc: 1 }),
        line(g.arc(ox, oy, r2, -90, 0), { n: 'w2', role: S, vc: 2 })
      ];
    },
    area: (g) => [{ n: 'screen', d: g.rr(1 + g.h, 3 + g.h, 22 - g.s, 18 - g.s, SCR - g.h) }],
    fx: { t: 'variable', on: ['dot', 'w1', 'w2'], mode: 'cumulative' }
  },
  'scan-qr': {
    label: '扫码', key: 'square',
    plan: '主体：四角取景框（与对焦相同）；细节：框里的二维码（三个实心定位方块和一个小方块，太小画不出线框）',
    weights: { [P]: 0.55, [D]: 0.45 },
    draw(g) {
      const { h } = g, c = 5 - h, a = 2 + h, b = 22 - h, e = 9, f = 15;
      const corners = `M${n(a)} ${e}V${n(a + c)}A${n(c)} ${n(c)} 0 0 1 ${n(a + c)} ${n(a)}H${e}` +
        `M${f} ${n(a)}H${n(b - c)}A${n(c)} ${n(c)} 0 0 1 ${n(b)} ${n(a + c)}V${e}` +
        `M${n(b)} ${f}V${n(b - c)}A${n(c)} ${n(c)} 0 0 1 ${n(b - c)} ${n(b)}H${f}` +
        `M${e} ${n(b)}H${n(a + c)}A${n(c)} ${n(c)} 0 0 1 ${n(a)} ${n(b - c)}V${f}`;
      return [
        line(corners, { n: 'frame', role: P }),
        solid(g.area(6, 6, 5, 5, 1.25) + g.area(13, 6, 5, 5, 1.25) + g.area(6, 13, 5, 5, 1.25) + g.area(14, 14, 4, 4, 1), { n: 'code', role: D }),
        // the scan line: wider than the frame and parted from it by a clear band, so it reads as
        // passing in front of the code (GUIDE.md §5.1); hidden at rest
        line(g.span(1, 12, 23, 12), { n: 'beam', role: D, gap: true, ghost: true })
      ];
    },
    area: (g) => [{ n: 'frame', d: g.rr(2 + g.h, 2 + g.h, 20 - g.s, 20 - g.s, 5 - g.h) }],
    // 扫码: the scan line runs up the code, wiping it, and back down, reading it in again
    fx: { t: 'scan', axis: 'y', on: ['beam', ['code']], y0: 4, y1: 20 }
  },
  'battery-plus': {
    label: '电量增加', key: 'landscape', fit: 'x',
    plan: '同电池，没有电量格；细节：壳中间的加号（随字重缩小，离壳内沿至少 2）',
    weights: { [P]: 0.8, [S]: 0.08, [D]: 0.12 },
    draw(g) {
      const { s, h } = g, a = Math.min(2.5, 7 - s - counterOf(s) - h);
      return [...battery(g, 0), line(g.seg(11 - a, 12, 11 + a, 12) + g.seg(11, 12 - a, 11, 12 + a), { n: 'plus', role: D, on: 'body' })];
    },
    // 充入电量: the plus turns a quarter and settles
    fx: { t: 'rotate', on: ['plus'], deg: 90, o: [11, 12] }
  },
  'bluetooth-connected': {
    label: '蓝牙已连接', key: 'portrait', fit: 'y',
    plan: '主体：蓝牙符号（与蓝牙相同）；辅助：左右各一个连接点（实心），表示两端已连上',
    weights: { [P]: 0.85, [S]: 0.15 },
    draw(g) {
      return [line(g.pl(rune(g)), { n: 'rune', role: P }), solid(g.dot(3, 12), { n: 'dl', role: S }), solid(g.dot(21, 12), { n: 'dr', role: S })];
    },
    // 连上: the two ends move in toward the symbol and back
    fx: [{ t: 'keys', on: ['dl'], x: [1.2], ms: 300 }, { t: 'keys', on: ['dr'], x: [-1.2], ms: 300 }]
  },
  'bluetooth-searching': {
    label: '蓝牙搜索中', key: 'portrait', fit: 'y',
    plan: '主体：蓝牙符号（与蓝牙相同，左移 4）；辅助：右侧两道信号弧（与音量的声波同一做法）',
    weights: { [P]: 0.7, [S]: 0.3 },
    draw(g) {
      return [
        line(g.pl(rune(g, -4)), { n: 'rune', role: P }),
        line(g.arc(12, 12, 6, -38, 38), { n: 'w1', role: S, vc: 0 }),
        line(g.arc(12, 12, 9.75, -38, 38), { n: 'w2', role: S, vc: 1 })
      ];
    },
    fx: { t: 'variable', on: ['w1', 'w2'], mode: 'cumulative' }
  },
  'wifi-low': {
    anchor: 'base',
    label: '网络信号弱', key: 'landscape', fit: 'x',
    plan: '同无线网络，只有发射点和最里面一道弧（位置不变）',
    weights: { [P]: 0.63, [D]: 0.37 },
    allow: { keyline: '只画最里面一道弧，位置与无线网络相同，不放大', size: '只画最里面一道弧，位置与无线网络相同，不放大' },
    draw(g) { return wifi(g, 1); },
    fx: { t: 'variable', on: ['dot', 'a1'], mode: 'cumulative' }
  },
  'wifi-high': {
    anchor: 'base',
    label: '网络信号中', key: 'landscape', fit: 'x',
    plan: '同无线网络，只有发射点和里面两道弧（位置不变）',
    weights: { [P]: 0.83, [D]: 0.17 },
    allow: { keyline: '只画里面两道弧，位置与无线网络相同，不放大', size: '只画里面两道弧，位置与无线网络相同，不放大' },
    draw(g) { return wifi(g, 2); },
    fx: { t: 'variable', on: ['dot', 'a1', 'a2'], mode: 'cumulative' }
  },
  'signal-low': {
    anchor: 'base',
    allow: { keyline: '没亮的柱子只留底部方块，不到参考线顶部', optical: '柱子位置与信号相同，切换信号强弱时不跳动', size: '没亮的柱子只留底部方块，柱子位置与信号相同' },
    label: '信号弱', key: 'square',
    plan: '同信号，只有第一根柱子；其余三根只留底部的方块（空格位），保持整体的宽度和分量',
    weights: { [P]: 0.48, [S]: 0.52 },
    draw(g) { return bars(g, 1); },
    fx: { t: 'variable', on: ['b0'], mode: 'iterative' }
  },
  'signal-medium': {
    anchor: 'base',
    allow: { keyline: '没亮的柱子只留底部方块，不到参考线顶部', optical: '柱子位置与信号相同，切换信号强弱时不跳动', size: '没亮的柱子只留底部方块，柱子位置与信号相同' },
    label: '信号中', key: 'square',
    plan: '同信号，亮起前两根柱子；其余两根只留底部的方块',
    weights: { [P]: 0.73, [S]: 0.27 },
    draw(g) { return bars(g, 2); },
    fx: { t: 'variable', on: ['b0', 'b1'], mode: 'cumulative' }
  },
  'signal-high': {
    anchor: 'base',
    allow: { keyline: '没亮的柱子只留底部方块，不到参考线顶部', optical: '柱子位置与信号相同，切换信号强弱时不跳动', size: '没亮的柱子只留底部方块，柱子位置与信号相同' },
    label: '信号强', key: 'square',
    plan: '同信号，亮起前三根柱子；最后一根只留底部的方块',
    weights: { [P]: 0.91, [S]: 0.09 },
    draw(g) { return bars(g, 3); },
    fx: { t: 'variable', on: ['b0', 'b1', 'b2'], mode: 'cumulative' }
  },
  'monitor-check': {
    anchor: 'base',
    label: '显示器已连接', key: 'landscape', fit: 'x',
    plan: '同显示器；细节：屏幕中间的对勾（随字重缩小，离屏幕内沿至少 2）',
    weights: { [P]: 0.62, [S]: 0.2, [D]: 0.18 },
    draw(g) {
      const k = Math.min(5, 15 - 3 * g.s - 2 * counterOf(g.s)) / 4, my = 9.5;
      return [...monitorParts(g), line(g.pl([[12 - 3 * k, my], [12 - k, my + 2 * k], [12 + 3 * k, my - 2 * k]]), { n: 'check', role: D, on: 'screen' })];
    },
    fx: { t: 'draw', on: ['check'] }
  },
  'monitor-play': {
    anchor: 'base',
    label: '屏幕播放', key: 'landscape', fit: 'x',
    plan: '同显示器；细节：屏幕中间的播放三角（实心，太小画不出线框；与播放同比例，按重心居中）。三角离屏幕内沿留 2，只能画得小，约占一成',
    weights: { [P]: 0.7, [S]: 0.21, [D]: 0.09 },
    draw(g) {
      const A = (15 - 2 * g.s - 2 * counterOf(g.s)) / 2, W = A / 0.615, x0 = Math.round(12 - W / 3), cy = 9.5;
      return [...monitorParts(g), solid(g.polygon([[x0, cy - A], [x0 + W, cy], [x0, cy + A]], [0.9, 0.9, 0.9]), { n: 'tri', role: D, on: 'screen' })];
    },
    fx: { t: 'keys', on: ['tri'], x: [0.8], ms: 380 }
  },
  'smartphone-charging': {
    label: '手机充电', key: 'portrait', fit: 'y',
    plan: '同手机；细节：机身中间的闪电（实心，缩小到电池充电闪电的六成，在听筒条和下沿之间居中，离两者至少 2）',
    weights: { [P]: 0.8, [D]: 0.2 },
    draw(g) {
      const { s } = g, k = 0.6 - Math.max(0, s - 2) * 0.15, cy = (1 + 2 * s + 2 + Math.max(0, s - 2) + 23 - s) / 2;
      const pts = [[13, 4], [7, 13], [10.5, 13], [9, 20], [15, 11], [11.5, 11]].map(([x, y]) => [12 + (x - 11) * k, cy + (y - 12) * k]);
      return [...phone(g), solid(g.polygon(pts, [0.8 * k, 0.8 * k, 0, 0.8 * k, 0.8 * k, 0]), { n: 'bolt', role: D, on: 'phone' })];
    },
    // 充电中: the bolt blinks
    fx: { t: 'keys', on: ['bolt'], a: [0.2, 1, 0.2, 1], ms: 760 }
  },
  'smartphone-nfc': {
    label: '手机感应', key: 'live', fit: 'y',
    plan: '主体：手机（比手机窄，靠左）；细节：听筒条（随字重缩短）；辅助：右侧两道感应弧（圆心在机身右沿，与音量的声波同一做法）',
    weights: { [P]: 0.68, [S]: 0.25, [D]: 0.07 },
    draw(g) {
      const { s, h } = g, y = 1 + s + 2 + h + Math.max(0, s - 2), a = Math.max(0, 5.5 - s - counterOf(s) - h);
      return [
        shell(g.box(3, 1, 11, 22, 3.5), { n: 'phone', role: P }),
        line(g.seg(8.5 - a, y, 8.5 + a, y), { n: 'island', role: D, on: 'phone' }),
        line(g.arc(14, 12, 4, -45, 45), { n: 'w1', role: S, vc: 0 }),
        line(g.arc(14, 12, 7.75, -45, 45), { n: 'w2', role: S, vc: 1 })
      ];
    },
    fx: { t: 'variable', on: ['w1', 'w2'], mode: 'cumulative' }
  },
  'phone-vibrate': {
    label: '振动', key: 'portrait', fit: 'y',
    plan: '主体：手机（比手机略窄）；细节：听筒条；辅助：两侧各一条振动线',
    weights: { [P]: 0.72, [S]: 0.2, [D]: 0.08 },
    draw(g) {
      const { s, h } = g, y = 1 + s + 2 + h + Math.max(0, s - 2), a = Math.min(2, 7 - s - counterOf(s) - h);
      return [
        shell(g.box(5, 1, 14, 22, 4), { n: 'phone', role: P }),
        line(g.seg(12 - a, y, 12 + a, y), { n: 'island', role: D, on: 'phone' }),
        line(g.span(1 + h, 7, 1 + h, 17), { n: 'v1', role: S }),
        line(g.span(23 - h, 7, 23 - h, 17), { n: 'v2', role: S })
      ];
    },
    fx: [{ t: 'shake', on: ['phone', 'island'], x: 0.7, ms: 520 }, { t: 'keys', on: ['v1', 'v2'], a: [0.2, 1, 0.2, 1], ms: 520 }]
  },
  'tablet-smartphone': {
    label: '多设备', key: 'live',
    plan: '主体：后面的平板（被挡住右下角）；辅助：前面的手机（右下，切开平板）；细节：手机的听筒条（很短，粗字重下收成一个点）。平板的听筒条会被手机的间隙切到，不画',
    weights: { [P]: 0.55, [S]: 0.4, [D]: 0.05 },
    draw(g) {
      const { s, h } = g, y2 = 9 + s + 2 + h + Math.max(0, s - 2), a = Math.max(0, 5.5 - s - counterOf(s) - h);
      return [
        shell(g.box(1, 1, 15, 20, 4), { n: 'tablet', role: P }),
        shell(g.box(12, 9, 11, 14, 3), { n: 'phone', role: S, occ: true }),
        line(g.seg(17.5 - a, y2, 17.5 + a, y2), { n: 'pi', role: D, on: 'phone' })
      ];
    },
    // 换设备: the phone slides out from the tablet and back
    fx: [{ t: 'keys', on: ['phone', 'pi'], x: [0.9], y: [0.6], ms: 340 }, { t: 'keys', on: ['tablet'], x: [-0.5], y: [-0.4], ms: 340 }]
  },
  projector: {
    label: '投影仪', key: 'landscape', fit: 'x',
    plan: '主体：机身；辅助：镜头（圆环，在机身前面，伸出机身上沿并切开它）和镜头上方三道光线',
    weights: { [P]: 0.55, [S]: 0.45 },
    draw(g, ctx) {
      const ray = (a, n0) => line(g.seg(11 + 7 * Math.cos(a), 11 + 7 * Math.sin(a), 11 + (10 - g.h) * Math.cos(a), 11 + (10 - g.h) * Math.sin(a)), { n: n0, role: S });
      // fill: left of the lens's clear band the body is a narrow strip; a small top-left corner
      // keeps it square instead of ending in a wedge
      const c = ctx?.variant === 'fill' ? 1 : 4;
      return [
        ray(-Math.PI * 0.75, 'r0'), ray(-Math.PI / 2, 'r1'), ray(-Math.PI / 4, 'r2'),
        shell(g.box(1, 9, 22, 11, [c, 4, 4, 4]), { n: 'body', role: P }),
        shell(g.ring(11, 11, 4.5), { n: 'lens', role: S, occ: true })
      ];
    },
    // 投影: the light flickers on
    fx: { t: 'keys', on: ['r0', 'r1', 'r2'], by: true, stagger: 60, a: [0.2, 1], ms: 360 },
    allow: { keyline: '光线伸出横向参考线上沿' }
  },
  'projector-screen': {
    label: '投影幕布', key: 'landscape', fit: 'x',
    plan: '主体：幕布（上沿挂在卷轴上）；辅助：卷轴（比幕布宽，铺满横向）和下方的拉绳（T 形拉手）。卷轴和拉绳都是细线，约占两成',
    weights: { [P]: 0.8, [S]: 0.2 },
    draw(g) {
      const { h } = g;
      return [
        line(g.span(1, 4, 23, 4), { n: 'bar', role: S }),
        shell(g.box(3, 4 - h, 18, 15 + h, [0, 0, 3, 3]), { n: 'screen', role: P }),
        line(g.seg(12, 19 - h, 12, 23 - h) + g.span(9.5, 23 - h, 14.5, 23 - h), { n: 'cord', role: S })
      ];
    },
    // 拉下幕布: the screen rolls up a little and drops back
    fx: { t: 'keys', on: ['screen', 'cord'], o: [12, 4], gy: [0.6], ms: 380 }
  },
  joystick: {
    anchor: 'base',
    label: '摇杆', key: 'square',
    plan: '主体：底座；辅助：摇杆和顶端的球（一笔连着）',
    weights: { [P]: 0.55, [S]: 0.45 },
    draw(g) {
      const { h } = g;
      return [
        shell(g.box(2, 16, 20, 6, 3), { n: 'base', role: P }),
        line(g.seg(12, 11 - h, 12, 16 + h), { n: 'stick', role: S, part: 'knob' }),
        shell(g.ring(12, 6.5, 4.5), { n: 'ball', role: S, part: 'knob' })
      ];
    },
    light: ['stick', 'ball'],
    // 拨动摇杆: the stick tilts on the base and swings back
    fx: { t: 'wiggle', on: ['stick', 'ball'], o: [12, 16], deg: 14, hz: 2.2 }
  },
  remote: {
    label: '遥控器', key: 'portrait', fit: 'y',
    ends: 'out',
    plan: '主体：机身（窄长）；细节：分出上方触控区的横线（面性中把机身分成两块）和下方的按键（实心点）',
    weights: { [P]: 0.8, [D]: 0.2 },
    allow: { size: '遥控器本身窄长，宽 14' },
    draw(g) {
      return [
        shell(g.box(5, 1, 14, 22, 4.5), { n: 'body', role: P }),
        line(g.seg(5 + g.s, 9, 19 - g.s, 9), { n: 'pad', role: D, on: 'body' }),
        solid(g.dot(12, 15 + Math.max(0, g.s - 2), 1.1), { n: 'btn', role: D, on: 'body' })
      ];
    },
    // 按下按键
    fx: { t: 'keys', on: ['btn'], o: [12, 15], s: [0.55], ms: 260 }
  },
  'sd-card': {
    label: '存储卡', key: 'portrait',
    plan: '主体：卡身（右上角切角，与保存的软盘同一做法）；细节：上方两根触点',
    weights: { [P]: 0.86, [D]: 0.14 },
    draw(g, ctx) {
      // fill: at heavy strokes the two pins move apart, a stroke of ink between their holes
      // the pins keep the counter from the card's side at heavy strokes
      const y0 = 1 + g.s + counterOf(g.s) + g.h, d = ctx?.variant === 'fill' ? Math.max(0, (1.8 * g.s - 4) / 2) : 0, x = 8 + Math.max(0, g.s - 2);
      return [shell(card(g), { n: 'card', role: P }), line(g.seg(x - d, y0, x - d, y0 + 3.5) + g.seg(x + 4 + d, y0, x + 4 + d, y0 + 3.5), { n: 'pins', role: D, on: 'card' })];
    },
    // 插卡: pushed in, then back out
    fx: { t: 'keys', on: 'all', y: [-0.9, 0.3] }
  },
  'sim-card': {
    label: 'SIM 卡', key: 'portrait',
    plan: '主体：卡身（与存储卡相同）；细节：芯片（圆角方框，靠下）',
    weights: { [P]: 0.74, [D]: 0.26 },
    draw(g) {
      // the chip keeps the counter from the card at heavy strokes
      const e = Math.max(0, g.s - 2) * 0.5;
      return [shell(card(g), { n: 'card', role: P }), shell(g.box(7 + e, 9, 10 - 2 * e, 10 - e, 2.5), { n: 'chip', role: D, on: 'card' })];
    },
    fx: { t: 'keys', on: 'all', y: [-0.9, 0.3] }
  },
  'memory-stick': {
    label: '内存条', key: 'landscape', fit: 'x',
    plan: '主体：电路板；辅助：下沿四根金手指（与板相连）；细节：板上两颗芯片（实心方块，太小画不出线框）',
    weights: { [P]: 0.62, [S]: 0.2, [D]: 0.18 },
    draw(g) {
      const { h } = g, e = Math.max(0, g.s - 2) * 0.5;
      return [
        line([6, 10, 14, 18].map((x) => g.seg(x, 16 - h, x, 20)).join(''), { n: 'pins', role: S }),
        shell(g.box(1, 4, 22, 12, 3), { n: 'board', role: P }),
        // the chips keep the counter from the board at heavy strokes
        ...[5 + e, 14].map((x, i) => solid(g.area(x, 8 + e, 5 - e, 4 - 2 * e, 1), { n: `c${i}`, role: D, on: 'board', vc: i }))
      ];
    },
    fx: { t: 'variable', on: ['c0', 'c1'], mode: 'cumulative' }
  },
  'usb-c-port': {
    label: 'USB-C 接口', key: 'landscape', fit: 'x',
    plan: '主体：胶囊形接口外框；细节：中间的触点条',
    weights: { [P]: 0.82, [D]: 0.18 },
    allow: { size: 'USB-C 接口本身扁长，高 12' },
    draw(g) { return [shell(g.box(1, 6, 22, 12, 6), { n: 'port', role: P }), line(g.seg(7, 12, 17, 12), { n: 'tongue', role: D, on: 'port' })]; },
    fx: { t: 'keys', on: ['tongue'], o: [12, 12], sx: [0.6], ms: 300 }
  },
  'ethernet-port': {
    label: '网口', key: 'landscape', fit: 'x',
    plan: '主体：接口外框（下沿中间凸出卡扣槽）；细节：上方三根触点',
    weights: { [P]: 0.85, [D]: 0.15 },
    draw(g, ctx) {
      // fill: at heavy strokes the pins move apart, a stroke of ink between their holes
      const { s, h } = g, c = 3.5 - h, y0 = 3 + s + counterOf(s) + h, d = ctx?.variant === 'fill' ? Math.max(4, 1.8 * s) : 4;
      const pts = [[1 + h, 3 + h], [23 - h, 3 + h], [23 - h, 17 - h], [16 - h, 17 - h], [16 - h, 21 - h], [8 + h, 21 - h], [8 + h, 17 - h], [1 + h, 17 - h]];
      return [
        shell(g.polygon(pts, [c, c, c, 0, 1.5 - h / 2, 1.5 - h / 2, 0, c]), { n: 'port', role: P }),
        line([12 - d, 12, 12 + d].map((x) => g.seg(x, y0, x, y0 + 2.5)).join(''), { n: 'pins', role: D, on: 'port' })
      ];
    },
    fx: { t: 'keys', on: ['pins'], y: [1], ms: 300 }
  },
  'hdmi-port': {
    label: 'HDMI 接口', key: 'landscape', fit: 'x',
    plan: '主体：接口外框（下方两角斜切）；细节：中间的触点条',
    weights: { [P]: 0.82, [D]: 0.18 },
    allow: { size: 'HDMI 接口本身扁长，高 12' },
    draw(g) {
      const { h } = g;
      return [
        shell(g.polygon([[1 + h, 6 + h], [23 - h, 6 + h], [23 - h, 12], [19.5, 18 - h], [4.5, 18 - h], [1 + h, 12]], [3 - h, 3 - h, 1, 1, 1, 1]), { n: 'port', role: P }),
        line(g.seg(7, 12, 17, 12), { n: 'tongue', role: D, on: 'port' })
      ];
    },
    fx: { t: 'keys', on: ['tongue'], o: [12, 12], sx: [0.6], ms: 300 }
  },
  charger: {
    label: '充电器', key: 'portrait', fit: 'y',
    plan: '主体：充电头（圆角方块）；辅助：上方两根插脚（与插头相同）；细节：中间的闪电（实心，随字重缩小，离机身内沿留 2，只能画得小）。插脚细、机身重，机身下沿收到 22',
    weights: { [P]: 0.76, [S]: 0.18, [D]: 0.06 },
    allow: { keyline: '插脚细、机身重，按光学中心机身下沿收到 22' },
    draw(g) {
      const { s, h } = g;
      return [
        line(g.seg(9, 1 + h, 9, 7 + h) + g.seg(15, 1 + h, 15, 7 + h), { n: 'prongs', role: S }),
        shell(g.box(4, 7, 16, 15, 4), { n: 'body', role: P }),
        solid(bolt(g, 12, 14.5, (15 - 2 * s - 2 * counterOf(s)) / 16), { n: 'bolt', role: D, on: 'body' })
      ];
    },
    fx: { t: 'keys', on: ['bolt'], a: [0.2, 1, 0.2, 1], ms: 760 }
  },
  'wireless-charger': {
    anchor: 'base',
    label: '无线充电器', key: 'square',
    plan: '主体：扁平的充电板；辅助：上方的闪电（实心，表示隔空充电）',
    allow: { keyline: '闪电上端是倒圆的尖角，离方形参考线上沿约 2，不再放大以免贴近充电板', size: '充电板扁平，上方只有一道闪电，凸包是窄的三角形' },
    weights: { [P]: 0.78, [S]: 0.22 },
    draw(g) { return [shell(g.box(2, 16, 20, 6, 3), { n: 'pad', role: P }), solid(bolt(g, 12, 8, 0.8), { n: 'bolt', role: S })]; },
    fx: { t: 'keys', on: ['bolt'], y: [-0.8, 0], a: [0.3, 1], ms: 560 }
  },
  'smart-speaker': {
    label: '智能音箱', key: 'portrait', fit: 'y',
    plan: '主体：音箱机身；细节：下方的喇叭（圆环，随字重缩小）和上方的高音单元（实心点）',
    weights: { [P]: 0.7, [D]: 0.3 },
    draw(g, ctx) {
      // fill: the woofer's hole keeps an ink dot a stroke across; at heavy strokes it moves down,
      // a stroke of ink from the tweeter
      const { s } = g, fill = ctx?.variant === 'fill', R0 = 4 - (s - 2) * 0.5, R = fill ? Math.max(R0, 1.5 * s) : R0, r = g.dr * 0.9, cy = fill ? 15 + Math.max(0, s - 2) * 2.5 : 15;
      return [
        shell(g.box(4, 1, 16, 22, 5), { n: 'body', role: P }),
        solid(g.dot(12, 1 + s + counterOf(s) + r, 0.9), { n: 'tweeter', role: D, on: 'body' }),
        line(g.ring(12, cy, R), { n: 'woofer', role: D, on: 'body' })
      ];
    },
    fx: { t: 'keys', on: ['woofer'], o: [12, 15], s: [0.75, 1.08, 0.85], ms: 520 }
  },
  'fitness-band': {
    label: '智能手环', key: 'portrait', fit: 'y',
    light: [], // one object (GUIDE.md §4.2)
    plan: '主体：窄长的表壳；辅助：上下两段表带（与智能手表同一做法，比它窄）',
    weights: { [P]: 0.7, [S]: 0.3 },
    allow: { size: '手环本身窄长，宽 14，比智能手表窄' },
    draw(g) {
      const { h } = g;
      return [line(strap(g, 4 + h, true, 6), { n: 'top', role: S }), line(strap(g, 20 - h, false, 6), { n: 'bottom', role: S }), shell(g.box(5, 4, 14, 16, 4), { n: 'case', role: P })];
    },
    area: (g) => [{ n: 'top', d: g.rr(9, 1 + g.h, 6, 3, [1, 1, 0, 0]) }, { n: 'bottom', d: g.rr(9, 20, 6, 3 - g.h, [0, 0, 1, 1]) }],
    fx: { t: 'shake', on: 'all', x: 0.6, ms: 480 }
  },
  'hard-drive-download': {
    anchor: 'base',
    label: '下载到硬盘', key: 'live',
    light: ['arrow'],
    plan: '主体：硬盘（压扁，放在下方，同硬盘的指示灯和读写条）；辅助：上方向下的箭头（关键部件）',
    weights: { [P]: 0.67, [S]: 0.2, [D]: 0.13 },
    draw(g) { return [...drive(g), line(g.seg(12, 1 + g.h, 12, 8.5) + g.pl([[8.75, 5.25], [12, 8.5], [15.25, 5.25]]), { n: 'arrow', role: S })]; },
    fx: { t: 'keys', on: ['arrow'], y: [1], ms: 320 }
  },
  'hard-drive-upload': {
    anchor: 'base',
    label: '从硬盘上传', key: 'live',
    light: ['arrow'],
    plan: '同下载到硬盘，箭头向上',
    weights: { [P]: 0.67, [S]: 0.2, [D]: 0.13 },
    draw(g) { const t = 1 + g.h; return [...drive(g), line(g.seg(12, t, 12, 8.5) + g.pl([[8.75, t + 3.25], [12, t], [15.25, t + 3.25]]), { n: 'arrow', role: S })]; },
    fx: { t: 'keys', on: ['arrow'], y: [-0.9], ms: 320 }
  },
  disc: {
    label: '光盘', key: 'circle',
    plan: '主体：盘面（圆环）；细节：中心孔（小圆环）和一道反光弧。面性中反光弧没有位置留出一个线宽的边，只画中心孔',
    weights: { [P]: 0.78, [D]: 0.22 },
    draw(g, ctx) {
      const { s, h } = g, R0 = 2.75 - (s - 2) * 0.5, R = ctx?.variant === 'fill' ? Math.max(R0, 1.5 * s) : R0, r = (R0 + 10.75 - s) / 2;
      return [
        shell(g.ring(12, 12, 10.75), { n: 'disc', role: P }),
        line(g.ring(12, 12, R), { n: 'hole', role: D, on: 'disc' }),
        line(g.arc(12, 12, r, 200, 250), { n: 'shine', role: D, only: 'outline' })
      ];
    },
    // 转动: the light on the disc turns round
    fx: { t: 'rotate', on: ['shine'], deg: 180, o: [12, 12] }
  },
  scan: {
    label: '扫描文档', key: 'square',
    plan: '主体：四角取景框（与扫码相同）；细节：框里的一页纸（圆角方框）',
    weights: { [P]: 0.6, [D]: 0.4 },
    draw(g) {
      return [
        line(viewfinder(g), { n: 'frame', role: P }),
        shell(g.box(7, 6, 10, 12, 2), { n: 'page', role: D }),
        line(g.span(1, 12, 23, 12), { n: 'beam', role: D, gap: true, ghost: true })
      ];
    },
    area: (g) => [{ n: 'frame', d: g.rr(2 + g.h, 2 + g.h, 20 - g.s, 20 - g.s, 5 - g.h) }],
    fx: { t: 'scan', axis: 'y', on: ['beam', ['page']], y0: 4, y1: 20 }
  },
  'scan-barcode': {
    label: '扫描条码', key: 'square',
    plan: '主体：四角取景框（与扫码相同）；细节：框里的条码（三条竖线）',
    weights: { [P]: 0.66, [D]: 0.34 },
    draw(g) {
      return [
        line(viewfinder(g), { n: 'frame', role: P }),
        line(g.seg(7, 8, 7, 16) + g.seg(12, 8, 12, 16) + g.seg(17, 8, 17, 16), { n: 'code', role: D }),
        line(g.span(1, 12, 23, 12), { n: 'beam', role: D, gap: true, ghost: true })
      ];
    },
    area: (g) => [{ n: 'frame', d: g.rr(2 + g.h, 2 + g.h, 20 - g.s, 20 - g.s, 5 - g.h) }],
    fx: { t: 'scan', axis: 'y', on: ['beam', ['code']], y0: 4, y1: 20 }
  },
  'scan-text': {
    label: '识别文字', key: 'square',
    plan: '主体：四角取景框（与扫码相同）；细节：框里三行字（长短不一）',
    weights: { [P]: 0.68, [D]: 0.32 },
    draw(g) {
      return [
        line(viewfinder(g), { n: 'frame', role: P }),
        line(g.seg(7, 7, 14, 7), { n: 't1', role: D }),
        line(g.seg(7, 12, 17, 12), { n: 't2', role: D }),
        line(g.seg(7, 17, 12, 17), { n: 't3', role: D }),
        line(g.span(1, 12, 23, 12), { n: 'beam', role: D, gap: true, ghost: true })
      ];
    },
    area: (g) => [{ n: 'frame', d: g.rr(2 + g.h, 2 + g.h, 20 - g.s, 20 - g.s, 5 - g.h) }],
    // The beam sweeps up wiping the lines away, then back down reading them in (as scan).
    fx: { t: 'scan', axis: 'y', on: ['beam', ['t1', 't2', 't3']], y0: 4, y1: 20 }
  },
  'signal-zero': {
    anchor: 'base',
    allow: { keyline: '没有信号：四根柱子都只留底部方块', optical: '柱子位置与信号相同，切换信号强弱时不跳动', size: '没有信号：四根柱子都只留底部方块' },
    label: '无信号', key: 'square',
    plan: '同信号，四根柱子都只留底部的方块（空格位）',
    weights: { [P]: 1 },
    draw(g) { return bars(g, 0); },
    // 搜索信号: the empty slots light in turn
    fx: { t: 'variable', on: ['b0', 'b1', 'b2', 'b3'], mode: 'iterative', step: 140 }
  },
  'monitor-x': {
    anchor: 'base',
    label: '显示器断开', key: 'landscape', fit: 'x',
    plan: '同显示器；细节：屏幕中间的叉号（随字重缩小，离屏幕内沿至少 2）',
    weights: { [P]: 0.64, [S]: 0.2, [D]: 0.16 },
    draw(g) {
      const a = Math.min(2.5, (15 - 3 * g.s - 2 * counterOf(g.s)) / 2), my = 9.5;
      return [...monitorParts(g), line(g.seg(12 - a, my - a, 12 + a, my + a) + g.seg(12 + a, my - a, 12 - a, my + a), { n: 'x', role: D, on: 'screen' })];
    },
    fx: { t: 'rotate', on: ['x'], deg: 90, o: [12, 9.5] }
  },
  'monitor-smartphone': {
    label: '电脑和手机', key: 'live',
    plan: '主体：显示器（屏幕和支架，靠左）；辅助：右下方的手机（在前面，切开屏幕）。屏幕右边在手机后面，线性中不画，屏幕停在右上角的圆角',
    weights: { [P]: 0.55, [S]: 0.45 },
    draw(g, ctx) {
      const { h } = g, screen = g.box(1, 1, 16, 14, 3.5);
      return [
        line(openBox(screen, 'right'), { n: 'screen', role: P, only: 'outline' }),
        shell(screen, { n: 'screen', role: P, only: 'fill' }),
        line(g.seg(9, 15 - h, 9, 21) + g.span(5, 21, 13, 21), { n: 'stand', role: P }),
        shell(g.box(15, 8, 8, 15, 3), { n: 'phone', role: S, occ: true })
      ];
    },
    fx: [{ t: 'keys', on: ['phone'], x: [0.8], y: [0.5], ms: 340 }, { t: 'keys', on: ['screen', 'stand'], x: [-0.4], ms: 340 }]
  },
  'e-reader': {
    label: '电子书阅读器', key: 'portrait', fit: 'y',
    plan: '主体：机身；细节：屏幕框（下沿留出较宽的边框，与平板区分）',
    weights: { [P]: 0.65, [D]: 0.35 },
    draw(g) {
      // the screen keeps the counter from the body at heavy strokes
      const e = Math.max(0, g.s - 2) * 0.5;
      return [shell(g.box(3, 1, 18, 22, 4), { n: 'body', role: P }), shell(g.box(7 + e, 5 + e, 10 - 2 * e, 12 - e, 2), { n: 'screen', role: D, on: 'body' })];
    },
    // 翻页: the screen flashes as e-ink does
    fx: { t: 'keys', on: ['screen'], a: [0.2, 1], ms: 320 }
  },
  'music-player': {
    label: '音乐播放器', key: 'portrait', fit: 'y',
    plan: '主体：机身；细节：上方的屏幕（实心，窄条画不出线框）和下方的转盘（圆环，随字重缩小）',
    weights: { [P]: 0.62, [D]: 0.38 },
    draw(g, ctx) {
      // fill: the wheel's hole keeps an ink dot a stroke across and moves down from the screen
      // the screen keeps the counter from the body at heavy strokes
      const { s } = g, fill = ctx?.variant === 'fill', R0 = 3.5 - (s - 2) * 0.5, R = fill ? Math.max(R0, 1.5 * s) : R0, cy = fill ? 15.5 + Math.max(0, s - 2) * 1.5 : 15.5, e = Math.max(0, s - 2) * 0.5;
      return [
        shell(g.box(4, 1, 16, 22, 5), { n: 'body', role: P }),
        solid(g.area(8 + e, 5 + e, 8 - 2 * e, 5 - e, 1.25), { n: 'screen', role: D, on: 'body' }),
        line(g.ring(12, cy, R), { n: 'wheel', role: D, on: 'body' })
      ];
    },
    fx: { t: 'keys', on: ['wheel'], o: [12, 15.5], s: [0.8, 1.05], ms: 420 }
  },
  'pc-case': {
    label: '主机', key: 'portrait', fit: 'y',
    plan: '主体：机箱；细节：上方两条光驱槽和下方的电源键（实心点）',
    weights: { [P]: 0.72, [D]: 0.28 },
    draw(g, ctx) {
      // fill: at heavy strokes the two slots move apart, a stroke of ink between their holes
      const { s, h } = g, fill = ctx?.variant === 'fill', a = 8 - s - counterOf(s) - h, k = fill ? 1 : 1.1, r = k * g.dr;
      const y1 = fill ? 6 - Math.max(0, s - 2) : 6 + Math.max(0, s - 2), y2 = y1 + (fill ? Math.max(4, 1.8 * s) : 4), cy = 23 - s - counterOf(s) - r;
      return [
        shell(g.box(4, 1, 16, 22, 4), { n: 'case', role: P }),
        line(g.seg(12 - a, y1, 12 + a, y1) + g.seg(12 - a, y2, 12 + a, y2), { n: 'bays', role: D, on: 'case' }),
        solid(g.dot(12, cy, k), { n: 'power', role: D, on: 'case' })
      ];
    },
    fx: { t: 'keys', on: ['power'], o: [12, 17.4], s: [0.55], ms: 260 }
  },
  trackpad: {
    label: '触控板', key: 'landscape',
    ends: 'out',
    plan: '主体：触控板外框；细节：下方的按键分隔线（横线和中间的竖线，面性中把触控板分成三块）',
    weights: { [P]: 0.75, [D]: 0.25 },
    draw(g) {
      const { h } = g;
      return [shell(g.box(1, 3, 22, 18, 4.5), { n: 'pad', role: P }), line(g.seg(1 + h, 14, 23 - h, 14), { n: 'bar', role: D, on: 'pad' }), line(g.seg(12, 14, 12, 21 - h), { n: 'split', role: D, on: 'pad' })];
    },
    // 按下: the pad clicks in
    fx: { t: 'keys', on: 'all', o: [12, 12], s: [0.93], ms: 240 }
  },
  'usb-port': {
    label: 'USB 接口', key: 'landscape', fit: 'x',
    plan: '主体：接口外框；细节：靠上的舌片（一条横线）',
    weights: { [P]: 0.82, [D]: 0.18 },
    // the tongue keeps the counter from the port at heavy strokes
    draw(g) {
      const { s, h } = g, y = 10 + Math.max(0, s - 2), x = 1 + s + counterOf(s) + h;
      return [shell(g.box(1, 5, 22, 14, 3), { n: 'port', role: P }), line(g.seg(x, y, 24 - x, y), { n: 'tongue', role: D, on: 'port' })];
    },
    fx: { t: 'keys', on: ['tongue'], y: [1], ms: 300 }
  },
  'walkie-talkie': {
    label: '对讲机', key: 'portrait', fit: 'y',
    plan: '主体：机身；辅助：左上的天线；细节：两条喇叭网线。天线细、机身重，机身下沿收到 22',
    allow: { keyline: '天线细、机身重，按光学中心机身下沿收到 22' },
    weights: { [P]: 0.72, [S]: 0.1, [D]: 0.18 },
    draw(g, ctx) {
      const { s, h } = g, a = 8 - s - counterOf(s) - h, e = ctx?.variant === 'fill' ? Math.max(2, 0.9 * s) : 2;
      return [
        line(g.seg(8, 1 + h, 8, 6 + h), { n: 'antenna', role: S }),
        shell(g.box(4, 6, 16, 16, 4), { n: 'body', role: P }),
        line(g.seg(12 - a, 14 - e, 12 + a, 14 - e), { n: 'g1', role: D, on: 'body' }),
        line(g.seg(12 - a, 14 + e, 12 + a, 14 + e), { n: 'g2', role: D, on: 'body' })
      ];
    },
    // 通话: the grille lights in turn
    fx: { t: 'variable', on: ['g1', 'g2'], mode: 'iterative', step: 140 }
  },
  cable: {
    label: '数据线', key: 'portrait', fit: 'y',
    plan: '主体：插头（外壳和朝上的金属头；金属头是线框，宽 6，两边连在外壳上沿）；辅助：从插头下方引出、向右弯去的线。竖放的插头本身窄，只要求上下撑满',
    weights: { [P]: 0.7, [S]: 0.3 },
    allow: { size: '插头本身窄，线从下方引出向右弯，凸包里空的地方多' },
    draw(g) {
      const { h } = g;
      return [
        line(`M10 ${n(17 - h)}V18A4 4 0 0 0 14 ${n(23 - h)}H20`, { n: 'cord', role: S }),
        line(g.pl([[7 + h, 7 + h], [7 + h, 1 + h], [13 - h, 1 + h], [13 - h, 7 + h]]), { n: 'tip', role: P }),
        shell(g.box(4, 7, 12, 10, 3), { n: 'plug', role: P })
      ];
    },
    // The plug is pushed up into its port and springs back.
    fx: { t: 'keys', on: ['plug', 'tip'], y: [-0.9, 0.2], ms: 320 }
  },
  'memory-card': {
    label: '微型存储卡',
    key: 'portrait',
    plan: '主体：卡身（右侧上方收窄一级）；细节：上方两根触点',
    weights: { [P]: 0.88, [D]: 0.12 },
    draw(g, ctx) {
      // the pins keep the counter from the card's side at heavy strokes
      const { h, s } = g, y0 = 1 + s + counterOf(s) + h, d = ctx?.variant === 'fill' ? Math.max(0, (1.8 * s - 4) / 2) : 0, x = 8 + Math.max(0, s - 2);
      const pts = [[3, 1], [19, 1], [19, 7.5], [21, 9.5], [21, 23], [3, 23]];
      return [
        shell(g.polygon(inset(pts, h), [3.5 - h, 1, 0.8, 0.8, 3.5 - h, 3.5 - h]), { n: 'card', role: P }),
        line(g.seg(x - d, y0, x - d, y0 + 3.5) + g.seg(x + 4 + d, y0, x + 4 + d, y0 + 3.5), { n: 'pins', role: D, on: 'card' })
      ];
    },
    // Pushed into its spring slot, then it pops back out.
    fx: { t: 'keys', on: 'all', y: [-0.9, 0.4], ms: 360 }
  },
  modem: {
    anchor: 'base',
    label: '调制解调器',
    key: 'live',
    plan: '主体：扁平的机身；辅助：上方一上一下两支箭头（数据收发）；细节：机身上一排指示灯（实心点，一组）',
    weights: { [P]: 0.6, [S]: 0.32, [D]: 0.08 },
    draw(g) {
      const r = 1 - Math.max(0, g.s - 2) * 0.5, t = 1 + g.h;
      return [
        line(g.seg(7, t, 7, 9) + g.pl([[4.5, t + 2.5], [7, t], [9.5, t + 2.5]]), { n: 'up', role: S }),
        line(g.seg(17, t, 17, 9) + g.pl([[14.5, 6.5], [17, 9], [19.5, 6.5]]), { n: 'down', role: S }),
        shell(g.box(1, 12, 22, 11, 3.5), { n: 'box', role: P }),
        solid([0, 1, 2].map((i) => g.circ(12 + (i - 1) * 4, 17.5, r)).join(''), { n: 'lights', role: D, on: 'box' })
      ];
    },
    // Data goes each way: the up arrow pushes out, then the down one, and the lights blink.
    fx: [
      { t: 'keys', on: ['up'], y: [-0.9, 0], ms: 440 },
      { t: 'keys', on: ['down'], y: [0, 1.2], ms: 440 },
      { t: 'keys', on: ['lights'], a: [1, 0.3, 1], ms: 440 }
    ]
  },




  'server-rack': {
    label: '服务器机柜',
    key: 'portrait',
    plan: '主体：竖长的机柜（下方两只脚）；细节：三台服务器的槽线',
    weights: { [P]: 0.76, [D]: 0.24 },
    draw(g, ctx) {
      // the slots keep the counter from the rack's sides at heavy strokes
      const { h, s } = g, sp = ctx?.variant === 'fill' ? Math.max(4, 2 * s) : 4, x = 3 + s + counterOf(s) + h;
      return [
        line(g.seg(7, 21 - h, 7, 23 - h) + g.seg(17, 21 - h, 17, 23 - h), { n: 'feet', role: P }),
        shell(g.box(3, 1, 18, 20, 3.5), { n: 'rack', role: P }),
        ...[11 - sp, 11, 11 + sp].map((y, i) => line(g.seg(x, y, 24 - x, y), { n: `s${i}`, role: D, on: 'rack', vc: i }))
      ];
    },
    // The three servers light in turn (as server's status lights).
    fx: { t: 'variable', on: ['s0', 's1', 's2'], mode: 'iterative', step: 140 }
  },
  stylus: {
    label: '触控笔', key: 'live',
    plan: '主体：斜放的触控笔（细长的笔身，圆润的笔尖朝左下）；辅助：笔尖旁的一道触碰波纹（圆弧，绕笔尖约五分之一圈）',
    weights: { [P]: 0.84, [S]: 0.16 },
    allow: { size: '触控笔本身细长，斜放时凸包是窄条' },
    draw(g) {
      return [
        shell(penShape(g, [6.1, 17.9], [21.8, 2.2], 5.5, 4), { n: 'pen', role: P }),
        line(g.arc(6.1, 17.9, 3.75, 94, 176), { n: 'ripple', role: S }),
        line(g.arc(6.1, 17.9, 5.25, 112, 158), { n: 'ripple2', role: S, ghost: true })
      ];
    },
    light: ['ripple', 'ripple2'],
    // The stylus taps the surface and a ripple spreads out from its nib.
    fx: [
      { t: 'keys', on: ['pen'], x: [-0.35, 0], y: [0.35, 0], ms: 260 },
      { t: 'keys', on: ['ripple2'], ghost: true, a: [0, 1, 0], ms: 640 }
    ]
  },

  computer: {
    anchor: 'base',
    label: '电脑主机', key: 'live',
    plan: '主体：下方横放的主机；辅助：放在主机上的显示器（比主机窄）；细节：主机上的电源键（实心点）和光驱槽（一条横线）',
    weights: { [P]: 0.54, [S]: 0.36, [D]: 0.1 },
    draw(g) {
      // the light and the slot keep the counter from the case's top at heavy strokes
      const e = Math.max(0, g.s - 2) * 0.5, y = 17 + 2 * e;
      return [
        shell(g.box(5, 1, 14, 9, 3), { n: 'screen', role: S }),
        shell(g.box(1, 12, 22, 11, 3.5), { n: 'case', role: P }),
        solid(g.circ(6.5, y, 1 - e), { n: 'power', role: D, on: 'case' }),
        line(g.seg(11, y, 23 - g.s - counterOf(g.s) - g.h, y), { n: 'slot', role: D, on: 'case' })
      ];
    },
    // The power button is pressed and the monitor above comes on.
    fx: [{ t: 'keys', on: ['power'], o: [6.5, 17], s: [0.5], ms: 220 }, { t: 'keys', on: ['screen'], a: [1, 0.25, 1], ms: 620 }]
  },
  'monitor-cloud': {
    anchor: 'base',
    label: '云桌面', key: 'landscape', fit: 'x',
    plan: '同显示器；细节：屏幕里的一朵云（同云图标缩小，随字重收拢，离屏幕内沿至少 2）',
    allow: { pixel: '云缩小后平顶和底边的间距不是整数，底边在整像素上，平顶落不到' },
    weights: { [P]: 0.6, [S]: 0.2, [D]: 0.2 },
    draw(g) {
      // the cloud keeps a counter space inside the screen (y 2..17) above and below, so it gets
      // a little smaller at heavy strokes
      const { s } = g, c = s + counterOf(s), base = 17 - c, k = Math.min(0.46, (base - 2 - c) / 15);
      return [...monitorParts(g), shell(cloudAt(g, k, 12, base), { n: 'cloud', role: D, on: 'screen' })];
    },
    // The desktop syncs from the cloud: the cloud drifts up and settles back.
    fx: { t: 'keys', on: ['cloud'], y: [-0.7, 0.2], x: [0.4, 0], ms: 520 }
  },
  'server-nas': {
    label: '网络存储', key: 'portrait', fit: 'y',
    plan: '主体：竖放的机身；细节：上方两个硬盘仓（两条竖线）和下方两个指示灯（实心点）',
    weights: { [P]: 0.7, [D]: 0.3 },
    draw(g, ctx) {
      // fill: at heavy strokes the two bays move apart, a stroke of ink between their holes
      const { s } = g, r = 1 - Math.max(0, s - 2) * 0.5, b = ctx?.variant === 'fill' ? Math.max(2, s) : 2, y0 = 1 + s + counterOf(s) + g.h;
      return [
        shell(g.box(4, 1, 16, 22, 4), { n: 'body', role: P }),
        line(g.seg(12 - b, y0, 12 - b, 13) + g.seg(12 + b, y0, 12 + b, 13), { n: 'bays', role: D, on: 'body' }),
        solid(g.circ(10, 18, r), { n: 'd0', role: D, on: 'body', vc: 0 }),
        solid(g.circ(14, 18, r), { n: 'd1', role: D, on: 'body', vc: 1 })
      ];
    },
    // Reading and writing: the two drive lights blink in turn.
    fx: { t: 'variable', on: ['d0', 'd1'], mode: 'iterative', step: 140 }
  },
  'monitor-pause': {
    anchor: 'base',
    label: '暂停投屏', key: 'landscape', fit: 'x',
    plan: '同显示器；细节：屏幕中间的暂停符号（两根实心竖条，宽度不到三个线宽；离屏幕内沿至少 2）',
    weights: { [P]: 0.7, [S]: 0.2, [D]: 0.1 },
    draw(g) {
      // the bars keep the counter from the screen at heavy strokes
      const e = Math.max(0, g.s - 2) * 0.5;
      return [
        ...monitorParts(g),
        solid(g.area(9, 6 + e, 2, 7 - 2 * e, 0.75), { n: 'p1', role: D, on: 'screen' }),
        solid(g.area(13, 6 + e, 2, 7 - 2 * e, 0.75), { n: 'p2', role: D, on: 'screen' })
      ];
    },
    // The two bars press down one after the other, as circle-pause.
    fx: { t: 'keys', on: ['p1', 'p2'], by: true, sy: [0.8], o: [12, 9.5], ms: 420 }
  },
  'monitor-stop': {
    anchor: 'base',
    label: '停止投屏', key: 'landscape', fit: 'x',
    plan: '同显示器；细节：屏幕中间的停止方块（实心，离屏幕内沿至少 2）。方块边长 6 落在整像素上，约占两成',
    weights: { [P]: 0.62, [S]: 0.19, [D]: 0.19 },
    // the square keeps the counter from the screen at heavy strokes
    draw(g) { const e = Math.max(0, g.s - 2) * 0.5; return [...monitorParts(g), solid(g.area(9 + e, 6 + e, 6 - 2 * e, 6 - 2 * e, 1.25), { n: 'sq', role: D, on: 'screen' })]; },
    // The square is pressed in and springs back, as circle-stop.
    fx: { t: 'keys', on: ['sq'], o: [12, 9.5], s: [0.8], ms: 240 }
  },
  'gamepad-directional': {
    label: '方向键手柄', key: 'circle',
    light: [], // one object (GUIDE.md §4.2)
    plan: '主体：十字排开的四个方向键（每个是一头尖向中心的五边形，彼此留出间距）。十字的四个角是空的，按圆的参考线铺满 1..23',
    weights: { [P]: 1 },
    draw(g) {
      // the key above, by its outer edge; the others are it turned by quarter turns about the centre
      const up = [[8, 1], [16, 1], [16, 6.5], [12, 10.5], [8, 6.5]], turn = ([x, y]) => [24 - y, x];
      const keys = [up];
      for (let i = 1; i < 4; i++) keys.push(keys[i - 1].map(turn));
      return ['up', 'right', 'down', 'left'].map((k, i) => shell(g.polygon(inset(keys[i], g.h), [2.25, 2.25, 0.8, 1, 0.8]), { n: k, role: P }));
    },
    // The pad is played round: up, right, down and left are pressed in turn, each toward the centre.
    fx: [
      { t: 'keys', on: ['up'], y: [0.9, 0, 0, 0], ms: 720 },
      { t: 'keys', on: ['right'], x: [0, -0.9, 0, 0], ms: 720 },
      { t: 'keys', on: ['down'], y: [0, 0, -0.9, 0], ms: 720 },
      { t: 'keys', on: ['left'], x: [0, 0, 0, 0.9], ms: 720 }
    ]
  },
  'ring-light': {
    anchor: 'base',
    label: '补光灯', key: 'portrait', fit: 'y',
    plan: '主体：环形灯（圆环）；辅助：灯杆和三脚架（与落地灯相同）；细节：环中间夹着的手机（实心的圆角竖条，与摄像头的镜头区分开）。面性中圆环挖出中间的孔，手机留在孔里。悬停时灯亮起，斜向四周出现光线。圆环要大到能夹住手机，主体占三分之二',
    weights: { [P]: 0.66, [S]: 0.17, [D]: 0.17 },
    light: ['stand', 'phone', 'rays'],
    draw(g) {
      const { h, s } = g, cy = 10, R = 9;
      // four short rays on the diagonals round the ring (the ring fills the width, so none fit
      // straight across)
      const rays = [45, 135, 225, 315].map((a) => {
        const c = Math.cos((a * Math.PI) / 180), sn = Math.sin((a * Math.PI) / 180);
        return g.span(12 + 10.5 * c, cy + 10.5 * sn, 12 + 12 * c, cy + 12 * sn);
      }).join('');
      return [
        line(g.seg(12, cy + R - h, 12, 20) + g.pl([[8, 23 - h], [12, 20], [16, 23 - h]]), { n: 'stand', role: S }),
        shell(g.ring(12, cy, R), { n: 'ring', role: P }),
        // fill: the ring keeps a band one and a bit strokes wide, and the phone sits in the hole
        shell(g.ring(12, cy, R - 1.25 * s), { n: 'hole', role: D, on: 'ring', only: 'fill' }),
        solid(g.rr(10, 7, 4, 6, 1.5), { n: 'phone', role: D }),
        line(rays, { n: 'rays', role: D, ghost: true })
      ];
    },
    // 开灯: the ring swells a little as it comes on, and light shines out round it
    fx: [{ t: 'keys', on: ['rays'], ghost: true, a: [1, 1, 1], ms: 460 }, { t: 'keys', on: ['ring', 'hole', 'phone'], o: [12, 19], s: [1.05, 1], ms: 320 }]
  }
};

// Variants made by rule (kit.mjs) of the icons above.
const named = (k) => ({ ...icons[k], name: k });
// The printer under a badge: in the line variants the sheet loses its corner under the mark. Its
// left side stays whole, and its top and bottom edges each run right as far as they keep the
// clear space of GUIDE.md §3.1 from the mark (the top edge, further from it, runs on further).
const sheetClear = (v) => ({
  ...v,
  draw(g, ctx) {
    const L = v.draw(g, ctx);
    if (ctx?.variant === 'fill') return L;
    const { h } = g, x0 = 6 + h, y0 = 14 + h, y1 = 22 - h, c = 1.5 - h, xr = 18 - h;
    const ink = flatten(L.filter((l) => l.part === 'badge').map((l) => l.d).join('')), clear = g.s + gapOf(g.s) + 0.15;
    const reach = (y) => { let x = x0 + c; while (x < xr && distance([x + 0.05, y], ink) >= clear) x += 0.05; return n(x); };
    const xt = reach(y0), xb = reach(y1);
    return L.map((l) => (l.n === 'sheet' ? { ...l, k: 'line', d: `M${xt} ${n(y0)}H${n(x0)}V${n(y1 - c)}A${n(c)} ${n(c)} 0 0 0 ${n(x0 + c)} ${n(y1)}H${xb}` } : l));
  }
});
const PRINTER_B = named('printer');
const SLASH_CUT = { sliver: '斜线的间隙以 45° 切过外形，切口两侧是斜角，与线性变体的斜线一致；不是夹出来的碎块' };

// Security and privacy: the office shredder and the tracker on a key ring.
Object.assign(icons, {
  'paper-shredder': {
    label: '碎纸机', key: 'square',
    plan: '主体：机身（横放的圆角矩形）；辅助：从上面的进纸口伸出的纸（开口的线，两脚接到机身顶边）；细节：从下面出来的四条纸条，长短交替',
    weights: { [P]: 0.44, [S]: 0.24, [D]: 0.32 },
    draw(g) {
      const { h } = g, top = 9, bot = 17, c = 2 - h, x0 = 6 + h, x1 = 18 - h;
      return [
        line(`M${n(x0)} ${n(top + h)}V${n(2 + h + c)}A${n(c)} ${n(c)} 0 0 1 ${n(x0 + c)} ${n(2 + h)}H${n(x1 - c)}A${n(c)} ${n(c)} 0 0 1 ${n(x1)} ${n(2 + h + c)}V${n(top + h)}`, { n: 'page', role: S }),
        shell(g.box(2, top, 20, bot - top, 3.5), { n: 'body', role: P }),
        ...[6, 10, 14, 18].map((x, i) => line(g.seg(x, bot - h, x, (i % 2 ? 22 : 20.5) - h), { n: `s${i}`, role: D }))
      ];
    },
    light: ['s0', 's1', 's2', 's3'],
    // 粉碎: the strips come out of the slot one after another
    fx: { t: 'draw', on: ['s0', 's1', 's2', 's3'], stagger: 70 }
  },
  'item-tracker': {
    label: '防丢器', key: 'circle', fit: 'y', anchor: 'base',
    plan: '主体：圆形防丢器；辅助：上面挂着的钥匙圈（小圆环，下沿与防丢器相连）；细节：中间的小圆',
    weights: { [P]: 0.62, [S]: 0.2, [D]: 0.18 },
    draw(g) {
      const k = 1 - Math.max(0, g.s - 2) * 0.3;
      return [
        // the ring's centre line meets the tag's at the top, so the two read as one piece
        shell(g.ring(12, 2.75 + 2 * g.h, 3), { n: 'loop', role: S }),
        shell(g.ring(12, 14.25, 8.5), { n: 'tag', role: P }),
        shell(g.ring(12, 14.25, 3 * k), { n: 'dot', role: D, on: 'tag' })
      ];
    },
    light: ['dot'],
    // 响铃找物: the tag swings on its ring
    fx: { t: 'wiggle', on: ['tag', 'dot'], o: [12, 6.5], deg: 12 },
    allow: { keyline: '防丢器挂在钥匙圈下，圆本身比方框窄' }
  }
});

export default {
  ...icons,
  'bluetooth-off': off({ ...slash(named('bluetooth'), { label: '蓝牙关闭' }), allow: SLASH_CUT }, 'bluetooth', { t: 'keys', on: ['rune'], o: [12, 12], s: [0.88], ms: 240 }),
  'monitor-off': off({ ...slash(named('monitor'), { label: '显示器关闭' }), allow: SLASH_CUT }, 'monitor', { t: 'keys', on: ['screen'], o: [12, 9.5], sy: [0.86], ms: 240 }),
  // the wheel lies on the slash's path: the mouse is drawn without it
  'mouse-off': off({ ...slash({ ...named('mouse'), draw: (g, ctx) => icons.mouse.draw(g, ctx).filter((l) => l.n !== 'wheel') }, { label: '鼠标关闭' }), allow: SLASH_CUT }, 'mouse', { t: 'keys', on: ['body'], o: [12, 12], s: [0.9], ms: 240 }),
  'printer-check': { ...tidy(notched(sheetClear(badge(PRINTER_B, 'check', { label: '打印完成' })))), fx: { t: 'draw', on: ['badge'] } },
  // the antenna's left leg runs along the slash's band: only the right leg is drawn
  // a slightly rounder bottom-right corner keeps the slash's band from leaving a speck of the screen
  'tv-off': tidy(off({ ...slash({ ...named('tv'), draw: (g, ctx) => icons.tv.draw(g, ctx).map((l) => (l.n === 'antenna' ? { ...l, d: g.seg(12, 7 + g.h, 16, 2 + g.h) } : l.n === 'screen' ? { ...l, d: g.box(1, 7, 22, 15, 4) } : l)) }, { label: '电视关闭' }), allow: SLASH_CUT }, 'tv', { t: 'keys', on: ['screen'], o: [12, 14.5], sy: [0.86], ms: 240 })),
  // the slash crosses the lens near its middle: in the line variants the lens keeps one size, so
  // the band leaves a real arc of it on either side at every weight
  'webcam-off': off({ ...slash(lineFix(named('webcam'), (L, g) => L.map((l) => (l.n === 'lens' ? { ...l, d: g.ring(12, 10, 3.5 + g.h) } : l))), { label: '摄像头关闭' }), allow: SLASH_CUT }, 'webcam', { t: 'keys', on: ['lens'], o: [12, 10], s: [0.55], ms: 260 }),
  'printer-x': { ...tidy(notched(sheetClear(badge(PRINTER_B, 'x', { label: '打印失败' })))), fx: { t: 'rotate', on: ['badge'], deg: 90, oBadge: true } },
  // only the top of the left prong would stand above the slash's band: it is left out
  unplug: off({ ...slash({ ...named('plug'), draw: (g, ctx) => icons.plug.draw(g, ctx).map((l) => (l.n === 'prongs' ? { ...l, d: g.seg(15, 1 + g.h, 15, 8 + g.h) } : l)) }, { label: '断开电源' }), allow: SLASH_CUT }, 'plug', { t: 'keys', on: ['prongs'], y: [1.5], ms: 260 }),
  // Power flows: the plug pushes into its socket and the bolt in the corner jitters.
  'plug-zap': { ...tidy(notched(markBadge(named('plug'), boltMark, { label: '插头通电' }), clearNotch(['cable']))), fx: [{ t: 'keys', on: ['prongs', 'body', 'cable'], y: [-1, 0.2], ms: 300 }, { t: 'wiggle', on: ['badge'], oBadge: true, deg: 14, hz: 4 }] },
  // The server crashes: it jolts, and the bolt in the corner jitters.
  'server-crash': { ...tidy(notched(markBadge(named('server'), boltMark, { label: '服务器故障' }), clearNotch(['slots'], ['shelf']))), fx: [{ t: 'shake', on: ['rack', 'shelf', 'd0', 'd1', 'slots'], x: 0.5, ms: 420 }, { t: 'wiggle', on: ['badge'], oBadge: true, deg: 14, hz: 4 }] },
};
