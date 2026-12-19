// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// development: icons of this catalogue category (catalog.mjs), drawn by the rules in GUIDE.md.
// To draw: code terminal database bug git-branch git-commit git-merge git-pull-request git-fork braces brackets function variable regex cube layers puzzle component workflow network
import { n, P, S, D, cup, arch, heart, pin, cloud, hill, flagCloth, star, gear, speaker, shell, line, solid } from '../parts.mjs';
import { slash, badge, enclose, clearOf, counterOf } from '../kit.mjs';
import { off, offFill, notched } from '../variants.mjs';
import { markBadge, clearNotch, playMark, boltMark, lineFix } from './devices.mjs';
import { tidy } from '../tidy.mjs';

// Git graphs are one family: every node is a ring of outer radius NODE on a centre whose x is
// a whole number (6, 12 or 18), so the vertical lines through them sit on whole pixels; lines
// end on the ring's centre line, so they join it at every weight. Nodes and lines are one
// part: two lines that meet at a node join through it.
const NODE = 3.75;
const node = (g, x, y, name, o = {}) => shell(g.ring(x, y, NODE), { n: name, role: P, part: 'graph', ...o });
const rim = (g) => NODE - g.h; // the ring's centre line

// git-branch with a mark (a plus or a minus, 6 across) where its upper node was: the branch
// arc runs from the node's side to under the mark and stops one clear space below its foot. The
// mark is lighter than a node, so the whole graph moves right 1 and up 1 (the icon's nudge);
// mark(x, y) draws it about its centre.
const MARK_AT = [20, 4];
// Webhook hook centres: an upright triangle of side 11.8.
const WEB = [[12, 6.03], [17.91, 16.24], [6.09, 16.24]];
function branchEnd(g, mark) {
  const r = rim(g), [nx, ny] = [7, 17], R = MARK_AT[0] - nx - r, cx = nx + r, cy = ny - R;
  const a = (Math.asin((MARK_AT[1] + 3 + g.clear + g.h - cy) / R) * 180) / Math.PI;
  return [
    line(g.seg(nx, 1 + g.h, nx, ny - r), { n: 'main', role: S, part: 'graph' }),
    line(g.arc(cx, cy, R, 90, a), { n: 'branch', role: S, part: 'graph' }),
    node(g, nx, ny, 'n2'),
    mark(...MARK_AT)
  ];
}

// The pointer of cursor (interface.mjs): tip T at the top left, length L along the diagonal.
function kite(g, T, L) {
  const u = Math.SQRT1_2, q = (a, b) => [T[0] + (a * u - b * u) * L, T[1] + (a * u + b * u) * L];
  const pts = [[0, 0], [0.98, -0.42], [0.72, 0], [0.98, 0.42]].map(([a, b]) => q(a, b));
  return g.polygon(pts, [1.1, 1.1, 0.4, 1.1]);
}
// Webhook: three hooks round a triangle of centres. Each hook is a straight line from the centre
// before it, tangent to its own circle (radius r, centre line), then an arc on round it clockwise.
function hooks(g, V, r, sweep) {
  return V.map((C, i) => {
    const A = V[(i + 2) % 3], dx = A[0] - C[0], dy = A[1] - C[1], d = Math.hypot(dx, dy), b = Math.atan2(dy, dx), t = Math.acos(r / d);
    // of the two tangent points, the one where the line runs on into a clockwise turn
    const phi = [b + t, b - t].find((f) => { const P = [C[0] + r * Math.cos(f), C[1] + r * Math.sin(f)]; return (P[0] - A[0]) * -Math.sin(f) + (P[1] - A[1]) * Math.cos(f) > 0; });
    const a0 = (phi * 180) / Math.PI;
    return g.seg(A[0], A[1], C[0] + r * Math.cos(phi), C[1] + r * Math.sin(phi)) + g.arc(C[0], C[1], r, a0, a0 + sweep).replace('M', 'L');
  });
}

// Regular hexagon by its flat sides (outer edge at distance a from the centre); flat: true puts
// the flats at top and bottom, otherwise at left and right.
function hexPts(g, a, flat) {
  const rc = (a - g.h) / Math.cos(Math.PI / 6), pts = [];
  for (let i = 0; i < 6; i++) { const t = ((i * 60 + (flat ? 0 : 30)) * Math.PI) / 180; pts.push([12 + rc * Math.cos(t), 12 + rc * Math.sin(t)]); }
  return pts;
}

// The globe of icons.mjs: a sphere with two meridians at longitudes ∓GLOBE_LON and an equator; a
// third meridian waits behind the western rim and comes round when the globe turns (GUIDE.md §5.1).
const DEG = Math.PI / 180, GLOBE_LON = +(Math.asin(4.95 / 9.75) / DEG).toFixed(2);
function globeParts(g, ctx) {
  const { h, s } = g, R = ctx?.variant === 'fill' ? 10.75 - 1.5 * s : 10.75 - h, W = 4.95 * Math.sqrt(R / (10.75 - h));
  const half = (lon) => `M12 ${n(12 - R)}A${n(Math.abs(W * Math.sin(lon * DEG) / Math.sin(GLOBE_LON * DEG)))} ${n(R)} 0 0 ${lon > 0 ? 1 : 0} 12 ${n(12 + R)}`;
  return [
    shell(g.ring(12, 12, 10.75), { n: 'ring', role: P }),
    line(half(-GLOBE_LON), { n: 'west', role: S, on: 'ring', part: 'meridian' }),
    line(half(GLOBE_LON), { n: 'east', role: S, on: 'ring', part: 'meridian' }),
    line(g.seg(1.25 + h, 12, 22.75 - h, 12), { n: 'equator', role: D, on: 'ring', ends: 'in' }),
    line(half(-3 * GLOBE_LON), { n: 'back', role: S, on: 'ring', part: 'meridian', ghost: true })
  ];
}
// globe-code, line variants: where the badge's cut leaves the east meridian a little past the
// equator, it ends on the equator instead, with no short end below it. Where the cut leaves the rim
// a little past the west meridian's foot or the equator's end, the rim ends on that junction; where
// it takes the foot too, the rim starts from the meridian's cut end, so the two end together.
const eastToEquator = (v) => ({
  ...v,
  draw(g, ctx) {
    const L = v.draw(g, ctx);
    if (ctx?.variant === 'fill') return L;
    const west = L.find((l) => l.n === 'west'), foot = west && west.d.match(/(\S+) (\S+)$/).slice(1).map(Number);
    return L.map((l) => {
      if (l.n === 'ring' && l.k === 'line') {
        const [, x0, y0] = l.d.match(/^M([\d.-]+)[ ,]([\d.-]+)/).map(Number), arcs = l.d.match(/A[^A]+/g), r = parseFloat(arcs[0].slice(1));
        const deg = (x, y) => (Math.atan2(y - 12, x - 12) * 180) / Math.PI;
        let start = `M${n(x0)} ${n(y0)}`;
        if (deg(x0, y0) > 0 && deg(x0, y0) < 90) start = `M12 ${n(12 + r)}`;
        else if (foot && Math.hypot(foot[0] - x0, foot[1] - y0) < g.h) start = `M${n(foot[0])} ${n(foot[1])}L${n(x0)} ${n(y0)}`;
        const last = arcs.at(-1).trim().split(/[\s,]+/), [x1, y1] = last.slice(-2).map(Number);
        if (deg(x1, y1) > 0 && deg(x1, y1) < 30) {
          const prev = arcs.length > 1 ? arcs.at(-2).trim().split(/[\s,]+/).slice(-2).map(Number) : null;
          if (prev && Math.hypot(prev[0] - 12 - r, prev[1] - 12) < 1e-3) arcs.pop();
          else arcs[arcs.length - 1] = [...last.slice(0, -2), n(12 + r), 12].join(' ');
        }
        return { ...l, d: start + arcs.join('') };
      }
      const m = l.n === 'east' && l.d.match(/^(M\S+ \S+A(\S+) \S+ 0 0 1 )\S+ (\S+)$/);
      return m && +m[3] > 12 && +m[3] < 13.5 ? { ...l, d: `${m[1]}${n(12 + +m[2])} 12` } : l;
    });
  }
});
const globeTurn = { t: 'turn', on: ['west', 'east', 'back'], at: [-GLOBE_LON, GLOBE_LON, -3 * GLOBE_LON], step: 2 * GLOBE_LON, ms: 900, o: [12, 12], edge: [66, 90], fill: { edge: [38, 54] } };

