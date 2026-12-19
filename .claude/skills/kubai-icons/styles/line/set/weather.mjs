// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// weather: icons of this catalogue category (catalog.mjs), drawn by the rules in GUIDE.md.
// To draw: clouds cloud-sun cloud-moon cloud-rain cloud-drizzle cloud-snow cloud-lightning cloud-fog cloud-hail droplet thermometer zap snowflake umbrella wind rainbow sunrise sunset tornado
import { n, P, S, D, cup, arch, heart, pin, cloud, cloudAt, CLOUD, hill, flagCloth, star, gear, speaker, shell, line, solid } from '../parts.mjs';
import { slash } from '../kit.mjs';
import { off } from '../variants.mjs';
import { tidied } from '../tidy.mjs';

// The cloud of the cloud icon (parts.mjs CLOUD, 22 × 15) is placed by its scale k, its middle cx
// and its base (outer edges; the stroke stays). Its level top lies STEP × k above its base, so
// the scales used here are whole numbers of units over STEP and that edge stays on the pixel grid.
const STEP = CLOUD.base - (CLOUD.C[1][1] - CLOUD.C[1][2]), CL_W = 22;
// The cloud over rain, snow, hail and fog: x 2.6..21.4, its base at 14, so the marks below get
// 16.5..23 and keep 2.5 from its base.
const K = 9 / STEP, BASE = 14;
const smallCloud = (g) => cloudAt(g, K, 12, BASE);
// The same cloud in front of a sun or a moon: smaller, lower left, its crown under the left edge.
const FRONT = { k: 8 / STEP, base: 21 };
FRONT.cx = 1 + (CL_W / 2) * FRONT.k;
const frontCloud = (g) => cloudAt(g, FRONT.k, FRONT.cx, FRONT.base);
// The sun behind that cloud (cloud-sun), above its lower right end: its centre.
const SUN = [14.9, 9.1];
// The moon behind that cloud (cloud-moon): its scale and the centre of its outer circle.
const MOON = { k: 0.7, c: [15.65, 8.35] };

// The sun's rays (icons.mjs sun): short strokes from 7.85 to 10.75 round a core of 5.1, at every 45°.
const rays = (g, cx, cy, r0, r1, angles) => angles.map((a) => { const c = Math.cos((a * Math.PI) / 180), s0 = Math.sin((a * Math.PI) / 180); return g.span(cx + r0 * c, cy + r0 * s0, cx + r1 * c, cy + r1 * s0); }).join('');

// The moon of the moon icon (icons.mjs), scaled by k about (12, 12) and moved by (dx, dy).
function crescent(g, k = 1, dx = 0, dy = 0) {
  const { h } = g, R = 10.5 * k - h, T = ([x, y]) => [12 + (x - 12) * k + dx, 12 + (y - 12) * k + dy];
  const c = T([12.45, 11.55]), b = T([19.19, 4.81]), rb = 8.36 * k;
  const ddx = b[0] - c[0], ddy = b[1] - c[1], Dd = Math.hypot(ddx, ddy), a = (R * R - rb * rb + Dd * Dd) / (2 * Dd), hh = Math.sqrt(R * R - a * a);
  const mx = c[0] + (a * ddx) / Dd, my = c[1] + (a * ddy) / Dd, p1 = [mx + (hh * ddy) / Dd, my - (hh * ddx) / Dd], p2 = [mx - (hh * ddy) / Dd, my + (hh * ddx) / Dd];
  const p = (q) => `${n(q[0])} ${n(q[1])}`;
  return `M${p(p1)}A${n(R)} ${n(R)} 0 1 0 ${p(p2)}A${n(rb)} ${n(rb)} 0 0 1 ${p(p1)}Z`;
}

// A lightning bolt by its centre-line corners: top tip, left tip, inner, bottom tip, right tip,
// inner. The two cross edges are level, on whole pixels.
const bolt = (g, pts) => g.polygon(pts, [1, 1, 0, 1, 1, 0]);
// The tips are drawn out past the key shape by what their rounding takes back. Past the regular
// weight the bolt shrinks a little about its middle, so its round tips stay inside the canvas.
const ZAP = [[13.86, 0.05], [1.6, 14], [11, 14], [10.14, 23.95], [22.4, 10], [13, 10]];
const zapAt = (g) => { const k = 1 - Math.max(0, g.h - 1) * 0.1; return ZAP.map(([x, y]) => [12 + (x - 12) * k, 12 + (y - 12) * k]); };

// Marks under the small cloud, in 16.5..23.
// The round caps stay inside y0..y1.
const rainLine = (g, x, y0, y1, lean = 1) => g.seg(x + lean, y0 + g.h, x - lean, y1 - g.h);
// Rain falls: each mark slips down and fades, then comes back in from above.
const fall = (names, d = 1.5) => ({ t: 'keys', on: names.map((k) => [k]), by: true, stagger: 90, y: [d, -d * 0.7, 0], a: [0, 0, 1] });

// A small solid four-point star (the small star of sparkles).
const twinkle = (g, cx, cy, R, k = 0.42) => g.polygon(Array.from({ length: 8 }, (_, i) => {
  const a = ((-90 + i * 45) * Math.PI) / 180, r = i % 2 ? R * k : R;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
}), Array.from({ length: 8 }, (_, i) => (i % 2 ? 0.2 : 0.35)));
// The two points where circles (centre lines) c1 r1 and c2 r2 cross.
const meet = ([x1, y1], r1, [x2, y2], r2) => {
  const dx = x2 - x1, dy = y2 - y1, Dd = Math.hypot(dx, dy), a = (r1 * r1 - r2 * r2 + Dd * Dd) / (2 * Dd), hh = Math.sqrt(Math.max(r1 * r1 - a * a, 0));
  const mx = x1 + (a * dx) / Dd, my = y1 + (a * dy) / Dd;
  return [[mx + (hh * dy) / Dd, my - (hh * dx) / Dd], [mx - (hh * dy) / Dd, my + (hh * dx) / Dd]];
};
const angleOf = ([cx, cy], [x, y]) => (Math.atan2(y - cy, x - cx) * 180) / Math.PI;
// The cloud of the showers (cloud-sun-rain, cloud-moon-rain): two thirds of the cloud at the left,
// its base at 17, the rain below it and the sun or moon behind its lower right end.
const SHOWER = { k: 7 / STEP, base: 17 };
SHOWER.cx = 1 + (CL_W / 2) * SHOWER.k;
const showerCloud = (g) => cloudAt(g, SHOWER.k, SHOWER.cx, SHOWER.base);
const showerRain = (g) => [-4, 0, 4].map((d) => SHOWER.cx + d).map((x, i) => line(rainLine(g, x, 18.5, 23, 0.6), { n: `r${i}`, role: S }));

