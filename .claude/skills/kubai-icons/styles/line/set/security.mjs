// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// security: icons of this catalogue category (catalog.mjs), drawn by the rules in GUIDE.md.
// To draw: shield shield-check key key-round password lock-keyhole fingerprint scan-face cctv radar siren badge-verified detective
import { n, P, S, D, cup, arch, heart, pin, cloud, hill, flagCloth, star, gear, speaker, shell, line, solid, geo } from '../parts.mjs';
import { slash, enclose } from '../kit.mjs';
import { off, offFill } from '../variants.mjs';
import { corner, notch, MARK_FX, xform } from './communication.mjs';
import { tidy, tidied } from '../tidy.mjs';
import { flatten } from '../ends.mjs';
import INTERFACE from './interface.mjs';
import HOME from './home.mjs';
import NATURE from './nature.mjs';

const R2 = Math.SQRT1_2;
const pt = (q) => `${n(q[0])} ${n(q[1])}`;

// Shield (shield, shield-check): a flat top with round corners, straight sides down to ys, then
// two arcs, each tangent to its side, meeting at the tip. Outer edges: x 3..21, y 1..23.
const SH = { x0: 3, x1: 21, y0: 1, c: 4.25, ys: 12, yb: 23 };
export function shieldPath(g) {
  const { h } = g, x0 = SH.x0 + h, x1 = SH.x1 - h, y0 = SH.y0 + h, c = SH.c - h, ys = SH.ys, yt = SH.yb - h;
  const dx = 12 - x0, dy = yt - ys, R = n((dx * dx + dy * dy) / (2 * dx));
  return `M${n(x0)} ${n(y0 + c)}A${n(c)} ${n(c)} 0 0 1 ${n(x0 + c)} ${n(y0)}H${n(x1 - c)}A${n(c)} ${n(c)} 0 0 1 ${n(x1)} ${n(y0 + c)}V${ys}A${R} ${R} 0 0 1 12 ${n(yt)}A${R} ${R} 0 0 1 ${n(x0)} ${ys}Z`;
}

// A key laid at 45°: a round bow, a shaft and two teeth at right angles to it, a little back from
// its tip (key, key-round). o is the bow centre, R its outer radius, dir the shaft direction,
// side the side the teeth stand on, len the shaft length from the bow centre, teeth their places.
function keyParts(g, { o, R, dir, side, len, teeth, t = 2.25 }) {
  const r = R - g.h, a = [dir[0] * R2, dir[1] * R2], b = [side[0] * R2, side[1] * R2];
  const at = (u, v = 0) => [o[0] + a[0] * u + b[0] * v, o[1] + a[1] * u + b[1] * v];
  return { bow: g.ring(o[0], o[1], R), shaft: g.pl([at(r), at(len)]) + teeth.map((u) => g.pl([at(u), at(u, t)])).join('') };
}

// Corner brackets of a scan frame on the square key shape, arms reaching to `arm`.
// The scan line of scan-face, scan-eye and scan-user: wider than the frame and parted from what
// it passes by a clear band, so it reads as passing in front (GUIDE.md §5.1); hidden at rest.
const beam = (g) => line(g.span(1, 12, 23, 12), { n: 'beam', role: S, gap: true, ghost: true });
function brackets(g, arm = 8) {
  const { h } = g, c = 5 - h, e = 2 + h, f = 22 - h;
  return [
    `M${e} ${arm}V${n(e + c)}A${n(c)} ${n(c)} 0 0 1 ${n(e + c)} ${e}H${arm}`,
    `M${24 - arm} ${e}H${n(f - c)}A${n(c)} ${n(c)} 0 0 1 ${f} ${n(e + c)}V${arm}`,
    `M${f} ${24 - arm}V${n(f - c)}A${n(c)} ${n(c)} 0 0 1 ${n(f - c)} ${f}H${24 - arm}`,
    `M${arm} ${f}H${n(e + c)}A${n(c)} ${n(c)} 0 0 1 ${e} ${n(f - c)}V${24 - arm}`
  ].join('');
}

// A shield with a sign inside (shield-check's layout): the shield is secondary, the sign primary
// and sits on it. The sign shrinks a little with the weight about (12, 11.5), as shield-check's.
const signK = (g) => 1 - 0.4 * (g.s - 2);
const shieldWith = (label, plan, weights, sign, fx, o = {}) => ({
  label, key: 'portrait', plan: `主体：${plan}；辅助：盾牌（与防护同一外形）`, weights,
  draw: (g, ctx) => [shell(shieldPath(g), { n: 'shield', role: S }), ...sign(g, signK(g), ctx).map((l) => ({ ...l, role: P, on: 'shield' }))],
  fx, ...o
});
const SHIELD = { label: '防护', key: 'portrait', draw: (g) => [shell(shieldPath(g), { n: 'shield', role: P })] };

// Filled, the bar of a ban sign is ink across the round hole, not a knock-out of the shield.
const banOn = (icon) => ({ ...icon, draw: (g, ctx) => icon.draw(g, ctx).map((l) => (l.n === 'bar' && ctx?.variant === 'fill' ? { ...l, on: undefined } : l)) });
// A copy of icons.mjs's lock, the base of its variants here.
const lockHole = (g) => line(g.seg(12, 13.6 + (g.s - 1.75) * 1.2, 12, 17.4 - (g.s - 1.75) * 0.9), { n: 'hole', role: D, on: 'body' });
const LOCK = {
  label: '锁定', key: 'portrait', anchor: 'base',
  draw: (g) => [line(arch(7 + g.h, 17 - g.h, 1 + g.h, 8 + g.h), { n: 'shackle', role: S }), shell(g.box(3, 8, 18, 15, 4.25), { n: 'body', role: P }), lockHole(g)]
};
// The lock without its keyhole: drawn small (enclose) or crossed by a slash, it has no room for one.
const LOCK_PLAIN = { ...LOCK, draw: (g) => LOCK.draw(g).slice(0, 2) };
// A small person (icons.mjs's user) for passkey.
const USER = {
  label: '用户', key: 'square', allow: { keyline: '人的肩宽 18，比方框窄；放宽会显得胖' },
  draw: (g) => [shell(g.ring(12, 7.1, 5.4), { n: 'head', role: P }), shell(g.box(3, 14, 18, 8, [7, 7, 2.75, 2.75]), { n: 'body', role: S })]
};
// A key drawn small about (x, y): the key icon at k, at the same stroke.
const keyMark = (k) => ({ draw: (g, x, y) => SET.key.draw(geo(g.s / k)).map((l) => line(xform(l.d, k, x, y))), reach: () => 5 });

