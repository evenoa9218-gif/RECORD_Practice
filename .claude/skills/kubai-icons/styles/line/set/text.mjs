// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// text: icons of this catalogue category (catalog.mjs), drawn by the rules in GUIDE.md.
// To draw: pen eraser highlighter table languages align-left align-center align-right align-justify bold italic underline strikethrough heading type text-size list-ordered list-checks indent outdent quote text-cursor clipboard-paste
import { n, P, S, D, cup, arch, heart, pin, cloud, hill, flagCloth, star, gear, speaker, shell, line, solid } from '../parts.mjs';
import { slash } from '../kit.mjs';
import { off, offFill } from '../variants.mjs';
import { tidied } from '../tidy.mjs';

// Text-formatting icons (align, indent, ordered and checked lists) share one grid: four rows on
// whole pixels, 6 apart, filling the square (outer 2..22); a long line fills it across and a
// short one is 12 long. Lists and indents keep their markers left of x 8 (the marker column of
// list, centred on x 4) and their lines at 10..22. Three-row icons stand on rows 3, 12 and 21.
const ROWS = [3, 9, 15, 21], R3 = [3, 12, 21];
const LONG = [2, 22], SHORT = 12, TX = 10;
const row = (g, y, x0, x1) => g.span(x0, y, x1, y);
// The check in the marker column of a list item centred on y (list-checks, list-todo).
const tick = (g, y) => g.pl([[3, y + 0.4], [4.8, y + 2.2], [7.5, y - 1.8]]);
// Letterforms (bold, italic, heading, type, strikethrough) stand on one cap height: centre lines
// 3..21, outer 2..22; bowls and turns are arcs of radius 4.5.
const CAP = [3, 21];
// A point on an axis turned by deg about o (tilted tools: pen, eraser, highlighter).
const tilt = (o, deg) => { const a = (deg * Math.PI) / 180, c = Math.cos(a), s0 = Math.sin(a); return ([u, v]) => [o[0] + u * c - v * s0, o[1] + u * s0 + v * c]; };

