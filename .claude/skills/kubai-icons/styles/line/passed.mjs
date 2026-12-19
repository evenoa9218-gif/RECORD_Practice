// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// Which icons need checking again (GUIDE.md §6). After every check, each icon that came out with no
// findings is remembered in check-out/passed.json by a fingerprint: its geometry at every checked
// stroke in both variants, its motion and declared options, and the code that renders, moves and
// measures it. `check.mjs --changed` checks only icons whose fingerprint differs from the one that
// passed. A change to one icon rechecks that icon and the variants drawn from it; a change to the
// shared rendering, motion or measuring code rechecks everything.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { layersOf, STROKES } from './kit.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const FILE = path.join(here, 'check-out', 'passed.json');
// the code every icon's result depends on
const ENGINE = ['kit.mjs', 'smooth.mjs', 'ends.mjs', 'motion.mjs', 'check.mjs', 'frames.mjs', 'pixel.mjs', 'optical.mjs', 'sliver.mjs', 'stub.mjs', 'poke.mjs', 'arrow.mjs', 'passed.mjs'];
const hash = (s) => createHash('sha1').update(s).digest('hex').slice(0, 16);
const engine = hash(ENGINE.map((f) => fs.readFileSync(path.join(here, f), 'utf8')).join('\0'));

/** The fingerprint of one icon as the checks see it. */
export function fingerprint(icon) {
  const geo = STROKES.map((s) => ['outline', 'fill'].map((v) => layersOf(icon, s, v).map((l) => [l.n, l.d, l.k, l.tf, l.sc, l.ghost, l.gap, l.occ, l.cutD, l.cut, l.on, l.part, l.role, l.cap, l.only])));
  const own = ['fx', 'enter', 'allow', 'weights', 'key', 'fit', 'nudge', 'anchor', 'ends', 'light', 'tint', 'kind'].map((k) => icon[k] ?? null);
  return hash(engine + JSON.stringify([geo, own], (k, v) => (typeof v === 'function' ? String(v) : v)));
}

const read = () => { try { return JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch { return {}; } };

/** The names whose fingerprint is not the one that last passed. */
export function changed(ALL, names = Object.keys(ALL)) {
  const seen = read();
  return names.filter((n) => seen[n] !== fingerprint(ALL[n]));
}

/** Remembers the icons checked now: those without findings as passed, the others as not. */
export function record(ALL, checked, failed) {
  const prints = Object.fromEntries(checked.map((n) => [n, fingerprint(ALL[n])]));
  // read again just before writing, so checks run side by side keep each other's results
  const seen = read();
  for (const n of checked) { if (failed.has(n)) delete seen[n]; else seen[n] = prints[n]; }
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  fs.writeFileSync(FILE, JSON.stringify(seen));
}