// The left half of brain (health.mjs), moved right 1: three of its lobes, closed by the midline at x 13.
function halfBrain(g) {
  const C = [[9.75, 6.75], [7.75, 11.75], [9.25, 17]].map(([x, y]) => [x, y, 4.75 - g.h]);
  const meet = ([x1, y1, r1], [x2, y2, r2]) => {
    const dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy), a = d / 2, hh = Math.sqrt(Math.max(r1 * r1 - a * a, 0)), px = x1 + dx / 2, py = y1 + dy / 2;
    const p = [[px + (hh * dy) / d, py - (hh * dx) / d], [px - (hh * dy) / d, py + (hh * dx) / d]];
    return p[0][0] < p[1][0] ? p[0] : p[1];
  };
  const onMid = ([x, y, r], k) => [13, y + k * Math.sqrt(Math.max(r * r - (13 - x) ** 2, 0))];
  const T = onMid(C[0], -1), M1 = meet(C[0], C[1]), M2 = meet(C[1], C[2]), B = onMid(C[2], 1);
  const pt = (q) => `${n(q[0])} ${n(q[1])}`, arc = ([x, y, r], from, to) => {
    const a = (q) => Math.atan2(q[1] - y, q[0] - x), turn = ((((a(from) - a(to)) * 180) / Math.PI) + 360) % 360;
    return `A${n(r)} ${n(r)} 0 ${turn > 180 ? 1 : 0} 0 ${pt(to)}`;
  };
  return { d: `M${pt(T)}${arc(C[0], T, M1)}${arc(C[1], M1, M2)}${arc(C[2], M2, B)}Z`, M1, M2 };
}

// The can of database and its badged variants: x 3..21, y 1..23, its ends half ellipses.
const can = (g) => { const { h } = g, x0 = 3 + h, x1 = 21 - h, ry = 3.25; return { x0, x1, rx: (x1 - x0) / 2, ry, top: 1 + h + ry, bot: 23 - h - ry }; };
// The prompt of terminal and square-terminal: a chevron with its left side at x0 and the cursor
// line on y 12 + L, both kept the counter clear of the window at every weight.
const prompt = (g, x0, right, e) => {
  const { s, h } = g, c = counterOf(s), L = 4 - 2 * Math.max(0, s - 2), xa = x0 + s + c + h;
  return [
    line(g.pl([[xa - e, 12 - L], [xa + L - e, 12], [xa - e, 12 + L]]), { n: 'prompt', role: D, on: 'window' }),
    line(g.seg(xa + L + 2.5 + e, 12 + L, right - s - c - h, 12 + L), { n: 'cursor', role: D, on: 'window' })
  ];
};