const set = {
  pen: {
    label: '钢笔', key: 'portrait', fit: 'y',
    ends: 'in',
    plan: '主体：笔尖（上方平、两肩竖直、向下收成尖，宽满竖向参考线）；辅助：笔杆（立在笔尖上沿、上端圆角的短杆，比笔尖窄）；细节：笔尖中缝（从上沿往下，不伸进笔尖的窄角）。笔杆顶到参考线',
    weights: { [P]: 0.61, [S]: 0.27, [D]: 0.12 },
    draw(g) {
      const { h } = g, top = 10, sh = 14, x0 = 3 + h, x1 = 21 - h, tip = 23.9 - h * 1.5, y0 = 1 + h;
      return [
        line(`M7 ${top}V${n(y0 + 2.5)}A2.5 2.5 0 0 1 9.5 ${n(y0)}H14.5A2.5 2.5 0 0 1 17 ${n(y0 + 2.5)}V${top}`, { n: 'barrel', role: S }),
        shell(g.polygon([[x0, top], [x1, top], [x1, sh], [12, tip], [x0, sh]], [1.3, 1.3, 1.8, 1.3, 1.8]), { n: 'nib', role: P }),
        line(g.seg(12, top, 12, 16.5), { n: 'slit', role: D, on: 'nib' })
      ];
    },
    // 书写: the pen rocks about its tip as if writing
    fx: { t: 'keys', on: 'all', o: [12, 22], r: [-7, 5, -3] }
  },
  eraser: {
    anchor: 'base',
    label: '橡皮擦', key: 'square',
    ends: 'out',
    plan: '主体：斜放的橡皮（45°）；辅助：纸面（底线，从橡皮的下角向右）；细节：橡皮套的分界线',
    weights: { [P]: 0.66, [S]: 0.2, [D]: 0.14 },
    draw(g) {
      const { h, s } = g, L = 20.35, W = 9.35, o = [11.6, 11.75], Pt = tilt(o, -45), dv = W / 2 - h;
      const foot = Pt([-L / 2 + 0.73, W / 2 - 0.73]);
      return [
        line(g.seg(foot[0], 22 - h, 22 - h, 22 - h), { n: 'paper', role: S }),
        shell(g.rot(o[0], o[1], L - s, W - s, -45, 2.25 - h), { n: 'eraser', role: P }),
        line(g.pl([Pt([-2.75, -dv]), Pt([-2.75, dv])]), { n: 'band', role: D, on: 'eraser' })
      ];
    },
    // 擦: the eraser rocks back and forth on its corner, which stays on the paper's end
    fx: { t: 'keys', on: ['eraser', 'band'], o: [7.71, 21.22], r: [-6, 5, -3, 1.5] }
  },
  highlighter: {
    anchor: 'base',
    label: '荧光笔', key: 'square',
    ends: 'in',
    plan: '主体：斜放的笔身和平头笔尖；辅助：画出的一道荧光（底部横线，像纸面一样托在下面，以底边定位）；细节：笔身与笔尖之间的一道箍',
    weights: { [P]: 0.63, [S]: 0.25, [D]: 0.12 },
    draw(g) {
      const { h } = g, L = 16.3, W = 11, tw = 1.87, cone = 3.74, o = [8.05, 15.95], Pt = tilt(o, -45), dv = W / 2 - h;
      const body = [[0, -tw], [cone, -dv], [L - h, -dv], [L - h, dv], [cone, dv], [0, tw]].map(Pt);
      return [
        line(g.span(2, 21, 16, 21), { n: 'mark', role: S }),
        shell(g.polygon(body, [0.65, 0, 2, 2, 0, 0.65]), { n: 'pen', role: P }),
        line(g.pl([Pt([cone, -dv]), Pt([cone, dv])]), { n: 'band', role: D, on: 'pen' })
      ];
    },
    light: ['mark'],
    // 划重点: the mark is drawn along the line
    fx: { t: 'draw', on: ['mark'] }
  },
  table: {
    label: '表格', key: 'square',
    ends: 'in',
    plan: '主体：表格外框；细节：两条横线和一条竖线（与外框相连，贯通全表，墨量与外框相当）',
    weights: { [P]: 0.5, [D]: 0.5 },
    draw(g) {
      const { h } = g;
      return [
        shell(g.box(2, 2, 20, 20, 5), { n: 'frame', role: P }),
        line(g.seg(2 + h, 9, 22 - h, 9), { n: 'r1', role: D, on: 'frame' }),
        line(g.seg(2 + h, 15, 22 - h, 15), { n: 'r2', role: D, on: 'frame' }),
        line(g.seg(12, 2 + h, 12, 22 - h), { n: 'c1', role: D, on: 'frame' })
      ];
    },
    fx: { t: 'draw', on: ['r1', 'r2', 'c1'] }
  },
  languages: {
    label: '翻译', key: 'live',
    plan: '主体：右下的字母 A（译成的语言）；辅助：左上的汉字"文"（原来的语言：点立在横上，撇从横的右段落下、向左下弯出，捺从撇的左上方起笔、穿过撇落到右下）。两字大小相近，沿对角线排开，横画伸到 A 的尖顶上方',
    weights: { [P]: 0.42, [S]: 0.58 },
    draw(g) {
      const { s, h } = g, bar = 5;
      const wen = { role: S, part: 'wen' };
      // ㇏ keeps clear of the bar at every weight, and stops short of the A
      const na = [[5.1, bar + s + 1.5], [11, 15.25]];
      // A: feet on the bottom edge, the crossbar on a whole pixel
      const top = 10.5, base = 23 - h, xl = 12.5, xr = 23 - h, cx = (xl + xr) / 2, cy = 18;
      const lx = (y) => cx - ((cx - xl) * (y - top)) / (base - top);
      return [
        line(g.seg(9, 1 + h, 9, bar), { n: 'dot', ...wen }),
        line(g.span(1, bar, 16.5, bar), { n: 'bar', ...wen }),
        line(`M12.5 ${bar}C11 9.25 7.6 13.75 2.4 17`, { n: 'pie', ...wen }),
        line(g.seg(...na[0], ...na[1]), { n: 'na', ...wen }),
        line(g.pl([[xl, base], [cx, top], [xr, base]]) + g.seg(lx(cy), cy, 2 * cx - lx(cy), cy), { n: 'A', role: P })
      ];
    },
    // 翻译: the character is written stroke by stroke, then the letter
    fx: { t: 'draw', on: ['dot', 'bar', 'pie', 'na', 'A'], stagger: 110 }
  },
  'align-left': {
    label: '左对齐', key: 'square',
    plan: '主体：四行字线，长短相间，左端对齐',
    weights: { [P]: 1 },
    draw(g) { return ROWS.map((y, i) => line(row(g, y, LONG[0], i % 2 ? LONG[0] + SHORT : LONG[1]), { n: `l${i}`, role: P })); },
    // the short lines slide in and settle against the left edge
    fx: { t: 'from', on: ['l1', 'l3'], x: 5 },
    allow: { optical: '短线靠左是图标的含义，左端贴参考线，重心随之偏左' }
  },
  'align-center': {
    label: '居中对齐', key: 'square',
    plan: '主体：四行字线，长短相间，居中',
    weights: { [P]: 1 },
    draw(g) { return ROWS.map((y, i) => line(row(g, y, i % 2 ? 12 - SHORT / 2 : LONG[0], i % 2 ? 12 + SHORT / 2 : LONG[1]), { n: `l${i}`, role: P })); },
    fx: [{ t: 'from', on: ['l1'], x: -4 }, { t: 'from', on: ['l3'], x: 4 }]
  },
  'align-right': {
    label: '右对齐', key: 'square',
    plan: '主体：四行字线，长短相间，右端对齐',
    weights: { [P]: 1 },
    draw(g) { return ROWS.map((y, i) => line(row(g, y, i % 2 ? LONG[1] - SHORT : LONG[0], LONG[1]), { n: `l${i}`, role: P })); },
    fx: { t: 'from', on: ['l1', 'l3'], x: -5 },
    allow: { optical: '短线靠右是图标的含义，右端贴参考线，重心随之偏右' }
  },
  'align-justify': {
    label: '两端对齐', key: 'square',
    plan: '主体：四行等长的字线，两端都对齐（比菜单多一行）',
    weights: { [P]: 1 },
    draw(g) { return ROWS.map((y, i) => line(row(g, y, LONG[0], LONG[1]), { n: `l${i}`, role: P })); },
    // the lines stretch out to both edges
    fx: { t: 'from', on: ['l0', 'l1', 'l2', 'l3'], o: [12, 12], sx: 0.62 }
  },
  bold: {
    label: '加粗', key: 'square', fit: 'y',
    plan: '主体：字母 B（竖线和上小下大两个半圆的字碗）',
    weights: { [P]: 1 },
    draw(g) {
      const [t, b] = CAP, m = 12, x = 5;
      return [line(`M${x} ${m}H13.5A4.5 4.5 0 0 0 13.5 ${t}H${x}V${b}H14.5A4.5 4.5 0 0 0 14.5 ${m}H${x}`, { n: 'B', role: P })];
    },
    area: (g) => [{ n: 'B', d: `M5 3H13.5A4.5 4.5 0 0 1 13.5 12H14.5A4.5 4.5 0 0 1 14.5 21H5Z` }],
    fx: { t: 'beat', on: 'all', o: [12, 12] }
  },
  italic: {
    label: '斜体', key: 'square', fit: 'y',
    plan: '主体：斜体的 I（一条斜线和上下两条横线）',
    weights: { [P]: 1 },
    draw(g) {
      const [t, b] = CAP;
      return [line(g.seg(9.5, t, 22 - g.h, t) + g.seg(14.5, t, 9.5, b) + g.seg(2 + g.h, b, 14.5, b), { n: 'I', role: P })];
    },
    // the letter leans a little further, then rights itself
    fx: { t: 'keys', on: 'all', o: [12, 21], r: [7], ms: 260 }
  },
  underline: {
    allow: { optical: '与粗体、斜体等字母同一基线和字高，下划线在字母下方，按字母定位' },
    label: '下划线', key: 'square', fit: 'y',
    plan: '主体：字母 U；辅助：下面的横线',
    weights: { [P]: 0.69, [S]: 0.31 },
    draw(g) {
      const { h } = g;
      return [
        line(`M5 3V9A7 7 0 0 0 19 9V3`, { n: 'U', role: P }),
        line(g.span(3, 22 - h, 21, 22 - h), { n: 'rule', role: S })
      ];
    },
    light: ['rule'],
    fx: { t: 'draw', on: ['rule'] }
  },
  strikethrough: {
    label: '删除线', key: 'square', fit: 'y',
    plan: '主体：字母 S（直线和两个半径 4.5 的半圆）；辅助：穿过中间的横线（与 S 的中横重合）',
    weights: { [P]: 0.66, [S]: 0.34 },
    draw(g) {
      const [t, b] = CAP;
      return [
        line(`M18 ${t}H9.5A4.5 4.5 0 0 0 9.5 12H14.5A4.5 4.5 0 0 1 14.5 ${b}H6`, { n: 'S', role: P }),
        line(g.span(2, 12, 22, 12), { n: 'strike', role: S })
      ];
    },
    light: ['strike'],
    fx: { t: 'draw', on: ['strike'] }
  },
  heading: {
    label: '标题', key: 'square', fit: 'y',
    plan: '主体：字母 H（两条竖线和中横）',
    weights: { [P]: 1 },
    draw(g) {
      const [t, b] = CAP;
      return [line(g.seg(5, t, 5, b) + g.seg(19, t, 19, b) + g.seg(5, 12, 19, 12), { n: 'H', role: P })];
    },
    // a heading stands up taller
    fx: { t: 'keys', on: 'all', o: [12, 21], sy: [1.05], ms: 260 }
  },
  type: {
    label: '字体', key: 'square', fit: 'y',
    plan: '主体：带衬线的 T（横线两端向下的短钩、竖线、底部短横）',
    weights: { [P]: 1 },
    draw(g) {
      const [t, b] = CAP, { h } = g;
      return [
        line(`M${2 + h} 7V${t}H${22 - h}V7`, { n: 'bar', role: P }),
        line(g.seg(12, t, 12, b), { n: 'stem', role: P }),
        line(g.seg(8.5, b, 15.5, b), { n: 'foot', role: P })
      ];
    },
    fx: { t: 'draw', on: ['bar', 'stem', 'foot'] },
    allow: { optical: '与其他字母同一字高和基线，横线在上，重心偏高' }
  },
  'text-size': {
    label: '字号', key: 'square',
    plan: '主体：大写的 T；辅助：左下的小 T（与大 T 底边对齐，表示大小）',
    weights: { [P]: 0.64, [S]: 0.36 },
    draw(g) {
      const [t, b] = CAP, st = 11;
      return [
        line(g.seg(3, st, 9, st) + g.seg(6, st, 6, b), { n: 'small', role: S }),
        line(g.seg(11, t, 21, t) + g.seg(16, t, 16, b), { n: 'big', role: P })
      ];
    },
    // the small letter grows toward the big one and settles back
    fx: { t: 'keys', on: ['small'], o: [6, 21], s: [1.3], ms: 300 }
  },
  'list-ordered': {
    label: '编号列表', key: 'square',
    plan: '主体：四行字线（两项，每项两行）；细节：左侧编号 1 和 2，各占一项的高度',
    weights: { [P]: 0.61, [D]: 0.39 },
    draw(g) {
      return [
        line(`M3 5L5 3V9`, { n: 'n1', role: D }),
        line(g.arc(5, 17, 2, 180, 360) + `L3 21H7`, { n: 'n2', role: D }),
        ...ROWS.map((y, i) => line(row(g, y, TX, LONG[1]), { n: `l${i}`, role: P }))
      ];
    },
    fx: { t: 'draw', on: ['n1', 'l0', 'l1', 'n2', 'l2', 'l3'], stagger: 90 }
  },
  'list-checks': {
    label: '任务清单', key: 'square',
    plan: '主体：四行字线（两项，每项两行）；细节：左侧两个对勾，各占一项的高度',
    weights: { [P]: 0.69, [D]: 0.31 },
    draw(g) {
      return [
        line(tick(g, 6), { n: 'c1', role: D }),
        line(tick(g, 18), { n: 'c2', role: D }),
        ...ROWS.map((y, i) => line(row(g, y, TX, LONG[1]), { n: `l${i}`, role: P }))
      ];
    },
    fx: { t: 'draw', on: ['c1', 'c2'], stagger: 220 }
  },
  indent: {
    label: '增加缩进', key: 'square',
    plan: '主体：四行字线（中间两行缩进）；辅助：指向右的箭头（V 形）',
    weights: { [P]: 0.86, [S]: 0.14 },
    draw(g) {
      return [
        ...ROWS.map((y, i) => line(row(g, y, i === 1 || i === 2 ? TX : LONG[0], LONG[1]), { n: `l${i}`, role: P })),
        line(g.pl([[3, 8.5], [6.5, 12], [3, 15.5]]), { n: 'chev', role: S })
      ];
    },
    light: ['chev'],
    fx: { t: 'keys', on: ['chev', 'l1', 'l2'], x: [1.6], ms: 240 }
  },
  outdent: {
    label: '减少缩进', key: 'square',
    plan: '主体：四行字线（中间两行缩进）；辅助：指向左的箭头（V 形）',
    weights: { [P]: 0.86, [S]: 0.14 },
    draw(g) {
      return [
        ...ROWS.map((y, i) => line(row(g, y, i === 1 || i === 2 ? TX : LONG[0], LONG[1]), { n: `l${i}`, role: P })),
        line(g.pl([[6.5, 8.5], [3, 12], [6.5, 15.5]]), { n: 'chev', role: S })
      ];
    },
    light: ['chev'],
    fx: { t: 'keys', on: ['chev', 'l1', 'l2'], x: [-1.2], ms: 240 }
  },
  quote: {
    label: '引用', key: 'square', fit: 'x',
    plan: '主体：两个前引号（各是一个圆和从圆左侧向上弯的尾巴）',
    weights: { [P]: 1 },
    draw(g) {
      const { h } = g, R = 4.5, cy = 14, Rt = 10, end = 250;
      const mark = (cx, i) => [
        shell(g.ring(cx, cy, R), { n: `d${i}`, role: P, part: `q${i}` }),
        line(g.arc(cx - (R - h) + Rt, cy, Rt, 180, end), { n: `t${i}`, role: P, part: `q${i}` })
      ];
      return [...mark(6.5, 0), ...mark(17.5, 1)];
    },
    fx: { t: 'bounce', on: [['d0', 't0'], ['d1', 't1']], by: true, o: [12, 18.5], amp: 1.1 }
  },
  'text-cursor': {
    label: '文本光标', key: 'square', fit: 'y',
    plan: '主体：工字形光标（一条竖线，上下两端向两侧弯出）',
    weights: { [P]: 1 },
    draw(g) {
      const [t, b] = CAP, r = 4, e = 6;
      return [line(`M${12 + e} ${t}H${12 + r}A${r} ${r} 0 0 0 12 ${t + r}V${b - r}A${r} ${r} 0 0 0 ${12 + r} ${b}H${12 + e}`
        + `M${12 - e} ${t}H${12 - r}A${r} ${r} 0 0 1 12 ${t + r}V${b - r}A${r} ${r} 0 0 1 ${12 - r} ${b}H${12 - e}`, { n: 'beam', role: P })];
    },
    // the cursor blinks
    fx: { t: 'keys', on: 'all', a: [0.15, 1, 0.15], ms: 720 }
  },
  'clipboard-paste': {
    anchor: 'base',
    label: '粘贴', key: 'portrait',
    plan: '主体：写字板；辅助：顶部的夹子（压在板的上沿）；细节：两行字（同文档的字线：离边 2、行距 4，末行短）',
    weights: { [P]: 0.6, [S]: 0.22, [D]: 0.18 },
    draw(g, ctx) {
      const { s, h } = g, a = 3 + s + 2 + h, b = 21 - s - 2 - h, fill = ctx?.variant === 'fill';
      // fill: the clip's band notched where it crosses the board's corners (as clipboard), and
      // the lines one stroke of board below the band and apart
      const y1 = fill ? Math.max(12, 6 + g.g + 1.5 * s) : 12, y2 = y1 + (fill ? Math.max(4, 2 * s) : 4);
      return [
        shell(g.box(3, 3, 18, 20, 4.25), { n: 'board', role: P }),
        shell(g.box(8, 1, 8, 5, 2), fill ? { n: 'clip', role: S, cutD: clipCut(g, 8, 16, 6) } : { n: 'clip', role: S, occ: true }),
        line(g.seg(a, y1, b, y1), { n: 'l1', role: D, on: 'board' }),
        line(g.seg(a, y2, a + (b - a) * 0.55, y2), { n: 'l2', role: D, on: 'board' })
      ];
    },
    // 粘贴: the lines are written onto the board
    fx: { t: 'draw', on: ['l1', 'l2'] }
  }
};