// The thermometer of thermometer-sun and thermometer-snowflake, its tube centred on x (tube 3
// wide each side, bulb of 6, as thermometer).
function thermo(g, x) {
  const { h, s } = g, x0 = x - 2, x1 = x + 2, cy = 17, R = 6 - h, top = 1 + h, rt = 2;
  const yj = cy - Math.sqrt(R * R - 4);
  const body = `M${x0} ${n(yj)}V${n(top + rt)}A${rt} ${rt} 0 0 1 ${x1} ${n(top + rt)}V${n(yj)}A${n(R)} ${n(R)} 0 1 1 ${x0} ${n(yj)}Z`;
  return [shell(body, { n: 'tube', role: P }), solid(g.dot(x, cy, 1.1 - (s - 2) * 0.6), { n: 'mercury', role: D, on: 'tube' })];
}
// The drop of droplet: a circle (outer radius R round cx, cy) and the lines tangent to it from
// the tip at ty (outer).
function dropAt(g, cx, cy, R, ty) {
  const { h } = g, r = R - h, t = ty + h * 1.3, b = Math.acos(r / (cy - t));
  const Pt = (a) => `${n(cx + r * Math.cos(a))} ${n(cy + r * Math.sin(a))}`;
  return `M${n(cx)} ${n(t)}L${Pt(-Math.PI / 2 + b)}A${n(r)} ${n(r)} 0 1 1 ${Pt(-Math.PI / 2 - b)}Z`;
}
// The cloud that holds a mark (cloud-backup, as cloud-check): a little smaller with a larger
// crown, still 22 wide, on the base at 20.
const HOLD = { k: 20 / 21 };
HOLD.crown = CL_W * (1 - HOLD.k); HOLD.cx = 12 + HOLD.crown / 2;
// The two outer circles of that cloud at scale k, middle cx and base: [x, y, R] of the crown and
// of the right end.
const lobes = (k, cx, base) => CLOUD.C.map(([x, y, R]) => [cx + (x - 12) * k, base + (y - CLOUD.base) * k, R * k]);
const W = {
  clouds: {
    label: '阴天', key: 'landscape', fit: 'x',
    plan: '主体：前面的云（同云图标，缩小到约 0.86，左下）；辅助：后面的云（缩小到约 0.67，右上，被前面的云挡住下半；线性里画成开口的线，两端离前面的云一个间隙）',
    weights: { [P]: 0.68, [S]: 0.32 },
    draw(g) {
      // outlined, the back cloud is an open line: it ends in round caps a clear space from the
      // front cloud's crown on the left and from its right end on the right
      const kb = 7 / STEP, xb = 23 - (CL_W / 2) * kb, xf = 1 + (CL_W / 2) * K, far = g.g + g.h + 0.1;
      const [bc, be] = lobes(kb, xb, 12), [fc, fe] = lobes(K, xf, 21);
      const from = meet(bc, bc[2] - g.h, fc, fc[2] + far).sort((p, q) => p[0] - q[0])[0], to = meet(be, be[2] - g.h, fe, fe[2] + far).sort((p, q) => q[0] - p[0])[0];
      return [
        line(cloudAt(g, kb, xb, 12, { open: [angleOf(bc, from), angleOf(be, to)] }), { n: 'back', role: S, only: 'outline' }),
        shell(cloudAt(g, kb, xb, 12), { n: 'back', role: S, only: 'fill' }),
        shell(cloudAt(g, K, xf, 21), { n: 'front', role: P, occ: true })
      ];
    },
    // 阴天: the two clouds drift past each other
    fx: [{ t: 'keys', on: ['back'], x: [-0.9, 0.3] }, { t: 'keys', on: ['front'], x: [0.9, -0.3] }]
  },
  'cloud-sun': {
    nudge: [0, -1],
    label: '天气', key: 'live',
    plan: '主体：云（同云图标，缩小到约 0.76，在左下，大圆在左，挡住太阳）；辅助：太阳（右上，在云右端的矮肩后面；线性里日轮画成开口的圆弧，两端离云一个间隙，加四道露出来的光芒）。云在下方分量重，整体上移 1（保持整像素）',
    allow: { keyline: '云在左下分量重，整体上移 1；太阳的光芒已到画布上边，上边离参考线 1' },
    weights: { [P]: 0.66, [S]: 0.34 },
    draw(g) {
      // outlined, the sun's disc is an open arc that ends in round caps a clear space from the cloud
      return [
        line(g.arc(...SUN, 4 - g.h, 200, 390), { n: 'core', role: S, only: 'outline' }),
        shell(g.ring(...SUN, 4), { n: 'core', role: S, only: 'fill' }),
        line(rays(g, ...SUN, 5.5, 8.1, [225, 270, 315, 360]), { n: 'rays', role: S }),
        shell(frontCloud(g), { n: 'cloud', role: P, occ: true })
      ];
    },
    light: ['core', 'rays'],
    fx: [{ t: 'rotate', on: ['rays'], deg: 45, o: SUN }, { t: 'keys', on: ['cloud'], x: [0.9, -0.5] }]
  },
  'cloud-moon': {
    nudge: [0, -1],
    label: '夜间多云', key: 'live',
    plan: '主体：云（同天气的云，在左下）；辅助：新月（同月亮图标，缩小到 0.7，在右上，左下角被云挡住）。整体上移 1，同天气',
    allow: { keyline: '同天气：整体上移 1，月亮已到画布上边，上边离参考线 1' },
    weights: { [P]: 0.62, [S]: 0.38 },
    draw(g) {
      return [
        shell(crescent(g, MOON.k, MOON.c[0] - 12 - 0.45 * MOON.k, MOON.c[1] - 12 + 0.45 * MOON.k), { n: 'moon', role: S }),
        shell(frontCloud(g), { n: 'cloud', role: P, occ: true })
      ];
    },
    light: ['moon'],
    fx: [{ t: 'wiggle', on: ['moon'], o: MOON.c, deg: 12, hz: 2.2 }, { t: 'keys', on: ['cloud'], x: [0.9, -0.5] }]
  },
  'cloud-rain': {
    label: '下雨', key: 'portrait', fit: 'y',
    allow: { optical: '云是主体，在上方分量重；云下留出雨线的位置，按整体轮廓定位' },
    plan: '主体：云（同云图标，缩小到约 0.86，在上方）；辅助：三道斜的雨线，在云宽的正中',
    weights: { [P]: 0.68, [S]: 0.32 },
    draw(g) {
      return [
        shell(smallCloud(g), { n: 'cloud', role: P }),
        ...[7.5, 12, 16.5].map((x, i) => line(rainLine(g, x, 16.5, 23), { n: `r${i}`, role: S }))
      ];
    },
    fx: fall(['r0', 'r1', 'r2'])
  },
  'cloud-drizzle': {
    allow: { optical: '云是主体，下方的雨点很轻，按云的位置定位' },
    label: '小雨', key: 'portrait', fit: 'y',
    plan: '主体：云（同下雨）；辅助：三道短雨线，高低错开',
    weights: { [P]: 0.78, [S]: 0.22 },
    draw(g) {
      return [
        shell(smallCloud(g), { n: 'cloud', role: P }),
        line(rainLine(g, 7, 16.5, 20.25, 0.6), { n: 'r0', role: S }),
        line(rainLine(g, 12, 19.25, 23, 0.6), { n: 'r1', role: S }),
        line(rainLine(g, 17, 16.5, 20.25, 0.6), { n: 'r2', role: S })
      ];
    },
    fx: fall(['r0', 'r1', 'r2'], 1.2)
  },
  'cloud-snow': {
    allow: { optical: '云是主体，下方的雪点很轻，按云的位置定位' },
    label: '下雪', key: 'portrait', fit: 'y',
    plan: '主体：云（同下雨）；辅助：三片雪（实心圆点，太小画不出线框，随字重略缩以保持间距）',
    weights: { [P]: 0.76, [S]: 0.24 },
    draw(g) {
      const k = 1 - (g.s - 2) * 0.3;
      return [
        shell(smallCloud(g), { n: 'cloud', role: P }),
        ...[[7.5, 20 - g.dr * k], [16.5, 20 - g.dr * k], [12, 23 - g.dr * k]].map(([x, y], i) => solid(g.dot(x, y, k), { n: `f${i}`, role: S }))
      ];
    },
    // 下雪: the flakes drift down and sideways, one after another
    fx: { t: 'keys', on: [['f0'], ['f2'], ['f1']], by: true, stagger: 110, x: [0.8, -0.6], y: [0.7, 0.3] }
  },
  'cloud-lightning': {
    label: '雷电', key: 'portrait', fit: 'y',
    allow: { size: '云下只有一道闪电，下半部只占一条窄缝', optical: '云是主体，在上方分量重；闪电是细线，按整体轮廓定位' },
    plan: '主体：云（同下雨）；辅助：闪电（折线，从云里穿出，切开云的底边；缩小后的闪电轮廓内部会合上，所以画成线），伸到 23',
    weights: { [P]: 0.58, [S]: 0.42 },
    draw(g, ctx) {
      // a zigzag line: an outlined bolt this small closes up. Filled, the bolt starts at the
      // cloud's base (its first stroke shortened along the same slope): a clear band ending
      // inside the cloud leaves a thin rim at every weight, so it bites a round notch out of the
      // base instead
      const top = ctx?.variant === 'fill' ? [12.23, BASE] : [15.5, 10.5];
      return [shell(smallCloud(g), { n: 'cloud', role: P }), line(g.pl([top, [8.5, 18], [15.5, 18], [10.5, 23 - g.h]]), { n: 'bolt', role: S, gap: true })];
    },
    light: ['bolt'],
    fx: { t: 'keys', on: ['bolt'], a: [0.15, 1, 0.15, 1], s: [1.06], o: [12, 16], ms: 520 }
  },
  'cloud-fog': {
    label: '雾', key: 'portrait', fit: 'y',
    plan: '主体：云（同下雨）；辅助：两道雾线（水平，错开）',
    weights: { [P]: 0.62, [S]: 0.38 },
    draw(g) {
      return [
        shell(smallCloud(g), { n: 'cloud', role: P }),
        line(g.span(3, 18, 17, 18), { n: 'f0', role: S }),
        line(g.span(7, 23 - g.h, 21, 23 - g.h), { n: 'f1', role: S })
      ];
    },
    fx: [{ t: 'keys', on: ['f0'], x: [1.2, -0.4] }, { t: 'keys', on: ['f1'], x: [-1.2, 0.4] }]
  },
  'cloud-hail': {
    label: '冰雹', key: 'portrait', fit: 'y',
    plan: '主体：云（同下雨）；辅助：两颗冰雹（圆环，和雪的实心点区分）',
    weights: { [P]: 0.66, [S]: 0.34 },
    draw(g) {
      return [
        shell(smallCloud(g), { n: 'cloud', role: P }),
        shell(g.ring(8, 20, 3), { n: 'h0', role: S }),
        shell(g.ring(16, 20, 3), { n: 'h1', role: S })
      ];
    },
    // 冰雹: the stones hit the ground and bounce
    fx: { t: 'keys', on: [['h0'], ['h1']], by: true, stagger: 120, y: [0.8, -1.4, 0.3] }
  },
  droplet: {
    label: '水滴', key: 'portrait', fit: 'y',
    plan: '主体：水滴（底部一个圆和两条到顶尖的切线）',
    allow: { optical: '水滴撑满竖向参考线，分量在下方的圆上，没有余地再上移' },
    weights: { [P]: 1 },
    draw(g) {
      // the pin turned upside down: a circle and the lines tangent to it from the tip at the top
      const { h } = g, cx = 12, cy = 14.5, r = 8.5 - h, ty = 1 + h * 1.3, b = Math.acos(r / (cy - ty));
      const Pt = (a) => `${n(cx + r * Math.cos(a))} ${n(cy + r * Math.sin(a))}`;
      return [shell(`M${cx} ${n(ty)}L${Pt(-Math.PI / 2 + b)}A${n(r)} ${n(r)} 0 1 1 ${Pt(-Math.PI / 2 - b)}Z`, { n: 'drop', role: P })];
    },
    // 水滴: the drop lands, squashes and springs back
    fx: { t: 'keys', on: 'all', o: [12, 23], sy: [0.84, 1.06], sx: [1.1, 0.97], ms: 360 }
  },
  thermometer: {
    label: '温度计', key: 'portrait', fit: 'y',
    plan: '主体：温度计（细管和底部的圆泡连成一个轮廓）；细节：圆泡里的水银（实心点，随字重缩小以保持间距）。细管内宽只有 2，画不下水银柱',
    weights: { [P]: 0.9, [D]: 0.1 },
    allow: { size: '温度计本身细长：圆泡宽 12，细管宽 6' },
    draw(g) {
      // tube x 9..15 (centre lines 10 and 14), bulb of 6 round (12, 17)
      const { h, s } = g, x0 = 10, x1 = 14, cx = 12, cy = 17, R = 6 - h, top = 1 + h, rt = (x1 - x0) / 2;
      const yj = cy - Math.sqrt(R * R - (cx - x0) ** 2);
      const body = `M${x0} ${n(yj)}V${n(top + rt)}A${n(rt)} ${n(rt)} 0 0 1 ${x1} ${n(top + rt)}V${n(yj)}A${n(R)} ${n(R)} 0 1 1 ${x0} ${n(yj)}Z`;
      return [
        shell(body, { n: 'tube', role: P }),
        solid(g.dot(cx, cy, 1.1 - (s - 2) * 0.6), { n: 'mercury', role: D, on: 'tube' })
      ];
    },
    // 升温: the mercury swells and settles
    fx: { t: 'keys', on: ['mercury'], o: [12, 17], s: [1.45, 1.3], ms: 420 }
  },
  zap: {
    label: '闪电', key: 'portrait', fit: 'y',
    plan: '主体：闪电（一个折线闭合形，两个尖角圆角 1，内角为直角）',
    weights: { [P]: 1 },
    draw(g) { return [shell(bolt(g, zapAt(g)), { n: 'bolt', role: P })]; },
    // 闪电: the bolt flashes twice
    fx: { t: 'keys', on: 'all', a: [0.15, 1, 0.15, 1], s: [1.05], o: [12, 12], ms: 520 }
  },
  snowflake: {
    label: '雪花', key: 'circle',
    plan: '主体：三条交叉的直线（六个枝）；辅助：枝头的六个小 V 形分叉',
    weights: { [P]: 0.54, [S]: 0.46 },
    draw(g) {
      const { h } = g, arms = [], tips = [], R = 10.75, at = 6.1, L = 2.5;
      for (let i = 0; i < 3; i++) {
        const a = ((90 + i * 60) * Math.PI) / 180, c = Math.cos(a), s0 = Math.sin(a);
        arms.push(g.span(12 - R * c, 12 - R * s0, 12 + R * c, 12 + R * s0));
      }
      for (let i = 0; i < 6; i++) {
        const a = ((90 + i * 60) * Math.PI) / 180, u = [Math.cos(a), Math.sin(a)], v = [-u[1], u[0]], m = [12 + at * u[0], 12 + at * u[1]];
        tips.push(g.pl([[m[0] + L * (u[0] + v[0]) * Math.SQRT1_2, m[1] + L * (u[1] + v[1]) * Math.SQRT1_2], m, [m[0] + L * (u[0] - v[0]) * Math.SQRT1_2, m[1] + L * (u[1] - v[1]) * Math.SQRT1_2]]));
      }
      return [line(arms.join(''), { n: 'arms', role: P }), line(tips.join(''), { n: 'tips', role: S })];
    },
    light: [],
    // 雪花: a sixth of a turn, landing on itself
    fx: { t: 'rotate', on: 'all', deg: 60 },
    allow: { keyline: '六个枝的雪花，竖直方向撑满直径 21.5，斜枝的左右只到约 19' }
  },
  umbrella: {
    nudge: [0, 1],
    label: '雨伞', key: 'square',
    light: [],
    plan: '主体：伞面（半圆，底边平直）；辅助：伞柄（竖线和弯钩）。伞面重，整体下移 1（保持整像素）',
    weights: { [P]: 0.72, [S]: 0.28 },
    draw(g) {
      const { h } = g, y = 13, R = 10 - h, hr = 2.25, hy = 23 - h - hr;
      return [
        shell(`M${n(12 - R)} ${y}A${n(R)} ${n(R)} 0 0 1 ${n(12 + R)} ${y}Z`, { n: 'canopy', role: P }),
        line(`M12 ${y}V${n(hy)}A${hr} ${hr} 0 0 1 ${n(12 - 2 * hr)} ${n(hy)}`, { n: 'handle', role: S })
      ];
    },
    // 撑伞: the canopy folds in and opens again, its path rewritten so the stroke keeps its width;
    // its flat edge stays where the handle meets it
    fx: { t: 'keys', on: ['canopy'], o: [12, 13], gx: [0.45, 1.05], ms: 420 }
  },
  wind: {
    label: '风', key: 'square',
    plan: '主体：三道风线（直线，末端卷成圆弧：上两道向上卷，下一道向下卷）',
    weights: { [P]: 1 },
    draw(g) {
      // the top curl stays short of the middle one's end, which turns back toward it
      const curl = (y, x1, r, up) => `M3 ${y}H${x1}` + (up ? g.arc(x1, y - r, r, 90, -180) : g.arc(x1, y + r, r, -90, 180)).replace(/^M[^A]+/, '');
      return [
        line(curl(7, 11 - (g.s - 2) * 0.5, 2, true), { n: 'w0', role: P }),
        line(curl(12, 18.25, 2.75, true), { n: 'w1', role: P }),
        line(curl(17, 15, 2, false), { n: 'w2', role: P })
      ];
    },
    fx: { t: 'keys', on: [['w0'], ['w1'], ['w2']], by: true, stagger: 80, x: [1.3, -0.4] }
  },
  rainbow: {
    label: '彩虹', key: 'landscape', fit: 'x',
    light: [],
    plan: '主体：三道同心半圆弧（间距随线宽变，粗字重下仍留 1.25）',
    weights: { [P]: 1 },
    allow: { size: '彩虹是半圆，高只有宽的一半' },
    draw(g) {
      const { h, s } = g, cy = 17, sp = s + (s <= 2 ? 1.5 : 1.25), r0 = 11 - h;
      return [r0, r0 - sp, r0 - 2 * sp].map((r, i) => line(g.arc(12, cy, r, 180, 360), { n: `a${i}`, role: P }));
    },
    fx: { t: 'draw', on: ['a0', 'a1', 'a2'], stagger: 110 }
  },
  sunrise: {
    anchor: 'base',
    label: '日出', key: 'live',
    plan: '主体：半个太阳（同太阳图标的日轮）和向上的箭头；辅助：四道光芒和地平线',
    weights: { [P]: 0.5, [S]: 0.5 },
    draw(g) {
      const { h } = g, cy = 18, L = 3.75, top = 1 + h, end = 9.9;
      return [
        line(g.span(1, 23 - h, 23, 23 - h), { n: 'horizon', role: S }),
        line(g.arc(12, cy, 5.1 - h, 180, 360), { n: 'sun', role: P }),
        line(rays(g, 12, cy, 7.85, 10.75, [180, 225, 315, 360]), { n: 'rays', role: S }),
        line(g.seg(12, top, 12, end) + g.pl([[12 - L, top + L], [12, top], [12 + L, top + L]]), { n: 'arrow', role: P })
      ];
    },
    area: (g) => [{ n: 'sun', d: `M${n(12 - 5.1 + g.h)} 18A${n(5.1 - g.h)} ${n(5.1 - g.h)} 0 0 1 ${n(12 + 5.1 - g.h)} 18Z` }],
    light: ['rays'],
    fx: [{ t: 'keys', on: ['sun', 'rays'], y: [-1.2, 0.2], ms: 300 }, { t: 'keys', on: ['arrow'], y: [-0.9, 0.25], ms: 300 }]
  },
  sunset: {
    anchor: 'base',
    label: '日落', key: 'live',
    plan: '主体：半个太阳（同日出）和向下的箭头；辅助：四道光芒和地平线',
    weights: { [P]: 0.5, [S]: 0.5 },
    draw(g) {
      const { h } = g, cy = 18, L = 3.75, top = 1 + h, end = 9.9;
      return [
        line(g.span(1, 23 - h, 23, 23 - h), { n: 'horizon', role: S }),
        line(g.arc(12, cy, 5.1 - h, 180, 360), { n: 'sun', role: P }),
        line(rays(g, 12, cy, 7.85, 10.75, [180, 225, 315, 360]), { n: 'rays', role: S }),
        line(g.seg(12, top, 12, end) + g.pl([[12 - L, end - L], [12, end], [12 + L, end - L]]), { n: 'arrow', role: P })
      ];
    },
    area: (g) => [{ n: 'sun', d: `M${n(12 - 5.1 + g.h)} 18A${n(5.1 - g.h)} ${n(5.1 - g.h)} 0 0 1 ${n(12 + 5.1 - g.h)} 18Z` }],
    light: ['rays'],
    fx: [{ t: 'keys', on: ['sun', 'rays'], y: [1.1], ms: 300 }, { t: 'keys', on: ['arrow'], y: [1.2], ms: 300 }]
  },
  tornado: {
    nudge: [0, 1],
    label: '龙卷风', key: 'square',
    plan: '主体：五道横线，从上到下变短并左右错开，组成漏斗。行距 4 和 5（保持整像素），上宽下窄，整体下移 1',
    weights: { [P]: 1 },
    draw(g) {
      const ys = [4, 8, 13, 18, 23 - g.h];
      return [[2, 22], [4, 18.5], [7, 20], [7, 16.5], [9.5, 14.5]].map(([a, b], i) => line(g.span(a, ys[i], b, ys[i]), { n: `l${i}`, role: P }));
    },
    // 龙卷风: the funnel sways, each layer a little after the one above
    fx: { t: 'keys', on: [['l0'], ['l1'], ['l2'], ['l3'], ['l4']], by: true, stagger: 50, x: [1.1, -1, 0.3] }
  },
  'sun-dim': {
    label: '低亮度', key: 'circle',
    plan: '主体：日轮（同晴）；辅助：八个圆点代替光芒（实心，太小画不出线框），落在圆的参考线上',
    weights: { [P]: 0.5, [S]: 0.5 },
    draw(g) {
      const r = g.dr * 0.85, R = 10.75 - r;
      return [
        shell(g.ring(12, 12, 5.1), { n: 'core', role: P }),
        ...Array.from({ length: 8 }, (_, i) => { const a = (i * 45 * Math.PI) / 180; return solid(g.circ(12 + R * Math.cos(a), 12 + R * Math.sin(a), r), { n: `d${i}`, role: S, vc: i }); })
      ];
    },
    // 调亮: the dots light up one after another round the sun
    fx: { t: 'variable', on: ['d6', 'd7', 'd0', 'd1', 'd2', 'd3', 'd4', 'd5'], mode: 'cumulative', step: 70 }
  },
  'sun-moon': {
    label: '日夜', key: 'circle',
    plan: '主体：中间的新月（同月亮图标，缩小到 0.5，外圆居中在日轮的位置）；辅助：八道光芒（同晴）',
    weights: { [P]: 0.58, [S]: 0.42 },
    draw(g) {
      const k = 0.5;
      return [
        shell(crescent(g, k, -0.45 * k, 0.45 * k), { n: 'moon', role: P }),
        line(rays(g, 12, 12, 7.85, 10.75, [0, 45, 90, 135, 180, 225, 270, 315]), { n: 'rays', role: S })
      ];
    },
    // 切换日夜: the rays turn while the moon rocks
    fx: [{ t: 'rotate', on: ['rays'], deg: 45 }, { t: 'wiggle', on: ['moon'], o: [12, 12], deg: 14, hz: 2.2 }]
  },
  'moon-star': {
    label: '星月', key: 'circle',
    plan: '主体：新月（同月亮图标，向左下移，让星星和月亮一起居中）；辅助：月亮缺口里的四角星（实心，同智能生成的小星）',
    weights: { [P]: 0.86, [S]: 0.14 },
    draw(g) {
      return [
        shell(crescent(g, 1, -0.5, 0.45), { n: 'moon', role: P }),
        solid(twinkle(g, 18.4, 5.6, 4), { n: 'star', role: S })
      ];
    },
    // 星月: the star twinkles
    fx: [{ t: 'keys', on: ['star'], o: [18.4, 5.6], s: [1.3, 0.6], ms: 380 }, { t: 'wiggle', on: ['moon'], o: [12, 12], deg: 6, hz: 2 }]
  },
  eclipse: {
    label: '日食', key: 'circle',
    ends: 'in',
    plan: '主体：日轮（圆环）；细节：挡住日轮的月亮边缘（圆弧，从右上切进日轮，两端与圆环垂直相交）',
    weights: { [P]: 0.78, [D]: 0.22 },
    draw(g) {
      const R = 10.75 - g.h, c = [20.9, 3.1], rho = 8.05, [p1, p2] = meet([12, 12], R, c, rho);
      const a = [angleOf(c, p1), angleOf(c, p2)].map((v) => (v < 0 ? v + 360 : v)).sort((u, v) => u - v);
      return [
        shell(g.ring(12, 12, 10.75), { n: 'sun', role: P }),
        line(g.arc(c[0], c[1], rho, a[0], a[1]), { n: 'moon', role: D, on: 'sun' })
      ];
    },
    // 日食: the moon's edge slides round the sun and back
    fx: { t: 'keys', on: ['moon'], o: [12, 12], r: [-30, 6], ms: 560 }
  },
  haze: {
    label: '霾', key: 'live', fit: 'x',
    plan: '主体：太阳（日轮和上半圈的五道光芒）；辅助：两道雾线（同雾，左右错开）',
    weights: { [P]: 0.5, [S]: 0.5 },
    draw(g) {
      return [
        shell(g.ring(12, 9.5, 4), { n: 'core', role: P }),
        line(rays(g, 12, 9.5, 5.75, 8.25, [180, 225, 270, 315, 360]), { n: 'rays', role: P }),
        line(g.span(1, 17, 16, 17), { n: 'f0', role: S }),
        line(g.span(8, 21, 23, 21), { n: 'f1', role: S })
      ];
    },
    light: ['f0', 'f1'],
    // 霾: the haze drifts across the sun
    fx: [{ t: 'keys', on: ['f0'], x: [1.2, -0.4] }, { t: 'keys', on: ['f1'], x: [-1.2, 0.4] }]
  },
  'sun-horizon': {
    anchor: 'base',
    label: '地平线', key: 'live', fit: 'x',
    plan: '主体：半个太阳（同日出的日轮）；辅助：五道光芒和地平线（同日出，没有箭头）',
    weights: { [P]: 0.3, [S]: 0.7 },
    draw(g) {
      const { h } = g, cy = 17;
      return [
        line(g.span(1, 21, 23, 21), { n: 'horizon', role: S }),
        line(g.arc(12, cy, 5.1 - h, 180, 360), { n: 'sun', role: P }),
        line(rays(g, 12, cy, 7.85, 10.75, [180, 225, 270, 315, 360]), { n: 'rays', role: S })
      ];
    },
    area: (g) => [{ n: 'sun', d: `M${n(12 - 5.1 + g.h)} 17A${n(5.1 - g.h)} ${n(5.1 - g.h)} 0 0 1 ${n(12 + 5.1 - g.h)} 17Z` }],
    light: ['rays'],
    // 地平线: the sun rises a little and the rays turn out
    fx: [{ t: 'keys', on: ['sun'], y: [-1, 0.2], ms: 320 }, { t: 'keys', on: ['rays'], o: [12, 17], y: [-1, 0.2], s: [1.06, 1], ms: 320 }]
  },
  'cloud-sun-rain': {
    label: '阵雨', key: 'live',
    allow: { optical: '云和雨在左侧，右上的太阳只露出一段圆弧和几道光芒，很轻；左右都已到画布边，按整体轮廓定位' },
    plan: '主体：云（同云图标，缩小到约 0.67，在左侧）；辅助：太阳（右上，被云的右端挡住一部分；线性里日轮画成开口的圆弧，加五道光芒）和云下正中的三道短雨线',
    weights: { [P]: 0.54, [S]: 0.46 },
    draw(g) {
      // outlined, the sun's disc is an open arc that ends in round caps a clear space from the
      // cloud; past the regular weight the disc grows a little, so what shows of it keeps its body
      const [cx, cy, R, r0, r1] = [15.5, 8.5, 3.3 + 0.6 * Math.max(0, g.s - 2), 4.9, 7.5];
      return [
        line(g.arc(cx, cy, R - g.h, 230, 380), { n: 'core', role: S, only: 'outline' }),
        shell(g.ring(cx, cy, R), { n: 'core', role: S, only: 'fill' }),
        line(rays(g, cx, cy, r0, r1, [225, 270, 315, 360, 405]), { n: 'rays', role: S }),
        shell(showerCloud(g), { n: 'cloud', role: P, occ: true }),
        ...showerRain(g)
      ];
    },
    light: ['core', 'rays'],
    fx: [{ t: 'rotate', on: ['rays'], deg: 45, o: [15.5, 8.5] }, fall(['r0', 'r1', 'r2'], 1.2)]
  },
  'cloud-moon-rain': {
    label: '夜间阵雨', key: 'live',
    plan: '主体：云（同阵雨）；辅助：新月（同月亮图标，缩小到 0.57，右上，左下角被云挡住）和三道雨线',
    weights: { [P]: 0.44, [S]: 0.56 },
    draw(g) {
      // the moon's outer circle round (17, 7)
      const k = 0.57;
      return [
        shell(crescent(g, k, 17 - 12 - 0.45 * k, 7 - 12 + 0.45 * k), { n: 'moon', role: S }),
        shell(showerCloud(g), { n: 'cloud', role: P, occ: true }),
        ...showerRain(g)
      ];
    },
    light: ['moon'],
    fx: [{ t: 'wiggle', on: ['moon'], o: [17, 7], deg: 12, hz: 2.2 }, fall(['r0', 'r1', 'r2'], 1.2)]
  },
  'cloud-rain-wind': {
    label: '风雨', key: 'portrait', fit: 'y',
    plan: '主体：云（同下雨）；辅助：三道斜得更厉害的雨线（被风吹斜）',
    weights: { [P]: 0.66, [S]: 0.34 },
    draw(g) {
      return [
        shell(smallCloud(g), { n: 'cloud', role: P }),
        ...[7, 12, 17].map((x, i) => line(rainLine(g, x, 16.5, 23, 1.8), { n: `r${i}`, role: S }))
      ];
    },
    // 风雨: the rain is blown sideways as it falls
    fx: { t: 'keys', on: [['r0'], ['r1'], ['r2']], by: true, stagger: 80, x: [-1.2, 0.3], y: [1, 0], a: [0, 1] }
  },
  'cloud-rain-heavy': {
    label: '大雨', key: 'portrait', fit: 'y',
    plan: '主体：云（同下雨）；辅助：四道雨线（比下雨多一道，排得更密）',
    weights: { [P]: 0.6, [S]: 0.4 },
    draw(g) {
      return [
        shell(smallCloud(g), { n: 'cloud', role: P }),
        ...[5.55, 9.85, 14.15, 18.45].map((x, i) => line(rainLine(g, x, 16.5, 23), { n: `r${i}`, role: S }))
      ];
    },
    fx: fall(['r0', 'r1', 'r2', 'r3'])
  },
  'cloud-sleet': {
    label: '雨夹雪', key: 'portrait', fit: 'y',
    plan: '主体：云（同下雨）；辅助：两道短雨线（同小雨）和中间一片雪（实心点，同下雪）',
    weights: { [P]: 0.76, [S]: 0.24 },
    draw(g) {
      const k = 1 - (g.s - 2) * 0.3;
      return [
        shell(smallCloud(g), { n: 'cloud', role: P }),
        line(rainLine(g, 7, 16.5, 20.25, 0.6), { n: 'r0', role: S }),
        solid(g.dot(12, 23 - g.dr * k, k), { n: 'f0', role: S }),
        line(rainLine(g, 17, 16.5, 20.25, 0.6), { n: 'r1', role: S })
      ];
    },
    fx: { t: 'keys', on: [['r0'], ['f0'], ['r1']], by: true, stagger: 90, y: [1.2, -0.8, 0], a: [0, 0, 1] },
    allow: { optical: '云是主体，下方的雨点很轻，按云的位置定位' }
  },
  'cloud-lightning-rain': {
    label: '雷阵雨', key: 'portrait', fit: 'y',
    plan: '主体：云（同雷电）；辅助：闪电（同雷电）和两侧的两道短雨线',
    weights: { [P]: 0.5, [S]: 0.5 },
    draw(g, ctx) {
      const top = ctx?.variant === 'fill' ? [12.23, BASE] : [15.5, 10.5];
      return [
        shell(smallCloud(g), { n: 'cloud', role: P }),
        line(g.pl([top, [8.5, 18], [15.5, 18], [10.5, 23 - g.h]]), { n: 'bolt', role: S, gap: true }),
        line(rainLine(g, 4.5, 16.5, 21.5, 0.7), { n: 'r0', role: S }),
        line(rainLine(g, 19.5, 16.5, 21.5, 0.7), { n: 'r1', role: S })
      ];
    },
    light: ['bolt', 'r0', 'r1'],
    fx: [{ t: 'keys', on: ['bolt'], a: [0.15, 1, 0.15, 1], s: [1.06], o: [12, 16], ms: 520 }, fall(['r0', 'r1'], 1.2)]
  },
  'wind-snow': {
    label: '暴风雪', key: 'square',
    plan: '主体：两道风线（同风，末端卷成圆弧：上一道向上卷，下一道向下卷）；辅助：右下的三片雪（实心点，同下雪）',
    weights: { [P]: 0.72, [S]: 0.28 },
    draw(g) {
      const k = 1 - (g.s - 2) * 0.3, r = g.dr * k;
      return [
        line(`M3 9H14.5` + g.arc(14.5, 6, 3, 90, -180).replace(/^M[^A]+/, ''), { n: 'w0', role: P }),
        line(`M3 15H9` + g.arc(9, 17.25, 2.25, -90, 180).replace(/^M[^A]+/, ''), { n: 'w1', role: P }),
        ...[[22 - r, 11.5], [22 - r, 17], [15.5, 22 - r]].map(([x, y], i) => solid(g.dot(x, y, k), { n: `f${i}`, role: S }))
      ];
    },
    // 暴风雪: the wind pushes and the snow is blown along
    fx: [{ t: 'keys', on: [['w0'], ['w1']], by: true, stagger: 80, x: [1.3, -0.4] }, { t: 'keys', on: [['f0'], ['f1'], ['f2']], by: true, stagger: 90, x: [1, -0.3], y: [0.6, 0] }]
  },
  hurricane: {
    label: '台风', key: 'square',
    allow: { size: '台风是两条细弧绕着风眼，凸包是斜放的' },
    plan: '主体：两条旋臂（圆弧，从风眼两侧伸出，绕成中心对称的漩涡）；辅助：风眼（圆环）',
    weights: { [P]: 0.66, [S]: 0.34 },
    draw(g) {
      const R = 9.25, rc = 5 - g.h, a = 12 + rc - R, b = 12 - rc + R;
      return [
        shell(g.ring(12, 12, 5), { n: 'eye', role: S }),
        line(g.arc(a, 12, R, -116, 0), { n: 'arm0', role: P }),
        line(g.arc(b, 12, R, 64, 180), { n: 'arm1', role: P })
      ];
    },
    light: [],
    // 台风: the storm turns half a turn, landing on itself
    fx: { t: 'rotate', on: 'all', deg: -180, dip: 0.15 }
  },
  'thermometer-sun': {
    label: '高温', key: 'live',
    plan: '主体：温度计（同温度计，移到右侧）；辅助：太阳（左侧，被温度计挡住右半边，只画左半圆弧和四道光芒）；细节：水银（实心点）',
    weights: { [P]: 0.66, [S]: 0.28, [D]: 0.06 },
    draw(g) {
      return [
        line(g.arc(9.25, 10, 4 - g.h, 90, 270), { n: 'sun', role: S }),
        line(rays(g, 9.25, 10, 5.75, 8.25, [135, 180, 225, 270]), { n: 'rays', role: S }),
        ...thermo(g, 17)
      ];
    },
    area: (g) => [{ n: 'sun', d: `M9.25 ${n(10 + 4 - g.h)}A${n(4 - g.h)} ${n(4 - g.h)} 0 0 1 9.25 ${n(10 - 4 + g.h)}Z` }],
    light: ['sun', 'rays', 'mercury'],
    allow: { optical: '温度计是主体，放在右侧；左侧的太阳只露出半边，很轻，按温度计和太阳的整体轮廓定位' },
    // 高温: the mercury swells while the sun's rays turn
    fx: [{ t: 'keys', on: ['mercury'], o: [17, 17], s: [1.45, 1.3], ms: 420 }, { t: 'keys', on: ['rays'], o: [9.25, 10], s: [1.08, 1], ms: 420 }]
  },
  'thermometer-snowflake': {
    label: '低温', key: 'live',
    plan: '主体：温度计（同高温）；辅助：左侧的小雪花（三条交叉的直线和竖枝两端的小 V 形）；细节：水银（实心点）',
    weights: { [P]: 0.53, [S]: 0.41, [D]: 0.06 },
    draw(g) {
      const cx = 6, cy = 8, R = 5.4, arms = [];
      for (let i = 0; i < 3; i++) {
        const a = ((90 + i * 60) * Math.PI) / 180, c = Math.cos(a), s0 = Math.sin(a);
        arms.push(g.span(cx - R * c, cy - R * s0, cx + R * c, cy + R * s0));
      }
      const v = (y, d) => g.pl([[cx - 1.5, y + d * 1.5], [cx, y], [cx + 1.5, y + d * 1.5]]);
      return [
        line(arms.join(''), { n: 'flake', role: S }),
        line(v(cy - 2.9, -1) + v(cy + 2.9, 1), { n: 'tips', role: S }),
        ...thermo(g, 17)
      ];
    },
    light: ['flake', 'tips', 'mercury'],
    // 低温: the mercury shrinks back into the bulb
    fx: [{ t: 'keys', on: ['mercury'], o: [17, 17], s: [0.6, 0.75], ms: 420 }, { t: 'rotate', on: ['flake', 'tips'], deg: 60, o: [6, 8] }],
    allow: { optical: '温度计是主体，放在右侧；左侧的雪花是几条细线，很轻，按温度计和雪花的整体轮廓定位', poke: '雪花的枝和尖端作为一个整体旋转，彼此的位置不变；粗字重下尖端贴着枝，转动后的采样差异被当成了穿出' }
  },
  droplets: {
    label: '湿度', key: 'live',
    plan: '主体：大水滴（同水滴，右下）；辅助：小水滴（左上，约一半大）',
    weights: { [P]: 0.74, [S]: 0.26 },
    draw(g) {
      return [
        shell(dropAt(g, 4.75, 8.25, 3.75, 1), { n: 'small', role: S }),
        shell(dropAt(g, 16, 16, 7, 3.5), { n: 'big', role: P })
      ];
    },
    light: [],
    // 湿度: the drops land one after the other
    fx: { t: 'keys', on: [['small'], ['big']], by: true, stagger: 120, y: [-1.2, 0.3], ms: 360 }
  },
  snowman: {
    anchor: 'base',
    label: '雪人', key: 'portrait', fit: 'y',
    plan: '主体：雪人（头和身体两个圆连成一个轮廓）；细节：身体上的两颗纽扣（实心点）',
    weights: { [P]: 0.92, [D]: 0.08 },
    draw(g) {
      const { h } = g, hc = [12, 6.25], hr = 5.25 - h, bc = [12, 15], br = 8 - h, [p1, p2] = meet(hc, hr, bc, br);
      const [L, R] = p1[0] < p2[0] ? [p1, p2] : [p2, p1], P2 = (q) => `${n(q[0])} ${n(q[1])}`;
      const k = 0.7 - (g.s - 2) * 0.4;
      return [
        shell(`M${P2(L)}A${n(hr)} ${n(hr)} 0 1 1 ${P2(R)}A${n(br)} ${n(br)} 0 1 1 ${P2(L)}Z`, { n: 'body', role: P }),
        solid(g.dot(12, 13.5, k), { n: 'b0', role: D, on: 'body' }),
        solid(g.dot(12, 17.5, k), { n: 'b1', role: D, on: 'body' })
      ];
    },
    // 雪人: the snowman wobbles on its base
    fx: { t: 'wiggle', on: 'all', o: [12, 23], deg: 6, hz: 2 }
  }
};

