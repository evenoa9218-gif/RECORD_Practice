/**
 * sw.js — 기록형 연습 서비스워커 (스코프 `/RECORD_Practice/`)
 *
 * 왜 넣나: 답안을 쓰는 앱인데 지하철·강의실처럼 신호가 끊기는 곳에서 아예 안 열렸다.
 * 답안 초안은 IndexedDB 에 있으니 **앱 껍데기와 문제 데이터만 살려 두면**
 * 오프라인에서도 이어서 쓸 수 있다. (AI 채점은 어차피 네트워크가 필요하다)
 *
 * 전략:
 *   문서·앱 자산  network-first — 배포한 화면이 곧바로 보여야 한다.
 *                 캐시 우선으로 두면 고쳐 배포해도 한 번은 옛 화면이 뜬다.
 *   data/*.json  cache-first + 뒤에서 갱신 — 문제 데이터는 잘 안 바뀌고 크다.
 *                 먼저 내주어 빨리 열리게 하고, 새 판은 다음 방문에 반영된다.
 *   교차 오리진   손대지 않는다 — 채점 Worker 호출을 가로채면 안 된다.
 */
'use strict';

const VERSION = 'rp-v48';   // v48: 해설 판례 인용 대조(2026-12-29) — 사건번호 오독·선고일 오기 5곳을 판결문과 맞춰 바로잡음 · v47: 의견함 답장을 로그인한 계정이면 PC·폰 어느 기기에서나 받음(/feedback.js?v=7, 2026-12-27) · v46: 애플 화면 기준 리뷰(2026-12-20) — 흐린 글자 대비·Pretendard 통일(이제 실제로 불러옴)·눌림 표시·키보드 초점·동작 줄이기·대비 증가·주 단추 44px
// v45: 화면 실측 점검(2026-12-19) — 「✎ 수정」 23px 를 손끝 크기로(richdoc.js?v=7), auth.js?v=6 · v44: 폰 점검(2026-12-19) — 과목·쟁점·답안 고르기 칸 글자 16px(아이폰 확대 방지), feedback.js?v=5 · v43: 로그인 표를 AI 채점 요청에도 붙임(/auth.js?v=5, 2026-12-19) — 이용 중지된 계정은 채점도 못 함 · v42: 폰 기록/답안 판 바꾸기, 목록 쟁점 태그 기본 숨김, 답안 이력·진도 화면(2026-12-18) · v41: 홈 화면 위젯(2026-12-18) — 공부 시간 재기(/studylog.js?v=1) · v40: 「맨 위로」 단추가 「법」 단추 밑에 가려지던 것(위로 올림), 서면 임시저장이 글자마다 돌던 것, 다른 기기 동기화가 들어오면 고른 쟁점·열어 둔 참고자료가 풀리던 것, 폰 분량 단추 키움, 폰에서 맨 끝 줄이 떠 있는 단추에 덮이던 것(끝 여백), /lawgo.js·/readable.js 도 오프라인용으로 간직 · v37: 글 정리 — 가운뎃점·쌍점·로마 숫자가 마침표로 읽힌 「 . 」 자리(사례집 쪽 그림 대조, 법령 문구) · v36: 글 읽기 좋게 — 긴 글 양쪽 맞춤 빈틈 방지·문단 나눔(/readable.js, /prefs.js?v=4), 자료 글 자동 교정(tools/textlint) · v35: 법령·판례 창이나 화면 설정 창을 닫을 때 풀던 문제 화면까지 닫히던 것 고침(/lawgo.js?v=3·/prefs.js?v=3) · v34: 화면 오른쪽 아래 「법」 단추 — 글에 없는 조문·판례도 법 이름·조 번호·사건번호로 바로 찾기(최근에 본 것 남김, /lawgo.js?v=3) · v33: 법령·판례 원문 보기(/lawgo.js) — 글의 조문·판례 번호(점선 밑줄)를 누르면 법제처 국가법령정보의 현행 조문·판례가 뜸, 화면 설정 창에 「법령·판례 찾기」 · v32: 화면 설정(「가」 단추 — 글자 크기·화면·과목별 자료 미리 받기), React(CDN)·허브 공용 스크립트 간직, 미리 받은 자료로 오프라인에서 열림 · v31: 「⏱ 시험 시간 재기」(민사 175점 180분·형사·공법 100점 120분, 회차 배점에 맞춤)와 답안 분량 막대 · v30: 기록 원문 번호 뒤 띄어쓰기(「가.첨부된」→「가. 첨부된」 2,152곳), 긴 기록에 「↑ 맨 위로」 · v29: 폰 뒤로가기(브라우저·안드로이드 뒤로 단추·아이폰 쓸어 넘기기)를 앱 안 뒤로와 같게 · v28: 폰 의견 단추 작은 동그라미(feedback.js?v=5) · v27: 로그인 창 원래 색(auth.js?v=5) · v26: 회차 목록 순서(변시 최근 회부터·모의 최근 해부터), 서면 아래 단추 같은 폭 · v25: 홈 화면 이름을 앱 이름으로·자체 매니페스트 · v24: 아이콘 바깥 띠 없앰·그림 키우고 진하게 · v23: 자체 홈 화면 아이콘(저울 문서) · v22: 아이디·비밀번호 로그인(/auth.js) — 기록은 로그인한 사람만 읽고 쓴다 · v21: 아이디로 기기 잇기 · v2: 본문 꾸밈·형광펜(core/richdoc.js)
const SHELL = `record-shell-${VERSION}`;
const DATA = `record-data-${VERSION}`;
const KEEP = new Set([SHELL, DATA]);
const BASE = new URL(self.registration.scope).pathname;   // '/RECORD_Practice/'

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(SHELL);
    // 개별 실패가 설치 전체를 막지 않게 하나씩 넣는다.
    await Promise.all([BASE, BASE + 'index.html', BASE + 'core/store.js?v=3', BASE + 'core/richdoc.js?v=7'].map(
      (u) => c.add(new Request(u, { cache: 'reload' })).catch(() => {}),
    ));
    self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names
      .filter((n) => (n.startsWith('record-shell-') || n.startsWith('record-data-')) && !KEEP.has(n))
      .map((n) => caches.delete(n)));
    await self.clients.claim();
  })());
});