// The clear band under a clip in the fill (as clipboard in files.mjs): straight sides up through
// the top, with a round notch where they cross the board's round top corners (read on a circle
// of radius 4.25 about the corner, whose centre is at 7.25), so no thin point of board is left
// beside the band.
function clipCut(g, x0, x1, yb) {
  const w = g.g, xl = x0 - w, xr = x1 + w, yc = 7.25 - Math.sqrt(Math.max(0, 4.25 ** 2 - (7.25 - xl) ** 2)), r = 0.5 * g.s;
  return g.area(xl, 0, xr - xl, yb + w, [0, 0, 2 + w, 2 + w]) + g.circ(xl, yc, r) + g.circ(xr, yc, r);
}

// Letters and digits beside a main letter (headings, super- and subscript, cases), by centre
// line. A heading's H stands on the cap height (CAP) with its stems at 3 and 11; its digit fills
// the box x 15..21, y 10..21, so it stands on the same base line.
const H = (g, dx = 0) => g.seg(3 + dx, CAP[0], 3 + dx, CAP[1]) + g.seg(11 + dx, CAP[0], 11 + dx, CAP[1]) + g.seg(3 + dx, 12, 11 + dx, 12);
const DIGIT = {
  1: (g, dx = 0) => `M${16 + dx} 13L${19 + dx} 10V21`,
  2: (g, y0 = 10, y1 = 21) => g.arc(18, y0 + 3, 3, 180, 360) + `L15 ${y1}H21`,
  3: () => `M15.42 11.81A2.75 2.75 0 1 1 18 15.5A2.75 2.75 0 1 1 15.42 19.19`,
  4: () => `M15 10V17H21M21 10V21`,
  5: () => `M21 10H15V15H18A3 3 0 0 1 18 21H15`,
  6: (g) => `M20 10A8 8 0 0 0 15 18` + g.circ(18, 18, 3)
};
const heading = (k, label, dx = 0) => ({
  label, key: 'square', fit: 'y',
  plan: `主体：字母 H（与标题同一字高，变窄）；辅助：右下的数字 ${k}（与 H 同一基线，高 11）`,
  weights: { [P]: 0.67, [S]: 0.33 },
  draw(g) { return [line(H(g, dx), { n: 'H', role: P }), line(k === 1 ? DIGIT[1](g, dx) : DIGIT[k](g), { n: 'num', role: S })]; },
  // the level number is written beside the letter
  fx: { t: 'draw', on: ['num'] }
});
// Upper-case A by centre line: feet at x0 and x1 on the base line, apex at top, bar at barY.
const letterA = (g, x0, x1, top, base, barY) => {
  const m = (x0 + x1) / 2, at = (y) => ((m - x0) * (base - y)) / (base - top);
  return g.pl([[x0, base], [m, top], [x1, base]]) + g.seg(m - at(barY), barY, m + at(barY), barY);
};
// Lower-case a: a ring of outer radius R and its stem down the right side.
const letterLowA = (g, cx, cy, R) => g.circ(cx, cy, R - g.h) + g.seg(cx + R - g.h, cy - R + g.h, cx + R - g.h, cy + R - g.h);
// Pilcrow by centre line: a bowl of radius r hangs left of the stem x0 from the top bar; a second
// stem at x1, the bar ending on its top; both stems run from top down to bottom.
const pilcrowPath = (g, x0, x1, top, bottom, r) => `M${n(x1)} ${n(top)}H${n(x0 - r)}A${n(r)} ${n(r)} 0 0 0 ${n(x0 - r)} ${n(top + 2 * r)}H${n(x0)}` + g.seg(x0, top, x0, bottom) + g.seg(x1, top, x1, bottom);
const pilcrowArea = (x0, x1, top, r) => `M${n(x0)} ${n(top)}H${n(x0 - r)}A${n(r)} ${n(r)} 0 0 0 ${n(x0 - r)} ${n(top + 2 * r)}H${n(x0)}Z`;
// Pilcrow with an arrow under it for the writing direction (dir 1 right, -1 left).
// The fill variant fills the bowl, so no island of ink is left inside it.
const bowl = (g, ctx, d) => (ctx?.variant === 'fill' ? [solid(d, { n: 'bowl', role: P, part: 'mark' })] : []);
const pilcrowDir = (dir, label) => ({
  label, key: 'square',
  plan: `主体：段落标记（缩小，放在上方）；辅助：下方指向${dir > 0 ? '右' : '左'}的箭头，表示书写方向`,
  weights: { [P]: 0.58, [S]: 0.42 },
  draw(g, ctx) {
    const x0 = 12, x1 = 17, L = 2, y = 19, a = dir > 0 ? 21 : 3;
    return [
      line(pilcrowPath(g, x0, x1, 3, 13.5, 3.5), { n: 'mark', role: P, part: 'mark' }),
      ...bowl(g, ctx, pilcrowArea(x0, x1, 3, 3.5)),
      line(g.seg(3, y, 21, y) + g.pl([[a - dir * L, y - L], [a, y], [a - dir * L, y + L]]), { n: 'arrow', role: S })
    ];
  },
  area: () => [{ n: 'mark', d: pilcrowArea(12, 17, 3, 3.5) }],
  fx: { t: 'keys', on: ['arrow'], x: [dir * 1.5, 0], ms: 300 }
});
const more = {
  // the narrow 1 leaves the right side light: the whole letter group moves right by 1
  'heading-1': heading(1, '一级标题', 1),
  'heading-2': heading(2, '二级标题'),
  'heading-3': heading(3, '三级标题'),
  'heading-4': heading(4, '四级标题'),
  'heading-5': heading(5, '五级标题'),
  'heading-6': { ...heading(6, '六级标题'), allow: { optical: '数字 6 的圆在下方，与其他标题的数字同一基线' } },
  superscript: {
    label: '上标', key: 'square',
    plan: '主体：字母 x（两条斜线，占左下）；辅助：右上的小数字 2',
    weights: { [P]: 0.52, [S]: 0.48 },
    draw(g) {
      return [
        line(g.seg(3, 12.5, 11.5, 21) + g.seg(11.5, 12.5, 3, 21), { n: 'x', role: P }),
        line(DIGIT[2](g, 3, 10), { n: 'num', role: S })
      ];
    },
    // the small figure rises into place above the line
    fx: { t: 'from', on: ['num'], y: 5, a: 0 }
  },
  subscript: {
    label: '下标', key: 'square',
    plan: '主体：字母 x（两条斜线，占左上）；辅助：右下的小数字 2',
    weights: { [P]: 0.52, [S]: 0.48 },
    draw(g) {
      return [
        line(g.seg(3, 3, 11.5, 11.5) + g.seg(11.5, 3, 3, 11.5), { n: 'x', role: P }),
        line(DIGIT[2](g, 14, 21), { n: 'num', role: S })
      ];
    },
    // the small figure drops into place below the line
    fx: { t: 'from', on: ['num'], y: -5, a: 0 }
  },
  'case-sensitive': {
    label: '区分大小写', key: 'square', fit: 'x',
    plan: '主体：大写 A；辅助：小写 a（圆环和右侧竖线，与 A 同一基线）',
    weights: { [P]: 0.6, [S]: 0.4 },
    draw(g) {
      return [
        line(letterA(g, 2.75, 11, 3, 19.25, 14), { n: 'A', role: P }),
        line(letterLowA(g, 17.5, 15.5, 4.5), { n: 'a', role: S })
      ];
    },
    // the small letter grows toward the size of the capital and back
    fx: { t: 'keys', on: ['a'], o: [18, 20], s: [1.2], ms: 300 }
  }
};

