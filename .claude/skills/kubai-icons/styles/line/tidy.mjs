// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// Clean cuts in the line variants: see tidy() below.
import { n } from './parts.mjs';
import { gapOf, clearOf, trimForBadge } from './kit.mjs';
import { parse, flatten, distance, inside } from './ends.mjs';
/**
 * Cuts that leave a real piece of the part behind (GUIDE.md §3.1, §4.4), in the line variants.
 * Where a part in front cuts the one behind (gap, occ, a slash's cut) or a mark trims it (a
 * badge), each piece left must be a real piece of it. tidy() follows the cut along the part
 * behind and tidies what it leaves:
 *   - a cut end on a straight shorter than `hook` before a corner (a box's side just below its
 *     round corner) goes back to the corner; a small corner left so, or a short bit of a curve
 *     left at a cut end, goes too, back to the straight before it;
 *   - a piece shorter than SCRAP with a cut end (a brick joint under a mark, a scrap of a hand
 *     beside a slash) goes;
 *   - where a mark would leave two cut ends closer than a stroke and the clear space (a head
 *     ring grazed by the mark), its trim widens until they are that far apart.
 * A badge's trim replaces kit.mjs's own (measured against the mark's path as a polyline, a little
 * wider than kit.mjs's sampled points, so kit.mjs then finds the strokes clear). For the other
 * cuts the part is left as it is unless something is tidied; then each cut end that stays runs on
 * under the cut (as far as the cut covers it whole), whose band still gives it its shape.
 */
