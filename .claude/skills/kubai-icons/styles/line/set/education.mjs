// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// education: icons of this catalogue category (catalog.mjs), drawn by the rules in GUIDE.md.
// To draw: book book-open book-marked graduation-cap award backpack whiteboard library
import { n, P, S, D, cup, arch, heart, pin, cloud, hill, flagCloth, star, gear, speaker, shell, line, solid } from '../parts.mjs';
import { badge, counterOf } from '../kit.mjs';
import { notched } from '../variants.mjs';
import { tidy } from '../tidy.mjs';

// A point on an axis turned by deg about o (a leaning book).
const tilt = (o, deg) => { const a = (deg * Math.PI) / 180, c = Math.cos(a), s0 = Math.sin(a); return ([u, v]) => [o[0] + u * c - v * s0, o[1] + u * s0 + v * c]; };

// The closed book (book, book-marked): a cover with the page block rolled round its bottom-left
// corner. The corner and the roll share one centre (6.5, 19.5) at every weight.
const cover = (g) => shell(g.box(3, 1, 18, 22, [4, 3, 3, 3.5]), { n: 'cover', role: P });
// In the fill variant the roll would run along the inside of the cover's edge, so there the
// line goes straight across and cuts the page block off the cover (out through both sides).
const pages = (g, ctx) => {
  const { h } = g, r = 3.5 - h;
  if (ctx?.variant === 'fill') return line(g.seg(3 - h, 16 + h, 21 + h, 16 + h), { n: 'pages', role: D, on: 'cover' });
  return line(`M${n(21 - h)} ${n(16 + h)}H6.5A${n(r)} ${n(r)} 0 0 0 ${n(3 + h)} 19.5`, { n: 'pages', role: D, on: 'cover' });
};

// The open book: two pages meeting at the spine, which dips 3 at the top and the bottom. Its
// bottom is narrow (only the spine reaches down), so it stands 1 low to sit in the middle (nudge).
const openBook = (g) => {
  const { h } = g, xl = 1 + h, xr = 23 - h, yt = 4 + h, dip = 22 - h, pb = dip - 3, c = 2.75 - h;
  const right = `A3 3 0 0 1 15 ${n(yt)}H${n(xr - c)}A${n(c)} ${n(c)} 0 0 1 ${n(xr)} ${n(yt + c)}V${n(pb - c)}A${n(c)} ${n(c)} 0 0 1 ${n(xr - c)} ${n(pb)}H15A3 3 0 0 0 12 ${n(dip)}`;
  const left = `A3 3 0 0 0 9 ${n(pb)}H${n(xl + c)}A${n(c)} ${n(c)} 0 0 1 ${n(xl)} ${n(pb - c)}V${n(yt + c)}A${n(c)} ${n(c)} 0 0 1 ${n(xl + c)} ${n(yt)}H9A3 3 0 0 1 12 ${n(yt + 3)}Z`;
  return { book: `M12 ${n(yt + 3)}` + right + left, page: `M12 ${n(yt + 3)}` + right, spine: g.seg(12, yt + 3, 12, dip) };
};

// Road vehicles seen from the side (school-bus), as transport.mjs draws car, bus and truck: one
// wheel, ring R 3 centred on the body's bottom line at x 7 and 17. In the outline the body's line
// stops at the wheel's centre line, so the wheel sits in it; filled, the body is one solid piece
// that arches over each wheel a clear space away, the wheels a little smaller (FR).
const WR = 3, WY = 17, WX = [7, 17], FR = 2.5;
const wheels = (g) => WX.flatMap((x, i) => [
  shell(g.ring(x, WY, WR), { n: `w${i}`, role: S, cutD: g.circ(x, WY, WR - g.h), part: `w${i}`, only: 'outline' }),
  shell(g.ring(x, WY, WR), { n: `w${i}`, role: S, cutD: g.circ(x, WY, FR + g.clear), only: 'fill' }),
  line(g.circ(x, WY, FR + g.h), { n: `wr${i}`, role: S, on: `w${i}`, only: 'fill' })
]);
function bottomFill(g) {
  const A = FR + g.clear, at = (w) => WY - Math.sqrt(Math.max(0, A * A - w * w));
  return { end: at(WX[0] - 2 - g.s), sill: at((WX[1] - WX[0]) / 2 - 0.7 * g.s) };
}

