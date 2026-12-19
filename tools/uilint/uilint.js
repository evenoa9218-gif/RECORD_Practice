#!/usr/bin/env node
/* 앱 화면 규칙 점검 — 다섯 앱 공용(tools/uilint, 같은 파일을 각 저장소에 둔다). 2026-12-18
 *
 *   node tools/uilint/uilint.js            → 규칙 어긴 곳을 보이고, 있으면 1로 끝난다
 *   node tools/uilint/uilint.js --hub DIR  → 허브 저장소(DIR)의 공용 스크립트 판(?v=)과도 맞춰 본다
 *
 * 규칙(README 의 「화면 규칙」과 같다)
 *  U1 font 줄임꼴에 inherit 를 섞지 않는다 — 「font:600 13px inherit」는 브라우저가 통째로 버린다.
 *     font-family:inherit;font-weight;font-size 로 나눠 쓴다.
 *  U2 손가락 화면(@media … pointer:coarse) 안의 단추 높이는 36px 이상(주 단추 40px).
 *  U3 허브 공용 스크립트(/auth.js /prefs.js /lawgo.js /feedback.js /readable.js)는 허브 sw.js 가 미리 받는 판(?v=)과 같은 판을 부른다.
 *  U4 화면 파일(index.html·*.html·*.js·data)을 고치면 sw.js 의 캐시 이름도 올린다(git 으로 main 과 비교).
 */
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..');
const args = process.argv.slice(2);
const HUB = args.includes('--hub') ? path.resolve(args[args.indexOf('--hub') + 1]) : null;
const out = [];
const add = (rule, file, line, msg) => out.push(`${rule} ${file}:${line} ${msg}`);
const htmls = fs.readdirSync(ROOT).filter(f => /\.(html|js|css)$/.test(f) && !/^data-|\.min\.|^sw\.js$/.test(f) && fs.statSync(path.join(ROOT, f)).size < 3e6);
const lineOf = (s, i) => s.slice(0, i).split('\n').length;

for (const f of htmls) {
  const s = fs.readFileSync(path.join(ROOT, f), 'utf8');
  // U1
  for (const m of s.matchAll(/(?<![-\w])font\s*:\s*([^;}"'`]*\binherit\b[^;}"'`]*)/g)) {
    if (m[1].trim() !== 'inherit') add('U1', f, lineOf(s, m.index), 'font 줄임꼴에 inherit: ' + m[0].slice(0, 50));
  }
  // U2
  for (const m of s.matchAll(/@media[^{]*pointer\s*:\s*coarse[^{]*\{/g)) {
    let d = 1, i = m.index + m[0].length; const st = i;
    while (d && i < s.length) { if (s[i] === '{') d++; else if (s[i] === '}') d--; i++; }
    const body = s.slice(st, i);
    for (const r of body.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      const sel = r[1].trim();
      if (!/btn|button|-b\b|chip|tab|seg|close|back|\bb\b/i.test(sel) || /sw\b|swatch|dot/i.test(sel)) continue;  // 색 동그라미는 32px 허용
      for (const h of r[2].matchAll(/(?:^|;)\s*(min-height|height)\s*:\s*(\d+)px/g))
        if (+h[2] < 36) add('U2', f, lineOf(s, st + r.index), `${sel.slice(0, 40)} ${h[1]} ${h[2]}px (<36)`);
    }
  }
}
// U3
if (HUB && fs.existsSync(path.join(HUB, 'sw.js'))) {
  const sw = fs.readFileSync(path.join(HUB, 'sw.js'), 'utf8');
  const want = {}; for (const m of sw.matchAll(/\/?(auth|prefs|lawgo|feedback|readable)\.js\?v=(\d+)/g)) want[m[1]] = m[2];
  for (const f of htmls.filter(f => /\.html$/.test(f))) {
    const s = fs.readFileSync(path.join(ROOT, f), 'utf8');
    for (const m of s.matchAll(/src="\/(auth|prefs|lawgo|feedback|readable)\.js\?v=(\d+)"/g))
      if (want[m[1]] && want[m[1]] !== m[2]) add('U3', f, lineOf(s, m.index), `/${m[1]}.js?v=${m[2]} — 허브는 v=${want[m[1]]}`);
  }
}
// U4
try {
  const base = cp.execSync('git merge-base HEAD origin/main', { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
  const changed = cp.execSync(`git diff --name-only ${base}`, { cwd: ROOT }).toString().split('\n').filter(Boolean);
  const screen = changed.filter(f => /\.(html|js|css|json)$/.test(f) && !/^(tools|units|\.github|\.claude|\.impeccable)\//.test(f) && f !== 'sw.js');
  if (screen.length && fs.existsSync(path.join(ROOT, 'sw.js'))) {
    const d = cp.execSync(`git diff ${base} -- sw.js`, { cwd: ROOT }).toString();
    if (!/^\+.*['"][\w.-]*v\d+['"]/m.test(d)) add('U4', 'sw.js', 1, `화면 파일 ${screen.length}개를 고쳤는데 캐시 이름이 그대로(${screen.slice(0, 3).join(', ')}…)`);
  }
} catch (e) { /* origin/main 이 없으면 건너뜀 */ }
console.log(out.length ? out.join('\n') : '화면 규칙 어긴 곳 없음');
process.exit(out.length ? 1 : 0);