const SET = {
  shield: {
    label: '防护', key: 'portrait',
    plan: '主体：盾牌（平顶圆角，两侧竖直，下部两段圆弧收成圆钝的尖）',
    weights: { [P]: 1 },
    draw(g) { return [shell(shieldPath(g), { n: 'shield', role: P })]; },
    // 防护: the shield braces against a hit and springs back
    fx: { t: 'keys', on: 'all', o: [12, 12], s: [0.88, 1.05], ms: 300 }
  },
  'shield-check': {
    label: '盾牌', key: 'portrait',
    plan: '主体：对勾（说明状态，墨少但层级最高）；辅助：盾牌（与防护同一外形）',
    weights: { [P]: 0.2, [S]: 0.8 },
    draw(g) {
      const k = 1 - 0.4 * (g.s - 2), Pt = ([x, y]) => [12 + (x - 12) * k, 11.5 + (y - 11.5) * k];
      return [shell(shieldPath(g), { n: 'shield', role: S }), line(g.pl([[8.4, 11.6], [10.9, 14.1], [15.6, 9.4]].map(Pt)), { n: 'check', role: P, on: 'shield' })];
    },
    fx: { t: 'draw', on: ['check'] }
  },
  key: {
    label: '钥匙', key: 'live',
    light: [], // one object (GUIDE.md §4.2)
    plan: '主体：圆形钥匙柄；辅助：45° 斜放的钥匙杆和两个齿（与杆垂直，离杆端留一段）。柄重杆轻',
    weights: { [P]: 0.62, [S]: 0.38 },
    draw(g) {
      const k = keyParts(g, { o: [8.4, 15.6], R: 6.4, dir: [1, -1], side: [1, 1], len: 18.85, teeth: [15.8, 12.6], t: 2.4 });
      return [shell(k.bow, { n: 'bow', role: P }), line(k.shaft, { n: 'shaft', role: S })];
    },
    // 钥匙: pushed into the lock and pulled back
    fx: { t: 'keys', on: 'all', x: [0.9, 0], y: [-0.9, 0], ms: 360 },
    allow: { keyline: '柄重杆轻，整体向右上移 0.5 让视觉居中，柄离左下边线多出 0.5', size: '钥匙斜放，杆是一条线，外框大而墨少' }
  },
  'key-round': {
    label: '密钥', key: 'live',
    light: [], // one object (GUIDE.md §4.2)
    plan: '主体：较大的圆形钥匙柄（在右上）；辅助：伸向左下的钥匙杆和两个齿；细节：柄上的挂孔（实心点）。柄重杆轻',
    weights: { [P]: 0.58, [S]: 0.32, [D]: 0.1 },
    draw(g) {
      const k = keyParts(g, { o: [15.1, 8.9], R: 6.9, dir: [-1, 1], side: [1, 1], len: 18.15, teeth: [15.2, 12], t: 2.4 });
      const q = 1 - (g.s - 2) * 0.5;
      return [
        shell(k.bow, { n: 'bow', role: P }),
        solid(g.dot(15.9, 8.1, q), { n: 'hole', role: D, on: 'bow' }),
        line(k.shaft, { n: 'shaft', role: S })
      ];
    },
    fx: { t: 'keys', on: 'all', x: [-0.8, 0], y: [0.8, 0], ms: 360 },
    allow: { keyline: '柄重杆轻，整体向左下移 0.5 让视觉居中，柄离右上边线多出 0.5', size: '钥匙斜放，杆是一条线，外框大而墨少' }
  },
  password: {
    label: '密码', key: 'landscape', fit: 'x',
    plan: '主体：输入框；细节：三个圆点（代替字符）和光标竖线。圆点比消息的点小，给光标留出位置',
    weights: { [P]: 0.78, [D]: 0.22 },
    draw(g, ctx) {
      const { s, h } = g, d = s - 2;
      let k = 0.7 - d * 0.4, x0 = 6.5 + Math.min(0, d) * 0.5, sp = 3.85 - d * 0.4, xc = 18 - Math.max(0, d) * 1.2;
      const rd = g.dr * k;
      if (ctx?.variant === 'fill' && Math.min(sp - 2 * rd, xc - h - x0 - 2 * sp - rd) < s) {
        // Fill: the dots and the caret (holes) keep one stroke apart. The row is laid out again
        // round the same middle, the dots a little smaller if the field is too short for it.
        const r = Math.min(rd, (22 - 6 * s - 0.5) / 6), x = (x0 - rd + xc + h) / 2 - (6 * r + 4 * s) / 2;
        k *= r / rd; sp = 2 * r + s; x0 = x + r; xc = x + 6 * r + 3 * s + h;
      }
      return [
        shell(g.box(1, 4, 22, 16, 4.25), { n: 'field', role: P }),
        ...[0, 1, 2].map((i) => solid(g.dot(x0 + i * sp, 12, k), { n: `d${i}`, role: D, on: 'field', vc: i })),
        line(g.seg(xc, 9 + d, xc, 15 - d), { n: 'caret', role: D, on: 'field' })
      ];
    },
    // 输入密码: the dots appear one by one
    fx: { t: 'variable', on: ['d0', 'd1', 'd2'], mode: 'cumulative', step: 140 }
  },
  'lock-keyhole': {
    anchor: 'base',
    label: '锁孔', key: 'portrait',
    plan: '主体：锁体（与锁定相同）；辅助：锁梁；细节：锁孔（实心圆点加一段竖槽）',
    weights: { [P]: 0.63, [S]: 0.27, [D]: 0.1 },
    draw(g) {
      const { h } = g, d = g.s - 2, by = 8, cy = 14.5 + d * 0.5;
      return [
        line(arch(7 + h, 17 - h, 1 + h, by + h), { n: 'shackle', role: S }),
        shell(g.box(3, by, 18, 15, 4.25), { n: 'body', role: P }),
        solid(g.dot(12, cy, 0.94 - d * 0.4), { n: 'hole', role: D, on: 'body', part: 'hole' }),
        line(g.seg(12, cy, 12, 17.5 - d), { n: 'slot', role: D, on: 'body', part: 'hole' })
      ];
    },
    // 上锁 (as lock): the shackle swings open on its right leg and snaps shut; the keyhole stays still
    fx: { t: 'keys', on: ['shackle'], o: [16, 9], r: [12, 0], ms: 300 },
    enter: { t: 'from', on: ['shackle'], o: [16, 9], r: 12, hz: 2.6, z: 0.8 },
    swap: { icon: 'lock-keyhole-open', act: true }
  },
  fingerprint: {
    label: '指纹', key: 'square',
    light: [], // one object (GUIDE.md §4.2)
    plan: '主体：外圈纹线（拱形）；辅助：中间纹线；细节：中心短纹。三道纹线同心，两脚长短不一',
    weights: { [P]: 0.5, [S]: 0.33, [D]: 0.17 },
    draw(g) {
      return [
        line(`M3 16.5V12A9 9 0 0 1 ${pt([12 + 9 * Math.cos(-1.08), 12 + 9 * Math.sin(-1.08)])}M${pt([12 + 9 * Math.cos(-0.62), 12 + 9 * Math.sin(-0.62)])}A9 9 0 0 1 21 12V18`, { n: 'outer', role: P }),
        line('M7 21V12A5 5 0 0 1 17 12V19', { n: 'middle', role: S }),
        line(g.seg(12, 12, 12, 21), { n: 'core', role: D })
      ];
    },
    // 识别指纹 (as Touch ID): the inner ridges are read in again from the core outward, while the
    // outer ridge stays, so the print never leaves the canvas
    fx: { t: 'draw', on: ['core', 'middle'], stagger: 200 }
  },
  'scan-face': {
    label: '人脸识别', key: 'square',
    plan: '主体：脸（两只眼睛和笑嘴，说明扫描的对象）；辅助：四角的取景框',
    weights: { [P]: 0.3, [S]: 0.7 },
    draw(g) {
      const k = 1 - (g.s - 2) * 0.2;
      return [
        line(brackets(g), { n: 'frame', role: S }),
        solid(g.dot(8.75, 9.25, k) + g.dot(15.25, 9.25, k), { n: 'eyes', role: P }),
        line(g.arc(12, 11, 4.75, 45, 135), { n: 'mouth', role: P }),
        beam(g)
      ];
    },
    light: ['eyes', 'mouth'],
    // 识别: the frame stays; the scan line runs up the face, wiping it, and back down (as scan-qr)
    fx: { t: 'scan', axis: 'y', on: ['beam', ['eyes', 'mouth']], y0: 4, y1: 20 }
  },
  cctv: {
    // the lens line marks off the front cap of the camera: in the fill variant it cuts the body
    ends: 'out',
    label: '监控摄像头', key: 'square',
    plan: '主体：机身（斜向下 20°）；辅助：墙上的底座和支臂；细节：镜头前沿一道线。机身在上、底座在左',
    weights: { [P]: 0.5, [S]: 0.38, [D]: 0.12 },
    draw(g, ctx) {
      const { h, s } = g, c = [13.7, 8], W = 16.5, H = 7.6, t = (20 * Math.PI) / 180, v = H / 2 - h;
      // fill: at heavy strokes the lens line moves back, so the front cap it cuts off has
      // straight sides at the cut instead of starting on the round of its corners
      const uL = ctx?.variant === 'fill' ? 4.4 - Math.max(0, s - 2) * 1.5 : 4.4;
      const at = (u, w) => [c[0] + u * Math.cos(t) - w * Math.sin(t), c[1] + u * Math.sin(t) + w * Math.cos(t)];
      // the arm meets the underside of the body at x = 12, so its upright stays on a whole pixel
      const J = at((12 - c[0] + v * Math.sin(t)) / Math.cos(t), v);
      return [
        shell(g.rot(c[0], c[1], W - s, H - s, 20, 2.5 - h), { n: 'body', role: P }),
        line(g.pl([at(uL, -v), at(uL, v)]), { n: 'lens', role: D, on: 'body' }),
        line(g.seg(3, 14, 3, 22 - h) + g.pl([[3, 19], [12, 19], J]), { n: 'mount', role: S })
      ];
    },
    // 监控: the camera pans and comes back
    fx: { t: 'wiggle', on: ['body', 'lens'], o: [12, 13], deg: 9, hz: 1.4 },
    allow: { size: '摄像头斜挂在墙上，左下角是支臂围出的空白' }
  },
  radar: {
    label: '雷达', key: 'circle',
    plan: '主体：外圈；辅助：内圈；细节：扫描线和中心点',
    weights: { [P]: 0.55, [S]: 0.3, [D]: 0.15 },
    draw(g, ctx) {
      const { h, s } = g, k = 1 - (g.s - 2) * 0.3, fill = ctx?.variant === 'fill';
      // Fill: the inner ring grows so the ink inside it stays one stroke wide round the centre
      // dot, and the sweep stops in the inner ring's groove (the outer band stays whole). Where
      // the sweep meets the groove the ink would end in a sharp wedge: an arc stroke round the
      // centre of a fillet (radius h, tangent to the sweep and the groove) clears the corner
      // outside the fillet, so the ink ends round.
      const ri = fill ? Math.max(6.5, g.dr * k + 2 * s) : 6.5, r = fill ? ri - h : 10.75 - h;
      const u = [R2, -R2], v = [R2, R2], at = ([a, b]) => [12 + a * u[0] + b * v[0], 12 + a * u[1] + b * v[1]];
      let sweep = g.seg(12, 12, 12 + r * R2, 12 - r * R2);
      if (fill) {
        const rin = ri - s, a = Math.sqrt((rin - h) ** 2 - s * s), q = (rin + h) / (rin - h);
        for (const side of [-1, 1]) sweep += `M${pt(at([a, 0]))}A${n(s)} ${n(s)} 0 0 ${side > 0 ? 1 : 0} ${pt(at([a * q, side * s * q]))}`;
      }
      return [
        shell(g.ring(12, 12, 10.75), { n: 'ring', role: P }),
        line(g.ring(12, 12, ri), { n: 'inner', role: S, on: 'ring' }),
        line(sweep, { n: 'sweep', role: D, on: 'ring' }),
        solid(g.dot(12, 12, k), { n: 'dot', role: D, on: 'ring' })
      ];
    },
    // 扫描: the sweep goes round once
    fx: { t: 'rotate', on: ['sweep'], deg: 360, o: [12, 12] }
  },
  siren: {
    anchor: 'base',
    label: '警报', key: 'square',
    plan: '主体：灯罩（拱形）；辅助：底座横线和三道光线；细节：灯罩里的竖线',
    weights: { [P]: 0.46, [S]: 0.46, [D]: 0.08 },
    draw(g) {
      const d = g.s - 2, ray = (a, r0, r1) => { const u = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)]; return g.span(12 + r0 * u[0], 14.5 + r0 * u[1], 12 + r1 * u[0], 14.5 + r1 * u[1]); };
      return [
        shell('M6 21V14.5A6 6 0 0 1 18 14.5V21Z', { n: 'dome', role: P }),
        line(g.seg(12, 13.5, 12, 17 - d), { n: 'glint', role: D, on: 'dome' }),
        line(g.span(2, 21, 22, 21), { n: 'base', role: S }),
        line(ray(-135, 8.5, 11.75), { n: 'r0', role: S, vc: 0 }),
        line(g.span(12, 2, 12, 6), { n: 'r1', role: S, vc: 1 }),
        line(ray(-45, 8.5, 11.75), { n: 'r2', role: S, vc: 2 })
      ];
    },
    light: ['glint', 'r0', 'r1', 'r2'],
    // 警报: the light flashes while hovered
    fx: { t: 'variable', on: ['r0', 'r1', 'r2'], mode: 'iterative', step: 120 }
  },
  'badge-verified': {
    label: '认证徽章', key: 'circle',
    plan: '主体：对勾；辅助：花边徽章（八个圆角尖，内角也倒圆）',
    weights: { [P]: 0.2, [S]: 0.8 },
    draw(g) {
      const { h } = g, Ro = 11.55 - h, Ri = 9 - h, pts = [];
      for (let i = 0; i < 16; i++) { const a = ((i * 22.5 - 90) * Math.PI) / 180, r = i % 2 ? Ri : Ro; pts.push([12 + r * Math.cos(a), 12 + r * Math.sin(a)]); }
      const k = 0.86 - 0.3 * (g.s - 2), Pt = ([x, y]) => [12 + (x - 12) * k, 12.2 + (y - 12.2) * k];
      return [
        shell(g.polygon(pts, pts.map((_, i) => (i % 2 ? 1.6 : 1.8))), { n: 'seal', role: S }),
        line(g.pl([[7.8, 12.31], [10.77, 15.28], [16.16, 9.34]].map(Pt)), { n: 'check', role: P, on: 'seal' })
      ];
    },
    // 认证: the seal turns an eighth of a turn (landing on itself) and the check is drawn
    fx: [{ t: 'rotate', on: ['seal'], deg: 45 }, { t: 'draw', on: ['check'] }]
  },
  detective: {
    label: '隐身侦探', key: 'landscape', fit: 'x',
    plan: '主体：礼帽（帽身和帽檐）；辅助：墨镜（两片实心镜片和一条直的鼻梁）。镜片画成实心：这一套里车轮都是圆环，实心镜片不会读成车轮。礼帽占六成，墨镜虽是实心但面积小，约占四成',
    weights: { [P]: 0.58, [S]: 0.42 },
    draw(g) {
      const { h } = g, top = 4 + h, ly = 16, lr = 4.5, by = 12;
      // a lens: flat on top, round below (dark glasses)
      const lens = (x) => `M${n(x - lr)} ${ly}H${n(x + lr)}A${lr} ${lr} 0 0 1 ${n(x - lr)} ${ly}Z`;
      return [
        shell(g.polygon([[5.5, by], [7.2, top], [16.8, top], [18.5, by]], [0.5, 2 - h * 0.5, 2 - h * 0.5, 0.5]), { n: 'crown', role: P }),
        line(g.span(1, by, 23, by), { n: 'brim', role: P }),
        solid(lens(6.5) + lens(17.5), { n: 'lenses', role: S }),
        line(g.seg(11, ly + h, 13, ly + h), { n: 'bridge', role: S })
      ];
    },
    // 侦探: tips the hat and puts it back
    fx: { t: 'keys', on: ['crown', 'brim'], o: [12, 12], y: [-1.5, 0.2], r: [-7, 0] }
  },
  'shield-plus': shieldWith('添加防护', '加号', { [P]: 0.2, [S]: 0.8 }, (g, k) => [line(g.seg(12, 11 - 3.9 * k, 12, 11 + 3.9 * k) + g.seg(12 - 3.9 * k, 11, 12 + 3.9 * k, 11), { n: 'plus' })], { t: 'rotate', on: ['plus'], deg: 90, o: [12, 11] }),
  'shield-minus': shieldWith('减少防护', '减号', { [P]: 0.12, [S]: 0.88 }, (g, k) => [line(g.seg(12 - 3.9 * k, 11, 12 + 3.9 * k, 11), { n: 'minus' })], { t: 'draw', on: ['minus'] }, { allow: { primary: '盾牌里的减号只有一笔，约占一成；层级仍是最高' } }),
  'shield-x': shieldWith('防护失败', '叉号', { [P]: 0.2, [S]: 0.8 }, (g, k) => [line(g.seg(12 - 2.85 * k, 11.5 - 2.85 * k, 12 + 2.85 * k, 11.5 + 2.85 * k) + g.seg(12 + 2.85 * k, 11.5 - 2.85 * k, 12 - 2.85 * k, 11.5 + 2.85 * k), { n: 'x' })], { t: 'rotate', on: ['x'], deg: 90, o: [12, 11.5] }),
  // 疑问: the question mark tilts on its dot, as if puzzled, and rights itself (as circle-help)
  'shield-question-mark': shieldWith('安全疑问', '问号（四分之三圆的钩和点，与帮助里的问号同形，缩小）', { [P]: 0.18, [S]: 0.82 }, (g) => {
    const k = 0.9 - (g.s - 2) * 0.3, cy = 16, rh = 2.2 - 0.5 * Math.max(0, g.s - 2), hy = 6 + g.h + rh, end = cy - g.dr * k - g.clear - g.h;
    return [line(g.arc(12, hy, rh, 195, 450) + (end > hy + rh ? `V${n(end)}` : ''), { n: 'hook' }), solid(g.dot(12, cy, k), { n: 'dot' })];
  }, { t: 'wiggle', on: ['hook', 'dot'], o: [12, 16], deg: 12, hz: 2.4 }, { allow: { sliver: '盾牌里放不下更大的钩：粗字重面性中，问号的钩里留下一小块，是字形本身的内角' } }),
  // 警告: the mark shakes, like every warning mark in the set
  'shield-alert': shieldWith('安全警告', '感叹号（竖和点）', { [P]: 0.14, [S]: 0.86 }, (g) => [line(g.span(12, 6, 12, 12), { n: 'bar' }), solid(g.dot(12, 15.25, 0.9 - (g.s - 2) * 0.3), { n: 'dot' })], { t: 'wiggle', on: ['bar', 'dot'], o: [12, 16], deg: 12, hz: 3 }, { allow: { primary: '盾牌里的感叹号只能这么大，约占一成半；层级仍是最高' } }),
  'shield-user': shieldWith('账户安全', '人像（头和肩，肩线两端接到盾牌两侧，像被盾牌裁切）', { [P]: 0.4, [S]: 0.6 }, (g, k, ctx) => {
    // the shoulders: an arc about (12, cy), from where it meets the shield's lower left arc (its
    // centre line, a circle about (x0 + R, 11.5)) over the top to the mirror point on the right
    const { h, s } = g, cy = 20.5, r = 6, x0 = SH.x0 + h, dx = 12 - x0, dy = SH.yb - h - SH.ys, R = (dx * dx + dy * dy) / (2 * dx);
    const f = (t) => Math.hypot(12 + r * Math.cos((t * Math.PI) / 180) - x0 - R, cy + r * Math.sin((t * Math.PI) / 180) - SH.ys) - R;
    let lo = 180, hi = 270;
    for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (f(m) > 0) lo = m; else hi = m; }
    const HR = 3 * Math.min(k, 1) + 0.25, hy = ctx?.variant === 'fill' ? Math.min(8.75, cy - r - h - s - HR) : 8.75;
    return [shell(g.ring(12, hy, HR), { n: 'head' }), line(g.arc(12, cy, r, lo, 540 - lo), { n: 'body', ends: 'out' })];
  }, { t: 'bounce', on: ['head'], o: [12, 12], amp: 0.8 }, { allow: { sliver: '面性中肩膀切出盾牌的两侧，与外形相交处是切口的锐角，不是碎块（与头像相同）' } }),
  'shield-lock': shieldWith('安全锁', '锁（锁体和锁梁）', { [P]: 0.29, [S]: 0.71 }, (g, k, ctx) => {
    // fill: at heavy weights the shackle's legs widen and the shackle rises, so the ink inside the
    // shackle stays a stroke wide; the body narrows a little to keep clear of the shield's sides
    const { h } = g, fill = ctx?.variant === 'fill', w = fill ? Math.max(2, g.s) : 2, top = 5 + h + Math.max(0, g.s - 2) * (fill ? -2 : 0.5);
    return [line(arch(12 - w, 12 + w, top + 1, 11 + h), { n: 'shackle' }), shell(g.box(8 + Math.max(0, g.s - 2) * 0.8, 11, 8 - Math.max(0, g.s - 2) * 1.6, 6, 1.75), { n: 'body' })];
  }, { t: 'keys', on: ['shackle'], o: [14, 11], r: [20, 0], ms: 300 }),
  'shield-search': shieldWith('安全扫描', '放大镜', { [P]: 0.3, [S]: 0.7 }, (g, k) => {
    const c = [11.5, 9.75], R = 3.3 * k + 0.25, e = R * Math.SQRT1_2, end = 11.75 + 3.3 * k;
    return [shell(g.ring(...c, R), { n: 'lens' }), line(g.seg(c[0] + e - g.h * 0.3, c[1] + e - g.h * 0.3, end, end - 1.75), { n: 'handle' })];
  }, { t: 'orbit', on: ['lens', 'handle'], R: 0.8 }),
  'lock-keyhole-open': {
    anchor: 'base',
    label: '锁孔已解锁', key: 'portrait',
    plan: '同锁孔，锁梁右脚抬起离开锁体（与解锁相同）',
    weights: { [P]: 0.64, [S]: 0.26, [D]: 0.1 },
    draw(g, ctx) {
      const { h } = g, x0 = 7 + h, x1 = 17 - h, r = (x1 - x0) / 2, top = 1 + h;
      return [
        line(`M${n(x0)} ${n(8 + h)}V${n(top + r)}A${n(r)} ${n(r)} 0 0 1 ${n(x1)} ${n(top + r)}`, { n: 'shackle-open', role: S }),
        ...SET['lock-keyhole'].draw(g, ctx).filter((l) => l.n !== 'shackle')
      ];
    },
    fx: { t: 'keys', on: ['shackle-open'], o: [8, 9], gy: [0.8, 1.08], ms: 300 },
    enter: { t: 'from', on: ['shackle-open'], o: [8, 9], gy: 0.7, hz: 2.2, z: 0.42 },
    swap: { icon: 'lock-keyhole', act: true }
  },
  vault: {
    label: '保险箱', key: 'square',
    plan: '主体：箱体（方形）；辅助：下面两只脚；细节：箱门上的转盘（圆环）',
    weights: { [P]: 0.7, [S]: 0.05, [D]: 0.25 },
    draw(g, ctx) {
      const { h } = g, fill = ctx?.variant === 'fill', dial = g.ring(12, 11, 5 - Math.max(0, g.s - 2) * 0.5), box = g.box(2, 2, 20, 18, 4.25);
      // the feet start on the box's bottom edge, on its centre line where the corner curves
      let y = 0;
      for (const P of flatten(box)) for (let k = 1; k < P.length; k++) {
        const [a, b] = [P[k - 1], P[k]];
        if (a[0] !== b[0] && (a[0] - 6) * (b[0] - 6) <= 0) y = Math.max(y, a[1] + ((b[1] - a[1]) * (6 - a[0])) / (b[0] - a[0]));
      }
      return [
        line(g.seg(6, y, 6, 22 - h) + g.seg(18, y, 18, 22 - h), { n: 'feet', role: S, part: 'safe' }),
        shell(box, { n: 'box', role: P }),
        shell(dial, { n: 'dial', role: D, on: 'box' }),
        // the door that swings open on the left edge, hidden at rest; the box stays. In the fill a
        // solid door with a clear band round it and its own dial hole
        shell(g.box(2, 2, 20, 18, 4.25), { n: 'door', role: P, ghost: true, part: 'safe', ...(fill ? { occ: true } : {}) }),
        ...(fill ? [shell(dial, { n: 'doorDial', role: D, on: 'door', ghost: true })] : [])
      ];
    },
    // 开保险箱: the door swings open on its left hinge and shuts, narrowing toward the hinge with
    // the stroke at its width (GUIDE.md §5.1); the dial goes with it
    fx: [
      { t: 'keys', on: ['door', 'doorDial'], o: [3, 11], gx: [0.3, 0.3, 1.03], a: [1] },
      { t: 'keys', on: ['dial'], o: [3, 11], gx: [0.3, 0.3, 1.03] }
    ]
  },
  'brick-wall': {
    label: '防火墙', key: 'square',
    ends: 'out', // the joints split the wall into bricks
    plan: '主体：墙（方形）；细节：两道横缝和错开的竖缝（把墙分成砖块）',
    weights: { [P]: 0.48, [D]: 0.52 },
    draw(g) {
      // one layer per joint, so the fill can run each one out through the edge
      const { h } = g, a = 2 + h, b = 22 - h, rows = [[a, 9, b, 9], [a, 15, b, 15]], e = Math.max(0, g.s - 2), joints = [[12, a, 12, 9], [7 + e, 9, 7 + e, 15], [17 - e, 9, 17 - e, 15], [12, 15, 12, b]];
      return [
        shell(g.box(2, 2, 20, 20, 4), { n: 'wall', role: P }),
        ...rows.map((q, i) => line(g.seg(...q), { n: `r${i}`, role: D, on: 'wall' })),
        ...joints.map((q, i) => line(g.seg(...q), { n: `j${i}`, role: D, on: 'wall' }))
      ];
    },
    fx: { t: 'draw', on: ['r0', 'r1', 'j0', 'j1', 'j2', 'j3'], stagger: 60 }
  },
  'scan-line': {
    label: '扫描', key: 'square',
    plan: '主体：中间的扫描线；辅助：四角的取景框（与人脸识别相同）',
    weights: { [P]: 0.2, [S]: 0.8 },
    draw(g) { return [line(brackets(g), { n: 'frame', role: S }), line(g.span(6.5, 12, 17.5, 12), { n: 'line', role: P })]; },
    light: ['line'],
    // 扫描: the line runs up and down the frame
    fx: { t: 'keys', on: ['line'], y: [-4.5, 4.5, 0], ms: 700 }
  },
  'scan-eye': {
    label: '虹膜识别', key: 'square',
    plan: '主体：眼睛（杏仁形眼眶和实心瞳孔）；辅助：四角的取景框（与人脸识别相同）',
    weights: { [P]: 0.5, [S]: 0.5 },
    draw(g) {
      const { h } = g, w = 6.25, sag = 4.6, R = (w * w + sag * sag) / (2 * sag);
      return [
        line(brackets(g), { n: 'frame', role: S }),
        shell(`M${12 - w} 12A${R} ${R} 0 0 1 ${12 + w} 12A${R} ${R} 0 0 1 ${12 - w} 12Z`, { n: 'eye', role: P }),
        solid(g.dot(12, 12, 0.85 - (g.s - 2) * 0.4), { n: 'pupil', role: P, on: 'eye' }),
        beam(g)
      ];
    },
    light: ['eye', 'pupil'],
    // 识别: the frame stays; the scan line runs up the eye, wiping it, and back down (as scan-qr)
    fx: { t: 'scan', axis: 'y', on: ['beam', ['eye', 'pupil']], y0: 4, y1: 20 }
  },
  'two-factor': {
    label: '双重验证', key: 'portrait', fit: 'y',
    plan: '主体：手机（竖放的圆角矩形）；细节：屏幕中间的锁（锁体和锁梁）',
    weights: { [P]: 0.72, [D]: 0.28 },
    draw(g, ctx) {
      // fill: at heavy weights the shackle widens and rises, as in shield-lock
      const { h } = g, fill = ctx?.variant === 'fill', w = fill ? Math.max(2, g.s) : 2, top = 6 + h - (fill ? Math.max(0, g.s - 2) * 2 : 0);
      return [
        shell(g.box(4, 1, 16, 22, 4), { n: 'phone', role: P }),
        line(arch(12 - w, 12 + w, top, 11 + h), { n: 'shackle', role: D, on: 'phone' }),
        shell(g.box(11 - w, 11, 2 + 2 * w, 6, 1.75), { n: 'lock', role: D, on: 'phone' })
      ];
    },
    // the shackle swings open on its right leg and snaps shut, as lock's
    fx: { t: 'keys', on: ['shackle'], o: [14, 12], r: [20, 0], ms: 300 }
  },
  'badge-alert': {
    label: '认证异常', key: 'circle',
    plan: '主体：感叹号（竖和点）；辅助：花边徽章（与认证徽章相同）',
    weights: { [P]: 0.14, [S]: 0.86 },
    draw(g) {
      return [SET['badge-verified'].draw(g)[0], line(g.span(12, 6.5, 12, 13 - Math.max(0, g.s - 2) * 0.7), { n: 'bar', role: P, on: 'seal' }), solid(g.dot(12, 16.25 - Math.max(0, g.s - 2) * 0.7, 0.9 - (g.s - 2) * 0.3), { n: 'dot', role: P, on: 'seal' })];
    },
    fx: [{ t: 'rotate', on: ['seal'], deg: 45 }, { t: 'wiggle', on: ['bar', 'dot'], o: [12, 17], deg: 12, hz: 3 }],
    allow: { primary: '徽章里的感叹号只能这么大，约占一成半；层级仍是最高' }
  },
  'badge-x': {
    label: '认证失败', key: 'circle',
    plan: '主体：叉号；辅助：花边徽章（与认证徽章相同）',
    weights: { [P]: 0.2, [S]: 0.8 },
    draw(g) {
      const k = 3.25 - 0.6 * (g.s - 2);
      return [SET['badge-verified'].draw(g)[0], line(g.seg(12 - k, 12 - k, 12 + k, 12 + k) + g.seg(12 + k, 12 - k, 12 - k, 12 + k), { n: 'x', role: P, on: 'seal' })];
    },
    fx: [{ t: 'rotate', on: ['seal'], deg: 45 }, { t: 'rotate', on: ['x'], deg: 90, o: [12, 12] }]
  },
  'scan-search': {
    label: '扫描查找', key: 'square',
    plan: '主体：放大镜（镜片和手柄）；辅助：四角的取景框（与人脸识别相同）',
    weights: { [P]: 0.4, [S]: 0.6 },
    draw(g) {
      const c = [11, 11], R = 4.25 - (g.s - 2) * 0.3, e = (R - g.h) * Math.SQRT1_2;
      return [line(brackets(g), { n: 'frame', role: S }), shell(g.ring(...c, R), { n: 'lens', role: P }), line(g.seg(c[0] + e, c[1] + e, 16, 16), { n: 'handle', role: P })];
    },
    light: ['lens', 'handle'],
    fx: { t: 'orbit', on: ['lens', 'handle'], R: 0.9 }
  },
  'scan-user': {
    label: '扫描人像', key: 'square',
    plan: '主体：人像（头和肩）；辅助：四角的取景框（与人脸识别相同）',
    weights: { [P]: 0.4, [S]: 0.6 },
    draw(g) {
      const k = 1 - (g.s - 2) * 0.3;
      return [line(brackets(g), { n: 'frame', role: S }), shell(g.ring(12, 8.25, 3 * Math.min(k, 1) + 0.25), { n: 'head', role: P }), line(g.arc(12, 19.5, 5.5, 215 + Math.max(0, g.s - 2) * 12, 325 - Math.max(0, g.s - 2) * 12), { n: 'body', role: P }), beam(g)];
    },
    light: ['head', 'body'],
    // 识别: the frame stays; the scan line runs up the figure, wiping it, and back down (as scan-qr)
    fx: { t: 'scan', axis: 'y', on: ['beam', ['head', 'body']], y0: 4, y1: 20 }
  },
  'key-card': {
    label: '门禁卡', key: 'landscape', fit: 'x',
    plan: '主体：卡片；细节：上方的挂孔（短槽）和下方的一行字',
    weights: { [P]: 0.8, [D]: 0.2 },
    draw(g) {
      const d = Math.max(0, g.s - 2);
      return [
        shell(g.box(1, 3, 22, 18, 4.25), { n: 'card', role: P }),
        line(g.seg(9.5, 8 + d, 14.5, 8 + d), { n: 'slot', role: D, on: 'card' }),
        line(g.seg(6 + d, 16 - d, 13, 16 - d), { n: 'text', role: D, on: 'card' })
      ];
    },
    // 刷卡: the card is swiped across
    fx: { t: 'keys', on: 'all', x: [0.6, -0.15], r: [-2.5, 0], ms: 320 }
  },
  'key-skeleton': {
    label: '老式钥匙', key: 'landscape', fit: 'x',
    light: [], // one object (GUIDE.md §4.2)
    plan: '主体：圆形钥匙柄；辅助：横放的钥匙杆和下面的两个齿',
    weights: { [P]: 0.45, [S]: 0.55 },
    allow: { size: '老式钥匙横放，本身细长：柄高 10，杆是一条线', optical: '钥匙柄是圆环，墨集中在左边；杆已伸到右边线，不能再往右' },
    draw(g) {
      const { h } = g, R = 5;
      return [shell(g.ring(1 + R, 12, R), { n: 'bow', role: P }), line(g.seg(1 + 2 * R - h, 12, 23 - h, 12) + g.seg(18, 12, 18, 16.5) + g.seg(23 - h, 12, 23 - h, 15.5), { n: 'shaft', role: S })];
    },
    fx: { t: 'keys', on: 'all', x: [0.8, 0], ms: 360 }
  },
  'shield-heart': shieldWith('安心保障', '心形（喜欢的心形缩小到盾牌里）', { [P]: 0.3, [S]: 0.7 }, (g, k) => {
    const q = 0.45 * Math.min(k, 1);
    return [shell(xform(heart(geo(g.s / q)), q, 12, 10.5), { n: 'heart' })];
  }, { t: 'beat', on: ['heart'], o: [12, 11] }),
  'shield-keyhole': shieldWith('安全锁孔', '锁孔（实心圆点和竖槽，与锁孔相同）', { [P]: 0.15, [S]: 0.85 }, (g) => {
    const d = g.s - 2, cy = 9.5 + d * 0.5;
    return [solid(g.dot(12, cy, 1.2 - d * 0.4), { n: 'hole', part: 'hole' }), line(g.seg(12, cy, 12, 14.5 - d), { n: 'slot', part: 'hole' })];
  }, { t: 'keys', on: ['hole', 'slot'], o: [12, 10], r: [90, 90], ms: 420 }, { allow: { primary: '盾牌里的锁孔墨少，约占一成半；层级仍是最高' } })
};