const SET = {
  code: {
    label: '代码', key: 'landscape', fit: 'x',
    light: [],
    plan: '主体：左右两个尖括号和中间的斜杠（一组字形，一个整体）',
    weights: { [P]: 1 },
    draw(g) {
      // the tips are placed by their outer edges, 1 and 23
      const { h } = g;
      return [
        line(g.pl([[7, 6], [1 + h, 12], [7, 18]]), { n: 'left', role: P }),
        line(g.seg(13, 3, 11, 21), { n: 'slash', role: P }),
        line(g.pl([[17, 6], [23 - h, 12], [17, 18]]), { n: 'right', role: P })
      ];
    },
    // 写代码: the marks are written one after another
    fx: { t: 'draw', on: ['left', 'slash', 'right'], stagger: 120 }
  },
  terminal: {
    label: '终端', key: 'landscape',
    plan: '主体：窗口；细节：提示符（尖括号）和光标（短横线）',
    weights: { [P]: 0.76, [D]: 0.24 },
    draw(g, ctx) {
      // filled, the prompt's tip and the cursor keep a stroke of ink between them: at heavy
      // weights they move apart by e each
      const e = ctx?.variant === 'fill' ? Math.max(0, (Math.sqrt(Math.max(0, 4 * g.s * g.s - 9)) - 2.5) / 2) : 0;
      return [shell(g.box(1, 3, 22, 18, 4.25), { n: 'window', role: P }), ...prompt(g, 1, 23, e)];
    },
    // 等待输入: the cursor blinks
    fx: { t: 'keys', on: ['cursor'], a: [0, 1, 0, 1], ms: 720 }
  },
  database: {
    label: '数据库', key: 'portrait',
    plan: '主体：圆柱（上下两个半椭圆和两条侧边）；细节：顶面的前沿和中间一道分层弧线。两道弧和柱身一样宽，细节约占四成',
    weights: { [P]: 0.56, [D]: 0.44 },
    draw(g, ctx) {
      const { x0, x1, rx, ry, top, bot } = can(g), mid = 12;
      let half = (y) => `M${n(x0)} ${n(y)}A${n(rx)} ${ry} 0 0 0 ${n(x1)} ${n(y)}`;
      if (ctx?.variant === 'fill') {
        // filled, an arc stops where a stroke of ink stays between its round end and the
        // can's edge (the ends of an ellipse arc are not moved by ends: 'in')
        const edge = [];
        for (let k = 0; k <= 48; k++) { const a = Math.PI + (Math.PI * k) / 48; edge.push([12 + rx * Math.cos(a), top + ry * Math.sin(a)], [12 - rx * Math.cos(a), bot - ry * Math.sin(a)]); }
        for (let y = top; y <= bot; y += 0.25) edge.push([x0, y], [x1, y]);
        const at = (y, a) => [12 - rx * Math.cos(a), y + ry * Math.sin(a)];
        const clear = (p) => Math.min(...edge.map(([ex, ey]) => Math.hypot(ex - p[0], ey - p[1]))) >= g.s - 1e-3;
        half = (y) => {
          let a = 0; while (a < Math.PI / 2 && !clear(at(y, a))) a += 0.005;
          const p = at(y, a), q = at(y, Math.PI - a);
          return `M${n(p[0])} ${n(p[1])}A${n(rx)} ${ry} 0 0 0 ${n(q[0])} ${n(q[1])}`;
        };
      }
      return [
        shell(`M${n(x0)} ${n(top)}A${n(rx)} ${ry} 0 0 1 ${n(x1)} ${n(top)}V${n(bot)}A${n(rx)} ${ry} 0 0 1 ${n(x0)} ${n(bot)}Z`, { n: 'can', role: P }),
        line(half(top), { n: 'r1', role: D, on: 'can' }),
        line(half(mid), { n: 'r2', role: D, on: 'can' })
      ];
    },
    // 写入: the layers are drawn on, top to bottom
    fx: { t: 'draw', on: ['r1', 'r2'], stagger: 140 }
  },
  bug: {
    nudge: [0, -0.5],
    label: '缺陷', key: 'square',
    ends: 'in',
    plan: '主体：虫身（圆头长条）；辅助：头（半圆）和三对腿（接在虫身上，中间一对平伸，前后两对斜伸，六条线墨量约占一半）；细节：背上的中缝（从头下方开始）。下方的腿偏重，整体上移 0.5',
    weights: { [P]: 0.36, [S]: 0.48, [D]: 0.16 },
    draw(g) {
      const { h } = g, x0 = 6, x1 = 18, y0 = 7, y1 = 21.5, R = (x1 - x0) / 2;
      const edge = (y) => { const cy = y < y0 + R ? y0 + R : y > y1 - R ? y1 - R : y; return 12 - R + (R - Math.sqrt(Math.max(R * R - (y - cy) ** 2, 0))); };
      const L = (y0p, x1, y1p) => { const x0p = edge(y0p) + 0.2; return g.seg(x0p, y0p, x1, y1p) + g.seg(24 - x0p, y0p, 24 - x1, y1p); };
      const legs = L(12, 3, 9.4) + g.span(2, 14, edge(14) + g.s, 14) + g.span(24 - edge(14) - g.s, 14, 22, 14) + L(18.6, 3, 21.5 - h);
      // the head's sides end on the body's centre line
      const foot = y0 + R - Math.sqrt((R - h) ** 2 - (4 - h) ** 2);
      return [
        line(arch(8 + h, 16 - h, 1.5 + h, foot), { n: 'head', role: S }),
        line(legs, { n: 'legs', role: S }),
        shell(g.box(x0, y0, x1 - x0, y1 - y0, R), { n: 'body', role: P }),
        line(g.seg(12, y0 + 5 + (g.s - 2) * 1.2, 12, y1 - h), { n: 'seam', role: D, on: 'body' })
      ];
    },
    // 爬: the bug sways as it walks
    fx: { t: 'wiggle', on: 'all', o: [12, 14.5], deg: 7, hz: 3.4 }
  },
  'git-branch': {
    nudge: [0, 0.5],
    label: '分支', key: 'square',
    plan: '主体：两个节点（圆环，和其余 git 图标同样大）；辅助：主线（竖线）和从主线分出去的弧线。节点是圆环，墨量和连线相当；上方偏重，整体下移 0.5',
    weights: { [P]: 0.53, [S]: 0.47 },
    draw(g) {
      const r = rim(g), c = 6 + r, R = 18 - c, y = 0.5;
      return [
        line(g.seg(6, 2 + g.h + y, 6, 18 - r + y), { n: 'main', role: S, part: 'graph' }),
        line(g.arc(c, c + y, R, 90, 0), { n: 'branch', role: S, part: 'graph' }),
        node(g, 18, 6 + y, 'n1'),
        node(g, 6, 18 + y, 'n2')
      ];
    },
    // 分支: the branch grows out of the main line to its node
    fx: [{ t: 'draw', on: ['branch'] }, { t: 'keys', on: ['n1'], o: [18, 6.5], s: [0.6, 1.1], ms: 320 }]
  },
  'git-commit': {
    label: '提交', key: 'landscape', fit: 'x',
    allow: { size: '提交是一条横线穿过一个节点，本身扁长' },
    plan: '主体：节点（圆环）；辅助：穿过节点的一条横线',
    weights: { [P]: 0.52, [S]: 0.48 },
    draw(g) {
      const r = rim(g);
      return [
        line(g.seg(1 + g.h, 12, 12 - r, 12) + g.seg(12 + r, 12, 23 - g.h, 12), { n: 'line', role: S, part: 'graph' }),
        node(g, 12, 12, 'node')
      ];
    },
    // 提交: the node is set down on the line with a pop
    fx: { t: 'keys', on: ['node'], o: [12, 12], s: [0.6, 1.12], ms: 320 }
  },
  'git-merge': {
    nudge: [1, 0],
    label: '合并分支', key: 'square',
    plan: '主体：三个节点（圆环）；辅助：左边的主线，和从右边节点汇入上方节点的弧线。左边一列偏重，整体右移 1。三个节点的墨量约占四分之三',
    weights: { [P]: 0.75, [S]: 0.25 },
    draw(g) {
      const r = rim(g), R = 12 - 6 - r, x = 1;
      return [
        line(g.seg(6 + x, 6 + r, 6 + x, 18 - r), { n: 'main', role: S, part: 'graph' }),
        line(`M${n(18 + x - r)} 12H${n(6 + x + R)}` + g.arc(6 + x + R, 6 + r, R, 90, 180).replace('M', 'L'), { n: 'merge', role: S, part: 'graph' }),
        node(g, 6 + x, 6, 'n1'),
        node(g, 6 + x, 18, 'n2'),
        node(g, 18 + x, 12, 'n3')
      ];
    },
    // 合并: the branch is drawn from its node into the main line
    fx: { t: 'draw', on: ['merge'] }
  },
  'git-pull-request': {
    label: '合并请求', key: 'square',
    plan: '主体：三个节点（圆环，墨量约占七成）；辅助：左边的主线，右边从节点向上再折向左边的请求线',
    weights: { [P]: 0.69, [S]: 0.31 },
    draw(g) {
      const r = rim(g), c = 3;
      return [
        line(g.seg(6, 6 + r, 6, 18 - r), { n: 'main', role: S, part: 'graph' }),
        line(`M18 ${n(18 - r)}V${6 + c}A${c} ${c} 0 0 0 ${18 - c} 6H13`, { n: 'req', role: S, part: 'graph' }),
        node(g, 6, 6, 'n1'),
        node(g, 6, 18, 'n2'),
        node(g, 18, 18, 'n3')
      ];
    },
    // 发起请求: the request line is drawn from its node toward the main line
    fx: { t: 'draw', on: ['req'] }
  },
  'git-fork': {
    nudge: [0, 1],
    label: '派生', key: 'square',
    plan: '主体：三个节点（圆环）；辅助：从下面的节点分成两路的线。上面两个节点偏重，整体下移 1。三个节点的墨量约占七成',
    weights: { [P]: 0.72, [S]: 0.28 },
    draw(g) {
      const r = rim(g), c = 3, y0 = 1, y = 12 + y0;
      return [
        line(g.seg(12, 18 + y0 - r, 12, y), { n: 'stem', role: S, part: 'graph' }),
        line(`M6 ${n(6 + y0 + r)}V${y - c}A${c} ${c} 0 0 0 ${6 + c} ${y}H${18 - c}A${c} ${c} 0 0 0 18 ${y - c}V${n(6 + y0 + r)}`, { n: 'fork', role: S, part: 'graph' }),
        node(g, 6, 6 + y0, 'n1'),
        node(g, 18, 6 + y0, 'n2'),
        node(g, 12, 18 + y0, 'n3')
      ];
    },
    // 派生: the stem grows up from the source and splits into two
    fx: { t: 'draw', on: ['stem', 'fork'], stagger: 200 }
  },
  braces: {
    label: '花括号', key: 'square',
    light: [],
    plan: '主体：一对花括号（直线和圆弧，中间是尖）',
    weights: { [P]: 1 },
    draw(g) {
      const brace = (k) => { const x = (v) => n(12 + k * (v - 12)), sw = k < 0 ? 1 : 0; return `M${x(10)} 3H${x(9)}A3 3 0 0 ${sw} ${x(6)} 6V9A3 3 0 0 ${1 - sw} ${x(3)} 12A3 3 0 0 ${1 - sw} ${x(6)} 15V18A3 3 0 0 ${sw} ${x(9)} 21H${x(10)}`; };
      return [line(brace(1), { n: 'left', role: P }), line(brace(-1), { n: 'right', role: P })];
    },
    // 展开: the braces open out and close again
    fx: [{ t: 'keys', on: ['left'], x: [-1.2, 0.2], ms: 300 }, { t: 'keys', on: ['right'], x: [1.2, -0.2], ms: 300 }]
  },
  brackets: {
    label: '方括号', key: 'square',
    light: [],
    plan: '主体：一对方括号（圆角和花括号的上下角一致）',
    weights: { [P]: 1 },
    draw(g) {
      const bracket = (k) => { const x = (v) => n(12 + k * (v - 12)), sw = k < 0 ? 1 : 0; return `M${x(8.5)} 3H${x(6)}A3 3 0 0 ${sw} ${x(3)} 6V18A3 3 0 0 ${sw} ${x(6)} 21H${x(8.5)}`; };
      return [line(bracket(1), { n: 'left', role: P }), line(bracket(-1), { n: 'right', role: P })];
    },
    // 展开: the brackets open out and close again
    fx: [{ t: 'keys', on: ['left'], x: [-1, 0.2], ms: 300 }, { t: 'keys', on: ['right'], x: [1, -0.2], ms: 300 }]
  },
  function: {
    anchor: 'base',
    label: '函数', key: 'square',
    light: [], // one word, fx: no letter changes tone
    plan: '主体：字母 f（竖、顶部圆弧和横）；辅助：右下的字母 x，合起来是 fx。两个字母立在同一条基线上，按底边定位',
    weights: { [P]: 0.6, [S]: 0.4 },
    draw(g) {
      return [
        line(`M7 21V7A4 4 0 0 1 11 3H13`, { n: 'f', role: P }),
        line(g.span(2, 11, 12, 11), { n: 'bar', role: P }),
        line(g.seg(15, 15, 21, 21) + g.seg(21, 15, 15, 21), { n: 'x', role: S })
      ];
    },
    // 求值: the x is written after the f
    fx: { t: 'draw', on: ['f', 'bar', 'x'], stagger: 120 }
  },
  variable: {
    label: '变量', key: 'square',
    light: ['x'], // the x is the symbol inside the brackets
    plan: '主体：中间的字母 x；辅助：两侧的圆括号（圆弧）',
    weights: { [P]: 0.36, [S]: 0.64 },
    draw(g) {
      const R = 11, a = (Math.asin(9 / R) * 180) / Math.PI;
      return [
        line(g.arc(14, 12, R, 180 - a, 180 + a), { n: 'lp', role: S }),
        line(g.arc(10, 12, R, -a, a), { n: 'rp', role: S }),
        line(g.seg(8.5, 8.5, 15.5, 15.5) + g.seg(15.5, 8.5, 8.5, 15.5), { n: 'x', role: P })
      ];
    },
    // 赋值: the x turns a quarter turn, landing on itself
    fx: { t: 'rotate', on: ['x'], deg: 90, o: [12, 12] }
  },
  regex: {
    nudge: [-1, 0],
    label: '正则表达式', key: 'square',
    light: [], // one expression, .*: no mark changes tone
    plan: '主体：星号（三条线交于一点）；辅助：左下的句点（实心圆），合起来是 .*。星号在右上偏重，整体左移 1',
    weights: { [P]: 0.74, [S]: 0.26 },
    draw(g) {
      // the dot is placed by its outer edge, so it stays in the corner at every weight
      const cx = 14, cy = 10, L = 8.2 - g.h, k = Math.cos(Math.PI / 6), rd = 1.8 * g.dr;
      return [
        line(g.seg(cx, cy - L, cx, cy + L) + g.seg(cx - L * k, cy - L / 2, cx + L * k, cy + L / 2) + g.seg(cx - L * k, cy + L / 2, cx + L * k, cy - L / 2), { n: 'star', role: P }),
        solid(g.dot(1 + rd, 22 - rd, 1.8), { n: 'dot', role: S })
      ];
    },
    // 匹配: the asterisk turns a sixth of a turn, landing on itself
    fx: { t: 'rotate', on: ['star'], deg: 60, o: [14, 10] }
  },
  cube: {
    label: '立方体', key: 'circle',
    plan: '主体：正六边形外轮廓；细节：中间的 Y 形三条棱（每条和边长一样长，约占四成）',
    weights: { [P]: 0.62, [D]: 0.38 },
    // filled, the edges stop a stroke short of the corners: cut through the round corners,
    // they would leave sharp tips of ink
    ends: 'in',
    draw(g, ctx) {
      const C = 3, pts = hexPts(g, 10, false), c = [12, 12], cube = shell(g.polygon(pts, C), { n: 'cube', role: P });
      // the edges end on the rounded corners' centre line (radius C, half-angle 60°), not at the
      // sharp vertices
      const k = 1 - C * (2 / Math.sqrt(3) - 1) / Math.hypot(pts[1][0] - 12, pts[1][1] - 12);
      const [p1, p3, p5] = [pts[1], pts[3], pts[5]].map(([x, y]) => [12 + (x - 12) * k, 12 + (y - 12) * k]);
      const top = g.pl([p3, c, p5]), front = g.seg(12, 12, ...p1);
      // filled, the front edge is its own line, so all three ends can be moved
      if (ctx?.variant === 'fill') return [cube, line(top, { n: 'edges', role: D, on: 'cube' }), line(front, { n: 'edges1', role: D, on: 'cube' })];
      return [cube, line(top + front, { n: 'edges', role: D, on: 'cube' })];
    },
    // 放下: the cube drops onto its bottom corner and settles
    fx: { t: 'bounce', on: 'all', o: [12, 22], amp: 0.6 },
    allow: { keyline: '正六边形按整像素放竖边，左右各缩进 0.75' }
  },
  layers: {
    label: '图层', key: 'square',
    plan: '主体：最上面的一层（扁菱形）；辅助：下面两层（只露出下沿的折线）',
    weights: { [P]: 0.5, [S]: 0.5 },
    draw(g) {
      const { h } = g, k = 0.42, hd = 4.4, w = hd / k, yc = 7.22, d = 4.6, xe = 3;
      const fold = (dy) => g.pl([[xe, yc + hd + dy - (12 - xe) * k], [12, yc + hd + dy], [24 - xe, yc + hd + dy - (12 - xe) * k]]);
      return [
        line(fold(2 * d), { n: 'l3', role: S }),
        line(fold(d), { n: 'l2', role: S }),
        shell(g.polygon([[12 - w, yc], [12, yc - hd], [12 + w, yc], [12, yc + hd]], [1.2, 1.5, 1.2, 1.5]), { n: 'top', role: P })
      ];
    },
    // 叠放: the layers spread apart and settle back
    fx: [{ t: 'keys', on: ['top'], y: [-1.2, 0.3], ms: 320 }, { t: 'keys', on: ['l2'], y: [-0.6, 0.15], ms: 320 }]
  },
  puzzle: {
    nudge: [1, -1],
    label: '拼图', key: 'square',
    plan: '主体：拼图块（方块，上边和右边各凸出一个圆，左边和下边各凹进一个圆，一个闭合形）。凸起在右上，整体向右上移 1',
    weights: { [P]: 1 },
    draw(g) {
      const { h } = g, dx = 1, dy = -1, x0 = 2 + h + dx, x1 = 18 - h + dx, y0 = 6 + h + dy, y1 = 22 - h + dy, c = 2.75, r = 2.75, e = 1.25, hw = Math.sqrt(r * r - e * e);
      const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
      const d = `M${n(x0)} ${n(y0 + c)}A${c} ${c} 0 0 1 ${n(x0 + c)} ${n(y0)}H${n(mx - hw)}A${r} ${r} 0 1 1 ${n(mx + hw)} ${n(y0)}H${n(x1 - c)}A${c} ${c} 0 0 1 ${n(x1)} ${n(y0 + c)}`
        + `V${n(my - hw)}A${r} ${r} 0 1 1 ${n(x1)} ${n(my + hw)}V${n(y1 - c)}A${c} ${c} 0 0 1 ${n(x1 - c)} ${n(y1)}H${n(mx + hw)}A${r} ${r} 0 1 0 ${n(mx - hw)} ${n(y1)}`
        + `H${n(x0 + c)}A${c} ${c} 0 0 1 ${n(x0)} ${n(y1 - c)}V${n(my + hw)}A${r} ${r} 0 1 0 ${n(x0)} ${n(my - hw)}Z`;
      return [shell(d, { n: 'piece', role: P })];
    },
    // 拼上: the piece lifts out and snaps back into place
    fx: { t: 'keys', on: 'all', x: [0.9, -0.25], y: [-0.9, 0.25], ms: 300 }
  },
  component: {
    label: '组件', key: 'square',
    plan: '主体：四个菱形（转 45° 的圆角方块，排成一圈），一个整体',
    weights: { [P]: 1 },
    light: [],
    allow: { size: '四个菱形排成一圈，凸包是转 45° 的方块，撑满方框也到不了 16' },
    draw(g) {
      const { s } = g, o = 5.9, a = 3.35, side = 2 * a - s, c = 1.6 - g.h;
      return [[12, 12 - o], [12 + o, 12], [12, 12 + o], [12 - o, 12]].map(([x, y], i) => shell(g.rot(x, y, side, side, 45, c), { n: `d${i}`, role: P }));
    },
    // 实例: the four parts spread out and come back together
    fx: [{ t: 'keys', on: ['d0'], y: [-1], ms: 300 }, { t: 'keys', on: ['d1'], x: [1], ms: 300 }, { t: 'keys', on: ['d2'], y: [1], ms: 300 }, { t: 'keys', on: ['d3'], x: [-1], ms: 300 }]
  },
  workflow: {
    label: '工作流', key: 'square',
    plan: '主体：两个步骤（圆角方块，左上和右下）；辅助：连接两步的折线',
    weights: { [P]: 0.8, [S]: 0.2 },
    draw(g) {
      const { h } = g;
      return [
        shell(g.box(2, 2, 10, 10, 2.5), { n: 'a', role: P, vc: 0 }),
        line(`M7 ${12 - h}V15A2 2 0 0 0 9 17H${12 + h}`, { n: 'link', role: S, vc: 1 }),
        shell(g.box(12, 12, 10, 10, 2.5), { n: 'b', role: P, vc: 2 })
      ];
    },
    // 流转: the steps light up in order along the link
    fx: { t: 'variable', on: ['a', 'link', 'b'], mode: 'cumulative', step: 180 }
  },
  network: {
    nudge: [0, -1],
    label: '网络', key: 'square',
    plan: '主体：三个节点（上面一个，下面两个，圆角方块）；辅助：把它们连起来的线。下面两个节点偏重，整体上移 1',
    weights: { [P]: 0.78, [S]: 0.22 },
    draw(g) {
      const { h } = g;
      return [
        line(`M12 ${8 - h}V11` + `M6 ${14 + h}V13A2 2 0 0 1 8 11H16A2 2 0 0 1 18 13V${14 + h}`, { n: 'links', role: S, vc: 1 }),
        shell(g.box(7, 1, 10, 7, 1.75), { n: 'top', role: P, vc: 0 }),
        shell(g.box(2, 14, 8, 7, 1.75), { n: 'left', role: P, vc: 2 }),
        shell(g.box(14, 14, 8, 7, 1.75), { n: 'right', role: P, vc: 2 })
      ];
    },
    // 连通: the signal runs from the top node down to the other two
    fx: { t: 'variable', on: ['top', 'links', ['left', 'right']], mode: 'cumulative', step: 180 }
  },
  'square-terminal': {
    label: '终端（方形）', key: 'square',
    plan: '主体：方形窗口；细节：提示符（尖括号）和光标（短横线），和终端的一样大',
    weights: { [P]: 0.74, [D]: 0.26 },
    draw(g, ctx) {
      // filled, the prompt's tip and the cursor move apart at heavy weights, as in terminal
      const e = ctx?.variant === 'fill' ? Math.max(0, (Math.sqrt(Math.max(0, 4 * g.s * g.s - 9)) - 2.5) / 2) : 0;
      return [shell(g.box(2, 2, 20, 20, 5), { n: 'window', role: P }), ...prompt(g, 2, 22, e)];
    },
    // 等待输入: the cursor blinks
    fx: { t: 'keys', on: ['cursor'], a: [0, 1, 0, 1], ms: 720 }
  },
  'git-compare': {
    label: '比较', key: 'square',
    plan: '主体：两个节点（左上、右下，圆环）；辅助：两条连线，各从一个节点出发，拐过一个圆角，停在另一个节点的同一行上（拐角和合并请求相同）',
    weights: { [P]: 0.52, [S]: 0.48 },
    draw(g) {
      const r = rim(g), c = 3;
      return [
        line(`M18 ${n(18 - r)}V${6 + c}A${c} ${c} 0 0 0 ${18 - c} 6H13`, { n: 'l1', role: S, part: 'graph' }),
        line(`M6 ${n(6 + r)}V${18 - c}A${c} ${c} 0 0 0 ${6 + c} 18H11`, { n: 'l2', role: S, part: 'graph' }),
        node(g, 6, 6, 'n1'),
        node(g, 18, 18, 'n2')
      ];
    },
    // 比较: each change is traced from its node toward the other
    fx: { t: 'draw', on: ['l1', 'l2'] }
  },
  'git-compare-arrows': {
    label: '比较变更', key: 'square',
    plan: '主体：两个节点（左上、右下）；辅助：两条连线，末端是箭头，分别指向对方节点所在的一侧',
    weights: { [P]: 0.46, [S]: 0.54 },
    draw(g) {
      const r = rim(g), c = 3, a = 2.25;
      return [
        line(`M18 ${n(18 - r)}V${6 + c}A${c} ${c} 0 0 0 ${18 - c} 6H12.5` + g.pl([[12.5 + a, 6 - a], [12.5, 6], [12.5 + a, 6 + a]]), { n: 'l1', role: S, part: 'graph' }),
        line(`M6 ${n(6 + r)}V${18 - c}A${c} ${c} 0 0 0 ${6 + c} 18H11.5` + g.pl([[11.5 - a, 18 - a], [11.5, 18], [11.5 - a, 18 + a]]), { n: 'l2', role: S, part: 'graph' }),
        node(g, 6, 6, 'n1'),
        node(g, 18, 18, 'n2')
      ];
    },
    // 交换: the two arrows push toward each other's side and settle
    fx: [{ t: 'keys', on: ['l1'], x: [-1], ms: 300 }, { t: 'keys', on: ['l2'], x: [1], ms: 300 }]
  },
  'git-pull-request-closed': {
    label: '已关闭的合并请求', key: 'square',
    plan: '主体：三个节点（圆环）和右上的叉号（请求已关闭）；辅助：左边的主线和右边节点上方的一小段请求线',
    weights: { [P]: 0.89, [S]: 0.11 },
    draw(g) {
      const r = rim(g), k = 3 - g.h * 0.7;
      return [
        line(g.seg(6, 6 + r, 6, 18 - r), { n: 'main', role: S, part: 'graph' }),
        line(g.seg(18, 18 - r, 18, 12), { n: 'req', role: S, part: 'graph' }),
        node(g, 6, 6, 'n1'),
        node(g, 6, 18, 'n2'),
        node(g, 18, 18, 'n3'),
        line(g.seg(18 - k, 6 - k, 18 + k, 6 + k) + g.seg(18 + k, 6 - k, 18 - k, 6 + k), { n: 'x', role: P })
      ];
    },
    // 关闭: the x is drawn over the end of the request
    fx: { t: 'draw', on: ['x'] }
  },
  'git-pull-request-draft': {
    nudge: [1, 0],
    label: '合并请求草稿', key: 'square',
    plan: '主体：三个节点（圆环）；辅助：左边的主线；细节：右边节点上方两段短线（还没画完的请求线）。右上空，整体右移 1',
    weights: { [P]: 0.84, [S]: 0.08, [D]: 0.08 },
    draw(g) {
      const r = rim(g), x = 1;
      return [
        line(g.seg(6 + x, 6 + r, 6 + x, 18 - r), { n: 'main', role: S, part: 'graph' }),
        node(g, 6 + x, 6, 'n1'),
        node(g, 6 + x, 18, 'n2'),
        node(g, 18 + x, 18, 'n3'),
        line(g.seg(18 + x, 10.5, 18 + x, 11.5), { n: 'd1', role: D, vc: 0 }),
        line(g.seg(18 + x, 5.5, 18 + x, 6.5), { n: 'd2', role: D, vc: 1 })
      ];
    },
    // 起草: the dashes light up one after another, up from the node
    fx: { t: 'variable', on: ['d1', 'd2'], mode: 'cumulative', step: 200 }
  },
  'git-pull-request-create': {
    nudge: [1, 0],
    label: '新建合并请求', key: 'square',
    plan: '主体：两个节点（左边）和右下的加号（新建）；辅助：左边的主线，和从加号上方向上再折向左边的请求线。加号比节点轻，整体右移 1',
    weights: { [P]: 0.72, [S]: 0.28 },
    draw(g) {
      const r = rim(g), c = 3, x = 1;
      return [
        line(g.seg(6 + x, 6 + r, 6 + x, 18 - r), { n: 'main', role: S, part: 'graph' }),
        line(`M${19 + x} 12.5V${6 + c}A${c} ${c} 0 0 0 ${19 + x - c} 6H${13 + x}`, { n: 'req', role: S, part: 'graph' }),
        node(g, 6 + x, 6, 'n1'),
        node(g, 6 + x, 18, 'n2'),
        line(g.span(19 + x, 15, 19 + x, 21) + g.span(16 + x, 18, 22 + x, 18), { n: 'plus', role: P })
      ];
    },
    // 新建: the plus turns a quarter turn, landing on itself
    fx: { t: 'rotate', on: ['plus'], deg: 90, o: [20, 18] }
  },
  'git-branch-plus': {
    nudge: [1, -1],
    label: '新建分支', key: 'square',
    plan: '主体：右上的加号（新建）和左下的节点；辅助：主线和分出去的弧线（停在加号下方）。加号比节点轻，整体向右上移 1',
    weights: { [P]: 0.48, [S]: 0.52 },
    draw(g) { return branchEnd(g, (x, y) => line(g.span(x, y - 3, x, y + 3) + g.span(x - 3, y, x + 3, y), { n: 'mark', role: P })); },
    // 新建: the plus turns a quarter turn, landing on itself
    fx: [{ t: 'draw', on: ['branch'] }, { t: 'rotate', on: ['mark'], deg: 90, o: MARK_AT }]
  },
  'git-branch-minus': {
    nudge: [1, -1],
    label: '删除分支', key: 'square',
    plan: '主体：右上的减号（删除）和左下的节点；辅助：主线和分出去的弧线（和新建分支一样停在下方）。整体向右上移 1',
    weights: { [P]: 0.4, [S]: 0.6 },
    draw(g) { return branchEnd(g, (x, y) => line(g.span(x - 3, y, x + 3, y), { n: 'mark', role: P })); },
    // The minus is drawn on, like every minus mark.
    fx: { t: 'draw', on: ['mark'] }
  },
  'git-commit-vertical': {
    label: '提交（竖向）', key: 'portrait', fit: 'y',
    allow: { size: '提交是一条竖线穿过一个节点，本身细长' },
    plan: '主体：节点（圆环）；辅助：穿过节点的一条竖线（提交横放后竖起来）',
    weights: { [P]: 0.52, [S]: 0.48 },
    draw(g) {
      const r = rim(g);
      return [
        line(g.seg(12, 1 + g.h, 12, 12 - r) + g.seg(12, 12 + r, 12, 23 - g.h), { n: 'line', role: S, part: 'graph' }),
        node(g, 12, 12, 'node')
      ];
    },
    // 提交: the node is set down on the line with a pop
    fx: { t: 'keys', on: ['node'], o: [12, 12], s: [0.6, 1.12], ms: 320 }
  },
  'square-code': {
    label: '代码（方形）', key: 'square',
    ends: 'in',
    light: ['left', 'right'],
    plan: '主体：方形窗口；细节：里面一对尖括号（同代码的尖括号，缩小，不加斜杠）',
    weights: { [P]: 0.7, [D]: 0.3 },
    draw(g, ctx) {
      // the tips keep a clear space from the sides and the open ends from each other; filled,
      // a stroke of ink instead
      const { s, clear } = g, fill = ctx?.variant === 'fill';
      const tip = 2 + 1.5 * s + (fill ? 0.6 : counterOf(s)), end = 12 - (fill ? s : (clear + s) / 2);
      return [
        shell(g.box(2, 2, 20, 20, 5), { n: 'window', role: P }),
        line(g.pl([[end, 8], [tip, 12], [end, 16]]), { n: 'left', role: D, on: 'window' }),
        line(g.pl([[24 - end, 8], [24 - tip, 12], [24 - end, 16]]), { n: 'right', role: D, on: 'window' })
      ];
    },
    // 编辑代码: the brackets open out and close again
    fx: [{ t: 'keys', on: ['left'], x: [-0.8, 0.2], ms: 300 }, { t: 'keys', on: ['right'], x: [0.8, -0.2], ms: 300 }]
  },
  webhook: {
    label: '网络钩子', key: 'live', fit: 'x',
    light: [],
    plan: '主体：三个钩子（各是一段圆弧，接着一条直线伸向下一个钩子的圆心，围成三角形），一个整体',
    weights: { [P]: 1 },
    draw(g) {
      return hooks(g, WEB, 3.76, 200).map((d, i) => line(d, { n: `h${i}`, role: P }));
    },
    // 回调: the hooks are drawn one after another round the triangle
    fx: { t: 'draw', on: ['h0', 'h1', 'h2'], stagger: 140 }
  },
  container: {
    label: '容器', key: 'landscape', fit: 'x',
    ends: 'in',
    plan: '主体：集装箱（横放的圆角长方形）；细节：箱门上的三道竖向压纹',
    weights: { [P]: 0.72, [D]: 0.28 },
    draw(g) {
      return [
        shell(g.box(1, 4, 22, 16, 3.5), { n: 'box', role: P }),
        // the ribs keep the counter clear of the box's top and bottom
        ...[7, 12, 17].map((x, i) => { const y0 = 4 + g.s + counterOf(g.s) + g.h; return line(g.seg(x, y0, x, 24 - y0), { n: `r${i}`, role: D, on: 'box', vc: i }); })
      ];
    },
    // 装载: the box is lifted and set down
    fx: { t: 'bounce', on: 'all', o: [12, 20], amp: 1 }
  },
  binary: {
    label: '二进制', key: 'square', fit: 'y',
    light: [],
    plan: '主体：两行数字 0 1 / 1 0（0 是圆头竖条，1 是竖、斜钩和底横），一组字形；0 是笔画，面性中也不填实',
    weights: { [P]: 1 },
    draw(g) {
      const zero = (x, y) => line(g.box(x, y, 6, 9, 3), { n: `z${y > 10 ? 2 : 1}`, role: P });
      const one = (x, y, k) => line(g.pl([[x - 2.5, y + 2], [x, y + g.h], [x, y + 9 - g.h]]) + g.seg(x - 2.5, y + 9 - g.h, x + 2.5, y + 9 - g.h), { n: `o${k}`, role: P });
      return [zero(3, 2), one(18, 2, 1), one(6, 13, 2), zero(15, 13)];
    },
    // 运算: the digits blink one after another
    fx: { t: 'keys', on: ['z1', 'o1', 'o2', 'z2'], by: true, a: [0.2, 1], stagger: 90 }
  },
  blocks: {
    label: '积木', key: 'square',
    ends: 'out',
    plan: '主体：L 形的三块积木（一个外形，两条分隔线把它分成三格）和右上单独的一块；细节：两条分隔线',
    weights: { [P]: 0.84, [D]: 0.16 },
    draw(g, ctx) {
      const { h, s } = g;
      // filled, the three blocks stand apart, a stroke between them where the seams run
      if (ctx?.variant === 'fill') return [
        shell(g.box(2, 6, 8, 8, 2), { n: 'base', role: P }),
        shell(g.box(2, 14 + s, 8 - s, 8 - s, 2), { n: 'b2', role: P }),
        shell(g.box(10, 14 + s, 8, 8 - s, 2), { n: 'b3', role: P }),
        shell(g.box(14, 2, 8, 8, 2), { n: 'block', role: P })
      ];
      return [
        shell(g.polygon([[2 + h, 6 + h], [10 - h, 6 + h], [10 - h, 14 + h], [18 - h, 14 + h], [18 - h, 22 - h], [2 + h, 22 - h]], [2 - h, 2 - h, 0, 2 - h, 2 - h, 2 - h]), { n: 'base', role: P }),
        line(g.seg(2 + h, 14 + h, 10 - h, 14 + h) + g.seg(10 - h, 14 + h, 10 - h, 22 - h), { n: 'seams', role: D, on: 'base' }),
        shell(g.box(14, 2, 8, 8, 2), { n: 'block', role: P })
      ];
    },
    // 拼装: the loose block is set down into the corner and springs back
    fx: { t: 'keys', on: ['block'], x: [-1.2, 0.2], y: [1.2, -0.2], ms: 300 }
  },
  parentheses: {
    label: '圆括号', key: 'square', fit: 'y',
    light: [],
    plan: '主体：一对圆括号（两段圆弧，和变量的括号同样的弧度）',
    weights: { [P]: 1 },
    draw(g) {
      const R = 11, a = (Math.asin((10 - g.h) / R) * 180) / Math.PI;
      return [line(g.arc(14.5, 12, R, 180 - a, 180 + a), { n: 'left', role: P }), line(g.arc(9.5, 12, R, -a, a), { n: 'right', role: P })];
    },
    // 展开: the brackets open out and close again
    fx: [{ t: 'keys', on: ['left'], x: [-1, 0.2], ms: 300 }, { t: 'keys', on: ['right'], x: [1, -0.2], ms: 300 }]
  },
  bot: {
    label: '机器人', key: 'live', fit: 'x',
    plan: '主体：头（圆角方块）；辅助：天线（竖线和顶端的圆点）和两侧的耳朵（短横线）；细节：两只眼睛（短竖线）',
    weights: { [P]: 0.7, [S]: 0.14, [D]: 0.16 },
    draw(g) {
      const { h } = g;
      return [
        line(g.seg(12, 3.5, 12, 7), { n: 'antenna', role: S, part: 'head' }),
        solid(g.circ(12, 3, 1.6), { n: 'tip', role: S, part: 'head' }),
        line(g.span(1, 14, 3 + h, 14) + g.span(21 - h, 14, 23, 14), { n: 'ears', role: S, part: 'head' }),
        shell(g.box(3, 7, 18, 14, 4.5), { n: 'head', role: P, part: 'head' }),
        line(g.seg(9, 12.5, 9, 15.5) + g.seg(15, 12.5, 15, 15.5), { n: 'eyes', role: D, on: 'head' })
      ];
    },
    // 眨眼: the eyes blink
    fx: { t: 'keys', on: ['eyes'], o: [12, 14], sy: [0.1, 1, 0.1], ms: 420 }
  },
  'circuit-board': {
    label: '电路板', key: 'square',
    ends: 'in',
    plan: '主体：电路板（方块）；细节：两个焊盘（实心圆）和从焊盘拐向板边的两条走线',
    weights: { [P]: 0.64, [D]: 0.36 },
    draw(g) {
      const { h } = g;
      return [
        shell(g.box(2, 2, 20, 20, 5), { n: 'board', role: P }),
        line(`M11 9H12A2 2 0 0 0 14 7V${n(2 + h)}`, { n: 't1', role: D, on: 'board', ends: 'out' }),
        line(`M10 ${n(22 - h)}V17A2 2 0 0 1 12 15H13`, { n: 't2', role: D, on: 'board', ends: 'out' }),
        solid(g.circ(9, 9, 2), { n: 'p1', role: D, on: 'board' }),
        solid(g.circ(15, 15, 2), { n: 'p2', role: D, on: 'board' })
      ];
    },
    // 通电: the traces are drawn from the pads to the edge
    fx: { t: 'draw', on: ['t1', 't2'] }
  },
  diff: {
    label: '差异', key: 'square', fit: 'y', nudge: [0, -1],
    plan: '主体：上面的加号（增加的行）；辅助：下面的减号（删除的行）。减号在下，加号的中心偏下，整体上移 1',
    weights: { [P]: 0.66, [S]: 0.34 },
    draw(g) {
      return [
        line(g.span(12, 1, 12, 17) + g.span(4, 9, 20, 9), { n: 'plus', role: P }),
        line(g.span(4, 20, 20, 20), { n: 'minus', role: S })
      ];
    },
    // 对比: the plus turns a quarter turn, the minus is drawn after it
    fx: [{ t: 'rotate', on: ['plus'], deg: 90, o: [12, 9] }, { t: 'draw', on: ['minus'], delay: 160 }]
  },
  inspect: {
    label: '检查元素', key: 'square',
    plan: '主体：右下的指针（检查的动作）；辅助：方框（右下角留出缺口，给指针让位）',
    weights: { [P]: 0.3, [S]: 0.7 },
    light: ['arrow'],
    draw(g) {
      const { h } = g, c = 5 - h, a = 2 + h, b = 22 - h;
      return [
        line(`M${n(b)} 11V${n(a + c)}A${n(c)} ${n(c)} 0 0 0 ${n(b - c)} ${n(a)}H${n(a + c)}A${n(c)} ${n(c)} 0 0 0 ${n(a)} ${n(a + c)}V${n(b - c)}A${n(c)} ${n(c)} 0 0 0 ${n(a + c)} ${n(b)}H11`, { n: 'frame', role: S }),
        shell(kite(g, [11.5 + g.h, 11.5 + g.h], 12 - g.s), { n: 'arrow', role: P })
      ];
    },
    area: (g) => [{ n: 'frame', d: g.rr(2 + g.h, 2 + g.h, 20 - g.s, 20 - g.s, 5 - g.h) }],
    // 选取: the pointer presses in toward its tip
    fx: { t: 'keys', on: ['arrow'], o: [12, 12], s: [0.86], ms: 200 }
  },
  sitemap: {
    label: '站点地图', key: 'live',
    plan: '主体：上面的首页（宽 10，比子页面大，让上下的分量相当）和下面三个子页面（圆角方框，各宽 6）；辅助：把它们连起来的树状连线（一条横线带两侧的竖线，和从首页穿下来的中线）',
    weights: { [P]: 0.7, [S]: 0.3 },
    draw(g) {
      const { h } = g, top = 17 + h;
      return [
        line(`M4 ${n(top)}V14A2 2 0 0 1 6 12H18A2 2 0 0 1 20 14V${n(top)}M12 ${n(9 - h)}V${n(top)}`, { n: 'tree', role: S, part: 'map' }),
        shell(g.box(7, 1, 10, 8, 2), { n: 'root', role: P, part: 'map' }),
        shell(g.box(1, 17, 6, 6, 1.5) + g.box(9, 17, 6, 6, 1.5) + g.box(17, 17, 6, 6, 1.5), { n: 'pages', role: P, part: 'map' })
      ];
    },
    // The map is laid out: the links run down from the home page, then the pages below light up.
    fx: [{ t: 'draw', on: ['tree'] }, { t: 'keys', on: ['pages'], a: [0.2, 1], ms: 360 }]
  },
  'git-graph': {
    label: '提交图', key: 'square',
    plan: '主体：三个节点（圆环，和其余 git 图标同样大）；辅助：左边连接两个节点的线、中间贯穿上下的主线，和从右上节点弯下汇入主线的分支',
    weights: { [P]: 0.6, [S]: 0.4 },
    draw(g) {
      const r = rim(g);
      return [
        line(g.seg(6, 6 + r, 6, 18 - r) + g.seg(12, 2 + g.h, 12, 22 - g.h), { n: 'lines', role: S, part: 'graph' }),
        line(`M18 ${n(6 + r)}C18 12 12 11.5 12 16.5`, { n: 'branch', role: S, part: 'graph' }),
        shell(g.ring(6, 6, NODE) + g.ring(6, 18, NODE), { n: 'nodes', role: P, part: 'graph' }),
        node(g, 18, 6, 'n3')
      ];
    },
    // A branch is merged: it is drawn from its node down into the main line.
    fx: [{ t: 'draw', on: ['branch'] }, { t: 'keys', on: ['n3'], o: [18, 6], s: [0.6, 1.1], ms: 320 }]
  },
  'git-merge-conflict': {
    label: '合并冲突', key: 'square',
    plan: '主体：左上的叉号（冲突）和右下的节点（圆环），叉号按方形参考线缩小到 8；辅助：从叉号右边折下到节点的合并线，和叉号下方的主线',
    weights: { [P]: 0.55, [S]: 0.45 },
    draw(g) {
      const r = rim(g), k = 3.5 - g.h * 0.5;
      return [
        line(g.seg(6, 12.5, 6, 22 - g.h), { n: 'main', role: S }),
        line(`M12 6H15A3 3 0 0 1 18 9V${n(18 - r)}`, { n: 'req', role: S, part: 'graph' }),
        node(g, 18, 18, 'node'),
        line(g.seg(6 - k, 6 - k, 6 + k, 6 + k) + g.seg(6 + k, 6 - k, 6 - k, 6 + k), { n: 'x', role: P })
      ];
    },
    // A conflict: the merge line runs down to the node and the cross is written over the source.
    fx: [{ t: 'draw', on: ['req'] }, { t: 'draw', on: ['x'] }]
  },
  logs: {
    label: '日志', key: 'square',
    plan: '主体：三行记录的正文（长线）；辅助：每行前面的时间和级别（两个实心点，六个点作为一组，比正文轻）',
    weights: { [P]: 0.6, [S]: 0.4 },
    draw(g) {
      const ys = [3, 12, 21];
      return [
        solid(ys.map((y) => g.dot(3.5, y, 0.8) + g.dot(7.5, y, 0.8)).join(''), { n: 'marks', role: S }),
        ...ys.map((y, i) => line(g.span(11, y, 22, y), { n: `l${i}`, role: P }))
      ];
    },
    // New lines are written to the log, one after another.
    fx: { t: 'draw', on: ['l0', 'l1', 'l2'], stagger: 140 }
  },
  lambda: {
    label: 'Lambda', key: 'portrait',
    light: [], // one letter
    plan: '主体：字母 λ（从左上的钩向右下的长笔画，和从中间斜向左下的短腿）',
    weights: { [P]: 1 },
    draw(g) {
      // the letter runs from 1 to 23 by its outer edges; the leg starts on the long stroke
      const t = 1 + g.h, b = 23 - g.h;
      return [
        line(`M4 ${t}H5.7Q8.2 ${t} 9.2 ${t + 2.4}L15.6 ${b - 2.4}Q16.6 ${b} 19.1 ${b}H20`, { n: 'stroke', role: P, part: 'l' }),
        line(g.seg(9.2 + (10.5 - t - 2.4) * 6.4 / (b - t - 4.8), 10.5, 4.5, b), { n: 'leg', role: P, part: 'l' })
      ];
    },
    // The letter is written: the long stroke first, then the leg.
    fx: { t: 'draw', on: ['stroke', 'leg'], stagger: 220 }
  },
  'axis-3d': {
    label: '三维坐标轴', key: 'square', nudge: [1, -1],
    plan: '主体：竖轴和横轴（L 形，转角圆）；辅助：从原点斜向右上的纵深轴（三段虚线）。L 形的分量在左下，整体向右上移 1',
    weights: { [P]: 0.8, [S]: 0.2 },
    draw(g) {
      return [
        line(`M4 ${1 + g.h}V17.5A2.5 2.5 0 0 0 6.5 20H${23 - g.h}`, { n: 'axes', role: P }),
        ...[[8.4, 15.6], [12.6, 11.4], [16.8, 7.2]].map(([x, y], i) => line(g.seg(x, y, x + 1.1, y - 1.1), { n: `d${i}`, role: S }))
      ];
    },
    // The axes are drawn out from the origin, then the depth axis comes forward dash by dash.
    fx: [{ t: 'draw', on: ['axes'] }, { t: 'keys', on: [['d0'], ['d1'], ['d2']], by: true, stagger: 120, a: [0.15, 1], ms: 320 }]
  },
  'scale-3d': {
    label: '三维缩放', key: 'live',
    plan: '主体：L 形的两条轴和从原点斜出的一条轴；辅助：两条轴末端的拖动手柄（小圆环，比轴略轻）。L 形的分量在左下，整体放在右上',
    allow: { keyline: '两个手柄已到可用区域的上边和右边，左下的 L 形偏重，左边和下边各留 1' },
    weights: { [P]: 0.55, [S]: 0.45 },
    draw(g) {
      return [
        line('M5 9.75V16.75A2.25 2.25 0 0 0 7.25 19H14.25M5.7 18.3L12 12', { n: 'axes', role: P }),
        line(g.ring(5, 4, 3), { n: 'ha', role: S }),
        line(g.ring(20, 19, 3), { n: 'hb', role: S })
      ];
    },
    // Scaling: the two handles are pulled in toward the origin and the axes shorten with them.
    fx: [
      { t: 'keys', on: ['axes'], o: [5, 19], gx: [0.82], gy: [0.82], ms: 380 },
      { t: 'keys', on: ['ha'], y: [1.85], ms: 380 },
      { t: 'keys', on: ['hb'], x: [-1.85], ms: 380 }
    ]
  },
  'search-code': {
    label: '代码搜索', key: 'square',
    light: ['code'],
    plan: '主体：镜片里的一对尖括号 <>；辅助：放大镜（与搜索同形）。括号离镜片至少 2（中宫），两只之间也留出间距',
    weights: { [P]: 0.2, [S]: 0.8 },
    draw(g, ctx) {
      // the brackets fit in the lens with clear space round them; the gap between them widens with
      // the stroke (in the fill a stroke and a half, so the ink between them keeps its width)
      const R = 9, c = 11, k = (R - g.h) / Math.SQRT2, m = R - g.s - (ctx?.variant === 'fill' ? g.clear : counterOf(g.s)) - g.h;
      const gap = Math.max(3.5, (ctx?.variant === 'fill' ? 1.75 : 1.5) * g.s + 0.5), w = m - gap / 2, a = Math.min(2.5, 0.72 * m);
      return [
        shell(g.ring(c, c, R), { n: 'lens', role: S }),
        line(g.seg(c + k, c + k, 22 - g.h, 22 - g.h), { n: 'handle', role: S }),
        line(g.pl([[c - gap / 2, c - a], [c - gap / 2 - w, c], [c - gap / 2, c + a]]) + g.pl([[c + gap / 2, c - a], [c + gap / 2 + w, c], [c + gap / 2, c + a]]), { n: 'code', role: P, on: 'lens' })
      ];
    },
    // Searching, as search: the magnifier circles once.
    fx: { t: 'orbit', on: 'all', R: 0.9 }
  },
  //NEW
};

