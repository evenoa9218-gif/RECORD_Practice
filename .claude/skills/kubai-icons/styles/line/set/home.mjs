// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// home: icons of this catalogue category (catalog.mjs), drawn by the rules in GUIDE.md.
// To draw: building building-office factory hospital school door bed sofa lamp lightbulb fan thermostat socket plant bath shower window-frame candle warehouse
import { n, P, S, D, cup, arch, heart, pin, cloud, hill, flagCloth, star, gear, speaker, shell, line, solid } from '../parts.mjs';
import { clearOf, gapOf, counterOf, slash, rot } from '../kit.mjs';
import { off } from '../variants.mjs';
import { lineFix, ringSide } from './devices.mjs';
import { hit } from './commerce.mjs';

// Buildings stand on one ground line, x 2..22 at the bottom of the square. Their walls rise from
// it with the same corners as home's body (outer 3.5).
const ground = (g) => line(g.span(2, 22 - g.h, 22, 22 - g.h), { n: 'ground', role: S });
const CORNER = 3.5;
// A block by its outer edge x0..x1 from top down to the ground: open at the bottom (outline).
const block = (g, x0, x1, top) => {
  const { h } = g, a = x0 + h, b = x1 - h, t = top + h, c = CORNER - h, yb = 22 - h;
  return `M${n(a)} ${n(yb)}V${n(t + c)}A${n(c)} ${n(c)} 0 0 1 ${n(a + c)} ${n(t)}H${n(b - c)}A${n(c)} ${n(c)} 0 0 1 ${n(b)} ${n(t + c)}V${n(yb)}`;
};
// The same block closed, for the fill variant.
const blockFill = (g, x0, x1, top) => { const { h } = g, c = CORNER - h; return g.rr(x0 + h, top + h, x1 - x0 - g.s, 22 - h - top - h, [c, c, 0, 0]); };
// A small arched door standing on the ground, x 10..14, top at 16 (outline) / its hole (fill).
const door = (g, host) => [
  line(`M10 ${n(22 - g.h)}V19A2 2 0 0 1 14 19V${n(22 - g.h)}`, { n: 'door', role: D, on: host, only: 'outline' }),
  solid(`M9 22V19A3 3 0 0 1 15 19V22Z`, { n: 'door', role: D, on: host, only: 'fill' })
];
// The dark inside of door's doorway and the leaf that swings open in front of it (outline only,
// hidden at rest); the leaf hides what it covers.
const insideAndLeaf = (g) => {
  const d = door(g)[0].d;
  return [solid(d + 'Z', { n: 'inside', role: D, ghost: true, only: 'outline' }), line(d, { n: 'swing', role: D, ghost: true, cutD: d + 'Z', only: 'outline' })];
};
// Window dots: the size of calendar's dates.
const winR = (g) => Math.min(g.dr * 0.7, 1.15);
// A leaf or blade: two arcs of radius rho between A and B (centre line).
const lens = (A, B, rho) => `M${n(A[0])} ${n(A[1])}A${n(rho)} ${n(rho)} 0 0 1 ${n(B[0])} ${n(B[1])}A${n(rho)} ${n(rho)} 0 0 1 ${n(A[0])} ${n(A[1])}Z`;
const lensBy = (A, B, sag) => { const L = Math.hypot(B[0] - A[0], B[1] - A[1]); return lens(A, B, (L * L / 4 + sag * sag) / (2 * sag)); };
const DEG = Math.PI / 180;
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
// A point map that turns by deg (clockwise) about (12, 12), then moves by dx, dy: for objects
// drawn upright and then leant over (a broom, a toothbrush, a spatula).
const tilt = (deg, dx = 0, dy = 0) => {
  const c = Math.cos(deg * DEG), s = Math.sin(deg * DEG);
  return ([x, y]) => [12 + dx + (x - 12) * c - (y - 12) * s, 12 + dy + (x - 12) * s + (y - 12) * c];
};
// The x of the straight edge a..b at height y.
const xOn = (a, b, y) => a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]);
// A solid flame: a circle of radius r whose bottom is on base, drawn up to a point at tip.
const flame = (cx, base, r, tip) => {
  const cy = base - r, b = Math.acos(r / (cy - tip)), Pt = (a) => `${n(cx + r * Math.cos(a))} ${n(cy + r * Math.sin(a))}`;
  return `M${n(cx)} ${n(tip)}L${Pt(-Math.PI / 2 - b)}A${n(r)} ${n(r)} 0 1 0 ${Pt(-Math.PI / 2 + b)}Z`;
};