more.pilcrow = {
  label: '段落标记', key: 'square', fit: 'y',
  plan: '主体：段落标记（左上的字碗、两条竖线，与其他字母同一字高）',
  weights: { [P]: 1 },
  draw(g, ctx) { return [line(pilcrowPath(g, 13, 18, CAP[0], CAP[1], 5), { n: 'mark', role: P, part: 'mark' }), ...bowl(g, ctx, pilcrowArea(13, 18, CAP[0], 5))]; },
  allow: { optical: '字碗在左上是段落标记的字形，与其他字母同一字高' },
  area: () => [{ n: 'mark', d: pilcrowArea(13, 18, CAP[0], 5) }],
  fx: { t: 'draw', on: ['mark'] }
};
more['pilcrow-left'] = pilcrowDir(-1, '从右到左');
more['pilcrow-right'] = pilcrowDir(1, '从左到右');
more['case-upper'] = {
  label: '大写', key: 'square', fit: 'x',
  plan: '主体：大写 A 和 B，同一字高和基线',
  weights: { [P]: 1 },
  draw(g) {
    return [
      line(letterA(g, 3, 10.25, 3, 21, 16), { n: 'A', role: P }),
      line(`M14 11H16A4 4 0 0 0 16 3H14V21H16A5 5 0 0 0 16 11H14`, { n: 'B', role: P })
    ];
  },
  fx: { t: 'bounce', on: [['A'], ['B']], by: true, o: [12, 22], amp: 0.8 }
};
more['case-lower'] = {
  label: '小写', key: 'square', fit: 'x',
  plan: '主体：小写 a 和 b（圆环加竖线；b 的竖线高出到字高）。小写只占 x 高，比大写图标矮一截',
  allow: { size: '小写字母只占 x 高，放大到与大写同高就看不出是小写' },
  weights: { [P]: 1 },
  draw(g) {
    const { h } = g, R = 4.5, cy = 15;
    return [
      line(letterLowA(g, 6.5, cy, R), { n: 'a', role: P }),
      line(g.circ(17.5, cy, R - h) + g.seg(17.5 - R + h, 2 + h, 17.5 - R + h, cy + R - h), { n: 'b', role: P })
    ];
  },
  fx: { t: 'bounce', on: [['a'], ['b']], by: true, o: [12, 20], amp: 0.8 }
};