Object.assign(W, {
  'cloud-backup': {
    label: '云备份', key: 'landscape', fit: 'x',
    plan: '主体：云（同已同步到云端的云：略缩小、左边的大圆加大，仍宽 22）；细节：大圆中间向上的箭头（收在云里，不穿出底边，与上传区分；面性里箭头头部是实心的，不留夹角）',
    weights: { [P]: 0.8, [D]: 0.2 },
    draw(g, ctx) {
      // the arrow stands in the middle of the crown and shrinks with the weight about its middle,
      // keeping clear of the cloud's outline
      const k = 1 - 0.6 * Math.max(g.s - 2, 0), L = 2.5, x = 9, m = 11.875;
      const Pt = ([px, py]) => [x + (px - x) * k, m + (py - m) * k], tip = Pt([x, 9.25]), a = Pt([x - L, 9.25 + L]), b = Pt([x + L, 9.25 + L]), foot = Pt([x, 14.5]);
      return [
        shell(cloudAt(g, HOLD.k, HOLD.cx, 20, { crown: HOLD.crown }), { n: 'cloud', role: P }),
        line(g.seg(...foot, ...tip) + g.pl([a, tip, b]), { n: 'arrow', role: D, on: 'cloud', part: 'arrow' }),
        ...(ctx?.variant === 'fill' ? [solid(g.polygon([[a[0], a[1] + g.h], tip, [b[0], b[1] + g.h]]), { n: 'tip', role: D, on: 'cloud', part: 'arrow' })] : [])
      ];
    },
    // 备份: the arrow rises into the cloud and settles
    fx: { t: 'keys', on: ['arrow', 'tip'], y: [-1.2, 0.3], ms: 300 }
  },
  'sun-medium': {
    label: '中等日照', key: 'circle',
    plan: '主体：日轮（比晴大一点）；辅助：四道正向的光芒（同晴）和四个斜向的圆点（比低亮度小一点），亮度在晴和低亮度之间',
    weights: { [P]: 0.58, [S]: 0.42 },
    draw(g) {
      const r = g.dr * 0.75, R = 10.75 - r, L = [];
      for (let i = 0; i < 8; i++) {
        const a = i * 45, c = Math.cos((a * Math.PI) / 180), s0 = Math.sin((a * Math.PI) / 180);
        L.push(i % 2 ? solid(g.circ(12 + R * c, 12 + R * s0, r), { n: `d${i}`, role: S, vc: i }) : line(g.span(12 + 7.85 * c, 12 + 7.85 * s0, 12 + 10.75 * c, 12 + 10.75 * s0), { n: `d${i}`, role: S, vc: i }));
      }
      return [shell(g.ring(12, 12, 5.4), { n: 'core', role: P }), ...L];
    },
    // 调亮: the rays and dots light up one after another round the sun
    fx: { t: 'variable', on: ['d6', 'd7', 'd0', 'd1', 'd2', 'd3', 'd4', 'd5'], mode: 'cumulative', step: 70 }
  }
});

// Variants made by rule (kit.mjs), of the icons above.
const base = (k) => ({ ...W[k], name: k });
const SLASH_SLIVER = { sliver: '斜线的间隙以 45° 切过外形，切口两侧是斜角，与线性变体的斜线一致；不是夹出来的碎块' };
Object.assign(W, {
  'droplet-off': off({ ...slash(base('droplet'), { label: '无水' }), allow: SLASH_SLIVER }, 'droplet', { t: 'keys', on: ['drop'], o: [12, 23], s: [0.86], ms: 240 }),
  'umbrella-off': off({ ...slash(base('umbrella'), { label: '无需雨伞' }), allow: { ...SLASH_SLIVER, keyline: '斜线按方框画；伞面重，伞本身整体下移 1，同雨伞' } }, 'umbrella', { t: 'keys', on: ['canopy'], o: [12, 3], sx: [0.55], ms: 260 }),
  'zap-off': off({ ...slash(base('zap'), { label: '断电' }), allow: SLASH_SLIVER }, 'zap', { t: 'keys', on: ['bolt'], a: [0.3], ms: 240 })
});

export default tidied(W);