const SET = {
  book: {
    label: '书本',
    key: 'portrait',
    plan: '主体：封面；细节：底部书页（一条线从右边进来，绕过左下角的圆角）',
    weights: { [P]: 0.8, [D]: 0.2 },
    draw(g, ctx) {
      const { h, s } = g, top = [[3 + h, 1 + h], [21 - h, 1 + h]];
      const front = ctx?.variant === 'fill' ? shell(g.polygon([[3 + h, 16 + h - s], ...top, [21 - h, 16 + h - s]], [0, 4 - h, 3 - h, 0]), { n: 'front', role: P, ghost: true, occ: true }) : line(g.polygon([[3 + h, 19.5], ...top, [21 - h, 16 + h], [6.5, 16 + h]], [0, 4 - h, 3 - h, 0, 0]).replace(/Z$/, `A${n(3.5 - h)} ${n(3.5 - h)} 0 0 0 ${n(3 + h)} 19.5Z`), { n: 'front', role: P, ghost: true });
      return [cover(g), pages(g, ctx), front];
    },
    // 翻开封面: the cover swings open on the spine and closes, narrowing with the turn, the stroke
    // at its width (GUIDE.md §5.1)
    fx: { t: 'keys', on: ['front'], o: [4, 12], gx: [0.3, 0.3, 1.03], a: [1] },
    swap: 'book-open'
  },
  'book-open': {
    nudge: [0, 1],
    label: '打开的书', key: 'landscape',
    ends: 'in',
    plan: '主体：左右两页（一个闭合形，书脊处上下各凹 3）；细节：书脊线',
    weights: { [P]: 0.82, [D]: 0.18 },
    // in solid-tint a turning leaf is filled like the pages it lies on
    tint: ['book', 'leaf1', 'leaf2'],
    draw(g, ctx) {
      const b = openBook(g);
      // Two leaves lie on the right page, hidden at rest; turning, each hides what is behind it:
      // in lines just the area it covers, in the fill a clear band round it as well, so the solid
      // page stands apart from the solid book.
      const hide = ctx?.variant === 'fill' ? { occ: true } : { cutD: b.page + 'Z' };
      const leaf = (k) => shell(b.page + 'Z', { n: `leaf${k}`, role: D, ghost: true, ...hide });
      return [
        shell(b.book, { n: 'book', role: P }),
        line(b.spine, { n: 'spine', role: D, on: 'book' }),
        leaf(1), leaf(2)
      ];
    },
    // 翻页：书页绕书脊翻到左边，宽度随角度收窄再展开，线宽不变（GUIDE.md §5）
    fx: { t: 'leaf', on: ['leaf1', 'leaf2'], o: [12, 12], ms: 560, stagger: 220 },
    swap: 'book'
  },
  'book-marked': {
    label: '书签书本', key: 'portrait',
    plan: '主体：封面；辅助：书签带（从上沿垂下，末端 V 形缺口）；细节：底部书页',
    weights: { [P]: 0.58, [S]: 0.24, [D]: 0.18 },
    draw(g, ctx) {
      const { h } = g, t = 1 + h;
      if (ctx?.variant !== 'fill') return [cover(g), pages(g), line(`M10 ${n(t)}V11.5L12 9.5L14 11.5V${n(t)}`, { n: 'ribbon', role: S, on: 'cover' })];
      // Fill variant: the ribbon is cut out whole, its outline as drawn (round tails, the notch
      // a little rounded), from above the top edge. Cut as a line, the ink left between its two
      // sides would be thinner than a stroke at heavy weights.
      const yt = 11.5 + h * (1 + Math.SQRT2), ribbon = g.polygon([[10 - h, -1], [14 + h, -1], [14 + h, yt], [12, 9.5 + h * Math.SQRT2], [10 - h, yt]], [0, 0, h, 0.5, h]);
      return [cover(g), pages(g, ctx), solid(ribbon, { n: 'ribbon', role: S, on: 'cover' })];
    },
    // the ribbon draws back up and grows down again, like the bookmark; reshaped from the cover's
    // top edge, so its ends stay in that edge and its stroke keeps its width
    fx: { t: 'keys', on: ['ribbon'], o: [12, 2.25], gy: [0.5], ms: 200 }
  },
  'graduation-cap': {
    label: '学士帽', key: 'landscape',
    plan: '主体：帽顶（扁的菱形）；辅助：帽身（菱形下方的碗形）和流苏（从右角垂下）。流苏在右，整体左移 0.4',
    weights: { [P]: 0.58, [S]: 0.42 },
    draw(g) {
      const { h } = g, xl = 0.6 + h, xr = 22.4 - h, my = 8.75, top = 3.9, bot = 14.2;
      const edge = (x) => my + ((x < 11.6 ? x - xl : xr - x) * (bot - my)) / (11.6 - xl);
      // the tassel's cord leaves the right corner from its rounded centre line (radius 0.5), not its
      // sharp tip, and turns down with its outer edge on the live area's edge
      const u = [[11.6, top], [11.6, bot]].map(([x, y]) => { const L = Math.hypot(x - xr, y - my); return [(x - xr) / L, (y - my) / L]; });
      const half = Math.acos(u[0][0] * u[1][0] + u[0][1] * u[1][1]) / 2, b = [u[0][0] + u[1][0], u[0][1] + u[1][1]], bl = Math.hypot(...b);
      const tip = [xr + (b[0] / bl) * (0.5 / Math.sin(half) - 0.5), my + (b[1] / bl) * (0.5 / Math.sin(half) - 0.5)];
      return [
        line(cup(6, edge(6), 17, 21 - h, 4 - h), { n: 'band', role: S }),
        shell(g.polygon([[11.6, top], [xr, my], [11.6, bot], [xl, my]], [1.2, 0.5, 1.2, 0.5]), { n: 'board', role: P }),
        line(g.pl([tip, [23 - h, my], [23 - h, 15.5]]), { n: 'tassel', role: S })
      ];
    },
    light: ['tassel'],
    // thrown up at graduation: the cap flies up and turns, the tassel swings after it
    fx: [{ t: 'keys', on: ['band', 'board', 'tassel'], o: [12, 12], y: [-1.2, 0.3], r: [-6, 3] }, { t: 'wiggle', on: ['tassel'], o: [22, 8.75], deg: 10, delay: 120 }],
    area: (g) => [{ n: 'band', d: g.rr(6, 11, 11, 10 - g.h, [0, 0, 4 - g.h, 4 - g.h]) }]
  },
  award: {
    label: '奖章', key: 'portrait', fit: 'y',
    plan: '主体：奖牌（圆环）；辅助：下方两条绶带（末端相连成 W，中间的尖离奖牌 1.5）',
    weights: { [P]: 0.66, [S]: 0.34 },
    draw(g) {
      const { h } = g, cx = 12, cy = 9, R = 8, r = R - h, at = (a) => [cx + r * Math.cos((a * Math.PI) / 180), cy + r * Math.sin((a * Math.PI) / 180)];
      return [
        line(g.pl([at(124), [6.5, 23 - h], [12, 20], [17.5, 23 - h], at(56)]), { n: 'ribbon', role: S }),
        shell(g.ring(cx, cy, R), { n: 'medal', role: P })
      ];
    },
    // 获奖: the medal swings on its ribbon and settles
    fx: { t: 'keys', on: 'all', o: [12, 9], s: [1.03], r: [-6, 5] }
  },
  backpack: {
    anchor: 'base',
    label: '书包', key: 'portrait',
    plan: '主体：包身；辅助：提手（上方圆角的小环）；细节：包身上部的横带和前袋（立在包底的拱形）',
    weights: { [P]: 0.6, [S]: 0.12, [D]: 0.28 },
    draw(g, ctx) {
      const { h, s } = g, top = 6, yb = 23 - h, ht = 1 + h;
      // fill variant: the pocket stands on the bottom and cuts out through it (ends); at heavy
      // weights the strap rises to keep a stroke of ink above the pocket
      const sy = ctx?.variant === 'fill' ? Math.min(12, 16 - 2 * s) : 12;
      return [
        line(`M9 ${n(top + h)}V${n(ht + 2)}A2 2 0 0 1 11 ${n(ht)}H13A2 2 0 0 1 15 ${n(ht + 2)}V${n(top + h)}`, { n: 'handle', role: S }),
        shell(g.box(3, top, 18, 23 - top, [5.5, 5.5, 4, 4]), { n: 'bag', role: P }),
        line(g.seg(9, sy, 15, sy), { n: 'strap', role: D, on: 'bag' }),
        line(`M8 ${n(yb)}V18.5A2.5 2.5 0 0 1 10.5 16H13.5A2.5 2.5 0 0 1 16 18.5V${n(yb)}`, { n: 'pocket', role: D, on: 'bag', ends: 'out' })
      ];
    },
    fx: { t: 'wiggle', on: 'all', o: [12, 1], deg: 6, hz: 2.4 }
  },
  whiteboard: {
    label: '白板', key: 'square',
    plan: '主体：板面；辅助：两条支脚（短线，只占一成多）；细节：板上两行字（同文档的字线：离边 2、行距 4，末行短）',
    weights: { [P]: 0.67, [S]: 0.12, [D]: 0.21 },
    draw(g, ctx) {
      const { s, h } = g, a = 2 + s + 2 + h, b = 22 - s - 2 - h, by = 18 - h;
      // fill variant: at heavy weights the two lines move apart, a stroke of ink between them
      const e = ctx?.variant === 'fill' ? Math.max(0, s - 2) : 0, y1 = 8 - e, y2 = 12 + e;
      return [
        line(g.seg(9, by, 6.5, 21) + g.seg(15, by, 17.5, 21), { n: 'legs', role: S }),
        shell(g.box(2, 2, 20, 16, 4), { n: 'board', role: P }),
        line(g.seg(a, y1, b, y1), { n: 'l1', role: D, on: 'board' }),
        line(g.seg(a, y2, a + (b - a) * 0.55, y2), { n: 'l2', role: D, on: 'board' })
      ];
    },
    fx: { t: 'draw', on: ['l1', 'l2'] }
  },
  library: {
    anchor: 'base',
    label: '书架', key: 'square',
    plan: '主体：两本立着的书（共用一条边，一高一矮）；辅助：斜靠在右边的第三本书（压在矮书的上角前面）',
    weights: { [P]: 0.62, [S]: 0.38 },
    draw(g) {
      const { h } = g, W = 6.5, H = 16.5, Pt = tilt([15.6, 22], -9.5), c = 2.25 - h;
      return [
        // the two upright books share one straight edge: square corners where they meet, so no
        // rounded corner of one pokes into the other
        shell(g.polygon([[2 + h, 2 + h], [8 - h, 2 + h], [8 - h, 22 - h], [2 + h, 22 - h]], [c, c, 0, c]), { n: 'b1', role: P, part: 'up' }),
        shell(g.polygon([[8 - h, 6 + h], [13 - h, 6 + h], [13 - h, 22 - h], [8 - h, 22 - h]], [0, c, c, 0]), { n: 'b2', role: P, part: 'up' }),
        shell(g.polygon([[h, -h], [W - h, -h], [W - h, -H + h], [h, -H + h]].map(Pt), c), { n: 'b3', role: S, occ: true })
      ];
    },
    // the leaning book tips upright and falls back against the others
    fx: { t: 'keys', on: ['b3'], o: [15.6, 22], r: [6, -1.5], ms: 360 }
  },
  'book-text': {
    label: '文本书', key: 'portrait',
    plan: '主体：封面；细节：底部书页和封面上两行字（第二行短）',
    weights: { [P]: 0.66, [D]: 0.34 },
    draw(g, ctx) {
      // fill: at heavy weights the two lines move apart, a stroke of ink between them; outlined,
      // they move down together to keep the counter clear of the cover's top
      const fill = ctx?.variant === 'fill', d = Math.max(0, g.s - 2), e = fill ? d : 0, k = fill ? 0 : d;
      return [cover(g), pages(g, ctx), line(g.seg(8.5, 6 - e + k, 15.5, 6 - e + k), { n: 'l1', role: D, on: 'cover' }), line(g.seg(8.5, 10 + e + k, 13, 10 + e + k), { n: 'l2', role: D, on: 'cover' })];
    },
    // 阅读: the lines are written on the cover
    fx: { t: 'draw', on: ['l1', 'l2'] }
  },

  'book-stack': {
    anchor: 'base',
    label: '书堆', key: 'square',
    plan: '主体：三本平放叠起来的书（书脊朝外的圆角长条，长短不一，相邻两本共用一条边）',
    weights: { [P]: 1 },
    light: [],
    draw(g, ctx) {
      // filled, the books stand a stroke apart
      const e = ctx?.variant === 'fill' ? g.h : 0;
      return [
        shell(g.box(2, 15 + e, 20, 7 - e, 1.75), { n: 'b1', role: P, part: 'stack' }),
        shell(g.box(4, 8 + e, 17, 7 - 2 * e, 1.75), { n: 'b2', role: P, part: 'stack' }),
        shell(g.box(3, 2, 15, 6 - e, 1.75), { n: 'b3', role: P, part: 'stack' })
      ];
    },
    // 放上: the top book slides into place on the stack
    fx: { t: 'keys', on: ['b3'], x: [1.6, -0.2], ms: 320 }
  },


  'school-bell': {
    label: '上课铃', key: 'portrait', fit: 'y',
    plan: '主体：铃身（圆顶，下沿外撇）；辅助：顶上的握柄（实心短条）和下面的铃锤（实心点）',
    weights: { [P]: 0.76, [S]: 0.24 },
    draw(g) {
      const { h } = g, r = 8 - h;
      return [
        solid(g.area(10, 1, 4, 4.5, 1.6), { n: 'handle', role: S, part: 'bell' }),
        shell(`M${n(1.5 + h)} ${n(17 - h)}L${n(4 + h)} 14V12A${n(r)} ${n(r)} 0 0 1 ${n(20 - h)} 12V14L${n(22.5 - h)} ${n(17 - h)}Z`, { n: 'bell', role: P, part: 'bell' }),
        solid(g.dot(12, 21), { n: 'clapper', role: S })
      ];
    },
    // 摇铃: the bell swings by its handle
    fx: { t: 'wiggle', on: 'all', o: [12, 2], deg: 10, hz: 3 }
  },
  'pencil-case': {
    label: '笔袋', key: 'landscape', fit: 'x',
    plan: '主体：袋身（横放的圆角长条）；细节：上部的拉链线（切开袋身）和拉链头（短竖线）',
    weights: { [P]: 0.74, [D]: 0.26 },
    draw(g) {
      const { h } = g;
      return [
        shell(g.box(1, 5, 22, 14, 5), { n: 'pouch', role: P }),
        line(g.seg(1 + h, 11, 23 - h, 11), { n: 'zip', role: D, on: 'pouch', ends: 'out' }),
        // the pull shortens at heavy strokes to keep the counter clear of the pouch's bottom
        line(g.seg(17, 11, 17, 14 - Math.max(0, g.s - 2) * 1.05), { n: 'pull', role: D, on: 'pouch', ends: 'in' })
      ];
    },
    // 拉开: the zip pull slides along and back
    fx: { t: 'keys', on: ['pull'], x: [-8, 0], ms: 520 }
  },

  locker: {
    label: '储物柜', key: 'portrait',
    ends: 'in',
    plan: '主体：柜门（竖放的圆角长方形）；细节：上部两道通风口（横线）和右下的把手（实心圆点）',
    weights: { [P]: 0.76, [D]: 0.24 },
    draw(g, ctx) {
      // fill: at heavy weights the lower vent moves down, a stroke of ink between the two;
      // outlined, both move down to keep the counter clear of the door's top
      const fill = ctx?.variant === 'fill', d = Math.max(0, g.s - 2), e = fill ? d : 0, y = 6 + (fill ? 0 : d);
      return [
        shell(g.box(3, 1, 18, 22, 4.25), { n: 'door', role: P }),
        line(g.seg(8.5, y, 15.5, y) + g.seg(8.5, y + 4 + e, 15.5, y + 4 + e), { n: 'vents', role: D, on: 'door' }),
        solid(g.dot(15, 17, 0.9), { n: 'handle', role: D, on: 'door' })
      ];
    },
    // 开柜: the handle is pulled and the door rattles
    fx: { t: 'shake', on: 'all', x: 0.4, ms: 420 }
  },
  'pencil-cup': {
    anchor: 'base',
    label: '笔筒', key: 'portrait',
    plan: '主体：笔筒（上宽下窄的圆角杯）；辅助：插在里面的三支笔（从杯口伸出，向两侧散开）',
    weights: { [P]: 0.6, [S]: 0.4 },
    draw(g) {
      const { h } = g;
      return [
        line(g.seg(8.5, 11, 5.5, 2.5) + g.seg(12, 11, 12, 1 + h) + g.seg(15.5, 11, 18.5, 3.5), { n: 'pens', role: S }),
        shell(g.polygon([[3 + h, 11 + h], [21 - h, 11 + h], [19.5 - h, 23 - h], [4.5 + h, 23 - h]], [1, 1, 2.6, 2.6]), { n: 'cup', role: P })
      ];
    },
    // 取笔: the pens lift out of the cup and drop back
    fx: { t: 'keys', on: ['pens'], y: [-1, 0.2], ms: 320 }
  },
  'globe-stand': {
    anchor: 'base',
    label: '地球仪',
    key: 'live',
    fit: 'y',
    plan: '主体：球体（圆环）；辅助：从右上绕到左下的半圆支架、竖杆和底座（一个整体）',
    weights: { [P]: 0.42, [S]: 0.58 },
    draw(g) {
      const { h } = g, c = [11, 8.25], R = 10, r = 7.25 - h;
      return [
        line(g.arc(c[0], c[1], R, -35, 145) + g.seg(c[0], c[1] + R, c[0], 23 - h) + g.span(5.5, 23 - h, 16.5, 23 - h), { n: 'stand', role: S }),
        shell(g.ring(c[0], c[1], 7.25), { n: 'globe', role: P }),
        // a meridian, hidden at rest: drawn upright on the western rim and turned to the axis the
        // frame holds (its poles at -35° and 145°), it comes round the globe as it turns
        line(`M${c[0]} ${n(c[1] - r)}A${n(r)} ${n(r)} 0 0 0 ${c[0]} ${n(c[1] + r)}`, { n: 'meridian', role: S, on: 'globe', ghost: true, tf: `rotate(55 ${c[0]} ${c[1]})` })
      ];
    },
    // 转动: the frame stays; the globe turns on its axis, a meridian coming round from the western
    // rim and going behind the eastern one, so each cycle ends as it began (globe, GUIDE.md §5.1)
    fx: { t: 'turn', on: ['meridian'], at: [-90], step: 180, ms: 1300, o: [11, 8.25], edge: [66, 90], fill: { edge: [38, 54] } }
  },
  //NEW
};