// A double-headed or single arrow head by centre line: the tip at (x, y), legs of L, pointing dx, dy.
const head = (g, x, y, dx, dy, L) => g.pl([[x - dx * L - dy * L, y - dy * L - dx * L], [x, y], [x - dx * L + dy * L, y - dy * L + dx * L]]);
Object.assign(more, {
  'spell-check': {
    label: '拼写检查', key: 'square',
    plan: '主体：字母 A（占左上，宽满方框的三分之二）；辅助：右下的对勾（从 A 的右脚下方起笔，长臂伸到右边）',
    allow: { size: '字母 A 的尖顶和对勾都是斜边，凸包缺两个角；两者已撑满方框' },
    weights: { [P]: 0.66, [S]: 0.34 },
    draw(g) {
      return [line(letterA(g, 3, 15, 3, 14, 10), { n: 'A', role: P }), line(g.pl([[11, 18], [14, 21], [21.25, 13.75]]), { n: 'check', role: S })];
    },
    fx: { t: 'draw', on: ['check'] }
  },
  'wrap-text': {
    label: '自动换行', key: 'square',
    plan: '主体：折回的一行（到右边弯下来，箭头指回左边）；辅助：上面的长行和下面的短行',
    weights: { [P]: 0.55, [S]: 0.45 },
    draw(g) {
      const { h } = g;
      return [
        line(g.span(2, 3, 22, 3) + g.span(2, 19, 10, 19), { n: 'rows', role: S }),
        line(`M${n(2 + h)} 11H17A4 4 0 0 1 17 19H14` + head(g, 14, 19, -1, 0, 2.25), { n: 'wrap', role: P })
      ];
    },
    light: ['rows'],
    fx: { t: 'draw', on: ['wrap'] }
  },
  'remove-formatting': {
    label: '清除格式', key: 'square',
    plan: '主体：带衬线的 T（与字体同形，缩到左上）；辅助：右下的叉号',
    weights: { [P]: 0.75, [S]: 0.25 },
    draw(g) {
      const k = 3.2 - g.h * 0.7, c = 18.5;
      return [
        line(`M3 7V3H17V7` + g.seg(10, 3, 10, 21), { n: 'T', role: P }),
        line(g.seg(c - k, c - k, c + k, c + k) + g.seg(c + k, c - k, c - k, c + k), { n: 'x', role: S })
      ];
    },
    fx: { t: 'rotate', on: ['x'], deg: 90, o: [18.5, 18.5] }
  },
  'whole-word': {
    label: '全字匹配', key: 'square',
    plan: '主体：小写 a 和 b（与小写同形，缩小）；辅助：下面托住整个词的括号',
    weights: { [P]: 0.6, [S]: 0.4 },
    draw(g) {
      const { h } = g, R = 4, cy = 10;
      return [
        line(letterLowA(g, 7, cy, R), { n: 'a', role: P }),
        line(g.circ(17, cy, R - h) + g.seg(17 - R + h, 2 + h, 17 - R + h, cy + R - h), { n: 'b', role: P }),
        line(`M3 17V19A2 2 0 0 0 5 21H19A2 2 0 0 0 21 19V17`, { n: 'bracket', role: S })
      ];
    },
    fx: { t: 'draw', on: ['bracket'] }
  },
  baseline: {
    anchor: 'base',
    label: '文字颜色', key: 'square', fit: 'y',
    plan: '主体：字母 A；辅助：下面的色条（与下划线的横线同长同位置）',
    weights: { [P]: 0.66, [S]: 0.34 },
    draw(g) {
      const { h } = g;
      return [line(letterA(g, 3, 21, 3, 17, 13), { n: 'A', role: P }), line(g.span(2, 22 - h, 22, 22 - h), { n: 'rule', role: S })];
    },
    light: ['rule'],
    fx: { t: 'draw', on: ['rule'] }
  },
  overline: {
    label: '上划线', key: 'square', fit: 'y',
    plan: '主体：字母 O（圆环）；辅助：上面的横线（与下划线的横线同长）',
    weights: { [P]: 0.68, [S]: 0.32 },
    draw(g) {
      const { h } = g;
      return [line(g.span(3, 2 + h, 21, 2 + h), { n: 'rule', role: S }), line(g.ring(12, 14, 8), { n: 'O', role: P })];
    },
    light: ['rule'],
    fx: { t: 'draw', on: ['rule'] }
  },
  'line-height': {
    label: '行高', key: 'square',
    plan: '主体：右侧三行字线；辅助：左侧上下双向箭头（表示行与行的距离）',
    weights: { [P]: 0.6, [S]: 0.4 },
    draw(g) {
      const { h } = g, t = 2 + h, b = 22 - h;
      return [
        line(g.seg(5, t, 5, b) + head(g, 5, t, 0, -1, 2) + head(g, 5, b, 0, 1, 2), { n: 'arrow', role: S }),
        ...R3.map((y, i) => line(g.span(TX, y, 22, y), { n: `l${i}`, role: P }))
      ];
    },
    light: ['arrow'],
    // the lines move apart and close up again
    fx: [{ t: 'keys', on: ['l0'], y: [-0.9], ms: 300 }, { t: 'keys', on: ['l2'], y: [0.9], ms: 300 }]
  },
  'letter-spacing': {
    label: '字间距', key: 'square',
    plan: '主体：字母 A（居中，与其他字母同高）；辅助：两侧向外的短箭头（表示字与字的距离）',
    weights: { [P]: 0.66, [S]: 0.34 },
    draw(g) {
      const { h } = g, l = 2 + h, r = 22 - h, y = 12, d = Math.max(0, g.s - 2) * 0.5;
      return [
        line(letterA(g, 7, 17, CAP[0], CAP[1], 15), { n: 'A', role: P }),
        line(g.seg(l, y, 5.5 - d, y) + head(g, l, y, -1, 0, 2 - d), { n: 'left', role: S }),
        line(g.seg(18.5 + d, y, r, y) + head(g, r, y, 1, 0, 2 - d), { n: 'right', role: S })
      ];
    },
    light: ['left', 'right'],
    // the arrows push outward, opening the space round the letter
    fx: [{ t: 'keys', on: ['left'], x: [-0.8, 0], ms: 300 }, { t: 'keys', on: ['right'], x: [0.8, 0], ms: 300 }]
  },
  'a-arrow-up': {
    label: '增大字号', key: 'landscape',
    plan: '主体：字母 A（宽 11、高 16 的常规大写，不拉长）；辅助：右侧向上的箭头，与 A 同高',
    weights: { [P]: 0.6, [S]: 0.4 },
    draw(g) {
      const { h } = g;
      return [
        line(letterA(g, 1 + h, 13, 4, 20, 15), { n: 'A', role: P }),
        line(g.seg(19, 21 - h, 19, 3 + h) + head(g, 19, 3 + h, 0, -1, 4 - h), { n: 'arrow', role: S })
      ];
    },
    light: ['arrow'],
    fx: { t: 'keys', on: ['arrow'], y: [-1.2, 0.3], ms: 300 }
  },
  'a-arrow-down': {
    label: '减小字号', key: 'landscape',
    plan: '主体：字母 A（宽 11、高 16 的常规大写，不拉长）；辅助：右侧向下的箭头，与 A 同高',
    weights: { [P]: 0.6, [S]: 0.4 },
    draw(g) {
      const { h } = g;
      return [
        line(letterA(g, 1 + h, 13, 4, 20, 15), { n: 'A', role: P }),
        line(g.seg(19, 3 + h, 19, 21 - h) + head(g, 19, 21 - h, 0, 1, 4 - h), { n: 'arrow', role: S })
      ];
    },
    light: ['arrow'],
    fx: { t: 'keys', on: ['arrow'], y: [1.2, -0.3], ms: 300 }
  },
  signature: {
    anchor: 'base',
    label: '签名', key: 'square',
    plan: '主体：一笔连写的签名（带一个圈）；辅助：下面的签名横线',
    weights: { [P]: 0.66, [S]: 0.34 },
    draw(g) {
      const { h } = g;
      return [
        line(`M3.2 15.3C5.95 15.3 8.15 1.93 11.45 3.5C14.2 5.1 9.25 15.93 12.55 15.3C14.75 14.93 15.3 10.33 17.5 10.96C19.15 11.57 18.6 14.67 20.8 14.67`, { n: 'sign', role: P }),
        line(g.span(2, 22 - h, 22, 22 - h), { n: 'rule', role: S })
      ];
    },
    light: ['rule'],
    fx: { t: 'draw', on: ['sign'] }
  },
  'text-select': {
    label: '选择文本', key: 'square',
    plan: '主体：虚线选框（四个角和四边中段）；细节：框里的两行字（末行短）',
    weights: { [P]: 0.7, [D]: 0.3 },
    draw(g) {
      const { h } = g, a = 2 + h, b = 22 - h, c = 3.5, r = 3 - h * 0.5, m = [11, 13];
      const corner = (x, y, sx, sy) => `M${n(x)} ${n(y + sy * c)}V${n(y + sy * r)}A${n(r)} ${n(r)} 0 0 ${sx * sy > 0 ? 1 : 0} ${n(x + sx * r)} ${n(y)}H${n(x + sx * c)}`;
      const dashes = [
        corner(a, a, 1, 1), g.seg(m[0], a, m[1], a), corner(b, a, -1, 1), g.seg(b, m[0], b, m[1]),
        corner(b, b, -1, -1), g.seg(m[1], b, m[0], b), corner(a, b, 1, -1), g.seg(a, m[1], a, m[0])
      ];
      return [
        ...dashes.map((d, i) => line(d, { n: `d${i}`, role: P, vc: i })),
        line(g.seg(7, 10, 17, 10), { n: 'l1', role: D }),
        line(g.seg(7, 14, 12.5, 14), { n: 'l2', role: D })
      ];
    },
    // the selection marches round the text
    fx: { t: 'variable', on: ['d0', 'd1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7'], mode: 'iterative', step: 90 }
  },
  'text-search': {
    label: '查找文本', key: 'square',
    plan: '主体：放大镜（与搜索同形，缩到右下）；辅助：左侧三行字（首行长，后两行短，让出放大镜）',
    weights: { [P]: 0.52, [S]: 0.48 },
    draw(g) {
      const { h } = g, c = 16, R = 5, k = (R - h) / Math.SQRT2;
      return [
        line(g.span(2, R3[0], 22, R3[0]) + g.span(2, R3[1], 9, R3[1]) + g.span(2, R3[2], 9, R3[2]), { n: 'rows', role: S }),
        shell(g.ring(c, c, R), { n: 'lens', role: P }),
        line(g.seg(c + k, c + k, 22 - h, 22 - h), { n: 'handle', role: P })
      ];
    },
    light: ['rows'],
    fx: { t: 'orbit', on: ['lens', 'handle'], R: 0.8 }
  },
  'text-quote': {
    label: '块引用', key: 'square',
    plan: '主体：三行字（首行长，后两行缩进）；辅助：缩进处的竖条（表示引用）',
    weights: { [P]: 0.78, [S]: 0.22 },
    draw(g) {
      return [
        line(g.span(2, R3[0], 22, R3[0]), { n: 'l0', role: P }),
        line(g.span(TX, R3[1], 22, R3[1]), { n: 'l1', role: P }),
        line(g.span(TX, R3[2], 22, R3[2]), { n: 'l2', role: P }),
        line(g.span(4, 11, 4, 22), { n: 'bar', role: S })
      ];
    },
    light: ['bar'],
    fx: { t: 'draw', on: ['bar'] }
  }
});

