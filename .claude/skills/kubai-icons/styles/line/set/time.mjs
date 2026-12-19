// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// time: icons of this catalogue category (catalog.mjs), drawn by the rules in GUIDE.md.
// To draw: calendar-days calendar-week alarm-clock wristwatch history hourglass stopwatch timer metronome
import { n, P, S, D, cup, arch, heart, pin, cloud, hill, flagCloth, star, gear, speaker, shell, line, solid } from '../parts.mjs';
import { strap } from './devices.mjs';
import { tidied } from '../tidy.mjs';
import { slash, badge } from '../kit.mjs';
import { off, offFill, notched, lessDisc } from '../variants.mjs';
import { gapOf, counterOf } from '../kit.mjs';

// The hands of the clock (icons.mjs) on a face of outer radius R centred on (cx, cy): the minute
// hand straight up, the hour hand 0.9 as long at 30° below the right; both keep the counter from
// the inside of the face. No ticks, as on the clock.
function hands(g, cx, cy, R, on = 'face') {
  const L = R - 1.5 * g.s - counterOf(g.s), H = 0.9 * L;
  return [
    line(g.seg(cx, cy, cx, cy - L), { n: 'min', role: D, on }),
    line(g.seg(cx, cy, cx + H * 0.866, cy + H * 0.5), { n: 'hour', role: D, on })
  ];
}

// The calendar of icons.mjs: the book and its header line; T..B is the room left for the dates.
function calendar(g) {
  const { s, h } = g, band = 8 - (s - 2) * 0.3, T = band + h, B = 22 - s;
  return {
    T, B, mid: (T + B) / 2,
    parts: [shell(g.box(2, 2, 20, 20, 5), { n: 'box', role: P }), line(g.seg(2 + s, band, 22 - s, band), { n: 'band', role: D, only: 'outline' })]
  };
}

// The calendar and the clock of icons.mjs, as bases for the variants drawn here (icons.mjs keeps
// the icons themselves). The clock's hour hand points to eight o'clock, clear of a corner badge.
const CALENDAR = {
  label: '日历', key: 'square',
  plan: '主体：日历本（方形）；细节：表头线和两排日期点',
  weights: { [P]: 0.64, [D]: 0.36 },
  draw(g) {
    const { s, h } = g, d = s - 2, band = 8 - d * 0.3, r = Math.min(g.dr * 0.7, 1.15), T = band + h, B = 22 - s, gap = (B - T - 4 * r) / 3, y1 = T + gap + r, y2 = B - gap - r, dots = [];
    [y1, y2].forEach((y, j) => [7.5, 12, 16.5].forEach((x, i) => dots.push(solid(g.circ(x, y, r), { n: `d${j * 3 + i}`, role: D, on: 'box', vc: j * 3 + i }))));
    return [shell(g.box(2, 2, 20, 20, 5), { n: 'box', role: P }), line(g.seg(2 + s, band, 22 - s, band), { n: 'band', role: D, only: 'outline' }), ...dots];
  },
  fx: { t: 'variable', on: ['d0', 'd1', 'd2', 'd3', 'd4', 'd5'], mode: 'cumulative', step: 110 }
};
const CLOCK = {
  label: '时间', key: 'circle',
  plan: '主体：表盘；细节：分针和时针',
  weights: { [P]: 0.82, [D]: 0.18 },
  draw(g) {
    return [
      shell(g.ring(12, 12, 10.75), { n: 'face', role: P }),
      line(g.seg(12, 12, 12, 1.25 + g.s + 2 + g.h), { n: 'min', role: D, on: 'face' }),
      line(g.seg(12, 12, 7.7, 14.5), { n: 'hour', role: D, on: 'face' })
    ];
  },
  fx: { t: 'rotate', on: ['min'], deg: 360, o: [12, 12] }
};
// The calendar with a badge, fill: the dot below the middle one lies in the notch, so the three
// that stay rise into the room the header line leaves (as calendar-plus in icons.mjs).
const calendarDots = (L) => L.filter((l) => l.n !== 'd4').map((l) => (/^d[013]$/.test(l.n) ? { ...l, tf: 'translate(0 -2.5)' } : l));
const calendarBadge = (mark, label) => notched(badge(CALENDAR, mark, { label, drop: ['d2', 'd5'] }), calendarDots);
// The calendar's book and header line alone, for a calendar with a larger mark in its date area.
function calendarBook(g) {
  const { s, h } = g, band = 8 - (s - 2) * 0.3;
  return { T: band + h, B: 22 - s, parts: [shell(g.box(2, 2, 20, 20, 5), { n: 'box', role: P }), line(g.seg(2 + s, band, 22 - s, band), { n: 'band', role: D, only: 'outline' })] };
}
// The face of a clock whose bottom-right quarter is left open for an arrow, with its hands.
const openClock = (g) => [
  line(g.arc(12, 12, 10.75 - g.h, 95, 345), { n: 'face', role: P }),
  line(g.seg(12, 12, 12, 1.25 + g.s + 2 + g.h), { n: 'min', role: D }),
  line(g.seg(12, 12, 7.7, 14.5), { n: 'hour', role: D })
];
// The clock with a badge, fill: the hands move up and left, so the ink between their hub and the
// notch is a stroke wide or gone.
// A badge on a round icon sits where a square icon's does (centre 18, 18), so a plus or minus
// lands on whole pixels.
const roundBadge = (icon, mark, o) => ({ ...badge({ ...icon, key: 'square' }, mark, o), key: 'circle' });
const clockHands = (L) => L.map((l) => (l.n === 'min' || l.n === 'hour' ? { ...l, tf: 'translate(-1 -1)' } : l));
const SLASHED = { sliver: '斜线的间隙以 45° 切过外形，切口两侧是斜角，与线性变体的斜线一致；不是夹出来的碎块' };