export const HOOK = 2, SCRAP = 3;
export function tidy(v, opts = {}) {
  // an icon may set its own limits (tidy: { hook, scrap })
  const { hook = HOOK, scrap = SCRAP } = { ...opts, ...v.tidy };
  return {
    ...v,
    draw(g, ctx) {
      const L = v.draw(g, ctx);
      if (ctx?.variant === 'fill') return L;
      const marks = L.filter((l) => l.part === 'badge' && !l.tf), ink = marks.length ? flatten(marks.map((l) => l.d).join('')) : [];
      const clear = g.s + gapOf(g.s), apart = g.s + clearOf(g.s);
      return L.flatMap((l, i) => {
        if (l.part === 'badge' || l.tf || l.sc || (l.k !== 'line' && l.k !== 'shell')) return [l];
        // the mark's trim
        if (marks.length && trimForBadge(l.d, (p) => distance(p, ink) < clear) !== null) {
          const own = endsOf(l.d), cutEnds = (d) => endsOf(d).filter((p) => !own.some((q) => dist(p, q) < 0.05));
          const tight = (t) => cutEnds(t).some((p, j, E) => E.some((q, k) => k > j && dist(p, q) < apart));
          const trim = (e) => tidyRuns(l.d, (p) => distance(p, ink) < clear + e, { hook, scrap, ext: 0, always: true });
          let d = trim(0);
          for (let e = 0.1; d && tight(d) && e < 3; e += 0.1) d = trim(e);
          return d ? [{ ...l, k: 'line', d }] : [];
        }
        // the bands of the parts in front (kit.mjs render: bands)
        const front = L.slice(i + 1).filter((m) => (m.part ?? m) !== (l.part ?? l) && !m.ghost && (m.cut || m.gap || m.occ));
        if (!front.length || front.some((m) => m.tf || m.sc)) return [l];
        const hidden = front.map((m) => {
          if (m.cut) { const [A, B] = flatten(m.cut.d)[0]; return (p, e) => segDist(p, A, B) < m.cut.w / 2 - e; }
          const P = flatten(m.d), w = (m.k === 'solid' ? 0 : g.h) + gapOf(g.s), area = m.occ || m.k === 'solid';
          // a front line's filled band (occ) has flat ends
          const far = m.occ && m.k === 'line' ? (p, e) => buttDist(p, P, e) : (p) => distance(p, P);
          return (p, e) => (area && inside(p, P) ? -distance(p, P) : far(p, e)) < w - e;
        });
        const t = tidyRuns(l.d, (p, e = 0) => hidden.some((f) => f(p, e)), { hook, scrap, ext: 2 * g.s + gapOf(g.s), cap: g.h });
        return t === null ? [l] : t ? [{ ...l, d: t }] : [];
      });
    }
  };
}
/** Every icon of a set tidied. */
export const tidied = (set) => Object.fromEntries(Object.entries(set).map(([k, v]) => [k, tidy(v)]));
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
function segDist(p, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
}
// The distance from p to polylines P stroked with flat ends, Infinity past an end; e keeps a
// point that far in from the ends.
function buttDist(p, P, e = 0) {
  let best = Infinity;
  for (const Q of P) for (let k = 1; k < Q.length; k++) {
    const a = Q[k - 1], b = Q[k], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
    const t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L;
    if ((k === 1 && t < e) || (k === Q.length - 1 && t > L - e)) continue;
    const u = Math.max(0, Math.min(L, t));
    best = Math.min(best, Math.hypot(p[0] - a[0] - (u * dx) / L, p[1] - a[1] - (u * dy) / L));
  }
  return best;
}
// The ends of a path's open subpaths.
function endsOf(d) {
  const ends = [];
  let start = null, last = null;
  for (const { c, a } of parse(d)) {
    if (c === 'M') { if (start) ends.push(start, last); start = last = a; }
    else if (c === 'Z') start = null;
    else last = a.slice(-2);
  }
  if (start) ends.push(start, last);
  return ends;
}
// A path as subpaths of segments { k: 'L' | 'C' | 'A', a, b, ... } (absolute, via ends.mjs).
function segsOf(d) {
  const subs = [];
  let x = 0, y = 0, cur = null;
  for (const { c, a } of parse(d)) {
    if (c === 'M') { cur = { segs: [], closed: false, o: a }; subs.push(cur); [x, y] = a; continue; }
    if (c === 'Z') { if (dist([x, y], cur.o) > 1e-6) cur.segs.push({ k: 'L', a: [x, y], b: cur.o }); cur.closed = true; [x, y] = cur.o; continue; }
    if (c === 'L') cur.segs.push({ k: 'L', a: [x, y], b: a });
    else if (c === 'C') cur.segs.push({ k: 'C', a: [x, y], c1: a.slice(0, 2), c2: a.slice(2, 4), b: a.slice(4) });
    else if (c === 'Q') cur.segs.push({ k: 'C', a: [x, y], c1: [x + (2 / 3) * (a[0] - x), y + (2 / 3) * (a[1] - y)], c2: [a[2] + (2 / 3) * (a[0] - a[2]), a[3] + (2 / 3) * (a[1] - a[3])], b: a.slice(2) });
    else if (c === 'A') {
      // the centre form of an elliptical arc (SVG 1.1, F.6.5)
      let [rx, ry, rot, large, sweep, bx, by] = a;
      const ph = (rot * Math.PI) / 180, cs = Math.cos(ph), sn = Math.sin(ph), dx = (x - bx) / 2, dy = (y - by) / 2;
      const x1 = cs * dx + sn * dy, y1 = -sn * dx + cs * dy;
      rx = Math.abs(rx); ry = Math.abs(ry);
      const lam = (x1 * x1) / (rx * rx) + (y1 * y1) / (ry * ry);
      if (lam > 1) { rx *= Math.sqrt(lam); ry *= Math.sqrt(lam); }
      const num = rx * rx * ry * ry - rx * rx * y1 * y1 - ry * ry * x1 * x1, den = rx * rx * y1 * y1 + ry * ry * x1 * x1;
      const co = (large === sweep ? -1 : 1) * Math.sqrt(Math.max(0, num / (den || 1e-12))), cxp = (co * rx * y1) / ry, cyp = (-co * ry * x1) / rx;
      const ang = (ux, uy, vx, vy) => Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
      const t1 = ang(1, 0, (x1 - cxp) / rx, (y1 - cyp) / ry);
      let dt = ang((x1 - cxp) / rx, (y1 - cyp) / ry, (-x1 - cxp) / rx, (-y1 - cyp) / ry);
      if (!sweep && dt > 0) dt -= 2 * Math.PI; else if (sweep && dt < 0) dt += 2 * Math.PI;
      cur.segs.push({ k: 'A', a: [x, y], b: [bx, by], o: [cs * cxp - sn * cyp + (x + bx) / 2, sn * cxp + cs * cyp + (y + by) / 2], rx, ry, rot, ph, t1, dt });
    }
    [x, y] = a.slice(-2);
  }
  return subs.filter((u) => u.segs.length);
}
const lerp = (p, q, u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];
function segAt(sg, u) {
  if (sg.k === 'L') return lerp(sg.a, sg.b, u);
  if (sg.k === 'A') { const t = sg.t1 + sg.dt * u, c = Math.cos(sg.ph), s = Math.sin(sg.ph); return [sg.o[0] + sg.rx * Math.cos(t) * c - sg.ry * Math.sin(t) * s, sg.o[1] + sg.rx * Math.cos(t) * s + sg.ry * Math.sin(t) * c]; }
  const p = lerp(sg.a, sg.c1, u), q = lerp(sg.c1, sg.c2, u), w = lerp(sg.c2, sg.b, u);
  return lerp(lerp(p, q, u), lerp(q, w, u), u);
}
// The piece of a segment from u to v, as a path command drawn on from segAt(sg, u).
function segPiece(sg, u, v) {
  const pt = (p) => `${n(p[0])} ${n(p[1])}`;
  if (sg.k === 'L') return `L${pt(segAt(sg, v))}`;
  if (sg.k === 'A') return `A${n(sg.rx)} ${n(sg.ry)} ${n(sg.rot)} ${Math.abs(sg.dt * (v - u)) > Math.PI ? 1 : 0} ${sg.dt > 0 ? 1 : 0} ${pt(segAt(sg, v))}`;
  const st = [sg.a, sg.c1, sg.c2, sg.b];
  const at = (u1, u2, u3) => { const r1 = [lerp(st[0], st[1], u1), lerp(st[1], st[2], u1), lerp(st[2], st[3], u1)]; const r2 = [lerp(r1[0], r1[1], u2), lerp(r1[1], r1[2], u2)]; return lerp(r2[0], r2[1], u3); };
  return `C${pt(at(u, u, v))} ${pt(at(u, v, v))} ${pt(segAt(sg, v))}`;
}
/**
 * The pieces of path d that a cut leaves (where under(p) does not hold), tidied as tidy() says,
 * or null when there is nothing to tidy (unless `always`). Each cut end that stays runs on up to
 * `ext` under the cut, so the cut's band, not the end's round cap, still gives it its shape; an
 * end of the path that lies under the cut but shows its round cap (`cap`) beside it goes.
 */