// A pencil at 45°, tip at bottom left, as pencil in icons.mjs: o is the tip, L the length, W the
// width, tipL the length of the cone; the band sits back from the end.
function pencilAt(g, o, L, W, tipL, back) {
  const { h } = g, a = -Math.PI / 4, Pt = ([u, v]) => [o[0] + u * Math.cos(a) - v * Math.sin(a), o[1] + u * Math.sin(a) + v * Math.cos(a)];
  const body = [[0, 0], [tipL, -W / 2 + h], [L - h * 1.4, -W / 2 + h], [L - h * 1.4, W / 2 - h], [tipL, W / 2 - h]].map(Pt);
  return { body: g.polygon(body, [0.9, 0, 1.8, 1.8, 0]), band: g.pl([[L - back, -W / 2 + h], [L - back, W / 2 - h]].map(Pt)) };
}
// List rows with a mark at the right of the middle row (list-plus, list-minus, list-x,
// list-check): the outer rows stop at 16 and the middle one at 11, so the mark (8 across, centred
// on 18, 12) keeps 3 clear of them.
const listMark = (label, plan, mark, fx, w = 0.32, allow) => ({
  label, key: 'square',
  plan: `主体：左侧三行字线（中间一行短，让出标记）；辅助：右侧的${plan}`,
  weights: { [P]: 1 - w, [S]: w },
  ...(allow ? { allow } : {}),
  draw(g) {
    return [
      line(g.span(2, R3[0], 16, R3[0]) + g.span(2, R3[1], 11, R3[1]) + g.span(2, R3[2], 16, R3[2]), { n: 'rows', role: P }),
      line(mark(g), { n: 'mark', role: S })
    ];
  },
  light: ['mark'],
  fx
});
Object.assign(more, {
  'text-cursor-input': {
    label: '输入框', key: 'landscape', fit: 'x',
    plan: '主体：输入框（横向圆角框，被光标切开）；辅助：工字形光标（与文本光标同形，缩小，穿过输入框）',
    weights: { [P]: 0.62, [S]: 0.38 },
    draw(g) {
      const r = 2, x = 9, t = 2 + g.h, b = 22 - g.h;
      return [
        shell(g.box(1, 7, 22, 10, 2.75), { n: 'field', role: P }),
        line(`M${x + r + 0.5} ${n(t)}H${x + r}A${r} ${r} 0 0 0 ${x} ${n(t + r)}V${n(b - r)}A${r} ${r} 0 0 0 ${x + r} ${n(b)}H${x + r + 0.5}`
          + `M${x - r - 0.5} ${n(t)}H${x - r}A${r} ${r} 0 0 1 ${x} ${n(t + r)}V${n(b - r)}A${r} ${r} 0 0 1 ${x - r} ${n(b)}H${x - r - 0.5}`, { n: 'beam', role: S, gap: true })
      ];
    },
    light: ['beam'],
    // the cursor blinks in the field
    fx: { t: 'keys', on: ['beam'], a: [0.15, 1, 0.15], ms: 720 }
  },
  'text-initial': {
    label: '首字下沉', key: 'square',
    plan: '主体：左上的大写 T（占两行高）；辅助：右侧两行短字线和底部一整行',
    weights: { [P]: 0.36, [S]: 0.64 },
    draw(g) {
      return [
        line(g.span(2, 3, 12, 3) + g.seg(7, 3, 7, 12), { n: 'T', role: P }),
        line(g.span(15, 3, 22, 3) + g.span(15, 12, 22, 12) + g.span(2, 21, 22, 21), { n: 'rows', role: S })
      ];
    },
    light: ['rows'],
    // the initial grows into place over two lines
    fx: { t: 'from', on: ['T'], o: [7, 3], s: 0.6 }
  },
  'pencil-line': {
    label: '书写', key: 'live',
    ends: 'out',
    plan: '主体：斜放的铅笔（与编辑同形）；辅助：右下的一条横线（写出的字迹）；细节：笔尾的箍',
    weights: { [P]: 0.74, [S]: 0.16, [D]: 0.1 },
    draw(g) {
      const { h } = g, p = pencilAt(g, [0.75 + h * 0.8, 23.25 - h * 0.8], 28.6, 7.2, 5.7, 5.8);
      return [
        shell(p.body, { n: 'pencil', role: P }),
        line(p.band, { n: 'band', role: D, on: 'pencil' }),
        line(g.span(13, 23 - h, 23, 23 - h), { n: 'ink', role: S })
      ];
    },
    light: ['ink'],
    fx: [{ t: 'orbit', on: ['pencil', 'band'], R: 0.6, turns: 2 }, { t: 'draw', on: ['ink'] }]
  },
  'square-pen': {
    label: '编写', key: 'square',
    ends: 'out',
    plan: '主体：斜放的铅笔（与编辑同形，缩短，笔尖落在框里）；辅助：方框（右上角被铅笔挡住）；细节：笔尾的箍',
    weights: { [P]: 0.36, [S]: 0.56, [D]: 0.08 },
    draw(g) {
      const o = [9.8, 14.2], L = 15.4, W = 5.7, p = pencilAt(g, o, L, W, 4.4, 4);
      // the clear band round the pencil runs on past its end, so the box's corner is cut away
      // whole and no piece of it is left beyond the pencil
      const e = W / 2 + g.g, c = Math.SQRT1_2, Pt = ([u, v]) => [o[0] + (u + v) * c, o[1] + (v - u) * c];
      const cut = g.polygon([[-g.g, -e], [L + 10, -e], [L + 10, e], [-g.g, e]].map(Pt));
      return [
        shell(g.box(2, 2, 20, 20, 5), { n: 'box', role: S }),
        shell(p.body, { n: 'pencil', role: P, cutD: cut }),
        line(p.band, { n: 'band', role: D, on: 'pencil' })
      ];
    },
    fx: { t: 'orbit', on: ['pencil', 'band'], R: 0.8, turns: 2 },
    allow: { sliver: '铅笔的间隙以 45° 切过方框的两边，切口两侧是斜角；不是夹出来的碎块' }
  },
  'list-plus': listMark('添加到列表', '加号', (g) => g.span(14, 12, 22, 12) + g.span(18, 8, 18, 16), { t: 'rotate', on: ['mark'], deg: 90, o: [18, 12] }),
  'list-minus': listMark('从列表移除', '减号', (g) => g.span(14, 12, 22, 12), { t: 'draw', on: ['mark'] }, 0.2, { optical: '减号只有一横，字线在左侧占多数' }),
  'list-x': listMark('清空列表', '叉号', (g) => { const k = 3.5 - g.h * 0.7; return g.seg(18 - k, 12 - k, 18 + k, 12 + k) + g.seg(18 + k, 12 - k, 18 - k, 12 + k); }, { t: 'rotate', on: ['mark'], deg: 90, o: [18, 12] }, 0.32, { keyline: '叉号是两条斜线，比加号小一圈，不顶到方框' }),
  'list-check': listMark('列表已完成', '对勾', (g) => g.pl([[14 + g.h, 12.4], [16.8, 15.2 - g.h / 2], [22 - g.h, 9.4 + g.h / 2]]), { t: 'draw', on: ['mark'] }, 0.24),
  'list-todo': {
    label: '待办清单', key: 'square',
    plan: '主体：四行字线（两项，每项两行，与任务清单同）；细节：第一项前的空方框，第二项前的对勾',
    weights: { [P]: 0.62, [D]: 0.38 },
    draw(g) {
      return [
        shell(g.box(2, 3, 6, 6, 1.5), { n: 'box', role: D }),
        line(tick(g, 18), { n: 'c2', role: D }),
        ...ROWS.map((y, i) => line(row(g, y, TX, LONG[1]), { n: `l${i}`, role: P }))
      ];
    },
    fx: { t: 'draw', on: ['c2'] }
  },
  'list-tree': {
    label: '层级列表', key: 'square',
    plan: '主体：三行字线（上面一行是父项，下面两行缩进）；辅助：从父项引出、接到两个子项的树枝线',
    weights: { [P]: 0.62, [S]: 0.38 },
    draw(g) {
      return [
        line(g.span(2, 3, 22, 3) + g.span(TX, 12, 22, 12) + g.span(TX, 21, 22, 21), { n: 'rows', role: P }),
        // the trunk hangs from the parent row's left end
        line(`M${n(2 + g.h)} 3V10A2 2 0 0 0 ${n(4 + g.h)} 12H7M${n(2 + g.h)} 10V19A2 2 0 0 0 ${n(4 + g.h)} 21H7`, { n: 'tree', role: S })
      ];
    },
    light: ['tree'],
    fx: { t: 'draw', on: ['tree'] },
    allow: { optical: '树枝和缩进都在左侧，是层级列表的含义' }
  }
});