// A flame (nature.mjs's outer flame) and a shield drawn small for the brick wall's corner.
// Both stay small and low in the corner, so the notch keeps clear of the wall's upper course.
// The flame leans: its round foot about (x, y + 2.25) and its tip bent to the right, so small as it
// is it reads as a flame and not as a drop.
const FLAME_MARK = {
  draw(g, x, y) {
    const { h } = g, r = 3 - h, b = y + 2.25, t = [x + 1.6, y - 4.6 + h * 1.2];
    return [shell(`M${n(x - r)} ${n(b)}C${n(x - r)} ${n(b - 3)} ${n(x - 1)} ${n(y - 2)} ${n(t[0])} ${n(t[1])}C${n(x + 2.4)} ${n(y - 1.5)} ${n(x + r)} ${n(b - 2.6)} ${n(x + r)} ${n(b)}A${n(r)} ${n(r)} 0 0 1 ${n(x - r)} ${n(b)}Z`)];
  },
  reach: () => 4.4, at: [17.5, 16]
};
const SHIELD_MARK = { draw: (g, x, y) => [shell(xform(shieldPath(geo(g.s * 3)), 1 / 3, x, y))], reach: () => 4.4, at: [18, 50 / 3] };
// Filled, the brick wall's joints stop a stroke short of the corner's notch: run into it, they
// would leave thin wedges of brick beside it (GUIDE.md §4.1).
// brick-wall with a corner mark, line variants: where the mark's trim leaves the outline or a row
// a little short of or past the joint or row it meets, it stops on that joint or row, in a clean
// corner (as bricksClear does for the fill).
const bricksJoin = (v) => ({
  ...tidy(v),
  draw(g, ctx) {
    const L = tidy(v).draw(g, ctx);
    if (ctx?.variant === 'fill') return L;
    const b = 22 - g.h, near = g.s + g.h, num = '(-?[\\d.]+)';
    const segOf = (l) => l.d.match(new RegExp(`^M${num} ${num}L${num} ${num}$`))?.slice(1).map(Number);
    const named = (re) => L.filter((l) => re.test(l.n ?? '')).map(segOf).filter(Boolean);
    const joints = named(/^j\d$/), rows = named(/^r\d$/);
    return L.map((l) => {
      if (/^r\d$/.test(l.n ?? '')) {
        const q = segOf(l), j = q && joints.find(([jx, a, , c]) => (Math.abs(a - q[1]) < 0.01 || Math.abs(c - q[1]) < 0.01) && Math.abs(q[2] - jx) > 1e-3 && Math.abs(q[2] - jx) < near);
        return j ? { ...l, d: g.seg(q[0], q[1], j[0], q[1]) } : l;
      }
      if (l.n !== 'wall' || l.k !== 'line') return l;
      let d = l.d;
      // its cut start on the bottom edge, its cut end on the right side
      const m = d.match(new RegExp(`^M${num} ${num}`)), [x, y] = [+m[1], +m[2]];
      const j = Math.abs(y - b) < 0.01 && joints.find(([jx, , , c]) => Math.abs(c - b) < 0.01 && x > jx && x - jx < near);
      if (j) d = `M${n(j[0])} ${n(b)}` + d.slice(m[0].length);
      const e = d.match(new RegExp(`${num} ${num}$`)), [ex, ey] = [+e[1], +e[2]];
      const r = Math.abs(ex - b) < 0.01 && rows.find(([, ry, rx]) => Math.abs(rx - b) < 0.01 && ry > ey && ry - ey < near);
      if (r) d += `L${n(b)} ${n(r[1])}`;
      return { ...l, d };
    });
  }
});
const bricksClear = (L, g, { x, y, R }) => {
  const D = R + g.s + g.h, seg = (l) => /^[rj]\d$/.test(l.n ?? '') && l.d.match(/^M(-?[\d.]+) (-?[\d.]+)L(-?[\d.]+) (-?[\d.]+)$/)?.slice(1).map(Number);
  const cut = new Map();
  for (const l of L) {
    const q = seg(l);
    if (!q || q[0] !== q[2]) continue;
    const [x1, y1, , y2] = q;
    if (Math.abs(x1 - x) >= D) continue;
    // a joint that reaches the margin goes: cut short, it would hang free near a row's end
    cut.set(l, y2 <= y - Math.sqrt(D * D - (x1 - x) ** 2) ? q : null);
  }
  const joints = L.filter((l) => seg(l) && seg(l)[0] === seg(l)[2] && cut.get(l) !== null).map((l) => cut.get(l) ?? seg(l));
  for (const l of L) {
    const q = seg(l);
    if (!q || q[1] !== q[3]) continue;
    const [x1, y1, x2] = q;
    if (Math.abs(y1 - y) >= D) continue;
    let xc = x - Math.sqrt(D * D - (y1 - y) ** 2);
    // a row that would stop just short of (or past) a joint it meets stops at that joint, so the
    // two holes meet in a clean corner
    const at = joints.filter(([jx, a, , b]) => (Math.abs(a - y1) < 0.01 || Math.abs(b - y1) < 0.01) && jx > xc - g.s - g.h && jx < xc + 0.9).map((j) => j[0]);
    if (at.length) xc = Math.max(...at);
    cut.set(l, xc - x1 > g.s ? [x1, y1, Math.min(x2, xc), y1] : null);
  }
  return L.flatMap((l) => (!cut.has(l) ? [l] : cut.get(l) ? [{ ...l, d: g.seg(...cut.get(l)) }] : []));
};
// The door of home.mjs with a padlock at its corner. Filled, the ground line stops where the
// notch would cut across its end at a shallow angle (GUIDE.md §4.1).
const groundClear = (L, g, { x, y, R }) => {
  const yb = 22 - g.h, xe = x - Math.sqrt(Math.max(0, R * R - (yb - g.h - y) ** 2)) - g.h - 0.1;
  return L.map((l) => (l.n === 'ground' ? { ...l, d: g.seg(4 + g.h, yb, xe, yb), ends: 'keep' } : l));
};
// The right half of the shield's inside, a stroke in from its edge and half a stroke right of
// the middle line: the hole of shield-half's fill.
function shieldHalfHole(g) {
  const { s, h } = g, x1 = SH.x1 - s, y0 = SH.y0 + s, c = Math.max(0.5, SH.c - s), ys = SH.ys, yt = SH.yb - s, xm = 12 + h;
  const R = ((12 - (SH.x0 + s)) ** 2 + (yt - ys) ** 2) / (2 * (12 - (SH.x0 + s))), cx = x1 - R, y = ys + Math.sqrt(R * R - (xm - cx) ** 2);
  return `M${n(xm)} ${n(y0)}H${n(x1 - c)}A${n(c)} ${n(c)} 0 0 1 ${n(x1)} ${n(y0 + c)}V${ys}A${n(R)} ${n(R)} 0 0 1 ${n(xm)} ${n(y)}Z`;
}

