// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// Arrowheads on curved arrows (GUIDE.md §3.2). The head of a curved arrow (undo, rotate, history,
// a backup mark) points the way the curve travels at its tip: its two arms are symmetric about the
// curve's tangent there. A head turned away from the tangent reads as a check mark.
//
// heads(icon, s) finds each V-shaped head (two short arms of about equal length, 60°–120° apart)
// whose tip lies on the end of a curve in the outline variant, and returns how far, in degrees,
// the head's direction turns from the curve's direction of travel at that end.
import { layersOf } from './kit.mjs';

/** A head turned further than this from the curve's tangent is wrong. */
export const TURN = 15;

const sub = (a, b) => [a[0] - b[0], a[1] - b[1]], len = (v) => Math.hypot(v[0], v[1]);
const ang = (v) => (Math.atan2(v[1], v[0]) * 180) / Math.PI;

// The subpaths of an absolute path as polylines, with elliptical arcs sampled exactly (SVG F.6.5)
// and a flag for those that contain a curve.
function polylines(d) {
  const t = d.match(/[MLHVCAZ]|-?\d*\.?\d+(?:e-?\d+)?/g) || [], out = [];
  let i = 0, c = '', x = 0, y = 0, x0 = 0, y0 = 0, P = null;
  const num = () => +t[i++];
  while (i < t.length) {
    if (/[A-Z]/.test(t[i])) c = t[i++];
    if (c === 'M') { x = x0 = num(); y = y0 = num(); P = { pts: [[x, y]], curve: false }; out.push(P); c = 'L'; }
    else if (c === 'L' || c === 'H' || c === 'V') { const b = c === 'L' ? [num(), num()] : c === 'H' ? [num(), y] : [x, num()]; P.pts.push(b); [x, y] = b; }
    else if (c === 'C') {
      const q = [num(), num(), num(), num(), num(), num()];
      for (let k = 1; k <= 24; k++) { const u = k / 24, v = 1 - u; P.pts.push([v * v * v * x + 3 * v * v * u * q[0] + 3 * v * u * u * q[2] + u * u * u * q[4], v * v * v * y + 3 * v * v * u * q[1] + 3 * v * u * u * q[3] + u * u * u * q[5]]); }
      P.curve = true; [x, y] = [q[4], q[5]];
    } else if (c === 'A') {
      let [rx, ry, rot, large, sweep, bx, by] = [num(), num(), num(), num(), num(), num(), num()];
      const ph = (rot * Math.PI) / 180, cs = Math.cos(ph), sn = Math.sin(ph);
      const dx = (x - bx) / 2, dy = (y - by) / 2, x1 = cs * dx + sn * dy, y1 = -sn * dx + cs * dy;
      const lam = (x1 * x1) / (rx * rx) + (y1 * y1) / (ry * ry); if (lam > 1) { rx *= Math.sqrt(lam); ry *= Math.sqrt(lam); }
      const num2 = rx * rx * ry * ry - rx * rx * y1 * y1 - ry * ry * x1 * x1, den = rx * rx * y1 * y1 + ry * ry * x1 * x1;
      const f = (large === sweep ? -1 : 1) * Math.sqrt(Math.max(0, num2 / den));
      const cx1 = (f * rx * y1) / ry, cy1 = (-f * ry * x1) / rx;
      const cx = cs * cx1 - sn * cy1 + (x + bx) / 2, cy = sn * cx1 + cs * cy1 + (y + by) / 2;
      const a1 = Math.atan2((y1 - cy1) / ry, (x1 - cx1) / rx);
      let da = Math.atan2((-y1 - cy1) / ry, (-x1 - cx1) / rx) - a1;
      if (sweep && da < 0) da += 2 * Math.PI; if (!sweep && da > 0) da -= 2 * Math.PI;
      for (let k = 1; k <= 32; k++) { const a = a1 + (da * k) / 32; P.pts.push([cx + rx * Math.cos(a) * cs - ry * Math.sin(a) * sn, cy + rx * Math.cos(a) * sn + ry * Math.sin(a) * cs]); }
      P.curve = true; [x, y] = [bx, by];
    } else if (c === 'Z') { P.pts.push([x0, y0]); [x, y] = [x0, y0]; }
    else i++;
  }
  return out;
}
// the point a length L back from the last point of P
function back(P, L) {
  for (let k = P.length - 2; k >= 0; k--) {
    const d = len(sub(P[k + 1], P[k]));
    if (d >= L) { const u = L / d; return [P[k + 1][0] + (P[k][0] - P[k + 1][0]) * u, P[k + 1][1] + (P[k][1] - P[k + 1][1]) * u]; }
    L -= d;
  }
  return P[0];
}

export function heads(icon, s) {
  const subs = layersOf(icon, s, 'outline').filter((l) => !l.tf && l.k === 'line').flatMap((l) => polylines(l.d));
  const curves = subs.filter((p) => p.curve && len(sub(p.pts[0], p.pts.at(-1))) > 1).map((p) => p.pts);
  const out = [];
  for (const { pts: H, curve } of subs) {
    if (curve || H.length !== 3) continue;
    const [a, v, b] = H, la = len(sub(a, v)), lb = len(sub(b, v));
    const open = Math.abs(ang(sub(a, v)) - ang(sub(b, v))) % 360, apart = Math.min(open, 360 - open);
    if (la > 4.5 || lb > 4.5 || Math.abs(la - lb) > 0.6 || apart < 60 || apart > 120) continue;
    const dir = sub(v, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]);
    for (const C of curves) for (const P of [C, [...C].reverse()]) {
      if (len(sub(P.at(-1), v)) > 0.6) continue;
      let turn = ang(dir) - ang(sub(P.at(-1), back(P, Math.min(2, s)))); turn = ((turn + 540) % 360) - 180;
      out.push({ turn: Math.round(turn), at: v.map((q) => +q.toFixed(1)) });
    }
  }
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { ALL } = await import('./icons.mjs');
  const names = process.argv[2] ? process.argv[2].split(',') : Object.keys(ALL);
  for (const n of names) for (const f of heads(ALL[n], 2)) if (Math.abs(f.turn) > TURN) console.log(`${n}: head turned ${f.turn}° from the curve at ${f.at.join(', ')}`);
}