const ok = (r) => r && r.ok && r.status === 200 && r.type === 'basic';

async function networkFirst(req, cacheName, fallback) {
  const cache = await caches.open(cacheName);
  try {
    const res = await fetch(req);
    if (ok(res)) cache.put(req, res.clone());
    return res;
  } catch (err) {
    const hit = await cache.match(req);
    if (hit) return hit;
    if (fallback) {
      const fb = await cache.match(fallback);
      if (fb) return fb;
    }
    throw err;
  }
}

async function cacheFirst(req, cacheName) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(req);
  const fresh = fetch(req).then((res) => {
    if (ok(res)) cache.put(req, res.clone());
    return res;
  }).catch(() => null);
  if (hit) return hit;                 // 있으면 곧바로, 갱신은 뒤에서
  const res = await fresh;
  if (res) return res;
  throw new Error('offline and not cached');
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (req.headers.has('range')) return;

  let url;
  try { url = new URL(req.url); } catch (_) { return; }
  // React(CDN)는 CORS 로 받아 간직한다 — 태그가 그냥 받으면 속을 못 보는 응답이라 캐시에 못 넣어 오프라인에서 앱이 안 떴다
  if (/^https:\/\/(cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|unpkg\.com)\//.test(req.url)) {
    e.respondWith(caches.match(req.url).then((hit) => hit || fetch(req.url, { mode: 'cors', credentials: 'omit' }).then((res) => {
      if (res.ok) { const cl = res.clone(); caches.open(SHELL).then((c) => c.put(req.url, cl)); }
      return res;
    }).catch(() => fetch(req))));
    return;
  }
  if (url.origin !== self.location.origin) return;   // 채점 Worker 호출 등은 그대로 통과

  const p = url.pathname;
  if (!p.startsWith(BASE)) {
    // 다섯 앱이 함께 쓰는 허브 쪽 스크립트 — 오프라인에서도 로그인 확인·화면 설정이 돌게 간직한다
    if (/^\/(auth|prefs|feedback|lawgo|readable|studylog)\.js$/.test(p)) e.respondWith(networkFirst(req, SHELL));
    return;
  }

  if (p.includes('/data/') && p.endsWith('.json')) {
    // 인터넷이 없고 연 적도 없는 자료는 「자료 미리 받기」(/prefs.js)로 받아 둔 것을 내준다
    e.respondWith(cacheFirst(req, DATA).catch(() => caches.match(req, { cacheName: 'law-offline-RECORD' }).then((r) => r || Response.error())));
    return;
  }
  e.respondWith(networkFirst(req, SHELL, req.mode === 'navigate' ? BASE + 'index.html' : null));
});
