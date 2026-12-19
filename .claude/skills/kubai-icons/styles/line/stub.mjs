// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// Stubs in the line variants (GUIDE.md §3.1). Where a part in front cuts the part behind (gap,
// occ, cutD), or a badge trims a stroke, what is left of the part behind must still be a real
// piece of it. A short leftover of a line or an outline, cut off on its own (a scrap of the
// clipboard's side below an arrow), reads as a defect.
//
// stubs(names, strokes) renders the outline variant of each icon at each stroke in headless
// Chrome, with and without its cuts, and labels the separate pieces of ink in both. A piece of the
// cut drawing that is small (under STUB × stroke², about a stroke and a half of line) while the
// same ink belonged to a much larger piece before the cuts is a stub. Dots and other small parts
// are as small before the cuts as after, so they are not counted.
import { render } from './kit.mjs';
import { ALL } from './icons.mjs';
import { evaluate } from './chrome.mjs';

/** A piece cut off from a larger one, smaller than this many stroke², is a stub. */
export const STUB = 1;
const PX = 240;

export function stubs(names, strokes) {
  const jobs = [];
  for (const n of names) for (const s of strokes) jobs.push({ n, s,
    svg: render(ALL[n], { s, variant: 'outline', size: PX, color: '#000', id: `u${jobs.length}` }),
    whole: render(ALL[n], { s, variant: 'outline', size: PX, color: '#000', id: `x${jobs.length}`, cuts: false }) });
  const html = `<!doctype html><body style="margin:0"><pre id="out"></pre><script>
const jobs = ${JSON.stringify(jobs.map((j) => ({ n: j.n, s: j.s })))}, svgs = ${JSON.stringify(jobs.map((j) => j.svg))}, wholes = ${JSON.stringify(jobs.map((j) => j.whole))};
const PX = ${PX}, U = PX / 24, STUB = ${STUB};
const res = jobs.map(() => null); let left = jobs.length;
const load = (svg) => new Promise((ok) => { const im = new Image(); im.onload = () => ok(im); im.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg))); });
const inkOf = (img) => {
  const c = document.createElement('canvas'); c.width = c.height = PX;
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0);
  const a = x.getImageData(0, 0, PX, PX).data;
  return Uint8Array.from({ length: PX * PX }, (_, k) => (a[k * 4 + 3] > 127 ? 1 : 0));
};
// connected pieces of ink: a label per pixel and each label's area
function pieces(ink) {
  const lab = new Int32Array(PX * PX), area = [0], stack = [];
  for (let k0 = 0; k0 < ink.length; k0++) {
    if (!ink[k0] || lab[k0]) continue;
    const id = area.length; let A = 0; lab[k0] = id; stack.push(k0);
    while (stack.length) {
      const q = stack.pop(), qx = q % PX, qy = (q - qx) / PX; A++;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const xx = qx + dx, yy = qy + dy, kk = yy * PX + xx;
        if (xx < 0 || yy < 0 || xx >= PX || yy >= PX || !ink[kk] || lab[kk]) continue;
        lab[kk] = id; stack.push(kk);
      }
    }
    area.push(A);
  }
  return { lab, area };
}
svgs.forEach((svg, i) => {
  Promise.all([load(svg), load(wholes[i])]).then(([img, wimg]) => {
    const cut = pieces(inkOf(img)), whole = pieces(inkOf(wimg)), s = jobs[i].s, max = STUB * s * s * U * U;
    // for each small piece of the cut drawing: the largest piece of the whole drawing it lies in
    const host = new Map(), sx = new Map(), sy = new Map();
    for (let k = 0; k < cut.lab.length; k++) {
      const id = cut.lab[k]; if (!id || cut.area[id] > max) continue;
      const w = whole.lab[k]; host.set(id, Math.max(host.get(id) || 0, w ? whole.area[w] : 0));
      sx.set(id, (sx.get(id) || 0) + (k % PX)); sy.set(id, (sy.get(id) || 0) + Math.floor(k / PX));
    }
    let worst = null;
    for (const [id, big] of host) {
      if (big < 2 * cut.area[id]) continue; // as small before the cuts: a dot, not a stub
      const A = cut.area[id], f = { area: +(A / (U * U)).toFixed(2), at: [+(sx.get(id) / A / U).toFixed(1), +(sy.get(id) / A / U).toFixed(1)] };
      if (!worst || f.area < worst.area) worst = f;
    }
    res[i] = worst ? { n: jobs[i].n, s, ...worst } : null;
    if (--left === 0) document.getElementById('out').textContent = JSON.stringify(res.filter(Boolean));
  });
});
</script>`;
  return evaluate(html);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const names = process.argv[2] ? process.argv[2].split(',') : Object.keys(ALL);
  const strokes = process.argv[3] ? process.argv[3].split(',').map(Number) : [2];
  for (const f of stubs(names, strokes)) console.log(`${f.n} s${f.s}: ${f.area} at ${f.at.join(', ')}`);
}