// database with a badge, fill variant: the can's outline as straight pieces, so the badge's notch
// can clip it (lessDisc takes circular arcs only); the middle ring would leave a thin rim
// against the notch, so the fill keeps the top ring only, raised a little at heavy weights.
const canPts = {
  ...SET.database,
  draw(g, ctx) {
    const L = SET.database.draw(g, ctx);
    if (ctx?.variant !== 'fill') return L;
    const { rx, ry, top, bot } = can(g), pts = [];
    for (let k = 0; k <= 24; k++) { const a = Math.PI + (Math.PI * k) / 24; pts.push([12 + rx * Math.cos(a), top + ry * Math.sin(a)]); }
    for (let k = 0; k <= 24; k++) { const a = (Math.PI * k) / 24; pts.push([12 + rx * Math.cos(a), bot + ry * Math.sin(a)]); }
    return L.map((l) => (l.n === 'can' ? { ...l, d: g.pl(pts, true) } : l));
  }
};
const noMid = (L, g) => L.filter((l) => l.n !== 'r2').map((l) => (l.n === 'r1' && g.s > 2 ? { ...l, tf: `translate(0 ${n(-(g.s - 2) * 1.6)})` } : l));

// layers-plus, fill: the folds below keep their left arms only, each stopping a stroke outside
// the badge's notch, so the notch does not shave an end into a thin wedge.
function foldClear(L, g, { x, y, R }) {
  return L.map((l) => {
    if (l.n !== 'l2' && l.n !== 'l3') return l;
    const [a, b] = l.d.match(/-?[\d.]+/g).map(Number).reduce((o, v, i) => (i % 2 ? o[o.length - 1].push(v) : o.push([v]), o), []);
    const dx = b[0] - a[0], dy = b[1] - a[1];
    let t = 1; while (t > 0 && Math.hypot(a[0] + dx * t - x, a[1] + dy * t - y) < R + g.s) t -= 0.01;
    return { ...l, d: g.seg(a[0], a[1], a[0] + dx * t, a[1] + dy * t) };
  });
}