function tidyRuns(d, under, { hook = HOOK, scrap = SCRAP, ext = 2, cap = 1, always = false } = {}) {
  const subs = segsOf(d);
  if (!subs.length) return null;
  let changed = false;
  const out = subs.map(({ segs, closed }) => {
    // samples along the subpath: segment k, parameter u, point p, length s from the start
    const S = [];
    segs.forEach((sg, k) => {
      let L = 0;
      for (let j = 1; j <= 16; j++) L += dist(segAt(sg, (j - 1) / 16), segAt(sg, j / 16));
      const N = Math.max(8, Math.ceil(L / 0.05));
      for (let j = k ? 1 : 0; j <= N; j++) {
        const p = segAt(sg, j / N);
        S.push({ k, u: j / N, p, s: S.length ? S.at(-1).s + dist(S.at(-1).p, p) : 0, hid: under(p) });
      }
    });
    const T = S.length, K = segs.length, total = S[T - 1].s;
    // indices run on past the end of a closed subpath (x + T is x once round)
    const at = (x) => S[((x % T) + T) % T], len = (x, y) => (Math.floor(y / T) - Math.floor(x / T)) * total + at(y).s - at(x).s;
    const path = (x, y) => {
      const G = [];
      for (let z = x; z <= y; z++) { const q = at(z); if (G.length && G.at(-1).k === q.k) G.at(-1).u1 = q.u; else G.push({ k: q.k, u0: G.length ? 0 : q.u, u1: q.u }); }
      const P = segAt(segs[G[0].k], G[0].u0);
      return `M${n(P[0])} ${n(P[1])}` + G.filter((r) => r.u1 > r.u0).map((r) => segPiece(segs[r.k], r.u0, r.u1)).join('');
    };
    if (!S.some((q) => q.hid)) return path(0, T - 1) + (closed ? 'Z' : '');
    // an end of the path under the cut whose round cap still shows beside it goes, and so does
    // ink the cut leaves along the edge of a stretch it hides (a sliver of a ring grazed by a
    // band): what is under the cut further than `ext` from its ends is not drawn
    S.forEach((q) => { q.full = q.hid && under(q.p, cap); });
    const near = 1.5 * cap;
    if (!closed && [S[0], S[T - 1]].some((q) => q.hid && !q.full)) changed = true;
    for (let x = 0; x < T && !changed; x++) {
      if (!S[x].hid || S[x].full) continue;
      let l = x, r = x;
      while (l > (closed ? x - T : 0) && at(l - 1).hid) l--;
      while (r < (closed ? x + T : T - 1) && at(r + 1).hid) r++;
      // how far along the path to the nearest end of what is left in view (none past a path end)
      const dl = !closed && l === 0 ? Infinity : len(l, x), dr = !closed && r === T - 1 ? Infinity : len(x, r);
      if (Math.min(dl, dr) > near) changed = true;
    }
    // runs of samples left in view, [first, last]; on a closed subpath one may run round the start
    const runs = [];
    for (let x = 0; x < T; x++) if (!S[x].hid && (x === 0 || S[x - 1].hid)) { let y = x; while (y + 1 < T && !S[y + 1].hid) y++; runs.push([x, y]); }
    if (closed && runs.length > 1 && runs[0][0] === 0 && runs.at(-1)[1] === T - 1) { const f = runs.shift(); runs.at(-1)[1] = f[1] + T; }
    const ang = (k, u) => { const sg = segs[k], p = segAt(sg, Math.max(0, u - 0.002)), q = segAt(sg, Math.min(1, u + 0.002)); return Math.atan2(q[1] - p[1], q[0] - p[0]); };
    const bend = (a, b) => Math.abs(Math.atan2(Math.sin(b - a), Math.cos(b - a)));
    const straight = (k) => segs[k].k === 'L';
    // how far segment k turns, from its start to its end
    const turnOf = (k) => { let t = 0; for (let j = 1; j <= 16; j++) t += bend(ang(k, (j - 1) / 16), ang(k, j / 16)); return t; };
    // the joint where segment k runs into k2 is a corner: a curve, or a turn of over 30°
    const corner = (k, k2) => !straight(k) || !straight(k2) || bend(ang(k, 1), ang(k2, 0)) > Math.PI / 6;
    // from the cut end at sample x, running on in direction dir (+1, -1) towards y: where the
    // end goes back to. Past a straight shorter than `hook` before a corner, and then past that
    // corner too when it is small (under 2.5 long); or, when the cut falls in a corner, past the
    // rest of it when that is shorter than `hook`. A corner is one or more curves in a row, and
    // only one that turns no more than a box's corner goes (a star's point stays).
    let dir0 = 1, lim = 0;
    // the segment the run goes along from sample a, and the sample where that segment ends
    const step = (a) => {
      const k = at(dir0 > 0 ? a + 1 : a).k;
      let e = a + dir0;
      if (dir0 > 0) while (e < lim && !(at(e).k === k && at(e).u === 1)) e++;
      else { while (e > lim && at(e).k === k) e--; }
      const done = dir0 > 0 ? e >= lim : at(e).k === k || e <= lim;
      return { k, e, done: done || (!closed && (k + dir0 < 0 || k + dir0 >= K)) };
    };
    // past the curves in a row from a: where they end, how long they are and how far they turn
    const curves = (a) => {
      let e = a, L = 0, turn = 0;
      for (let st = step(e); !straight(st.k); st = step(e)) {
        if (st.done) return null;
        L += Math.abs(len(Math.min(e, st.e), Math.max(e, st.e))); turn += turnOf(st.k); e = st.e;
      }
      return e === a ? null : { e, L, turn };
    };
    const SMALL = 2.5, BOX = (2 * Math.PI) / 3 + 0.05;
    const back = (x, y, dir) => {
      dir0 = dir; lim = y;
      const st = step(x);
      if (st.done) return x;
      if (straight(st.k)) {
        // a straight may be drawn as several in a row that barely turn (an arc in short pieces)
        let e = x, k = st.k;
        for (let t = st; ; t = step(e)) {
          e = t.e; k = t.k;
          const k2 = (k + dir + K) % K;
          if (t.done || Math.abs(len(Math.min(x, e), Math.max(x, e))) >= hook) return x;
          if (dir > 0 ? corner(k, k2) : corner(k2, k)) break;
        }
        const c = curves(e);
        return c && c.L < SMALL && c.turn < BOX ? c.e : e;
      }
      const c = curves(x);
      return c && c.L < hook && c.turn < BOX ? c.e : x;
    };
    const pieces = [];
    for (const [x, y] of runs) {
      let a = x, b = y;
      const cutA = closed || x > 0, cutB = closed || y < T - 1;
      if (len(x, y) < scrap && (cutA || cutB)) { changed = true; continue; }
      if (cutA) a = back(x, y, 1);
      if (cutB) b = back(y, a, -1);
      // a piece too small to lose its ends (a corner of a square peeping out) stays as it is
      if (b <= a || len(a, b) < scrap) { a = x; b = y; }
      if (a !== x || b !== y) changed = true;
      // a cut end that stays runs on under the cut
      if (cutA && a === x) while ((closed || a > 0) && at(a - 1).hid && len(a - 1, x) < ext && (at(a - 1).full || len(a - 1, x) < near)) a--;
      if (cutB && b === y) while ((closed || b < T - 1) && at(b + 1).hid && len(y, b + 1) < ext && (at(b + 1).full || len(y, b + 1) < near)) b++;
      pieces.push(path(a, b));
    }
    return pieces.join('');
  });
  return changed || always ? out.join('') : null;
}