Object.assign(SET, {
  'book-open-text': {
    nudge: [0, 1],
    label: '打开的书本文字',
    key: 'landscape',
    ends: 'in',
    plan: '主体：左右两页和书脊线（与打开的书同一个外形，一个物体）；细节：每页两行短字线，两行在书页里按间距居中，离页边和书脊各约 2',
    weights: { [P]: 0.8, [D]: 0.2 },
    draw(g, ctx) {
      const b = openBook(g), { s, h } = g, C = g.clear, fill = ctx?.variant === 'fill', T = 4 + s, B = 19 - s, c = (B - T - 2 * s) / 3;
      // outlined, the lines keep the counter clear of the page's top and bottom edges
      const k = fill ? c : Math.max(c, counterOf(s)), two = B - T - 2 * s - 2 * k >= (fill ? 0.8 * s : C);
      const ys = two ? [T + k + h, B - k - h] : [(T + B) / 2], x0 = fill ? 1 + s + h : 1.15 + s + counterOf(s) + h, x1 = fill ? 12 - 2 * s : 11.65 - s - C;
      return [
        shell(b.book, { n: 'book', role: P }), line(b.spine, { n: 'spine', role: P, on: 'book' }),
        line(ys.map((y) => g.seg(x0, y, x1, y)).join(''), { n: 'left', role: D, on: 'book' }),
        line(ys.map((y) => g.seg(24 - x1, y, 24 - x0, y)).join(''), { n: 'right', role: D, on: 'book' })
      ];
    },
    // 阅读: the lines are read on the left page, then the right
    fx: { t: 'draw', on: ['left', 'right'], stagger: 160 },
    allow: { pixel: '书页内高 11，两行字按间距居中，不落在整像素上' }
  },
  'book-a': {
    label: '字典',
    key: 'portrait',
    plan: '主体：封面和底部书页（与书本相同，一个物体）；细节：封面上的字母 A（两条斜腿和横杠，一笔连成）',
    weights: { [P]: 0.78, [D]: 0.22 },
    draw(g, ctx) {
      const k = 1 - 0.3 * Math.max(0, g.s - 2), P0 = ([x, y]) => [12 + (x - 12) * k, 10 + (y - 10) * k];
      const L = [9.25, 13.5], T = [12, 6.5], R = [14.75, 13.5], t = 2.5 / 7, a = [L[0] + (T[0] - L[0]) * t, L[1] + (T[1] - L[1]) * t], c = [R[0] + (T[0] - R[0]) * t, a[1]];
      return [cover(g), { ...pages(g, ctx), role: P }, line(g.pl([L, T, R].map(P0)), { n: 'letter', role: D, on: 'cover', part: 'A' }), line(g.seg(...P0(a), ...P0(c)), { n: 'bar', role: D, on: 'cover', part: 'A' })];
    },
    // 查字典: the letter is written on the cover, its legs and then its bar
    fx: { t: 'draw', on: ['letter', 'bar'], stagger: 170 },
    allow: { sliver: '细字重面性中，A 的顶角里留下一小块，是字母本身的尖角，不是夹出来的碎块' }
  }});

// Variants made by rule (kit.mjs) of the icons above.
export default {
  ...SET,
  'book-check': { ...tidy(notched(badge(SET.book, 'check', { label: '已读' }))), fx: { t: 'draw', on: ['badge'] } },
  'book-plus': { ...tidy(notched(badge(SET.book, 'plus', { label: '添加书籍' }))), fx: { t: 'rotate', on: ['badge'], deg: 90, oBadge: true } },
  'book-minus': { ...tidy(notched(badge(SET.book, 'minus', { label: '移除书籍' }))), fx: { t: 'draw', on: ['badge'] } },
  'book-x': { ...tidy(notched(badge(SET.book, 'x', { label: '删除书籍' }))), fx: { t: 'rotate', on: ['badge'], deg: 90, oBadge: true } },
  //VAR
};