Object.assign(SET, {
  'shield-half': {
    label: '半盾', key: 'portrait',
    plan: '主体：中间从上到下的分界线（容器里的符号，墨少但层级最高）；辅助：盾牌（与防护同一外形）。面性中右半边镂空，左半边实心',
    weights: { [P]: 0.26, [S]: 0.74 },
    light: [], // one sign: the shaded half is the meaning, not an inner detail
    draw(g, ctx) {
      if (ctx?.variant === 'fill') return [shell(shieldPath(g), { n: 'shield', role: S }), solid(shieldHalfHole(g), { n: 'half', role: P, on: 'shield' })];
      const { h } = g;
      return [shell(shieldPath(g), { n: 'shield', role: S }), line(g.seg(12, SH.y0 + h, 12, SH.yb - h), { n: 'half', role: P })];
    },
    // The dividing line is drawn down the shield.
    fx: { t: 'draw', on: ['half'] }
  },
  'shield-ban': banOn(shieldWith('安全拦截', '禁止符号（圆环和斜线）', { [P]: 0.3, [S]: 0.7 }, (g, k, ctx) => {
    // filled, the sign is a round hole crossed by a bar of ink that runs to its edge
    const R = 4.75 * Math.min(k, 1), fill = ctx?.variant === 'fill', e = (fill ? R : R - g.h) * Math.SQRT1_2;
    return [fill ? shell(g.circ(12, 11, R), { n: 'ring' }) : line(g.ring(12, 11, R), { n: 'ring' }), line(g.seg(12 - e, 11 - e, 12 + e, 11 + e), { n: 'bar' })];
  }, { t: 'draw', on: ['bar'] }))
});