// globe-code, fill: the equator and the two meridians stop a stroke clear of the badge's notch, so
// none of them leaves a wedge of ink against it.
function globeClear(L, g, notch) {
  const lim = notch.R + g.h + g.s + g.h;
  return clearNotch(['equator'])(L, g, notch).map((l) => {
    if (l.n !== 'west' && l.n !== 'east') return l;
    const k = l.n === 'east' ? 1 : -1, [, w, R] = l.d.match(/A([\d.]+) ([\d.]+)/).map(Number), at = (t) => [12 + k * w * Math.sin(t), 12 - R * Math.cos(t)];
    let t = Math.PI; while (t > 0 && Math.hypot(at(t)[0] - notch.x, at(t)[1] - notch.y) < lim) t -= 0.01;
    const [x, y] = at(t);
    return { ...l, d: `M12 ${n(12 - R)}A${n(w)} ${n(R)} 0 0 ${k > 0 ? 1 : 0} ${n(x)} ${n(y)}`, ends: 'keep' };
  });
}

// Variants made by rule (kit.mjs) of the icons above.
export default {
  ...SET,
  // the middle and lower legs on the right lie under the slash: only scraps of them would be
  // left, so they are left out
  'bug-off': off({ ...slash(lineFix(SET.bug, (L) => L.map((l) => (l.n === 'legs' ? { ...l, d: l.d.match(/M[^M]*/g).filter((_, i) => i !== 3 && i !== 5).join('') } : l))), { label: '调试关闭' }), allow: { sliver: '斜线的间隙以 45° 切过外形，切口两侧是斜角，与线性变体的斜线一致；不是夹出来的碎块' } }, 'bug', { t: 'keys', on: ['head', 'legs', 'body', 'seam'], o: [12, 14], s: [0.88], ms: 240 }),
  'database-plus': { ...tidy(notched(badge(canPts,  'plus', { label: '添加数据库' }), noMid)), fx: { t: 'rotate', on: ['badge'], deg: 90, oBadge: true } },
  'database-minus': { ...tidy(notched(badge(canPts,  'minus', { label: '移除数据库' }), noMid)), fx: { t: 'draw', on: ['badge'] } },
  'database-check': { ...tidy(notched(badge(canPts,  'check', { label: '数据库已连接' }), noMid)), fx: { t: 'draw', on: ['badge'] } },
  'layers-plus': { ...tidy(notched(badge(SET.layers, 'plus', { label: '添加图层' }), foldClear)), fx: { t: 'rotate', on: ['badge'], deg: 90, oBadge: true } },
  'webhook-off': off({ ...slash(SET.webhook, { label: '网络钩子关闭' }), allow: { sliver: '斜线的间隙以 45° 切过外形，切口两侧是斜角，与线性变体的斜线一致；不是夹出来的碎块' } }, 'webhook', { t: 'keys', on: ['h0', 'h1', 'h2'], o: [12, 12.8], s: [0.9], ms: 240 }),
  // the right eye lies along the slash: only a sliver of it would show, so it is left out; the left
  // eye starts lower as the stroke grows, so it keeps clear of the slash
  'bot-off': off({ ...slash(lineFix(SET.bot, (L, g) => L.map((l) => (l.n === 'eyes' ? { ...l, d: g.seg(9, 12.5 + Math.max(0, Math.SQRT2 * (g.s + clearOf(g.s)) - 3.5 + 0.05), 9, 15.5) } : l))), { label: '机器人关闭' }), allow: { sliver: '斜线的间隙以 45° 切过外形，切口两侧是斜角，与线性变体的斜线一致；不是夹出来的碎块' } }, 'bot', { t: 'keys', on: ['eyes'], o: [12, 14], sy: [0.1], ms: 260 }),
  'database-x': { ...tidy(notched(badge(canPts, 'x', { label: '删除数据库' }), noMid)), fx: { t: 'rotate', on: ['badge'], deg: 90, oBadge: true } },
  'layers-minus': { ...tidy(notched(badge(SET.layers, 'minus', { label: '移除图层' }), foldClear)), fx: { t: 'draw', on: ['badge'] } },
  // A bug with a play mark: the program is run under the debugger.
  'bug-play': { ...tidy(notched(markBadge(SET.bug, playMark, { label: '调试运行' }), clearNotch(['legs', 'seam']))), allow: { poke: '徽标的缺口正好切在右上那条腿和虫身的接点上，虫身的断口压在腿下，只在细字重露出一点' }, fx: { t: 'wiggle', on: ['head', 'legs', 'body', 'seam'], o: [12, 14], deg: 8, hz: 3.4 } },
  // A database with a circling arrow: a backup is made.
  'database-backup': { ...tidy(notched(markBadge(canPts, (g, x, y) => {
    const r = 3 - g.h, a1 = 200, e = [x + r * Math.cos(a1 * Math.PI / 180), y + r * Math.sin(a1 * Math.PI / 180)], k = 1.6;
    // the head points the way the arc travels (clockwise) into its tip, along the chord over its
    // last 2 units (on so small an arc the tangent at the very tip turns too far), its two arms at
    // 45° either side of that direction
    const b0 = a1 * Math.PI / 180 - 2 / r, q = [x + r * Math.cos(b0), y + r * Math.sin(b0)], L = Math.hypot(e[0] - q[0], e[1] - q[1]);
    const t = [(e[0] - q[0]) / L, (e[1] - q[1]) / L];
    const arm = (q) => { const c = Math.cos(q), sn = Math.sin(q); return [e[0] - k * (t[0] * c - t[1] * sn), e[1] - k * (t[0] * sn + t[1] * c)]; };
    return line(g.arc(x, y, r, -70, a1) + g.pl([arm(Math.PI / 4), e, arm(-Math.PI / 4)]));
  }, { label: '数据库备份' }), noMid)), fx: { t: 'rotate', on: ['badge'], deg: 360, oBadge: true } },
  // A database with a bolt: it is sped up.
  'database-zap': { ...tidy(notched(markBadge(canPts, boltMark, { label: '数据库加速' }), noMid)), fx: { t: 'wiggle', on: ['badge'], oBadge: true, deg: 14, hz: 4 } },
  // A globe with a code mark: the code of a web page. The globe turns as globe does.
  'globe-code': { ...eastToEquator(tidy(notched(markBadge({ name: 'globe', key: 'circle', label: '地球', light: ['west', 'east', 'equator', 'back'], draw: globeParts }, (g, x, y) => line(g.pl([[x - 1.75, y - 2.25], [x - 3 - g.h * 0.3, y], [x - 1.75, y + 2.25]]) + g.pl([[x + 1.75, y - 2.25], [x + 3 + g.h * 0.3, y], [x + 1.75, y + 2.25]])), { label: '网页代码' }), globeClear))), fx: globeTurn, allow: { poke: '经线转到球的边缘时与赤道的端点重合，是立体转动的一部分，不是穿出' } },
  //VAR
};