// Four-point sparkle about (cx, cy), outlined as sparkle (interface.mjs): its points reach R (outer
// edge), k is the waist. The rounding of a point takes some length back, so the points are drawn
// out until the rounded outline reaches R.
function sparkleShell(g, cx, cy, R, k) {
  const path = (Rv) => g.polygon(Array.from({ length: 8 }, (_, i) => {
    const a = ((-90 + i * 45) * Math.PI) / 180, r = i % 2 ? R * k : Rv;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  }), Array.from({ length: 8 }, (_, i) => (i % 2 ? 0.4 : 0.5)));
  // the top of the outline: the path is lines and cubic curves, sampled
  const top = (d) => {
    const t = d.match(/[MLCZ]|-?[\d.]+/g); let i = 0, x = 0, y = 0, c = '', m = Infinity;
    while (i < t.length) {
      if (/[MLCZ]/.test(t[i])) c = t[i++];
      if (c === 'Z') continue;
      if (c === 'C') {
        const q = [x, y, +t[i], +t[i + 1], +t[i + 2], +t[i + 3], +t[i + 4], +t[i + 5]]; i += 6;
        for (let j = 0; j <= 20; j++) { const u = j / 20, v = 1 - u; m = Math.min(m, v ** 3 * q[1] + 3 * v * v * u * q[3] + 3 * v * u * u * q[5] + u ** 3 * q[7]); }
        x = q[6]; y = q[7];
      } else { x = +t[i]; y = +t[i + 1]; i += 2; m = Math.min(m, y); }
    }
    return m;
  };
  let Rv = R;
  for (let j = 0; j < 8; j++) Rv += R - (cy - top(path(Rv)) + g.h);
  return path(Rv);
}
// A point map that turns by deg (clockwise) about c: for a part drawn level and then tilted.
const about = (deg, [cx, cy]) => {
  const c = Math.cos(deg * DEG), s = Math.sin(deg * DEG);
  return ([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
};

const H = {
  building: {
    anchor: 'base',
    label: '楼房', key: 'square',
    plan: '主体：楼身（立在地面上，顶角与首页的房身相同）；辅助：地面线；细节：两排窗（圆点）和门',
    weights: { [P]: 0.55, [S]: 0.2, [D]: 0.25 },
    draw(g) {
      const r = winR(g), dots = [];
      const x = 9.5 + (g.s - 2) * 0.4;
      [7.5, 11.5].forEach((y, j) => [x, 24 - x].forEach((x, i) => dots.push(solid(g.circ(x, y, r), { n: `w${j * 2 + i}`, role: D, on: 'body', vc: j * 2 + i }))));
      return [
        line(block(g, 4, 20, 2), { n: 'body', role: P, only: 'outline' }),
        shell(blockFill(g, 4, 20, 2), { n: 'body', role: P, only: 'fill' }),
        ground(g), ...door(g, 'body'), ...dots
      ];
    },
    // 入夜：窗一扇接一扇亮起
    fx: { t: 'variable', on: ['w0', 'w1', 'w2', 'w3'], mode: 'cumulative', step: 140 }
  },
  'building-office': {
    anchor: 'base',
    label: '办公楼', key: 'square',
    plan: '主体：高低两栋楼（共用中间一面墙）；辅助：地面线；细节：窗（圆点）',
    weights: { [P]: 0.66, [S]: 0.22, [D]: 0.12 },
    draw(g) {
      const { h } = g, r = winR(g), c = CORNER - h, yb = 22 - h, t2 = 7 + h;
      const dots = [[7.5, 7.5], [7.5, 12], [7.5, 16.5], [16.5, 12], [16.5, 16.5]].map(([x, y], i) => solid(g.circ(x, y, r), { n: `w${i}`, role: D, on: x < 12 ? 'tall' : 'low', vc: i }));
      return [
        line(block(g, 2, 13, 2) + `M${n(13 - h)} ${n(t2)}H${n(22 - h - c)}A${n(c)} ${n(c)} 0 0 1 ${n(22 - h)} ${n(t2 + c)}V${n(yb)}`, { n: 'body', role: P, only: 'outline' }),
        shell(blockFill(g, 2, 13, 2), { n: 'tall', role: P, only: 'fill' }),
        shell(g.rr(12, t2, 10 - h, yb - t2, [0, c, 0, 0]), { n: 'low', role: P, only: 'fill' }),
        ground(g), ...dots
      ];
    },
    fx: { t: 'variable', on: ['w0', 'w1', 'w2', 'w3', 'w4'], mode: 'cumulative', step: 120 }
  },
  factory: {
    anchor: 'base',
    label: '工厂', key: 'square',
    plan: '主体：厂房和烟囱（一个闭合形，锯齿屋顶的斜边是厂房需要的）；细节：一排窗（圆点）',
    weights: { [P]: 0.92, [D]: 0.08 },
    draw(g) {
      const { h } = g, x0 = 2 + h, x1 = 22 - h, t = 2 + h, yb = 22 - h, c = 3.5 - h, r = winR(g);
      return [
        shell(g.polygon([[x0, yb], [x0, t], [8, t], [8, 12], [15, 8], [15, 12], [x1, 8], [x1, yb]], [c, 1.25, 1.25, 0, 0.8, 0, 0.8, c]), { n: 'plant', role: P }),
        ...[7.5, 12, 16.5].map((x, i) => solid(g.circ(x, 16.5, r), { n: `w${i}`, role: D, on: 'plant', vc: i }))
      ];
    },
    // 开工：窗依次亮起
    fx: { t: 'variable', on: ['w0', 'w1', 'w2'], mode: 'cumulative', step: 140 }
  },
  hospital: {
    anchor: 'base',
    label: '医院', key: 'square',
    plan: '主体：楼身（与楼房相同）；辅助：地面线；细节：十字（医院的标志，随字重收拢）和门',
    weights: { [P]: 0.52, [S]: 0.18, [D]: 0.3 },
    draw(g) {
      // the cross keeps clear of the walls, the top and the door at every weight
      const { s, h } = g, k = Math.min(3, 8 - h - s - counterOf(s), 6 - h - clearOf(s));
      return [
        line(block(g, 4, 20, 2), { n: 'body', role: P, only: 'outline' }),
        shell(blockFill(g, 4, 20, 2), { n: 'body', role: P, only: 'fill' }),
        ground(g), ...door(g, 'body'),
        line(g.seg(12, 10 - k, 12, 10 + k) + g.seg(12 - k, 10, 12 + k, 10), { n: 'cross', role: D, on: 'body' })
      ];
    },
    fx: { t: 'beat', on: ['cross'], o: [12, 10], amp: 0.18 }
  },
  school: {
    anchor: 'base',
    label: '学校', key: 'square',
    plan: '主体：校舍（中间高起的门楼带 45° 山墙，与首页屋顶同坡度；两侧是矮翼）；细节：山墙下的圆窗（实心点）和门',
    weights: { [P]: 0.79, [D]: 0.21 },
    draw(g) {
      const { h } = g, x0 = 2 + h, x1 = 22 - h, yb = 22 - h, c = 3.5 - h, wy = 11, ty = 7.4, top = ty - 5;
      return [
        shell(g.polygon([[x0, yb], [x0, wy], [7, wy], [7, ty], [12, top], [17, ty], [17, wy], [x1, wy], [x1, yb]], [c, 1.75, 0, 0.8, 1.4, 0.8, 0, 1.75, c]), { n: 'house', role: P }),
        solid(g.circ(12, 9.5, winR(g)), { n: 'window', role: D, on: 'house' }),
        ...door(g, 'house'),
        // hidden at rest: the dark inside of the doorway, and the door leaf in front of it, which
        // swings open (the doorway's outline stays) and hides what it covers
        ...insideAndLeaf(g)
      ];
    },
    // 上学: the door swings open on its left hinge, showing the dark inside, and closes, narrowing
    // with the turn, the stroke at its width (GUIDE.md §5.1); in the fill the door is a hole and
    // narrows to its hinge the same way
    fx: [
      { t: 'keys', on: ['inside'], a: [1], ms: 490 },
      { t: 'keys', on: ['swing'], o: [10, 20], gx: [0.3, 0.3, 1.03], a: [1], fill: { on: ['door'], a: null, o: [9, 20] } }
    ]
  },
  door: {
    label: '门', key: 'portrait', fit: 'y',
    plan: '主体：门扇；辅助：地面线；细节：门把手（实心点）',
    weights: { [P]: 0.72, [S]: 0.24, [D]: 0.04 },
    draw(g) {
      const { h } = g, a = 4 + h, b = 20 - h, t = 1 + h, c = 3.5 - h, yb = 23 - h;
      return [
        line(`M${n(a)} ${n(yb)}V${n(t + c)}A${n(c)} ${n(c)} 0 0 1 ${n(a + c)} ${n(t)}H${n(b - c)}A${n(c)} ${n(c)} 0 0 1 ${n(b)} ${n(t + c)}V${n(yb)}`, { n: 'leaf', role: P, only: 'outline' }),
        shell(g.rr(a, t, b - a, yb - t, [c, c, 0, 0]), { n: 'leaf', role: P, only: 'fill' }),
        // the ground runs past the leaf's outer edge (4, 20) to the live area, more than a stroke
        line(g.seg(1 + h, yb, 23 - h, yb), { n: 'ground', role: S }),
        solid(g.circ(14.5, 13, winR(g)), { n: 'knob', role: D, on: 'leaf' }),
        // the leaf that swings open, hidden at rest; the outline stays as the doorway
        line(`M${n(a)} ${n(yb)}V${n(t + c)}A${n(c)} ${n(c)} 0 0 1 ${n(a + c)} ${n(t)}H${n(b - c)}A${n(c)} ${n(c)} 0 0 1 ${n(b)} ${n(t + c)}V${n(yb)}`, { n: 'swing', role: P, ghost: true, only: 'outline' })
      ];
    },
    // 开门: the leaf swings open on its left hinge and closes, narrowing with the turn, the stroke
    // at its width, the knob going with it (GUIDE.md §5.1); in the fill the solid leaf itself narrows
    fx: [
      { t: 'keys', on: ['swing'], o: [5, 12], gx: [0.35, 0.35, 1.03], a: [1], fill: { on: ['leaf'], a: null } },
      { t: 'keys', on: ['knob'], o: [5, 12], gx: [0.35, 0.35, 1.03] }
    ]
  },
  bed: {
    anchor: 'base',
    label: '床', key: 'landscape',
    plan: '主体：床垫（右上圆角）；辅助：床头立柱和床尾的腿；细节：枕头',
    weights: { [P]: 0.62, [S]: 0.17, [D]: 0.21 },
    draw(g) {
      // the headboard and the foot stand on the live area's edges at every weight
      const { h } = g, c = 4 - h, xl = 1 + h, xr = 23 - h;
      return [
        line(g.span(xl, 3, xl, 21) + g.seg(xr, 17, xr, 21 - h), { n: 'frame', role: S }),
        shell(g.rr(xl, 10, xr - xl, 7, [0, c, 0, 0]), { n: 'mattress', role: P }),
        shell(g.box(5, 5, 8, 6, 2.25), { n: 'pillow', role: D })
      ];
    },
    // 躺下：枕头弹一下
    fx: { t: 'keys', on: ['pillow'], o: [9, 11], y: [-1.4, 0.3], sy: [1, 0.85] }
  },
  sofa: {
    anchor: 'base',
    label: '沙发', key: 'landscape',
    light: [], // one object (GUIDE.md §4.2): no part of it changes tone
    plan: '主体：扶手和坐垫（一个闭合形）；辅助：靠背和两条腿',
    weights: { [P]: 0.72, [S]: 0.28 },
    draw(g) {
      // the arms' outer edges stay on the live area's edges at every weight
      const { h, s } = g, a = 1 + h, b = 23 - h, p = (v) => n(v);
      return [
        line(`M${p(a + 2)} 9V6.5A2.5 2.5 0 0 1 ${p(a + 4.5)} 4H${p(b - 4.5)}A2.5 2.5 0 0 1 ${p(b - 2)} 6.5V9`, { n: 'back', role: S, only: 'outline' }),
        shell(g.rr(a + 2, 4, b - a - 4, 9, [2.5, 2.5, 0, 0]), { n: 'back', role: S, only: 'fill' }),
        line(g.span(a + 2, 18, a + 2, 21) + g.span(b - 2, 18, b - 2, 21), { n: 'legs', role: S }),
        shell(`M${p(a)} 17V11A2 2 0 0 1 ${p(a + 4)} 11V13H${p(b - 4)}V11A2 2 0 0 1 ${p(b)} 11V17A1 1 0 0 1 ${p(b - 1)} 18H${p(a + 1)}A1 1 0 0 1 ${p(a)} 17Z`, { n: 'seat', role: P })
      ];
    },
    // 坐下：坐垫压低再弹回
    fx: { t: 'keys', on: 'all', o: [12, 21], sy: [0.9, 1.03] }
  },
  lamp: {
    anchor: 'base',
    label: '台灯', key: 'portrait',
    light: [], // one object (GUIDE.md §4.2): no part of it changes tone
    plan: '主体：灯罩（梯形，斜边是灯罩需要的）；辅助：灯杆和底座',
    weights: { [P]: 0.62, [S]: 0.38 },
    draw(g) {
      const { h } = g, t = 1 + h, b = 12 - h, yb = 23 - h;
      return [
        line(g.seg(12, b, 12, yb) + g.span(6, yb, 18, yb), { n: 'stand', role: S }),
        shell(g.polygon([[7.8, t], [16.2, t], [21.4 - h, b], [2.6 + h, b]], [1.2, 1.2, 1, 1]), { n: 'shade', role: P })
      ];
    },
    // 调灯：灯罩在灯杆上点一下头
    fx: { t: 'keys', on: ['shade'], o: [12, 11], r: [-9, 4] }
  },
  lightbulb: {
    label: '灯泡', key: 'portrait', fit: 'y',
    ends: 'out',
    light: [], // one object (GUIDE.md §4.2): no part of it changes tone
    plan: '主体：灯泡（玻璃球和灯头连成一个闭合形，灯头下端是半圆）；细节：玻璃和灯头之间的分界线。灯头和玻璃连在一起，分量才不全压在上方',
    weights: { [P]: 0.88, [D]: 0.12 },
    draw(g) {
      const { h } = g, cy = 9, r = 8 - h, y0 = cy + Math.sqrt(r * r - 9), rb = 3, yb = 23 - h - rb;
      return [
        shell(`M9 ${n(yb)}V${n(y0)}A${n(r)} ${n(r)} 0 1 1 15 ${n(y0)}V${n(yb)}A${n(rb)} ${n(rb)} 0 0 1 9 ${n(yb)}Z`, { n: 'bulb', role: P }),
        line(g.seg(9, 17, 15, 17), { n: 'seam', role: D, on: 'bulb' })
      ];
    },
    // 开灯：灯泡亮起时轻轻胀一下
    fx: { t: 'keys', on: 'all', o: [12, 9], s: [1.06, 0.97], ms: 360 }
  },
  fan: {
    label: '风扇', key: 'circle',
    light: [], // one object (GUIDE.md §4.2): no part of it changes tone
    plan: '主体：四片扇叶（两段圆弧围成）；辅助：中间的轴（圆环，扇叶从它长出）',
    weights: { [P]: 0.78, [S]: 0.22 },
    draw(g) {
      const { h } = g, at = (r, a) => [12 + r * Math.cos((a * Math.PI) / 180), 12 + r * Math.sin((a * Math.PI) / 180)];
      const blades = [0, 1, 2, 3].map((i) => lensBy(at(3.1, i * 90 - 128), at(10.75 - h - 0.2, i * 90 - 90), 2)).join('');
      return [shell(blades, { n: 'blades', role: P }), shell(g.ring(12, 12, 3.65), { n: 'hub', role: S })];
    },
    // 转起来：转过四分之一圈正好回到原样
    fx: { t: 'rotate', on: 'all', deg: 90, o: [12, 12] }
  },
  thermostat: {
    label: '温控器', key: 'circle',
    light: ['stem', 'bulb'],
    plan: '主体：温度计（立杆和底部圆泡，墨少但层级最高）；辅助：圆形外壳',
    weights: { [P]: 0.3, [S]: 0.7 },
    draw(g) {
      // the bulb rises a little at heavy strokes to keep the counter clear of the case
      const { s, h } = g, top = 1.25 + s + counterOf(s) + h, by = 15 - Math.max(0, s - 2) * 0.5, R = 3.75;
      return [
        shell(g.ring(12, 12, 10.75), { n: 'case', role: S }),
        line(g.seg(12, top, 12, by - R + h), { n: 'stem', role: P, on: 'case' }),
        shell(g.ring(12, by, R), { n: 'bulb', role: P, on: 'case' })
      ];
    },
    // 调温：温度从圆泡往上升
    fx: { t: 'keys', on: ['stem'], o: [12, 11], sy: [0.35, 1.05] }
  },
  socket: {
    label: '插座', key: 'square',
    plan: '主体：面板；细节：两个竖插孔和下面的圆形接地孔',
    weights: { [P]: 0.8, [D]: 0.2 },
    draw(g) {
      return [
        shell(g.box(2, 2, 20, 20, 5), { n: 'plate', role: P }),
        line(g.seg(9, 8, 9, 12.5) + g.seg(15, 8, 15, 12.5), { n: 'slots', role: D, on: 'plate' }),
        solid(g.circ(12, 16, Math.min(g.dr * 0.8, 1.3)), { n: 'earth', role: D, on: 'plate' })
      ];
    },
    // 插上插头：面板被按进去一下
    fx: { t: 'keys', on: 'all', o: [12, 12], s: [0.9, 1.03] }
  },
  plant: {
    anchor: 'base',
    label: '盆栽', key: 'portrait',
    plan: '主体：两片叶子和茎；辅助：花盆（上宽下窄，斜边是花盆需要的）',
    weights: { [P]: 0.55, [S]: 0.45 },
    draw(g) {
      const { h } = g, yb = 23 - h;
      return [
        shell(g.polygon([[5.5, 14], [18.5, 14], [16.5, yb], [7.5, yb]], [0.8, 0.8, 1.5, 1.5]), { n: 'pot', role: S }),
        line(g.seg(12, 14, 12, 7.5), { n: 'stem', role: P }),
        shell(lensBy([12, 9.5], [3 + h, 3.8], 2.2), { n: 'leafL', role: P }),
        shell(lensBy([12, 7.5], [21 - h, 2 + h * 0.5], 2.2), { n: 'leafR', role: P })
      ];
    },
    // 叶子随风摆动
    fx: { t: 'wiggle', on: ['stem', 'leafL', 'leafR'], o: [12, 14], deg: 7, hz: 2.2 }
  },
  bath: {
    anchor: 'base',
    label: '浴缸', key: 'landscape',
    plan: '主体：浴缸（缸沿、缸身和两条腿）；辅助：水龙头',
    weights: { [P]: 0.82, [S]: 0.18 },
    draw(g) {
      // The tub's outer edge is at 4 and 20, and the rim runs out to the live area, more than a
      // stroke past it at every weight, so its ends read as the rim's lip.
      const { h } = g, rim = 11, yb = 18, c = 3.5 - h, a = 4 + h, k = 1 + h;
      return [
        // the tap rises from the tub's own wall
        line(`M${n(a)} ${rim}V${n(5 + h)}A2 2 0 0 1 ${n(a + 2)} ${n(3 + h)}H${n(a + 4)}A2 2 0 0 1 ${n(a + 6)} ${n(5 + h)}V7`, { n: 'tap', role: S }),
        solid(g.dot(11, 9.4, 0.55), { n: 'drop', role: S, ghost: true }),
        line(cup(4 + h, rim, 20 - h, yb, c) + g.seg(8, yb, 8, 21 - h) + g.seg(16, yb, 16, 21 - h), { n: 'tub', role: P, only: 'outline' }),
        shell(g.rr(4 + h, rim, 16 - g.s, yb - rim, [0, 0, c, c]), { n: 'tub', role: P, only: 'fill' }),
        line(g.seg(8, yb, 8, 21 - h) + g.seg(16, yb, 16, 21 - h), { n: 'legs', role: P, only: 'fill' }),
        line(g.seg(k, rim, 24 - k, rim), { n: 'rim', role: P })
      ];
    },
    // 放水：一滴水从龙头落下
    fx: { t: 'keys', on: ['drop'], ghost: true, y: [0, 1.6, 1.6], a: [1, 1, 0], ms: 560 }
  },
  shower: {
    label: '淋浴', key: 'square',
    plan: '主体：花洒头（半圆）；辅助：水管（离左边 1，让重心居中）；细节：三滴水（实心点）',
    weights: { [P]: 0.38, [S]: 0.5, [D]: 0.12 },
    draw(g) {
      const { h } = g, r = winR(g);
      return [
        line(`M4 ${n(22 - h)}V${n(5.5 + h)}A3.5 3.5 0 0 1 7.5 ${n(2 + h)}H12.5A3.5 3.5 0 0 1 16 ${n(5.5 + h)}V${n(6 + h)}`, { n: 'pipe', role: S }),
        shell(`M${n(10 + h)} 12A${n(6 - h)} ${n(6 - h)} 0 0 1 ${n(22 - h)} 12Z`, { n: 'head', role: P }),
        ...[[13, 16], [19, 16], [16, 20]].map(([x, y], i) => solid(g.circ(x, y, r), { n: `d${i}`, role: D, vc: i }))
      ];
    },
    // 出水：水滴一滴接一滴落下
    fx: { t: 'variable', on: ['d0', 'd1', 'd2'], mode: 'iterative', step: 140 },
    allow: { optical: '花洒头在右上，水管和水点较轻，按整体轮廓定位', keyline: '水管离左边 1：花洒头在右上，整体重心偏左' }
  },
  'window-frame': {
    anchor: 'base',
    label: '窗户', key: 'square', fit: 'y',
    plan: '主体：窗框（顶角与楼房相同）；辅助：窗台（宽出窗框）；细节：十字窗棂',
    weights: { [P]: 0.44, [S]: 0.19, [D]: 0.37 },
    draw(g, ctx) {
      const { h } = g, yb = 22 - h;
      // In the fill variant the bars cut the frame through into four panes (GUIDE.md §4.1); the
      // lower two stand on the sill.
      const e = ctx?.variant === 'fill' ? -h : h;
      // the sill runs past the frame's outer edge (4, 20) to the live area, more than a stroke
      const k = 1 + h;
      return [
        line(block(g, 4, 20, 2), { n: 'frame', role: P, only: 'outline' }),
        shell(blockFill(g, 4, 20, 2), { n: 'frame', role: P, only: 'fill' }),
        line(g.seg(k, yb, 24 - k, yb), { n: 'sill', role: S }),
        line(g.seg(12, 2 + e, 12, ctx?.variant === 'fill' ? 22 - e : yb) + g.seg(4 + e, 12, 20 - e, 12), { n: 'bars', role: D, on: 'frame' })
      ];
    },
    fx: { t: 'draw', on: ['bars'] }
  },
  candle: {
    anchor: 'base',
    label: '蜡烛', key: 'portrait', fit: 'y',
    light: ['flame'],
    plan: '主体：烛身；辅助：火焰（圆加尖顶，斜边是火焰需要的）；细节：烛芯（连起火焰和烛身）',
    weights: { [P]: 0.58, [S]: 0.36, [D]: 0.06 },
    draw(g) {
      const { h } = g, cy = 6.75, R = 3.75, r = R - h, ty = 1 + h * 1.3, b = Math.acos(r / (cy - ty)), top = 13;
      const Pt = (a) => `${n(12 + r * Math.cos(a))} ${n(cy + r * Math.sin(a))}`;
      return [
        line(g.seg(12, cy + r, 12, top + h), { n: 'wick', role: D }),
        shell(`M12 ${n(ty)}L${Pt(-Math.PI / 2 - b)}A${n(r)} ${n(r)} 0 1 0 ${Pt(-Math.PI / 2 + b)}Z`, { n: 'flame', role: S }),
        shell(g.box(5, top, 14, 23 - top, 3), { n: 'body', role: P })
      ];
    },
    // 火焰摇曳
    fx: { t: 'wiggle', on: ['flame'], o: [12, 10.5], deg: 10, hz: 3 },
    allow: { keyline: '蜡烛本身窄，宽 14', size: '蜡烛细长，烛身再宽就成了矮墩，读不出是蜡烛' }
  },
  warehouse: {
    anchor: 'base',
    label: '仓库', key: 'square',
    plan: '主体：仓库外形（与首页同样带屋檐的坡屋顶，坡度更缓，墙占满方框，屋檐伸出 1）；辅助：宽的卷帘门；细节：门上的横条',
    weights: { [P]: 0.64, [S]: 0.26, [D]: 0.1 },
    draw(g) {
      const { h } = g, top = 2 + h * 1.15, ex = 23 - h, ey = 9, wl = 2 + h, wr = 22 - h, yb = 22 - h, c = 3.5 - h;
      return [
        shell(g.polygon([[12, top], [ex, ey], [wr, ey], [wr, yb], [wl, yb], [wl, ey], [24 - ex, ey]], [1.6, 0.8, 0, c, c, 0, 0.8]), { n: 'house', role: P }),
        line(`M7 ${n(yb)}V12.5A1.5 1.5 0 0 1 8.5 11H15.5A1.5 1.5 0 0 1 17 12.5V${n(yb)}`, { n: 'door', role: S, on: 'house', only: 'outline' }),
        solid(`M6 22V12.5A2.5 2.5 0 0 1 8.5 10H15.5A2.5 2.5 0 0 1 18 12.5V22Z`, { n: 'door', role: S, on: 'house', only: 'fill' }),
        line(g.seg(7, 15, 17, 15), { n: 'slat', role: D, on: 'door' })
      ];
    },
    // 卷帘门: the doorway stays; the door's slat rolls up to its top and comes down again
    fx: { t: 'keys', on: ['slat'], y: [-3, 0.2], ms: 420 },
    allow: { keyline: '屋檐伸出墙外 1，与首页的屋檐同一做法' }
  },
  'door-open': {
    label: '开门', key: 'live',
    plan: '主体：打开的门扇（梯形，靠铰链一侧高，外侧矮，表示转向屋里）；辅助：门框（右侧和上沿）和地面线；细节：门把手（实心点）',
    weights: { [P]: 0.56, [S]: 0.4, [D]: 0.04 },
    draw(g) {
      const { h } = g, yb = 23 - h;
      return [
        line(`M12 ${n(1 + h)}H17A3 3 0 0 1 20 ${n(4 + h)}V${n(yb)}`, { n: 'frame', role: S }),
        line(g.span(1, yb, 23, yb), { n: 'ground', role: S }),
        shell(g.polygon([[12, 1 + h], [12, yb], [3 + h, 21 - h], [3 + h, 3.75]], [0.8, 0.5, 1, 1]), { n: 'leaf', role: P }),
        solid(g.circ(8, 12.5, 0.75 - Math.max(0, g.s - 2) * 0.3), { n: 'knob', role: D, on: 'leaf' })
      ];
    },
    // 开门: the leaf swings a little further open on its hinge and back: it narrows toward the
    // hinge, the stroke keeps its width (GUIDE.md §5.1)
    fx: { t: 'keys', on: ['leaf', 'knob'], o: [12, 12], gx: [0.6, 1.05], ms: 380 }
  },
  garage: {
    anchor: 'base',
    label: '车库', key: 'square',
    plan: '主体：车库外形（与首页同样带屋檐的坡屋顶，墙更宽）；辅助：宽的车库门（三条边，下面敞开）；细节：门上的两道横条',
    weights: { [P]: 0.56, [S]: 0.2, [D]: 0.24 },
    draw(g) {
      const { h } = g, top = 1 + h, ex = 23 - h, ey = top + (ex - 12) * 0.8, wl = 2 + h, wr = 22 - h, yb = 22 - h, c = 3.5 - h;
      // filled, at the heaviest weights the door's hole narrows so a stroke of wall stays by it
      const d = Math.max(0, g.s - 2.25) * 2;
      return [
        shell(g.polygon([[12, top], [ex, ey], [wr, ey], [wr, yb], [wl, yb], [wl, ey], [24 - ex, ey]], [1.6, 0.8, 0, c, c, 0, 0.8]), { n: 'house', role: P }),
        line(`M6 ${n(yb)}V13H18V${n(yb)}`, { n: 'door', role: S, on: 'house', only: 'outline' }),
        solid(`M${n(5 + d)} 22V12H${n(19 - d)}V22Z`, { n: 'door', role: S, on: 'house', only: 'fill' }),
        line(g.seg(6, 16, 18, 16) + g.seg(6, 19, 18, 19), { n: 'slats', role: D, on: 'door' })
      ];
    },
    // 开车库: the doorway stays; the door's slats roll up to its top and come down again
    fx: { t: 'keys', on: ['slats'], y: [-3, 0.2], ms: 420 },
    allow: { keyline: '屋檐伸出墙外 1，与首页的屋檐同一做法' }
  },
  doorbell: {
    label: '门铃', key: 'portrait', fit: 'y',
    plan: '主体：竖长的面板；细节：圆形按钮（圆环）和上方的摄像头（实心点）',
    weights: { [P]: 0.75, [D]: 0.25 },
    draw(g) {
      return [
        shell(g.box(4, 1, 16, 22, 6), { n: 'plate', role: P }),
        solid(g.circ(12, 7, winR(g)), { n: 'lens', role: D, on: 'plate' }),
        shell(g.ring(12, 15, 4 - Math.max(0, g.s - 2) * 0.5), { n: 'button', role: D, on: 'plate' })
      ];
    },
    // 按门铃: the button is pressed in
    fx: { t: 'keys', on: ['button'], o: [12, 15], s: [0.75, 1.05], ms: 300 }
  },
  'desk-lamp': {
    anchor: 'base',
    label: '摇臂台灯', key: 'square',
    light: [],
    plan: '主体：灯罩（斜向右下的梯形）；辅助：两节摇臂（折线）和底座',
    weights: { [P]: 0.53, [S]: 0.47 },
    draw(g) {
      const { h } = g, yb = 22 - h;
      return [
        line(g.span(2, yb, 14, yb), { n: 'base', role: S }),
        // the arm ends on the centre line of the shade's lower edge, (9.8, 5.9) to (17.6, 14.2)
        line(g.pl([[8, yb], [4, 13], [10.58, 6.73]]), { n: 'arm', role: S }),
        shell(g.polygon([[9.8, 5.9], [13.7, 2 + h], [22 - h, 10.3], [17.6, 14.2]], [0.8, 1, 1, 1]), { n: 'shade', role: P })
      ];
    },
    // 调灯: the shade nods on its joint
    fx: { t: 'keys', on: ['shade'], o: [10.58, 6.73], r: [-10, 4] }
  },
  'floor-lamp': {
    anchor: 'base',
    label: '落地灯', key: 'portrait', fit: 'y',
    light: [],
    plan: '主体：灯罩（梯形，比台灯的小）；辅助：长灯杆和三脚底座',
    weights: { [P]: 0.55, [S]: 0.45 },
    draw(g) {
      const { h } = g, t = 1 + h, b = 9 - h;
      return [
        line(g.seg(12, b, 12, 18.5) + g.pl([[7, 23 - h], [12, 18.5], [17, 23 - h]]), { n: 'stand', role: S }),
        shell(g.polygon([[8.8, t], [15.2, t], [19 - h, b], [5 + h, b]], [1, 1, 0.8, 0.8]), { n: 'shade', role: P })
      ];
    },
    // 开灯: the shade nods on the pole
    fx: { t: 'keys', on: ['shade'], o: [12, 8], r: [-8, 3] },
    allow: { keyline: '落地灯本身窄，宽 13', size: '落地灯本身细高，灯罩再宽就成了台灯' }
  },
  'lamp-ceiling': {
    label: '吊灯', key: 'square',
    plan: '主体：灯罩（半圆顶，底边平）；辅助：吊线和灯罩下露出的灯泡；细节：向下的三道光线。灯罩占满宽度，约占七成',
    weights: { [P]: 0.72, [S]: 0.14, [D]: 0.14 },
    draw(g) {
      const { h } = g, by = 14, r = 10 - h;
      return [
        line(g.seg(12, 2 + h, 12, by - r), { n: 'cord', role: S }),
        line(`M9 ${by}A3 3 0 0 0 15 ${by}`, { n: 'bulb', role: S }),
        shell(`M${n(12 - r)} ${by}A${n(r)} ${n(r)} 0 0 1 ${n(12 + r)} ${by}Z`, { n: 'shade', role: P }),
        line(g.span(12, 19.5, 12, 22), { n: 'r0', role: D, vc: 0 }),
        line(g.span(7, 18.5, 5.25, 21.5), { n: 'r1', role: D, vc: 0 }),
        line(g.span(17, 18.5, 18.75, 21.5), { n: 'r2', role: D, vc: 0 })
      ];
    },
    light: ['r0', 'r1', 'r2'],
    // 开灯: the lamp swings on its cord and the light flickers
    fx: [{ t: 'wiggle', on: ['bulb', 'shade'], o: [12, 2], deg: 5, hz: 2 }, { t: 'keys', on: ['r0', 'r1', 'r2'], a: [0.2, 1, 0.4, 1], ms: 520 }]
  },
  'light-switch': {
    label: '墙壁开关', key: 'square', fit: 'x',
    plan: '主体：面板（竖长的圆角矩形）；细节：翘板（小圆角矩形）和翘板上表示开的圆点',
    weights: { [P]: 0.6, [D]: 0.4 },
    draw(g) {
      return [
        shell(g.box(2, 1, 20, 22, 5), { n: 'plate', role: P }),
        // the rocker draws in at heavy strokes to keep the counter clear of the plate
        shell(g.box(6 + Math.max(0, g.s - 2) * 0.5, 5 + Math.max(0, g.s - 2) * 0.5, 12 - Math.max(0, g.s - 2), 14 - Math.max(0, g.s - 2), 3.5), { n: 'rocker', role: D, on: 'plate' }),
        solid(g.circ(12, 10.75, winR(g)), { n: 'dot', role: D, on: 'rocker' })
      ];
    },
    light: ['rocker', 'dot'],
    // 开关: the rocker flips: its mark drops to the other end and comes back
    fx: { t: 'keys', on: ['dot'], y: [3, 0], ms: 420 }
  },
  'air-conditioner': {
    label: '空调', key: 'landscape', fit: 'x',
    plan: '主体：室内机（横放的圆角矩形）；辅助：出风口下吹出的三道风；细节：机身上的出风口（横线，两端接到侧边）',
    weights: { [P]: 0.6, [S]: 0.22, [D]: 0.18 },
    draw(g) {
      const { h } = g;
      return [
        shell(g.box(1, 3, 22, 12, 3.5), { n: 'body', role: P }),
        // the vent keeps the counter clear of the body's sides as the stroke grows
        line(g.seg(Math.max(6, 1 + 1.5 * g.s + counterOf(g.s)), 9, 24 - Math.max(6, 1 + 1.5 * g.s + counterOf(g.s)), 9), { n: 'vent', role: D, on: 'body' }),
        line(g.span(8, 17, 6.75, 22.85), { n: 'a0', role: S }),
        line(g.span(12, 17, 12, 23), { n: 'a1', role: S }),
        line(g.span(16, 17, 17.25, 22.85), { n: 'a2', role: S })
      ];
    },
    light: ['vent', 'a0', 'a1', 'a2'],
    // 吹风: the air blows down, one stream after another
    fx: { t: 'keys', on: [['a0'], ['a1'], ['a2']], by: true, stagger: 90, y: [1.2, -0.6, 0], a: [0, 0, 1] }
  },
  heater: {
    anchor: 'base',
    label: '取暖器', key: 'square',
    ends: 'in',
    plan: '主体：暖气片（圆角矩形）；辅助：两条腿；细节：三道竖的散热片',
    weights: { [P]: 0.6, [S]: 0.1, [D]: 0.3 },
    draw(g, ctx) {
      // the fins draw in at heavy strokes to keep the counter clear of the body
      const { h } = g, d = Math.max(0, g.s - 2), fx = 5 - d, y0 = 7 + d, y1 = 15 - d;
      // filled, the heaviest weights leave no stroke of ink between three fins: the middle one goes
      const mid = ctx?.variant === 'fill' && g.s > 2.25 ? [] : [line(g.seg(12, y0, 12, y1), { n: 'f1', role: D, on: 'body', vc: 1 })];
      return [
        shell(g.box(2, 2, 20, 18, 3.5), { n: 'body', role: P }),
        line(g.seg(12 - fx, y0, 12 - fx, y1), { n: 'f0', role: D, on: 'body', vc: 0 }),
        ...mid,
        line(g.seg(12 + fx, y0, 12 + fx, y1), { n: 'f2', role: D, on: 'body', vc: 2 }),
        line(g.seg(6, 20 - h, 6, 22 - h) + g.seg(18, 20 - h, 18, 22 - h), { n: 'legs', role: S })
      ];
    },
    // 取暖: the fins warm up one after another
    fx: { t: 'variable', on: ['f0', 'f1', 'f2'], mode: 'cumulative', step: 140 }
  },
  fireplace: {
    anchor: 'base',
    label: '壁炉', key: 'square',
    plan: '主体：炉身（立在地面上）和顶上比炉身宽的炉台；细节：拱形的炉口',
    weights: { [P]: 0.7, [D]: 0.3 },
    draw(g) {
      const { h } = g, yb = 22 - h;
      return [
        line(block(g, 2, 22, 2), { n: 'body', role: P, only: 'outline' }),
        shell(blockFill(g, 2, 22, 2), { n: 'body', role: P, only: 'fill' }),
        line(g.span(1, 2 + h, 23, 2 + h), { n: 'shelf', role: P }),
        line(`M7 ${n(yb)}V13A5 5 0 0 1 17 13V${n(yb)}`, { n: 'mouth', role: D, on: 'body', only: 'outline' }),
        solid(`M6 22V13A6 6 0 0 1 18 13V22Z`, { n: 'mouth', role: D, on: 'body', only: 'fill' })
      ];
    },
    // 生火: the fireplace glows: its mouth is drawn up from the hearth
    fx: [{ t: 'bounce', on: 'all', o: [12, 22], amp: 0.5 }, { t: 'draw', on: ['mouth'] }],
    allow: { keyline: '炉台伸出炉身两侧 1' }
  },
  'smoke-detector': {
    label: '烟雾报警器', key: 'landscape', fit: 'x',
    plan: '主体：报警器（扁的圆顶，贴在天花板下）；辅助：天花板线；细节：向下发出的两道报警弧线',
    weights: { [P]: 0.6, [S]: 0.12, [D]: 0.28 },
    draw(g) {
      const { h } = g;
      return [
        line(g.span(1, 4 + h, 23, 4 + h), { n: 'ceiling', role: S }),
        shell(g.box(3, 4, 18, 9, [0, 0, 4.5, 4.5]), { n: 'body', role: P }),
        line(g.arc(12, 13, 4.75, 50, 130), { n: 'w0', role: D, vc: 0 }),
        line(g.arc(12, 13, 8.75, 60, 120), { n: 'w1', role: D, vc: 1 })
      ];
    },
    light: ['w0', 'w1'],
    // 报警: the alarm waves pulse out
    fx: { t: 'variable', on: ['w0', 'w1'], mode: 'iterative', step: 180 }
  },
  'washing-machine': {
    label: '洗衣机', key: 'square', fit: 'x',
    ends: 'out',
    plan: '主体：机身（竖长的圆角矩形）；细节：控制面板的分界线（面性中切开）和圆形的舱门（圆环）',
    weights: { [P]: 0.62, [D]: 0.38 },
    draw(g) {
      return [
        shell(g.box(2, 1, 20, 22, 5), { n: 'body', role: P }),
        line(g.seg(2 + g.h, 7, 22 - g.h, 7), { n: 'panel', role: D, on: 'body' }),
        shell(g.ring(12, 14.5, 4.5 - Math.max(0, g.s - 2) * 1.5), { n: 'door', role: D, on: 'body' })
      ];
    },
    light: ['panel', 'door'],
    // 洗衣: the machine shakes through its spin cycle (a plain ring shows no turn)
    fx: { t: 'shake', on: 'all', x: 0.6, ms: 640 }
  },
  dishwasher: {
    label: '洗碗机', key: 'square', fit: 'x',
    ends: 'out',
    plan: '主体：机身（竖长的圆角矩形）；细节：控制面板的分界线（面性中切开）和门上的横把手',
    weights: { [P]: 0.72, [D]: 0.28 },
    draw(g) {
      return [
        shell(g.box(2, 1, 20, 22, 5), { n: 'body', role: P }),
        line(g.seg(2 + g.h, 7, 22 - g.h, 7), { n: 'panel', role: D, on: 'body' }),
        line(g.seg(8.5, 12, 15.5, 12), { n: 'handle', role: D, on: 'body', ends: 'keep' })
      ];
    },
    light: ['panel', 'handle'],
    // 洗碗: the door is pulled down a little and closes
    fx: { t: 'keys', on: ['handle'], y: [1.2, 0], ms: 360 }
  },
  fridge: {
    label: '冰箱', key: 'portrait',
    ends: 'out',
    plan: '主体：箱体（竖长的圆角矩形）；细节：冷冻室和冷藏室的分界线（面性中切开）和两个竖把手',
    weights: { [P]: 0.74, [D]: 0.26 },
    draw(g, ctx) {
      // the handles keep clear of the top and the seam; filled, the heavier weights leave no room
      // for the upper one
      const { s, h } = g, c = clearOf(s), y = 11, fill = ctx?.variant === 'fill', x = 8 + Math.max(0, s - 2);
      const upper = fill && s > 2 ? '' : g.span(x, 1 + s + counterOf(s), x, y - h - c);
      return [
        shell(g.box(3, 1, 18, 22, 4.25), { n: 'body', role: P }),
        line(g.seg(3 + h, y, 21 - h, y), { n: 'seam', role: D, on: 'body' }),
        line(upper + g.span(x, y + h + (fill ? s : c), x, 18.5), { n: 'handles', role: D, on: 'body', ends: 'keep' })
      ];
    },
    light: ['seam', 'handles'],
    // 开冰箱: the handles are pulled
    fx: { t: 'keys', on: ['handles'], x: [-0.8, 0], ms: 320 }
  },
  microwave: {
    label: '微波炉', key: 'landscape',
    plan: '主体：机身（横放的圆角矩形）；细节：左边的炉门窗口（圆角矩形）和右边的两个旋钮（实心点）',
    weights: { [P]: 0.69, [D]: 0.31 },
    draw(g) {
      const r = winR(g) - Math.max(0, g.s - 2.25) * 0.6;
      return [
        shell(g.box(1, 3, 22, 18, 4.25), { n: 'body', role: P }),
        shell(g.box(5 + Math.max(0, g.s - 2) * 0.5, 7 + Math.max(0, g.s - 2) * 0.5, 9 - Math.max(0, g.s - 2), 10 - Math.max(0, g.s - 2), 2), { n: 'window', role: D, on: 'body' }),
        solid(g.circ(17.5, 10, r), { n: 'k0', role: D, on: 'body' }),
        solid(g.circ(17.5, 14, r), { n: 'k1', role: D, on: 'body' })
      ];
    },
    light: ['window', 'k0', 'k1'],
    // 加热: the window glows on and off
    fx: { t: 'keys', on: ['window'], a: [0.3, 1, 0.3, 1], ms: 640 }
  },
  oven: {
    label: '烤箱', key: 'square',
    plan: '主体：箱体（圆角方形）；细节：门上的横把手和下面的窗口（圆角矩形）',
    weights: { [P]: 0.6, [D]: 0.4 },
    draw(g, ctx) {
      // filled, the heaviest weights leave no stroke of ink between the handle and the window:
      // the fill keeps the window
      // the handle and the window draw in at heavy strokes to keep the counter clear of the body
      const d = Math.max(0, g.s - 2), hy = 7 + d;
      const handle = ctx?.variant === 'fill' && g.s > 2.25 ? [] : [line(g.seg(8, hy, 16, hy), { n: 'handle', role: D, on: 'body' })];
      return [
        shell(g.box(2, 2, 20, 20, 5), { n: 'body', role: P }),
        ...handle,
        shell(g.box(6 + d * 0.5, 11, 12 - d, 7 - d * 0.5, 2), { n: 'window', role: D, on: 'body' })
      ];
    },
    light: ['handle', 'window'],
    // 烤: the window glows
    fx: { t: 'keys', on: ['window'], a: [0.3, 1, 0.3, 1], ms: 640 }
  },
  toaster: {
    anchor: 'base',
    label: '烤面包机', key: 'square',
    plan: '主体：机身（上面圆、下面方的横放形）；辅助：从顶上露出的两片面包（方顶，小圆角）；细节：侧面的拨杆（实心点）',
    weights: { [P]: 0.6, [S]: 0.3, [D]: 0.1 },
    draw(g) {
      const { h } = g, t = 2 + h, slice = (a, b) => `M${a} 9V${n(t + 1.5)}A1.5 1.5 0 0 1 ${a + 1.5} ${n(t)}H${b - 1.5}A1.5 1.5 0 0 1 ${b} ${n(t + 1.5)}V9`;
      return [
        line(slice(5, 10) + slice(14, 19), { n: 'bread', role: S }),
        shell(g.box(2, 9, 20, 13, [5.5, 5.5, 3, 3]), { n: 'body', role: P }),
        solid(g.circ(16.5, 15.5, winR(g) - Math.max(0, g.s - 2.25) * 0.6), { n: 'lever', role: D, on: 'body' })
      ];
    },
    light: ['bread'],
    // 吐司: the toast pops up
    fx: [{ t: 'keys', on: ['bread'], y: [-1.8, 0.4, 0], ms: 460 }, { t: 'keys', on: ['lever'], y: [2, 0], ms: 460 }]
  },
  kettle: {
    anchor: 'base',
    label: '水壶', key: 'square',
    plan: '主体：壶身（上窄下宽）；辅助：顶上的提手和左边的壶嘴',
    weights: { [P]: 0.72, [S]: 0.28 },
    draw(g) {
      const { h } = g, yb = 22 - h;
      return [
        line(`M8 8V5A2 2 0 0 1 10 3H14A2 2 0 0 1 16 5V8`, { n: 'handle', role: S }),
        line(g.seg(6.5 - ((13 - 8) * (6.5 - 3.5 - h)) / (yb - 8), 13, 3, 9.5), { n: 'spout', role: S }),
        shell(g.polygon([[6.5, 8], [17.5, 8], [22.9 - h, yb], [3.5 + h, yb]], [1.5, 1.5, 2.75, 2.75]), { n: 'body', role: P })
      ];
    },
    light: [],
    // 倒水: the kettle tips toward its spout
    fx: { t: 'keys', on: 'all', o: [12, 22], r: [-7, 2], ms: 420 }
  },
  'cooking-pot': {
    anchor: 'base',
    label: '汤锅', key: 'square', fit: 'y',
    plan: '主体：锅身（下面圆角、上面敞开）；辅助：比锅身宽的锅沿（两端是把手）和圆顶的锅盖带盖钮',
    weights: { [P]: 0.5, [S]: 0.5 },
    draw(g) {
      // The pot's outer edge is at 4 and 20; the rim runs out to the live area, more than a stroke
      // past it at every weight, its ends the pot's handles.
      const { h } = g, yr = 10, x0 = 4 + h, k = 1 + h;
      return [
        line(cup(x0, yr, 24 - x0, 22 - h, 4.5 - h), { n: 'pot', role: P }),
        line(g.seg(k, yr, 24 - k, yr), { n: 'rim', role: S }),
        line(g.arc(12, 13.5, 8, 205, 335) + g.seg(12, 5.5, 12, 2 + h), { n: 'lid', role: S })
      ];
    },
    area: (g) => [{ n: 'pot', d: `M${n(4 + g.h)} 10V17.5A${n(4.5 - g.h)} ${n(4.5 - g.h)} 0 0 0 8.5 ${n(22 - g.h)}H15.5A${n(4.5 - g.h)} ${n(4.5 - g.h)} 0 0 0 ${n(20 - g.h)} 17.5V10Z` }],
    light: [],
    // 煮汤: the lid lifts as it boils
    fx: { t: 'keys', on: ['lid'], o: [12, 10], y: [-1.4, 0, -0.8, 0], ms: 560 }
  },
  'frying-pan': {
    label: '平底锅', key: 'live', fit: 'x',
    plan: '主体：锅（圆环，从上方看）；辅助：斜向右上的长柄；细节：锅底的小圆（圆环）',
    weights: { [P]: 0.62, [S]: 0.12, [D]: 0.26 },
    draw(g) {
      const { h } = g, C = [10, 13], R = 8.75, a = -38 * Math.PI / 180, p = [C[0] + (R - h) * Math.cos(a), C[1] + (R - h) * Math.sin(a)];
      return [
        line(g.seg(p[0], p[1], 22.7 - h * 0.8, 4.3 + h * 0.6), { n: 'handle', role: S }),
        shell(g.ring(C[0], C[1], R), { n: 'pan', role: P }),
        shell(g.ring(C[0], C[1], 3.75 - Math.max(0, g.s - 2) * 0.5), { n: 'base', role: D, on: 'pan' })
      ];
    },
    light: ['base'],
    // 颠锅: the pan is tossed on its handle
    fx: { t: 'keys', on: 'all', o: [22, 5], r: [-8, 3, 0], ms: 460 }
  },
  'robot-vacuum': {
    label: '扫地机', key: 'circle',
    plan: '主体：圆形机身；细节：上方的激光雷达（小圆环）和下方的按钮（实心点）',
    weights: { [P]: 0.74, [D]: 0.26 },
    draw(g) {
      return [
        shell(g.ring(12, 12, 10.75), { n: 'body', role: P }),
        shell(g.ring(12, 8.5, 3.25 - Math.max(0, g.s - 2) * 0.5), { n: 'lidar', role: D, on: 'body' }),
        solid(g.circ(12, 15.5, winR(g)), { n: 'button', role: D, on: 'body' })
      ];
    },
    light: ['lidar', 'button'],
    // 清扫: the robot turns to look round and turns back
    fx: [{ t: 'keys', on: 'all', o: [12, 12], r: [-25, 10, 0], ms: 640 }, { t: 'keys', on: ['lidar'], o: [12, 8.5], s: [0.8, 1.05], ms: 640 }]
  },
  iron: {
    anchor: 'base',
    label: '熨斗', key: 'landscape', fit: 'x',
    plan: '主体：熨斗底座（底边平，前端尖，后背竖直）；辅助：顶上的把手（与后背连成一体）',
    weights: { [P]: 0.66, [S]: 0.34 },
    draw(g) {
      const { h } = g, yb = 21 - h, top = 12, xr = 23 - h;
      return [
        line(`M6 ${top}V${n(5.5 + h)}A2.5 2.5 0 0 1 8.5 ${n(3 + h)}H${n(xr - 2.5)}A2.5 2.5 0 0 1 ${n(xr)} ${n(5.5 + h)}V${top}`, { n: 'handle', role: S }),
        shell(g.polygon([[0.4 + h, yb], [xr, yb], [xr, top], [6, top]], [1, 2.25, 1.5, 4.5]), { n: 'base', role: P })
      ];
    },
    light: [],
    // 熨衣: the iron glides forward and back
    fx: { t: 'keys', on: 'all', x: [-0.8, 0.3, 0], ms: 520 }
  },
  hanger: {
    label: '衣架', key: 'landscape', fit: 'x',
    plan: '主体：衣架的三角形；辅助：顶上的挂钩（竖线卷成大半个圆）',
    weights: { [P]: 0.76, [S]: 0.24 },
    draw(g) {
      // the hook ends on the centre line of the triangle's rounded top
      const { h } = g, bar = g.polygon([[12, 10], [24.7 - h, 20 - h], [-0.7 + h, 20 - h]], [1, 1, 1]), y = hit(bar, [12, 7.75], [12, 12])[1];
      return [
        line(`M12 ${n(y)}V7.75` + g.arc(12, 5, 2.75, 90, 330).replace(/^M[^A]+/, ''), { n: 'hook', role: S }),
        shell(bar, { n: 'bar', role: P })
      ];
    },
    light: [],
    // 挂衣: the hanger swings on its hook
    fx: { t: 'wiggle', on: 'all', o: [12, 3], deg: 5, hz: 2 }
  },
  armchair: {
    anchor: 'base',
    label: '扶手椅', key: 'landscape',
    light: [],
    plan: '主体：扶手和坐垫（一个闭合形，同沙发）；辅助：比沙发高而窄的靠背和两条腿',
    weights: { [P]: 0.62, [S]: 0.38 },
    draw(g) {
      // the arms' outer edges stay on the live area's edges at every weight
      const { h } = g, a = 1 + h, b = 23 - h, p = (v) => n(v);
      return [
        line('M5 10V6A3 3 0 0 1 8 3H16A3 3 0 0 1 19 6V10', { n: 'back', role: S, only: 'outline' }),
        shell(g.rr(5, 3, 14, 10, [3, 3, 0, 0]), { n: 'back', role: S, only: 'fill' }),
        line(g.span(a + 2, 18, a + 2, 21) + g.span(b - 2, 18, b - 2, 21), { n: 'legs', role: S }),
        shell(`M${p(a)} 17V12A2 2 0 0 1 ${p(a + 4)} 12V14H${p(b - 4)}V12A2 2 0 0 1 ${p(b)} 12V17A1 1 0 0 1 ${p(b - 1)} 18H${p(a + 1)}A1 1 0 0 1 ${p(a)} 17Z`, { n: 'seat', role: P })
      ];
    },
    // 坐下: the seat sinks and springs back
    fx: { t: 'keys', on: 'all', o: [12, 21], sy: [0.9, 1.03] },
    allow: { keyline: '靠背在坐垫之上，整体比横向方框高 1' }
  },
  chair: {
    anchor: 'base',
    label: '椅子', key: 'portrait',
    light: [],
    plan: '主体：靠背（圆角矩形）和座面（横线，比靠背宽）；辅助：两条腿（从靠背下沿穿过座面到地面）',
    weights: { [P]: 0.68, [S]: 0.32 },
    draw(g) {
      const { h } = g;
      return [
        shell(g.box(5, 1, 14, 10, 3.5), { n: 'back', role: P }),
        line(g.seg(7, 11 - h, 7, 23 - h) + g.seg(17, 11 - h, 17, 23 - h), { n: 'legs', role: S }),
        line(g.span(3, 15, 21, 15), { n: 'seat', role: P })
      ];
    },
    // 坐下: the chair is pulled out and set down
    fx: { t: 'keys', on: 'all', x: [-0.8, 0.2, 0], ms: 420 }
  },
  'bed-double': {
    anchor: 'base',
    label: '双人床', key: 'landscape', fit: 'x',
    plan: '主体：床垫（横放的圆角矩形）；辅助：拱形的床头和两条腿；细节：两个枕头（实心，太小画不出线框）',
    weights: { [P]: 0.46, [S]: 0.38, [D]: 0.16 },
    draw(g) {
      return [
        line('M3 13V7.5A3.5 3.5 0 0 1 6.5 4H17.5A3.5 3.5 0 0 1 21 7.5V13', { n: 'head', role: S }),
        solid(g.rr(7, 8, 4, 3, 1) + g.rr(13, 8, 4, 3, 1), { n: 'pillows', role: D }),
        shell(g.box(1, 13, 22, 6, 2.25), { n: 'mattress', role: P }),
        line(g.seg(3, 19 - g.h, 3, 21 - g.h) + g.seg(21, 19 - g.h, 21, 21 - g.h), { n: 'legs', role: S })
      ];
    },
    // 躺下: the pillows are plumped
    fx: { t: 'keys', on: ['pillows'], o: [12, 11], y: [-1, 0.2], sy: [1, 0.85] }
  },
  'bed-single': {
    anchor: 'base',
    label: '单人床', key: 'landscape', fit: 'x',
    plan: '主体：床垫（同双人床，窄一些）；辅助：拱形的床头和两条腿；细节：一个枕头（实心）',
    weights: { [P]: 0.5, [S]: 0.42, [D]: 0.08 },
    draw(g) {
      return [
        line('M5 13V7.5A3.5 3.5 0 0 1 8.5 4H15.5A3.5 3.5 0 0 1 19 7.5V13', { n: 'head', role: S }),
        solid(g.rr(9.5, 8, 5, 3, 1), { n: 'pillow', role: D }),
        shell(g.box(3, 13, 18, 6, 2.25), { n: 'mattress', role: P }),
        line(g.seg(5, 19 - g.h, 5, 21 - g.h) + g.seg(19, 19 - g.h, 19, 21 - g.h), { n: 'legs', role: S })
      ];
    },
    fx: { t: 'keys', on: ['pillow'], o: [12, 11], y: [-1, 0.2], sy: [1, 0.85] },
    allow: { keyline: '单人床本身窄，宽 18' }
  },
  wardrobe: {
    anchor: 'base',
    label: '衣柜', key: 'square',
    ends: 'out',
    plan: '主体：柜体（竖长的圆角矩形）；辅助：两条矮腿；细节：两扇门的中缝（面性中切开）和两个把手（实心点）',
    weights: { [P]: 0.7, [S]: 0.08, [D]: 0.22 },
    draw(g, ctx) {
      const { h } = g, r = 0.85 - Math.max(0, g.s - 2) * 0.3, fill = ctx?.variant === 'fill', c = 3.5 - h;
      // the right door from the split (in the fill from where the split's hole ends) to the right edge
      const x0 = fill ? 12 + g.s : 12;
      const rightDoor = `M${n(x0)} ${n(2 + h)}H${n(22 - h - c)}A${n(c)} ${n(c)} 0 0 1 ${n(22 - h)} ${n(2 + h + c)}V${n(20 - h - c)}A${n(c)} ${n(c)} 0 0 1 ${n(22 - h - c)} ${n(20 - h)}H${n(x0)}Z`;
      return [
        shell(g.box(2, 2, 20, 18, 3.5), { n: 'body', role: P }),
        line(g.seg(12, 2 + h, 12, 20 - h), { n: 'split', role: D, on: 'body' }),
        solid(g.circ(8, 11, r), { n: 'knobs', role: D, on: 'body' }),
        solid(g.circ(16, 11, r), { n: 'knob2', role: D, on: 'body', part: 'knobs' }),
        line(g.seg(6, 20 - h, 6, 22 - h) + g.seg(18, 20 - h, 18, 22 - h), { n: 'legs', role: S, part: 'cabinet' }),
        // the right door that swings open on the right edge, hidden at rest; in the fill a solid
        // leaf with a clear band round it and its own knob hole
        ...(fill ? [
          shell(rightDoor, { n: 'leaf', role: D, ghost: true, occ: true, part: 'cabinet' }),
          solid(g.circ(16, 11, r), { n: 'leafKnob', role: D, on: 'leaf', ghost: true })
        ] : [line(rightDoor, { n: 'leaf', role: D, ghost: true })])
      ];
    },
    light: ['split', 'knobs', 'knob2'],
    // 开柜门: the right door swings open on its hinge and closes, narrowing toward the hinge with
    // the stroke at its width (GUIDE.md §5.1); its knob goes with it
    fx: [
      { t: 'keys', on: ['leaf', 'leafKnob'], o: [21, 11], gx: [0.3, 0.3, 1.03], a: [1] },
      { t: 'keys', on: ['knob2'], o: [21, 11], gx: [0.3, 0.3, 1.03] }
    ]
  },
  bookshelf: {
    label: '书柜', key: 'square', fit: 'x',
    ends: 'out',
    plan: '主体：柜框（竖长的圆角矩形）；细节：中间的隔板（面性中切开）和两层的书（竖线，下层右边一本矮）',
    weights: { [P]: 0.56, [D]: 0.44 },
    draw(g, ctx) {
      // filled, the books keep a stroke of ink from the frame and the shelf, and the heavier weights
      // keep the outer books only, so a stroke of ink stays between holes; outlined, they keep the
      // counter clear of the frame and the usual clear space from the shelf
      const { h, s } = g, fill = ctx?.variant === 'fill', c = fill ? Math.max(s, clearOf(s)) : clearOf(s), k = fill ? c : counterOf(s), few = fill && s > 2;
      const xl = 7 + Math.max(0, s - 2), xr = 24 - xl;
      // a book too short to read as one (the heaviest fill) is left out
      const book = (x, a, b) => (b - a < s * 1.5 ? '' : g.span(x, a, x, b));
      return [
        shell(g.box(2, 1, 20, 22, 3.5), { n: 'frame', role: P }),
        line(g.seg(2 + h, 12, 22 - h, 12), { n: 'shelf', role: D, on: 'frame' }),
        line(book(xl, 1 + s + k, 12 - h - c) + (few ? '' : book(12, 1 + s + k, 12 - h - c)) + book(xr, 1 + s + k, 12 - h - c), { n: 'top', role: D, on: 'frame', ends: 'keep' }),
        line(book(xl, 12 + h + c, 23 - s - k) + (few ? '' : book(12, 12 + h + c, 23 - s - k)) + book(xr, 16, 23 - s - k), { n: 'low', role: D, on: 'frame', ends: 'keep' })
      ];
    },
    light: ['shelf', 'top', 'low'],
    // 取书: a book is pulled out and slid back
    fx: { t: 'keys', on: ['top'], y: [-1.2, 0], ms: 380 }
  },
  curtains: {
    label: '窗帘', key: 'square', fit: 'x',
    plan: '主体：两片拉开的窗帘（中间束起，下摆散开）；辅助：顶上的帘杆（比窗帘宽）',
    weights: { [P]: 0.92, [S]: 0.08 },
    draw(g) {
      const { h } = g, y = 3, yb = 23 - h;
      const side = (k) => g.polygon([[12 + k * (10 - h), y], [12 + k * 2, y], [12 + k * 6, 15], [12 + k * 1.5, yb], [12 + k * (10 - h), yb]], [0, 0.8, 2.75, 0.8, 1.75]);
      return [
        line(g.span(1, 3, 23, 3), { n: 'rod', role: S }),
        shell(side(-1), { n: 'left', role: P }),
        shell(side(1), { n: 'right', role: P })
      ];
    },
    light: [],
    // 拉窗帘: the curtains sway apart and back
    fx: [{ t: 'keys', on: ['left'], o: [2, 3], sx: [0.85, 1.03], ms: 460 }, { t: 'keys', on: ['right'], o: [22, 3], sx: [0.85, 1.03], ms: 460 }],
    allow: { keyline: '帘杆伸出窗帘两侧 1' }
  },
  mirror: {
    label: '镜子', key: 'portrait', fit: 'y',
    plan: '主体：竖长的椭圆镜面（两端半圆）；细节：右上的两道反光（短斜线）',
    weights: { [P]: 0.82, [D]: 0.18 },
    draw(g, ctx) {
      // filled, the heavier weights keep one glare line: two leave too little ink between them
      const two = ctx?.variant === 'fill' && g.s > 2.25 ? '' : g.seg(9.5, 11.5, 12, 14);
      return [
        shell(g.box(4, 1, 16, 22, 8), { n: 'glass', role: P }),
        line(g.seg(12, 7.5, 14.5, 10) + two, { n: 'glare', role: D, on: 'glass', ends: 'keep' })
      ];
    },
    // 照镜子: the glare slides across the glass
    fx: { t: 'keys', on: ['glare'], x: [-1.2, 0.8, 0], y: [1.2, -0.8, 0], a: [0, 0, 1], ms: 560 }
  },
  toilet: {
    anchor: 'base',
    label: '马桶', key: 'square',
    light: [],
    plan: '主体：马桶座和底座（侧面，座面平，前面弯下来收成底座）；辅助：后面的水箱',
    weights: { [P]: 0.71, [S]: 0.29 },
    draw(g) {
      const { h } = g, yb = 22 - h;
      return [
        shell(g.box(2, 2, 7, 11, 2.25), { n: 'tank', role: S }),
        shell(g.polygon([[2 + h, 12], [23.5 - h, 12], [19, 18], [19, yb], [11, yb], [11, 16.5], [2 + h, 15.5]], [1, 1.5, 1, 1, 1, 1.5, 1]), { n: 'bowl', role: P })
      ];
    },
    // 冲水: the tank shakes as it flushes
    fx: { t: 'keys', on: ['tank'], y: [-0.8, 0.3, 0], ms: 380 }
  },
  faucet: {
    anchor: 'base',
    label: '水龙头', key: 'square',
    plan: '主体：龙头（竖的立管弯向右下的出水口）；辅助：左边的把手和底座；细节：一滴水（实心点）',
    weights: { [P]: 0.64, [S]: 0.29, [D]: 0.07 },
    draw(g) {
      const { h } = g, yb = 22 - h;
      return [
        line(g.span(3, yb, 15, yb), { n: 'base', role: S }),
        line(g.seg(3, 8, 9, 8), { n: 'lever', role: S }),
        line(`M9 ${n(yb)}V6A3 3 0 0 1 12 3H18A3 3 0 0 1 21 6V9`, { n: 'spout', role: P }),
        solid(g.circ(21, 13, winR(g)), { n: 'drop', role: D })
      ];
    },
    light: ['drop'],
    // 出水: the drop falls from the spout
    fx: { t: 'keys', on: ['drop'], y: [5, 5], a: [1, 0], ms: 560 }
  }
};

// Variants made by rule (kit.mjs), of the icons above.
const base = (k) => ({ ...H[k], name: k });
const SLASH_SLIVER = { sliver: '斜线的间隙以 45° 切过外形，切口两侧是斜角，与线性变体的斜线一致；不是夹出来的碎块' };
Object.assign(H, {
  'lightbulb-off': off({ ...slash(base('lightbulb'), { label: '关灯' }), allow: SLASH_SLIVER }, 'lightbulb', { t: 'keys', on: ['bulb', 'seam'], o: [12, 9], s: [0.92], ms: 240 }),
  // the hub: only the arc below the slash is long enough to keep
  'fan-off': off({ ...slash(lineFix(base('fan'), (L, g) => L.map((l) => (l.n === 'hub' ? { ...l, k: 'line', d: ringSide(g, 12, 12, 3.65, 3.5) } : l))), { label: '风扇关闭' }), allow: SLASH_SLIVER }, 'fan', { t: 'keys', on: ['blades'], o: [12, 12], r: [-25], ms: 420 })
});

// The spatula's tilt, and where its handle ends (the hand that flicks it).
const SPATULA = tilt(35, -2.4, 1.9), T0 = SPATULA([12, 21.2]).map(n);
// A house with eaves, as home draws it (icons.mjs), by its outer edge: walls x0..x1 standing on
// yb, the roof rising at `slope` from eaves that reach out to ex (home: 2..22) up to a ridge at top.
function houseShape(g, { x0 = 5, x1 = 19, top = 2, yb = 21, slope = 1, ex = 22, corner = 3.25 } = {}) {
  const { h } = g, t = top + h, cx = (x0 + x1) / 2, e = ex - h, ey = t + (e - cx) * slope, c = Math.max(0, corner - h);
  return g.polygon([[cx, t], [e, ey], [x1 - h, ey], [x1 - h, yb - h], [x0 + h, yb - h], [x0 + h, ey], [2 * cx - e, ey]], [1.6, 0.8, 0, c, c, 0, 0.8]);
}
const MORE = {
  'brush-cleaning': {
    anchor: 'base',
    label: '清洁刷', key: 'square',
    light: [], // one object (GUIDE.md §4.2)
    plan: '主体：刷座（横放的圆角矩形）和竖直的手柄（一个物体）；辅助：下面的四束刷毛（竖线，中间两束长）',
    weights: { [P]: 0.58, [S]: 0.42 },
    draw(g) {
      // the bristles hang from the block's lower centre line
      const { h } = g, y = 14 - h;
      return [
        line(g.seg(12, 2 + h, 12, 9), { n: 'handle', role: P }),
        ...[[6, 20], [10, 22 - h], [14, 22 - h], [18, 20]].map(([x, yb], i) => line(g.seg(x, y, x, yb), { n: `b${i}`, role: S, part: 'bristles' })),
        shell(g.box(2, 9, 20, 5, 2), { n: 'block', role: P })
      ];
    },
    // Scrubbing: the brush works side to side, its bristles dragging behind; each bristle swings
    // about its own top, so its end stays on the block.
    fx: [{ t: 'keys', on: 'all', x: [1.3, -1.3, 0], ms: 640 }, ...[6, 10, 14, 18].map((x, i) => ({ t: 'keys', on: [`b${i}`], o: [x, 13], r: [5, -5, 0], ms: 640 }))]
  },
  'broom-sparkles': {
    label: '智能清理',
    key: 'live',
    ends: 'out',
    plan: '主体：扫帚头（梯形，与扫帚相同）；辅助：斜靠的长柄和左上方的一颗闪光（线框的四角星，与闪光同形，缩小到粗字重下中间仍留得住）；细节：扫帚头上的捆扎线',
    weights: { [P]: 0.45, [S]: 0.42, [D]: 0.13 },
    draw(g) {
      const { h } = g, Q = tilt(30, 5.6, -0.68), K = 1.1, T = ([x, y]) => Q([12 + (x - 12) * K, 12 + (y - 12) * K]), band = 15;
      const head2 = inset([[9, 10.5], [15, 10.5], [18.5, 21.5], [5.5, 21.5]], h / K);
      const L = [xOn(head2[0], head2[3], band), band], R = [xOn(head2[1], head2[2], band), band];
      return [
        line(g.pl([[12, 3.6 + h], [12, 10.5 + h / K]].map(T)), { n: 'handle', role: S }),
        shell(g.polygon(head2.map(T), [0.8, 0.8, 1, 1]), { n: 'head', role: P }),
        line(g.pl([L, R].map(T)), { n: 'band', role: D, on: 'head', ends: 'in' }),
        shell(sparkleShell(g, 6, 6, 5, 0.42), { n: 'big', role: S })
      ];
    },
    light: ['band', 'big'],
    // Cleaned up: the broom sweeps to and fro about the hand at the top of its handle, and the
    // sparkle twinkles.
    fx: [
      { t: 'keys', on: ['handle', 'head', 'band'], o: [21, 5], r: [8, -6, 3, 0], ms: 640 },
      { t: 'keys', on: ['big'], o: [6, 6], s: [0.5, 1.15, 1], ms: 520 }
    ]
  },
  'map-pin-house': {
    label: '家庭地址', key: 'portrait',
    plan: '主体：定位针（与位置相同）；细节：针里的一座小房子（线框：尖顶和墙身一个闭合形，与首页同样的画法，不带屋檐）',
    weights: { [P]: 0.74, [D]: 0.26 },
    draw(g) {
      // the house by its outer edge: walls x 8..16 on whole pixels, a 45° roof; at heavy weights it
      // gets a little smaller, so it keeps clear of the pin
      const k = 1 - Math.max(0, g.s - 2) * 0.1, at = ([x, y]) => [12 + (x - 12) * k, 10.5 + (y - 10.5) * k];
      const pts = inset([[12, 5.75], [16, 9.75], [16, 14], [8, 14], [8, 9.75]].map(at), g.h);
      return [shell(pin(g), { n: 'pin', role: P }), shell(g.polygon(pts, [0.9, 0.5, 1.25 - g.h * 0.5, 1.25 - g.h * 0.5, 0.5]), { n: 'house', role: D, on: 'pin' })];
    },
    light: ['house'],
    // Home located: the pin hops and lands.
    fx: { t: 'bounce', on: 'all', o: [12, 23], amp: 0.6 }
  }
};
Object.assign(H, MORE);

// Salon and beauty (美业): the tools a salon's service tabs show.
const BEAUTY = {
  'hair-dryer': {
    nudge: [0, 1],
    label: '吹风机', key: 'square',
    plan: '主体：机头（左边的圆和向右伸出的长风筒，一个闭合形）；辅助：从圆的下方伸下来的握把（稍偏向风筒一侧）。风筒要长，短了读作钥匙。机头在上偏重，整体下移 1',
    weights: { [P]: 0.72, [S]: 0.28 },
    light: [], // one object (GUIDE.md §4.2)
    draw(g) {
      // The head: a circle with the barrel running right from it; the two meet in sharp inner
      // corners. The handle's sides end on the circle's centre line at every weight.
      const { h } = g, cx = 8, cy = 9, r = 6 - h, yt = 5 + h, yb = 13 - h, xr = 22 - h, c = 1.75 - h, hb = 23 - h;
      const xAt = (y) => cx + Math.sqrt(r * r - (y - cy) ** 2), yAt = (x) => cy + Math.sqrt(r * r - (x - cx) ** 2);
      const head = `M${n(xAt(yt))} ${n(yt)}H${n(xr - c)}A${n(c)} ${n(c)} 0 0 1 ${n(xr)} ${n(yt + c)}V${n(yb - c)}A${n(c)} ${n(c)} 0 0 1 ${n(xr - c)} ${n(yb)}H${n(xAt(yb))}A${n(r)} ${n(r)} 0 1 1 ${n(xAt(yt))} ${n(yt)}Z`;
      const x0 = 5 + h, x1 = 11 - h, hc = 2.25 - h;
      return [
        line(`M${n(x0)} ${n(yAt(x0))}V${n(hb - hc)}A${n(hc)} ${n(hc)} 0 0 0 ${n(x0 + hc)} ${n(hb)}H${n(x1 - hc)}A${n(hc)} ${n(hc)} 0 0 0 ${n(x1)} ${n(hb - hc)}V${n(yAt(x1))}`, { n: 'handle', role: S, only: 'outline' }),
        shell(g.rr(x0, cy, x1 - x0, hb - cy, [0, 0, hc, hc]), { n: 'handle', role: S, only: 'fill' }),
        shell(head, { n: 'head', role: P })
      ];
    },
    // 吹风: the dryer runs and hums in the hand
    fx: { t: 'shake', on: 'all', x: 0.5, ms: 560 }
  },
  comb: {
    label: '梳子', key: 'square', fit: 'x',
    light: [], // one object (GUIDE.md §4.2)
    plan: '主体：梳齿（五根竖线，两端的齿接着梳背的两侧）；辅助：梳背（横放的圆角长条，下面两个角是直角）',
    weights: { [P]: 0.6, [S]: 0.4 },
    draw(g) {
      // the end teeth run on down the back's sides; the three between sit 5 apart
      const { h } = g, y0 = 4, y1 = 11, yb = 20 - h;
      return [
        shell(g.box(2, y0, 20, y1 - y0, [2.5, 2.5, 0, 0]), { n: 'back', role: S }),
        line([2 + h, 7, 12, 17, 22 - h].map((x) => g.seg(x, y1 - h, x, yb)).join(''), { n: 'teeth', role: P })
      ];
    },
    // 梳头: the comb is drawn along its length and back
    fx: { t: 'keys', on: 'all', x: [1.5, -1.5, 0], ms: 640 }
  }
};
Object.assign(H, BEAUTY);

// Security and privacy: the keypad lock on a front door.
Object.assign(H, {
  'smart-lock': {
    nudge: [-1, 0],
    label: '智能门锁', key: 'portrait',
    plan: '主体：竖放的锁面板；辅助：从圆形锁座向左伸出的把手（压在面板左边上，切开面板）；细节：面板上部 2×2 的按键。按键只能是小圆点，墨量约占半成；面板偏右，整体左移 1',
    weights: { [P]: 0.68, [S]: 0.26, [D]: 0.06 },
    draw(g, ctx) {
      // filled, the clear band round the handle is wider than the stroke: the keys move up and
      // the handle sits a little higher with a smaller rose, so a stroke of ink stays between the
      // band and the keys and the band stays clear of the plate's lower corner
      const { h } = g, d = Math.max(0, g.s - 2), fill = ctx?.variant === 'fill', r = 0.75;
      const ky = fill ? [5, 8] : [6, 9], y = fill ? 15.5 : 16, R = fill ? 2 - d * 0.25 : 2.5 - d * 0.5;
      const keys = [[12, ky[0]], [15, ky[0]], [12, ky[1]], [15, ky[1]]];
      return [
        shell(g.box(7, 1, 13, 22, 4.25), { n: 'plate', role: P }),
        ...keys.map(([x, yy], i) => solid(g.circ(x + (x < 13.5 ? d * 0.25 : -d * 0.25), yy + d * 0.25, r), { n: `k${i}`, role: D, on: 'plate' })),
        line(g.seg(2 + h, y, 13.5, y), { n: 'lever', role: S, gap: true, part: 'handle' }),
        shell(g.ring(13.5, y, R), { n: 'rose', role: S, gap: true, part: 'handle' })
      ];
    },
    light: ['k0', 'k1', 'k2', 'k3'],
    // 开门: the code is keyed in, then the handle is pressed down and held a moment
    fx: [{ t: 'keys', on: ['k0'], a: [0.2, 1, 1, 1, 1], ms: 1000 }, { t: 'keys', on: ['k3'], a: [1, 0.2, 1, 1, 1], ms: 1000 }, { t: 'keys', on: ['k1'], a: [1, 1, 0.2, 1, 1], ms: 1000 }, { t: 'keys', on: ['lever'], o: [13.5, 16], r: [0, 0, 0, -20, -20], ms: 1000 }]
  }
});

export default H;