// Security and privacy: a code padlock, a hardware key and a fingerprint scan.
Object.assign(SET, {
  'combination-lock': {
    anchor: 'base',
    label: '密码锁', key: 'portrait',
    plan: '主体：锁体（与锁定同大）；辅助：锁梁；细节：锁体中间横排的三个密码点（实心小圆点，像密码框里遮住的字符）',
    weights: { [P]: 0.66, [S]: 0.26, [D]: 0.08 },
    draw(g) {
      // heavier strokes narrow the body's inside, so the dots shrink and close in to keep 1.5 clear
      const { h } = g, d = Math.max(0, g.s - 2), r = 1.1 - d * 0.5, dx = 3.75 - d * 0.5;
      return [
        line(arch(7 + h, 17 - h, 1 + h, 8 + h), { n: 'shackle', role: S }),
        shell(g.box(3, 8, 18, 15, 4.25), { n: 'body', role: P }),
        ...[-1, 0, 1].map((i) => solid(g.circ(12 + i * dx, 15.5, r), { n: `c${i + 1}`, role: D, on: 'body' }))
      ];
    },
    light: ['c0', 'c1', 'c2'],
    // 开锁: the code is keyed in one dot after another, then the shackle swings open on its right
    // leg, which stays in the body while the left leg comes out, and swings back
    fx: [{ t: 'keys', on: ['c0'], a: [0.2, 1, 1, 1, 1], ms: 1000 }, { t: 'keys', on: ['c1'], a: [1, 0.2, 1, 1, 1], ms: 1000 }, { t: 'keys', on: ['c2'], a: [1, 1, 0.2, 1, 1], ms: 1000 }, { t: 'keys', on: ['shackle'], o: [16, 9], r: [0, 0, 0, 12, 12], ms: 1000 }]
  },
  'security-key': {
    label: '安全密钥', key: 'landscape', fit: 'x',
    plan: '主体：横放的钥匙机身；辅助：右边伸出的长 USB 插头（开口的线，两脚接到机身右边，长度约为机身的一半，高度为机身的三分之二，中间留出明显的空心）；细节：机身中间的大触摸圆点。插头长，不读作电池的正极；圆点让它和 U 盘区分开',
    weights: { [P]: 0.6, [S]: 0.24, [D]: 0.16 },
    draw(g) {
      const { h } = g, d = Math.max(0, g.s - 2), xe = 15 - h, y0 = 7 + h, y1 = 17 - h, xr = 23 - h, c = Math.max(0, 2.25 - h);
      return [
        line(`M${n(xe)} ${n(y0)}H${n(xr - c)}A${n(c)} ${n(c)} 0 0 1 ${n(xr)} ${n(y0 + c)}V${n(y1 - c)}A${n(c)} ${n(c)} 0 0 1 ${n(xr - c)} ${n(y1)}H${n(xe)}`, { n: 'plug', role: S, only: 'outline' }),
        shell(g.box(13.5, 7, 9.5, 10, [0, 2.25, 2.25, 0]), { n: 'plug', role: S, only: 'fill' }),
        shell(g.box(1, 5, 14, 14, 3.75), { n: 'body', role: P }),
        solid(g.circ(8, 12, 2.75 - d * 0.5), { n: 'pad', role: D, on: 'body' })
      ];
    },
    light: ['pad'],
    // 插入验证: the key is pushed into the port, and its touch pad pulses
    fx: [{ t: 'keys', on: 'all', x: [0.8, 0], ms: 300 }, { t: 'beat', on: ['pad'], o: [8, 12], amp: 0.3 }]
  },
  'scan-fingerprint': {
    label: '指纹扫描', key: 'square',
    plan: '主体：指纹（指纹的中间两道：拱形纹线和中心短纹，两脚长短不一）；辅助：四角的取景框（与人脸识别相同）',
    weights: { [P]: 0.46, [S]: 0.54 },
    draw(g) {
      return [
        line(brackets(g), { n: 'frame', role: S }),
        line('M7 17V12A5 5 0 0 1 17 12V15', { n: 'ridge', role: P }),
        line(g.seg(12, 12, 12, 18), { n: 'core', role: P }),
        beam(g)
      ];
    },
    light: ['ridge', 'core'],
    // 识别: the frame stays; the scan line runs up the print, wiping it, and back down (as scan-face)
    fx: { t: 'scan', axis: 'y', on: ['beam', ['ridge', 'core']], y0: 4, y1: 20 }
  }
});