const TIME = {
  'calendar-days': {
    label: '月历', key: 'square',
    plan: '主体：日历本（与日历相同）；细节：表头线和两排六个日期格（小方块，表示整月的格子）',
    weights: { [P]: 0.68, [D]: 0.32 },
    draw(g, ctx) {
      const { parts } = calendar(g), q = 1 + (g.s - 2) * 0.2, cells = [];
      // the cells keep the counter from the sides: a little closer together at heavy strokes;
      // fill: the cells are holes, kept one stroke apart
      const d0 = Math.min(5, 5 - (g.s - 2) * 0.8), fill = ctx?.variant === 'fill', d = fill ? Math.max(d0, 2 * q + g.s) : d0;
      [12, 12 + (fill ? Math.max(4, 2 * q + g.s) : 4)].forEach((y, j) => [12 - d, 12, 12 + d].forEach((x, i) => cells.push(solid(g.area(x - q, y - q, 2 * q, 2 * q, 0.5), { n: `d${j * 3 + i}`, role: D, on: 'box', vc: j * 3 + i }))));
      return [...parts, ...cells];
    },
    fx: { t: 'variable', on: ['d0', 'd1', 'd2', 'd3', 'd4', 'd5'], mode: 'cumulative', step: 110 }
  },
  'calendar-week': {
    label: '周历', key: 'square',
    plan: '主体：日历本（与日历相同）；细节：表头线、表示本周的一条横线和下一排日期点',
    weights: { [P]: 0.64, [D]: 0.36 },
    draw(g, ctx) {
      const { parts } = calendar(g), r = Math.min(g.dr * 0.7, 1.15), fill = ctx?.variant === 'fill';
      // fill: the line and the dots are holes, kept one stroke apart (spread out at heavy strokes)
      const dx = fill ? Math.max(4.5, 2 * r + g.s) : 4.5, yd = fill ? Math.max(16.5, 12 + g.h + g.s + r) : 16.5;
      return [
        ...parts,
        line(g.seg(12 - dx, 12, 12 + dx, 12), { n: 'week', role: D, on: 'box' }),
        ...[12 - dx, 12, 12 + dx].map((x, i) => solid(g.circ(x, yd, r), { n: `d${i}`, role: D, on: 'box' }))
      ];
    },
    // 本周这一行从头画到尾
    fx: { t: 'draw', on: ['week'] }
  },
  'alarm-clock': {
    label: '闹钟', key: 'circle',
    plan: '主体：表盘；辅助：两只铃（与表盘同心的短弧，隔开 1.5）和两只脚；细节：分针和时针（与时钟相同）',
    weights: { [P]: 0.55, [S]: 0.3, [D]: 0.15 },
    draw(g) {
      const { h } = g, cy = 13, R = 8.75, rb = R + g.clear + h;
      const foot = (deg) => { const t = (deg * Math.PI) / 180, c = Math.cos(t), s0 = Math.sin(t); return g.seg(12 + (R - h) * c, cy + (R - h) * s0, 12 + (11.8 - h) * c, cy + (11.8 - h) * s0); };
      return [
        line(g.arc(12, cy, rb, -150, -110) + g.arc(12, cy, rb, -70, -30), { n: 'bells', role: S }),
        line(foot(125) + foot(55), { n: 'feet', role: S }),
        shell(g.ring(12, cy, R), { n: 'face', role: P }),
        ...hands(g, 12, cy, R)
      ];
    },
    // 闹铃响起：整只闹钟快速摇晃
    fx: { t: 'wiggle', on: 'all', o: [12, 13], deg: 7, hz: 5 }
  },
  wristwatch: {
    label: '腕表', key: 'portrait', fit: 'y',
    plan: '主体：圆形表盘；辅助：上下两段表带（与智能手表相同）；细节：分针和时针（与时钟相同）',
    weights: { [P]: 0.55, [S]: 0.37, [D]: 0.08 },
    draw(g) {
      const { h } = g, R = 8.25, dy = Math.sqrt((R - h) ** 2 - 16);
      return [
        line(strap(g, 12 - dy, true), { n: 'top', role: S }),
        line(strap(g, 12 + dy, false), { n: 'bottom', role: S }),
        shell(g.ring(12, 12, R), { n: 'face', role: P }),
        ...hands(g, 12, 12, R)
      ];
    },
    fx: { t: 'rotate', on: ['min'], deg: 360, o: [12, 12] }
  },
  history: {
    label: '历史记录', key: 'square',
    plan: '主体：逆时针的 300° 圆弧（刷新的镜像，再逆时针转 40°，箭头落在左侧，避开分针）；辅助：箭头头部；细节：分针和时针（与时钟相同）',
    weights: { [P]: 0.64, [S]: 0.16, [D]: 0.2 },
    draw(g) {
      // rotate-cw (icons.mjs) mirrored left to right; the hands sit on x 12 so the minute hand is on whole pixels
      const { h } = g, a1 = -55, R = 9.25, cx = 11.75, cy = 12.75, r = R - h, L = 3.85, k = Math.SQRT1_2;
      const rad = (a1 * Math.PI) / 180, E = [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
      const turn = (L * k) / (2 * r), dir = rad + Math.PI / 2 - turn, t = [Math.cos(dir), Math.sin(dir)], nrm = [-t[1], t[0]];
      const A1 = [E[0] - L * k * (t[0] + nrm[0]), E[1] - L * k * (t[1] + nrm[1])], A2 = [E[0] - L * k * (t[0] - nrm[0]), E[1] - L * k * (t[1] - nrm[1])];
      // mirrored, then turned back 40° so the head sits at the left, clear of the minute hand
      const q = (-40 * Math.PI) / 180, m = ([x, y]) => { const dx = 24 - x - (24 - cx), dy = y - cy; return [24 - cx + dx * Math.cos(q) - dy * Math.sin(q), cy + dx * Math.sin(q) + dy * Math.cos(q)]; };
      return [
        line(g.arc(24 - cx, cy, r, 140 - a1, 440 - a1), { n: 'arc', role: P }),
        line(g.pl([m(A1), m(E), m(A2)]), { n: 'head', role: S }),
        ...hands(g, 12, cy, R, undefined)
      ];
    },
    area: (g) => [{ n: 'arc', d: g.circ(12.25, 12.75, 9.25 - g.h) }],
    // 时间倒回：指针逆时针转一圈，箭头向回推一下
    fx: [{ t: 'rotate', on: ['min', 'hour'], deg: -360, o: [12, 12.75] }, { t: 'keys', on: ['arc', 'head'], o: [12.25, 12.75], r: [-25], s: [0.94] }],
    allow: { keyline: '与刷新相同：箭头头部伸出圆弧，圆直径 18.5' }
  },
  hourglass: {
    label: '沙漏', key: 'portrait', fit: 'y',
    plan: '主体：两个相对的三角形玻璃泡；辅助：上下两块底板（比玻璃宽）；细节：下方的沙堆（实心）。底板是两条整线，墨量约占四成',
    weights: { [P]: 0.52, [S]: 0.42, [D]: 0.06 },
    draw(g) {
      const { h } = g;
      return [
        shell(g.polygon([[7, 1 + h], [17, 1 + h], [13.25, 12], [17, 23 - h], [7, 23 - h], [10.75, 12]], [0, 0, 1.5, 0, 0, 1.5]), { n: 'glass', role: P }),
        solid(g.polygon([[8.6, 23 - h], [15.4, 23 - h], [12, 16.9]], [0, 0, 0.8]), { n: 'sand', role: D, on: 'glass' }),
        line(g.span(4, 1 + h, 20, 1 + h) + g.span(4, 23 - h, 20, 23 - h), { n: 'bars', role: S })
      ];
    },
    // 翻过来：玻璃和底板转半圈，沙子落下重新堆起
    fx: [{ t: 'rotate', on: ['glass', 'bars'], deg: 180, o: [12, 12], dip: 0.2 }, { t: 'keys', on: ['sand'], o: [12, 21], sy: [0.05, 0.05], ms: 700 }]
  },
  'timer-reset': {
    label: '计时重置', key: 'portrait',
    plan: '主体：表盘（与秒表同大，逆时针的 300° 圆弧，左侧留口）；辅助：缺口上端的箭头头部（指向逆时针方向，表示拨回）和顶部按钮（横条和短杆）；细节：竖直向上的指针（归零）',
    weights: { [P]: 0.66, [S]: 0.22, [D]: 0.12 },
    draw(g) {
      // the stopwatch's dial; the arc runs clockwise from the head round to the gap below it, so
      // read counterclockwise it ends at the head, which points on into the gap
      const { h, s } = g, cx = 12, cy = 14, R = 9, r = R - h, aH = 200, L = 2.8, k = Math.SQRT1_2;
      const rad = (aH * Math.PI) / 180, E = [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
      // the way the arc travels at the head (counterclockwise), turned in by half the head's
      // length so the head lines up with the curve, not with its tangent at the tip
      const dir = rad - Math.PI / 2 + (L * k) / (2 * r), t = [Math.cos(dir), Math.sin(dir)], nrm = [-t[1], t[0]];
      const arm = (q) => [E[0] - L * k * (t[0] + q * nrm[0]), E[1] - L * k * (t[1] + q * nrm[1])];
      return [
        line(g.span(9, 1 + h, 15, 1 + h) + g.seg(12, 1 + h, 12, cy - R + h), { n: 'crown', role: S }),
        line(g.arc(cx, cy, r, aH, aH + 300), { n: 'dial', role: P }),
        line(g.pl([arm(1), E, arm(-1)]), { n: 'head', role: S }),
        line(g.seg(cx, cy, cx, cy - (R - 1.5 * s - counterOf(s))), { n: 'hand', role: D })
      ];
    },
    area: (g) => [{ n: 'dial', d: g.circ(12, 14, 9 - g.h) }],
    // 重置: the hand is wound back a full turn and the dial with its arrow gives a push backward
    fx: [{ t: 'rotate', on: ['hand'], deg: -360, o: [12, 14] }, { t: 'keys', on: ['dial', 'head'], o: [12, 14], r: [-20] }]
  },
  stopwatch: {
    label: '秒表', key: 'portrait',
    plan: '主体：表盘；辅助：顶部按钮（横条和短杆）和右上的侧键；细节：一根秒针',
    weights: { [P]: 0.76, [S]: 0.15, [D]: 0.09 },
    draw(g) {
      const { s, h } = g, cy = 14, R = 9, t = (-45 * Math.PI) / 180, c = Math.cos(t), s0 = Math.sin(t), L = R - 1.5 * s - counterOf(s);
      return [
        line(g.span(9, 1 + h, 15, 1 + h) + g.seg(12, 1 + h, 12, cy - R + h), { n: 'crown', role: S }),
        line(g.seg(12 + (R - h) * c, cy + (R - h) * s0, 12 + 10.5 * c, cy + 10.5 * s0), { n: 'button', role: S }),
        shell(g.ring(12, cy, R), { n: 'face', role: P }),
        line(g.seg(12, cy, 12, cy - L), { n: 'hand', role: D, on: 'face' })
      ];
    },
    // 按下按钮，秒针走一圈. The button's stem is pressed shorter about its foot on the face, so
    // its end never pokes into the face.
    fx: [{ t: 'keys', on: ['crown'], o: [12, 6], gy: [0.8], ms: 180 }, { t: 'rotate', on: ['hand'], deg: 360, o: [12, 14] }]
  },
  timer: {
    label: '计时器', key: 'circle',
    plan: '主体：表盘（顶部留口的圆弧）；辅助：缺口里的起点刻度；细节：从中心指向左上的指针',
    weights: { [P]: 0.82, [S]: 0.07, [D]: 0.11 },
    draw(g) {
      const { s, h } = g, L = 10.75 - 1.5 * s - counterOf(s), a = (-135 * Math.PI) / 180;
      return [
        line(g.arc(12, 12, 10.75 - h, -65, 245), { n: 'dial', role: P }),
        line(g.span(12, 1.25, 12, 6.25), { n: 'tick', role: S }),
        line(g.seg(12, 12, 12 + L * Math.cos(a), 12 + L * Math.sin(a)), { n: 'hand', role: D })
      ];
    },
    area: (g) => [{ n: 'dial', d: g.circ(12, 12, 10.75 - g.h) }],
    // 拨到一个时间，指针再走回起点
    fx: { t: 'keys', on: ['hand'], o: [12, 12], r: [100], ms: 320 }
  },
  metronome: {
    anchor: 'base',
    label: '节拍器', key: 'portrait',
    ends: 'out',
    plan: '主体：梯形机身；辅助：摆杆和摆锤（实心）；细节：前面板的横线',
    weights: { [P]: 0.62, [S]: 0.22, [D]: 0.16 },
    draw(g) {
      // xl: the left side's centre line at the panel's height
      // the panel rises a little at heavy strokes, so the arm's foot keeps the counter from the base
      const { h } = g, xt = 8.5, xb = 2.2, py = 18 - Math.max(0, g.s - 2), xl = xt + ((py - 1 - h) / (22 - 2 * h)) * (xb + h - xt);
      return [
        shell(g.polygon([[xt, 1 + h], [24 - xt, 1 + h], [24 - xb - h, 23 - h], [xb + h, 23 - h]], [1.5, 1.5, 2.75, 2.75]), { n: 'body', role: P }),
        line(g.seg(xl, py, 24 - xl, py), { n: 'panel', role: D, on: 'body' }),
        line(g.seg(12, py, 12, 7), { n: 'arm', role: S, on: 'body' }),
        solid(g.area(10, 10, 4, 2, 0.75), { n: 'weight', role: S, on: 'body' })
      ];
    },
    // 摆杆左右摆动，慢慢停下
    fx: { t: 'wiggle', on: ['arm', 'weight'], o: [12, 18], deg: 18, hz: 2 }
  },
  'calendar-check': { ...calendarBadge('check', '已安排'), fx: { t: 'draw', on: ['badge'] } },
  'calendar-x': { ...calendarBadge('x', '取消日程'), fx: { t: 'rotate', on: ['badge'], deg: 90, oBadge: true } },
  'calendar-minus': { ...calendarBadge('minus', '移除日程'), fx: { t: 'draw', on: ['badge'] } },
  // the dates would sit on the slash: the slashed calendar is the book alone
  'calendar-off': off({ ...offFill(slash({ ...CALENDAR, draw: (g) => calendarBook(g).parts }, { label: '无日程' })), allow: SLASHED }, 'calendar', { t: 'keys', on: ['box', 'band'], o: [12, 12], s: [0.9], ms: 240 }),
  'calendar-clock': {
    label: '日程时间', key: 'square',
    plan: '主体：日历本（与日历相同，不画日期点）；辅助：右下角的时钟（挡住日历一角）；细节：表头线、时钟的指针',
    weights: { [P]: 0.46, [S]: 0.38, [D]: 0.16 },
    draw(g, ctx) {
      const { s, h } = g, c = 15, R = 7, L = R - 1.5 * s - counterOf(s), [box, band] = calendarBook(g).parts;
      // fill: the book is clipped where the clock's clear band runs out through its edge
      const cut = ctx?.variant === 'fill' ? { ...box, d: lessDisc(box.d, c, c, R + gapOf(s) + h) } : box;
      return [
        cut, band,
        shell(g.ring(c, c, R), { n: 'clock', role: S, occ: true, part: 'clock' }),
        line(g.seg(c, c, c, c - L) + g.seg(c, c, c + L * 0.9, c), { n: 'hands', role: D, on: 'clock', part: 'clock' })
      ];
    },
    fx: { t: 'rotate', on: ['hands'], deg: 360, o: [15, 15] }
  },
  'calendar-range': {
    label: '日期范围', key: 'square',
    plan: '主体：日历本（与日历相同）；细节：表头线、两排日期，选中的几天连成横线，跨过两行',
    weights: { [P]: 0.64, [D]: 0.36 },
    draw(g, ctx) {
      const { s } = g, r = Math.min(g.dr * 0.7, 1.15);
      // fill: the rows are holes, kept one stroke apart (spread out at heavy strokes)
      const y1 = 12, y2 = y1 + (ctx?.variant === 'fill' ? Math.max(4, 2 * s) : 4);
      return [
        ...calendarBook(g).parts,
        solid(g.circ(7.5, y1, r), { n: 'd0', role: D, on: 'box' }),
        line(g.seg(12, y1, 16.5, y1), { n: 'r1', role: D, on: 'box' }),
        line(g.seg(7.5, y2, 12, y2), { n: 'r2', role: D, on: 'box' }),
        solid(g.circ(16.5, y2, r), { n: 'd1', role: D, on: 'box' })
      ];
    },
    fx: { t: 'draw', on: ['r1', 'r2'] }
  },
  'calendar-search': {
    label: '搜索日程', key: 'square',
    plan: '主体：日历本（与日历相同，不画日期点）；辅助：右下角的放大镜（挡住日历一角）；细节：表头线',
    weights: { [P]: 0.5, [S]: 0.38, [D]: 0.12 },
    draw(g, ctx) {
      const { h } = g, k = Math.SQRT1_2, c = 14.75, R = 5.75, e = R - h, [box, band] = calendarBook(g).parts;
      // fill: the book is clipped where the lens's clear band runs out through its edge
      const cut = ctx?.variant === 'fill' ? { ...box, d: lessDisc(box.d, c, c, R + gapOf(g.s) + h) } : box;
      return [
        cut, band,
        shell(g.ring(c, c, R), { n: 'lens', role: S, occ: true, part: 'glass' }),
        line(g.seg(c + e * k, c + e * k, 22 - h * k - h, 22 - h * k - h), { n: 'handle', role: S, occ: true, part: 'glass' })
      ];
    },
    fx: { t: 'orbit', on: ['lens', 'handle'], R: 0.9 }
  },
  'calendar-heart': {
    label: '纪念日', key: 'square',
    plan: '主体：日历本（与日历相同）；细节：表头线和日期区里的心形（实心，太小画不出线框）',
    weights: { [P]: 0.66, [D]: 0.34 },
    draw(g) {
      const { T, B, parts } = calendarBook(g), top = T + g.clear + g.h, tip = B - counterOf(g.s);
      return [...parts, solid(heart({ h: 0 }, { w: 2.1 * (tip - top) * 0.5 + 2.5, top, tip, R: (tip - top) * 0.3 }), { n: 'heart', role: D, on: 'box' })];
    },
    fx: { t: 'beat', on: ['heart'], o: [12, 15] }
  },
  'calendar-1': {
    label: '今天', key: 'square',
    plan: '主体：日历本（与日历相同）；细节：表头线和日期区里的数字 1',
    weights: { [P]: 0.7, [D]: 0.3 },
    draw(g) {
      const { T, B, parts } = calendarBook(g), top = T + g.clear + g.h, bot = B - counterOf(g.s) - g.h;
      return [...parts, line(g.pl([[9.75, top + 1.25], [12, top], [12, bot]]), { n: 'one', role: D, on: 'box' })];
    },
    allow: { sliver: '数字 1 的斜笔和竖笔相交，夹角内侧是字形本身的细处，不是镂空切出来的' },
    fx: { t: 'draw', on: ['one'] }
  },
  'clock-plus': { ...notched(roundBadge(CLOCK, 'plus', { label: '添加时间' }), clockHands), fx: { t: 'rotate', on: ['badge'], deg: 90, oBadge: true } },
  'clock-check': { ...notched(roundBadge(CLOCK, 'check', { label: '准时' }), clockHands), fx: { t: 'draw', on: ['badge'] } },
  'clock-alert': {
    label: '超时提醒', key: 'landscape',
    plan: '主体：表盘（左侧，直径 17.5）；辅助：右侧的感叹号（竖线和实心点）；细节：分针和时针（与时钟相同）',
    weights: { [P]: 0.6, [S]: 0.24, [D]: 0.16 },
    draw(g) {
      // the hands' hub on x 10, a quarter right of the face's centre, so the minute hand lands on
      // whole pixels
      const { s } = g, c = 9.75, R = 8.75, L = R - 1.5 * s - counterOf(s);
      return [
        shell(g.ring(c, 12, R), { n: 'face', role: P }),
        line(g.seg(10, 12, 10, 12 - L) + g.seg(10, 12, 10 + 0.9 * L * 0.866, 12 + 0.9 * L * 0.5), { n: 'hands', role: D, on: 'face' }),
        line(g.span(21, 3, 21, 15), { n: 'bar', role: S, part: 'mark' }),
        solid(g.dot(21, 19.25, 0.85), { n: 'dot', role: S, part: 'mark' })
      ];
    },
    // 提醒：感叹号跳一下，表盘晃动
    fx: [{ t: 'keys', on: ['bar', 'dot'], y: [-1.2, 0.3], ms: 260 }, { t: 'wiggle', on: ['face', 'hands'], o: [9.75, 12], deg: 6, hz: 4 }],
    allow: { keyline: '感叹号的点比竖线宽，竖线放在 21，点才不超出画布；右侧离关键形状约 0.6' }
  },
  'clock-arrow-up': {
    label: '时间升序', key: 'circle',
    plan: '主体：表盘（右下留口的圆弧）；辅助：缺口里向上的箭头；细节：分针和时针（时针指向八点，避开箭头）',
    weights: { [P]: 0.6, [S]: 0.26, [D]: 0.14 },
    draw(g) {
      const { h } = g;
      return [...openClock(g), line(g.seg(18, 13, 18, 22.75 - h) + g.pl([[14.75, 16.25], [18, 13], [21.25, 16.25]]), { n: 'arrow', role: S })];
    },
    area: (g) => [{ n: 'face', d: g.circ(12, 12, 10.75 - g.h) }],
    fx: { t: 'keys', on: ['arrow'], y: [-1.4, 0.3], ms: 260 }
  },
  'clock-arrow-down': {
    label: '时间降序', key: 'circle',
    plan: '同时间升序，箭头向下',
    weights: { [P]: 0.6, [S]: 0.26, [D]: 0.14 },
    draw(g) {
      const { h } = g;
      return [...openClock(g), line(g.seg(18, 13, 18, 22.75 - h) + g.pl([[14.75, 22.75 - h - 3.25], [18, 22.75 - h], [21.25, 22.75 - h - 3.25]]), { n: 'arrow', role: S })];
    },
    area: (g) => [{ n: 'face', d: g.circ(12, 12, 10.75 - g.h) }],
    fx: { t: 'keys', on: ['arrow'], y: [1.2, -0.3], ms: 260 }
  }
};

// The alarm clock and the timer with their hands turned away from a corner badge or a slash.
const mirrorX = (d) => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `${n(24 - +x)} ${y}`);
const turnHand = (icon, name) => ({ ...icon, draw: (g, ctx) => icon.draw(g, ctx).map((l) => (l.n === name ? { ...l, d: mirrorX(l.d) } : l)) });
const ALARM = turnHand(TIME['alarm-clock'], 'hour');
// Slash variants, line variants: the hands start at the centre, under the slash, and what the
// slash would leave of them is a scrap, so the face is drawn without them.
const handsOff = (icon, names) => ({ ...icon, draw: (g, ctx) => icon.draw(g, ctx).filter((l) => ctx?.variant === 'fill' || !names.includes(l.n)) });
// fill: the hands move up and left, so the ink between their hub and the notch is a stroke wide
const alarm = (mark, label) => notched(roundBadge(ALARM, mark, { label }), (L) => L.map((l) => (l.n === 'min' || l.n === 'hour' ? { ...l, tf: 'translate(-1.5 -1.25)' } : l)));

export default tidied({
  ...TIME,
  'alarm-clock-plus': { ...alarm('plus', '添加闹钟'), fx: { t: 'rotate', on: ['badge'], deg: 90, oBadge: true } },
  'alarm-clock-check': { ...alarm('check', '闹钟已设定'), fx: { t: 'draw', on: ['badge'] } },
  'alarm-clock-minus': { ...alarm('minus', '删除闹钟'), fx: { t: 'draw', on: ['badge'] } },
  'alarm-clock-off': off({ ...offFill(slash(handsOff(ALARM, ['min', 'hour']), { label: '闹钟关闭' })), allow: { ...SLASHED, keyline: '左边的铃在斜线外只剩一小段，不画，左侧比关键形状窄' } }, 'alarm-clock', { t: 'keys', on: ['bells'], o: [12, 13], s: [0.9], ms: 240 }),
  timeline: {
    nudge: [1, 0],
    label: '时间线', key: 'square',
    plan: '主体：竖线和三个节点（实心圆点压在竖线上）；细节：节点右侧的三行字（中间一行短）。节点和竖线在左侧，整体右移 1',
    weights: { [P]: 0.5, [D]: 0.5 },
    draw(g) {
      const r = 1.25 * g.dr;
      return [
        line(g.span(5, 2, 5, 22), { n: 'axis', role: P, part: 'axis' }),
        ...[4, 12, 20].map((y, i) => solid(g.circ(5, y, r), { n: `p${i}`, role: P, part: 'axis', vc: i })),
        line(g.seg(10, 4, 23 - g.h, 4) + g.seg(10, 12, 18, 12) + g.seg(10, 20, 23 - g.h, 20), { n: 'text', role: D })
      ];
    },
    fx: { t: 'variable', on: ['p0', 'p1', 'p2'], mode: 'cumulative', step: 140 }
  },
  'timer-off': off({ ...offFill(slash(handsOff(turnHand(TIME.timer, 'hand'), ['hand']), { label: '计时关闭' })), allow: SLASHED }, 'timer', { t: 'keys', on: ['hand'], o: [12, 12], r: [-40], ms: 300 }),
  calendars: {
    label: '多个日历', key: 'square',
    plan: '主体：前面的日历（与日历同形，缩小：表头线和下面一行日程条，与周历相同；两个日期点并排会读成一张脸）；辅助：后面的日历（被挡住，只露出左边和上边，与复制同一种叠放）',
    weights: { [P]: 0.66, [S]: 0.34 },
    draw(g, ctx) {
      // the row keeps the counter from the front calendar's sides
      const { s } = g, c = 3.5, fill = ctx?.variant === 'fill', e = fill ? Math.min(c, 6 - gapOf(s)) : c, band = 12 - (s - 2) * 0.3, y = 17 - Math.max(0, s - 2);
      const x0 = 8 + s + counterOf(s) + g.h, x1 = 22 - s - counterOf(s) - g.h;
      return [
        shell(g.box(2, 2, 14, 14, [c, e, c, e]), { n: 'back', role: S }),
        shell(g.box(8, 8, 14, 14, c), { n: 'front', role: P, occ: true }),
        line(g.seg(8 + s, band, 22 - s, band), { n: 'band', role: P, only: 'outline' }),
        line(g.seg(x0, y, x1, y), { n: 'row', role: P, on: 'front' })
      ];
    },
    light: ['row'],
    // 多个日历: the two calendars spread apart, as copy, and settle
    fx: [{ t: 'keys', on: ['front', 'band', 'row'], x: [1], y: [1] }, { t: 'keys', on: ['back'], x: [-0.9], y: [-0.9] }]
  },
  'clock-fading': {
    label: '等待中', key: 'circle',
    plan: '主体：表盘（右半圈是实线，左半圈断成三段，像在逐渐淡去）；细节：分针和时针（与时钟相同，时针指向四点）',
    weights: { [P]: 0.8, [D]: 0.2 },
    draw(g) {
      const { s, h } = g, r = 10.75 - h, L = 10.75 - 1.5 * s - counterOf(s), H = 0.9 * L;
      return [
        line(g.arc(12, 12, r, -90, 90), { n: 'face', role: P }),
        ...[116.25, 167.5, 218.75].map((a, i) => line(g.arc(12, 12, r, a, a + 25), { n: `f${i}`, role: P, vc: 2 - i })),
        line(g.seg(12, 12, 12, 12 - L), { n: 'min', role: D }),
        line(g.seg(12, 12, 12 + H * 0.866, 12 + H * 0.5), { n: 'hour', role: D })
      ];
    },
    area: (g) => [{ n: 'face', d: g.circ(12, 12, 10.75 - g.h) }],
    // 等待: the minute hand goes round while the broken half of the face fades in and out, one
    // piece after another, as a spinner does
    fx: [{ t: 'rotate', on: ['min'], deg: 360, o: [12, 12] }, { t: 'variable', on: ['f2', 'f1', 'f0'], mode: 'iterative', step: 140 }]
  },
});