// Sort by letter: a down arrow on the left, two small letters stacked on the right (A over Z for
// ascending). The letters stand in 14..21 across, 3..10 and 14..21 down.
const smallA = (g, y) => letterA(g, 14, 21, y, y + 7, y + 5);
const smallZ = (g, y) => `M14 ${y}H21L14 ${y + 7}H21`;
const sortAZ = (asc, label) => ({
  label, key: 'square',
  plan: `主体：右侧上下两个小字母（${asc ? 'A 在上、Z 在下' : 'Z 在上、A 在下'}）；辅助：左侧向下的箭头`,
  weights: { [P]: 0.55, [S]: 0.45 },
  draw(g) {
    const { h } = g;
    return [
      line(g.seg(6, 2 + h, 6, 22 - h) + head(g, 6, 22 - h, 0, 1, 3), { n: 'arrow', role: S }),
      line(asc ? smallA(g, 3) : smallZ(g, 3), { n: 'top', role: P }),
      line(asc ? smallZ(g, 14) : smallA(g, 14), { n: 'bottom', role: P })
    ];
  },
  light: ['arrow'],
  fx: { t: 'keys', on: ['arrow'], y: [1.2, -0.3], ms: 300 }
});
Object.assign(more, {
  'table-of-contents': {
    label: '目录', key: 'square',
    plan: '主体：左侧三行标题（第一行是章，后两行缩进是节）；辅助：右侧对应的页码（短线）',
    weights: { [P]: 0.64, [S]: 0.36 },
    draw(g) {
      return [
        line(g.span(2, 3, 14, 3) + g.span(6, 12, 14, 12) + g.span(6, 21, 14, 21), { n: 'titles', role: P }),
        line(R3.map((y) => g.span(17, y, 22, y)).join(''), { n: 'pages', role: S })
      ];
    },
    light: ['pages'],
    fx: { t: 'draw', on: ['titles', 'pages'] }
  },
  space: {
    label: '空格', key: 'square', fit: 'x',
    plan: '主体：空格符（两端向上的长托架）',
    weights: { [P]: 1 },
    allow: { size: '空格符本身是一条扁的托架，加高就成了托盘' },
    draw(g) {
      const { h } = g, x0 = 2 + h, x1 = 22 - h, y0 = 8.5, yb = 15;
      return [line(`M${n(x0)} ${y0}V${yb - 2.25}A2.25 2.25 0 0 0 ${n(x0 + 2.25)} ${yb}H${n(x1 - 2.25)}A2.25 2.25 0 0 0 ${n(x1)} ${yb - 2.25}V${y0}`, { n: 'bar', role: P })];
    },
    // the space bar is pressed and springs back
    fx: { t: 'keys', on: 'all', y: [1.2, 0], ms: 240 }
  },
  'type-square': {
    label: '文本框', key: 'square',
    ends: 'in',
    plan: '主体：框里的字母 T（容器加符号，墨少但层级最高）；辅助：方框',
    weights: { [P]: 0.24, [S]: 0.76 },
    draw(g) {
      // the T's bar and stem are separate layers, written one after the other; from regular up
      // the T draws in, so the inside of the box stays open round it
      const d = Math.max(0, g.s - 2), w = 4.5 - d, yb = 17 - d;
      return [shell(g.box(2, 2, 20, 20, 5), { n: 'box', role: S }), line(g.seg(12 - w, 8, 12 + w, 8), { n: 'bar', role: P, on: 'box', part: 'T' }), line(g.seg(12, 8, 12, yb), { n: 'stem', role: P, on: 'box', part: 'T' })];
    },
    fx: { t: 'draw', on: ['bar', 'stem'], stagger: 170 }
  },
  'arrow-down-a-z': sortAZ(true, '按字母升序'),
  'arrow-down-z-a': sortAZ(false, '按字母降序')
});