export default tidied({
  ...SET,
  'shield-off': off({ ...slash(SHIELD, { label: '防护关闭' }), allow: { sliver: '斜线的间隙以 45° 切过外形，切口两侧是斜角，与线性变体的斜线一致；不是夹出来的碎块' } }, 'shield', { t: 'keys', on: ['shield'], o: [12, 12], s: [0.88], ms: 240 }),
  'lock-off': off({ ...offFill(slash(LOCK_PLAIN, { label: '取消锁定' })), allow: { sliver: '斜线的间隙以 45° 切过外形，切口两侧是斜角，与线性变体的斜线一致；不是夹出来的碎块', canvas: '斜线的间隙切到锁梁左脚，圆弧的两个端点高低差 0.05，弧顶比边线高出 0.02' } }, 'lock', { t: 'keys', on: ['shackle'], o: [17, 11], r: [12, 0], ms: 300 }),
  'password-check': { ...notch(corner(SET.password, 'check', { label: '密码已验证', drop: ['caret'] })), fx: MARK_FX.check },
  'cctv-off': off({ ...offFill(slash(SET.cctv, { label: '监控关闭' })), allow: { keyline: '斜线按方框画，摄像头本身向右下移 1', clear: '镜头下端伸进斜线的间隙，被间隙切齐，看到的留空与斜线的间隙相同', sliver: '斜线的间隙以 45° 切过外形，切口两侧是斜角，与线性变体的斜线一致；不是夹出来的碎块' } }, 'cctv', { t: 'keys', on: ['body', 'lens'], o: [12, 13], r: [12], ms: 260 }),
  'key-square': { ...enclose(SET.key, 'square', { label: '密钥（方形）', k: 0.44 }), allow: { clear: '框内图标整体缩小，粗字重下钥匙杆离框较近（与收藏（方形）相同）' }, fx: { t: 'keys', on: ['bow', 'shaft'], x: [0.8, 0], y: [-0.8, 0], ms: 360 } },
  passkey: { ...notch(corner(USER, keyMark(0.45), { label: '通行密钥', at: [17.25, 17.25] })), fx: { t: 'keys', on: ['badge', 'badge1'], x: [0.6, 0], y: [-0.6, 0], ms: 360 } },
  // A flame burns at the wall's corner, flickering upward.
  'brick-wall-fire': { ...bricksJoin(notch(corner(SET['brick-wall'], FLAME_MARK, { label: '防火墙' }), bricksClear)), fx: { t: 'keys', on: ['badge'], o: [17.5, 21], sy: [1.12, 0.94, 1.06], sx: [0.94, 1.03], ms: 520 } },
  // The shield at the wall's corner braces against a hit and springs back.
  'brick-wall-shield': { ...bricksJoin(notch(corner(SET['brick-wall'], SHIELD_MARK, { label: '安全防火墙' }), bricksClear)), fx: { t: 'keys', on: ['badge'], oBadge: true, s: [0.85, 1.06], ms: 300 } }});