// The speech bubble of message-square (communication.mjs), for a bubble with a mark in it.
const bubble = (g) => shell(g.box(1, 3, 22, 18, [5, 5, 5, 1]), { n: 'bubble', role: P });
// Upper-case Z by centre line: top bar, diagonal, base bar.
const letterZ = (g, x0, x1, top, base) => g.pl([[x0, top], [x1, top], [x0, base], [x1, base]]);
Object.assign(more, {
  ligature: {
    label: '连字', key: 'square', fit: 'y',
    plan: '主体：fi 连字（f 的竖和顶部弯钩连成一笔，弯钩伸到 i 的上方代替 i 的点；f 的横、i 的竖和两个底部短横），与其他字母同一字高',
    weights: { [P]: 1 },
    draw(g) {
      const [t, b] = CAP, r = 5.5, x = 7, a = (-30 * Math.PI) / 180;
      return [
        line(`M${x} ${b}V${t + r}A${r} ${r} 0 0 1 ${n(x + r + r * Math.cos(a))} ${n(t + r + r * Math.sin(a))}` + g.seg(4, b, 10, b), { n: 'f', role: P }),
        line(g.seg(4, 11, 10.5, 11), { n: 'bar', role: P }),
        line(`M14.5 11H17V${b}` + g.seg(14, b, 20, b), { n: 'i', role: P })
      ];
    },
    // 连字: the two letters are written stroke by stroke, f first, then its bar, then the i
    fx: { t: 'draw', on: ['f', 'bar', 'i'], stagger: 120 },
  },
  'line-squiggle': {
    label: '波浪线', key: 'square', fit: 'x',
    plan: '主体：一条横向的波浪线（两个整波，起伏 ±2.75）',
    weights: { [P]: 1 },
    allow: { size: '波浪线本身是一条线' },
    draw() { return [line('M3 12Q5.25 6.5 7.5 12T12 12T16.5 12T21 12', { n: 'wave', role: P })]; },
    // 波浪线: the wavy line is drawn from left to right
    fx: { t: 'draw', on: ['wave'] }
  },
  'line-style': {
    label: '线型', key: 'square',
    plan: '主体：三种线型上下排开：实线、虚线（三段）、点线（五个与线同粗的圆点），撑满方框',
    weights: { [P]: 1 },
    draw(g) {
      const { h } = g;
      return [
        line(g.span(2, 3, 22, 3), { n: 'r0', role: P, vc: 0 }),
        line(g.span(2, 12, 7, 12) + g.span(9.5, 12, 14.5, 12) + g.span(17, 12, 22, 12), { n: 'r1', role: P, vc: 1 }),
        solid([3, 7.5, 12, 16.5, 21].map((x) => g.circ(x, 21, h)).join(''), { n: 'r2', role: P, vc: 2 })
      ];
    },
    allow: { optical: '实线在上墨多、点线在下墨少，三种线型撑满方框，按方框定位' },
    // 选线型: the three styles are picked one after another
    fx: { t: 'variable', on: ['r0', 'r1', 'r2'], mode: 'iterative', step: 200 },
  },
  'stroke-width': {
    label: '线宽', key: 'square',
    plan: '主体：三条由细到粗的横线：最上一条是线宽，下面两条是 1.5 倍、2.5 倍线宽的实心长条（不到 3 个线宽，按第 2.3 节用实心）',
    weights: { [P]: 1 },
    draw(g) {
      const { s } = g, m = 1.5 * s, k = 2.5 * s, gap = (20 - s - m - k) / 2, y1 = 2 + s + gap;
      return [
        line(g.span(2, 2 + g.h, 22, 2 + g.h), { n: 'w0', role: P }),
        solid(g.area(2, y1, 20, m, m / 2), { n: 'w1', role: P }),
        solid(g.area(2, 22 - k, 20, k, k / 2), { n: 'w2', role: P })
      ];
    },
    // 线宽: each line is drawn again from the left edge, the thin one first
    fx: { t: 'keys', on: ['w0', 'w1', 'w2'], by: true, stagger: 90, o: [2, 12], gx: [0.15, 1], ms: 360 }
  },
  section: {
    label: '章节符', key: 'square', fit: 'y',
    plan: '主体：章节符 §（上下两个 S 形，中间交叠成一个椭圆圈），与其他字母同一字高',
    weights: { [P]: 1 },
    draw() {
      return [
        line('M18 5.7A6 2.7 0 0 0 6 5.7C6 9.3 18 8.4 18 12A6 2.7 0 1 1 6 12', { n: 'upper', role: P }),
        line('M6 18.3A6 2.7 0 0 0 18 18.3C18 14.7 6 15.6 6 12A6 2.7 0 1 1 18 12', { n: 'lower', role: P })
      ];
    },
    // 章节符: the mark is written, the upper S and then the lower one
    fx: { t: 'draw', on: ['upper', 'lower'], stagger: 200 },
  },
  'type-outline': {
    nudge: [0, 1],
    label: '空心字', key: 'square',
    plan: '主体：空心的字母 T（横和竖连成一个闭合轮廓，与字体同一字高）。横在上、重心偏高，整体下移 1',
    weights: { [P]: 1 },
    draw(g) {
      const { h } = g, y = 11 + h, xl = 8 + h, xr = 16 - h;
      return [shell(g.polygon([[2 + h, 3 + h], [22 - h, 3 + h], [22 - h, y], [xr, y], [xr, 23 - h], [xl, 23 - h], [xl, y], [2 + h, y]],
        [2.25 - h * 0.5, 2.25 - h * 0.5, 1.5 - h * 0.5, 0, 1.5 - h * 0.5, 1.5 - h * 0.5, 0, 1.5 - h * 0.5]), { n: 'T', role: P })];
    },
    // 空心字: the outline of the letter is traced round
    fx: { t: 'draw', on: ['T'] },
  },
  letters: {
    label: '字母', key: 'square', fit: 'x',
    plan: '主体：大写 A 和 Z（字母表的首尾两个字母，同一字高和基线），表示字母',
    weights: { [P]: 1 },
    draw(g) {
      return [
        line(letterA(g, 3, 10.25, 3, 21, 16), { n: 'A', role: P }),
        line(letterZ(g, 14, 21, 3, 21), { n: 'Z', role: P })
      ];
    },
    // 字母: the letters hop one after the other
    fx: { t: 'bounce', on: [['A'], ['Z']], by: true, o: [12, 22], amp: 0.8 }
  },
  'message-square-quote': {
    label: '引用回复', key: 'landscape',
    plan: '主体：对话框（与留言相同）；细节：框里的两个前引号（与引用同形，缩小：实心圆点和从左侧向上弯的尾巴）',
    weights: { [P]: 0.78, [D]: 0.22 },
    draw(g) {
      // each mark is a small 6: a solid dot and a tail rising from its left side (quote, drawn small)
      const r = 1.1 * g.dr, cy = 13.65, R = 4.4;
      const mark = (cx, i) => [
        solid(g.circ(cx, cy, r), { n: `d${i}`, role: D, on: 'bubble', part: `q${i}` }),
        line(g.arc(cx - r + g.h + R, cy, R, 180, 238), { n: `t${i}`, role: D, on: 'bubble', part: `q${i}` })
      ];
      return [bubble(g), ...mark(8.4, 0), ...mark(15.6, 1)];
    },
    // 引用: the two quote marks hop in turn, as in quote
    fx: { t: 'bounce', on: [['d0', 't0'], ['d1', 't1']], by: true, o: [12, 15.85], amp: 1 }
  }
});

// Variants made by rule (GUIDE.md §4.4) of icons drawn in this file.
const named = (k) => ({ ...(set[k] ?? more[k]), name: k });
const SLASH_CUT = '斜线的间隙以 45° 切过外形，切口两侧是斜角，与线性变体的斜线一致；不是夹出来的碎块';
const variants = {
  'pen-off': off({ ...offFill(slash(named('pen'), { label: '禁止编辑' })), allow: { ...set.pen.allow, sliver: SLASH_CUT } }, 'pen', { t: 'keys', on: ['barrel', 'nib', 'slit'], o: [12, 22], s: [0.88], ms: 240 })
};

export default tidied({ ...set, ...more, ...variants });
