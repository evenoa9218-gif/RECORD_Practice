/**
 * store.js — 4체계(암기장·선택형·사례형·기록형) 공용 저장 추상화 레이어
 *
 * 설계 원칙:
 *   - API 표면을 먼저 고정한다. 내부 구현(IndexedDB → Firestore)은 나중에 갈아끼운다.
 *   - localStorage는 5MB 한계라 답안 전문을 담기엔 부족 → IndexedDB 사용
 *   - 모든 학습 결과는 쟁점 ID(issueId) 단위로 집계 가능해야 한다
 *
 * 공개 API (이 표면은 바꾸지 말 것 — 앱 4개가 의존):
 *   Store.init(opts)
 *   Store.getUser() / Store.setUser(uid)
 *   Store.record(result)            학습 결과 1건 기록 (선택형 채점/사례형 제출 공용)
 *   Store.getRecords(filter)        기록 조회
 *   Store.deleteRecord(at)
 *   Store.getMastery(subject)       쟁점별 숙달도 집계
 *   Store.getProgress(subject,round) / Store.setProgress(...)
 *   Store.getDraft(key) / Store.setDraft(key,text) / Store.clearDraft(key)
 *   Store.sync()                    (현재 no-op, Firestore 연결 시 구현)
 */
(function (global) {
  'use strict';

  const DB_NAME = 'lawhub';
  const DB_VER = 1;
  const ST_RECORDS = 'records';   // 학습 결과 (사례형 답안, 선택형 정오답)
  const ST_KV = 'kv';             // 진도·설정·임시저장

  let _db = null;
  let _uid = null;
  let _remote = null;             // {url} — Firebase RTDB REST. 없으면 로컬 전용
  // 선택형·암기장이 쓰는 것과 같은 Firebase. init({remoteUrl:false}) 로만 끈다.
  const DEFAULT_REMOTE = 'https://project-1720248149706690221-default-rtdb.asia-southeast1.firebasedatabase.app';
  let _syncing = null;            // 서버와 맞추는 중인 약속 — 읽기 함수가 잠깐(최대 4초) 기다린다

  // ── IndexedDB 초기화 ─────────────────────────────────
  function openDB() {
    return new Promise((resolve, reject) => {
      if (_db) return resolve(_db);
      const req = indexedDB.open(DB_NAME, DB_VER);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(ST_RECORDS)) {
          const s = db.createObjectStore(ST_RECORDS, { keyPath: 'at' });
          s.createIndex('uid_subject', ['uid', 'subject']);
          s.createIndex('uid_examId', ['uid', 'examId']);
        }
        if (!db.objectStoreNames.contains(ST_KV)) {
          db.createObjectStore(ST_KV, { keyPath: 'k' });
        }
      };
      req.onsuccess = () => { _db = req.result; resolve(_db); };
      req.onerror = () => reject(req.error);
    });
  }

  function tx(store, mode) {
    return openDB().then(db => db.transaction(store, mode).objectStore(store));
  }

  function reqP(r) {
    return new Promise((res, rej) => {
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
  }

  // ── 원격 동기화 (Firebase RTDB REST) ─────────────────
  async function remoteSet(path, data) {
    if (!_remote) return;
    try {
      await fetch(`${_remote.url}/${path}.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
    } catch (_) { /* 오프라인이어도 로컬은 이미 저장됨 */ }
  }

  async function remoteGet(path) {
    if (!_remote) return null;
    try {
      const r = await fetch(`${_remote.url}/${path}.json`);
      return r.ok ? await r.json() : null;
    } catch (_) { return null; }
  }

  const safeId = (s) => String(s).replace(/[.#$\[\]\/]/g, '_');

  // ── 아이디로 기기 잇기 (2026-12-07 의견 #21) ─────────
  //   같은 아이디면 어느 기기에서 열어도 기록·진도·본문 표시가 이어진다.
  //   서버 자리: case_users/<ID>/{records, progress, notes, gone}
  //   기록은 고치는 일이 없어서 at(만든 시각)으로 같은 것을 가리고, 한쪽에만 있는 것을 서로 채운다.
  //   지운 기록은 gone/<at> 에 남겨 다른 기기가 되살려 올리지 않게 한다.
  //   답안 전문·첨삭은 body 한 줄(JSON 글)로 싣는다 — 첨삭 객체의 열쇠에 Firebase 가 못 받는 글자(. $ # [ ] /)가 섞일 수 있다.
  function pack(r) {
    const { text, feedback, ...light } = r;
    return { ...light, body: JSON.stringify({ text: text || '', feedback: feedback || null }) };
  }
  function unpack(at, v, uid) {
    let b = {};
    try { b = JSON.parse(v.body || '{}') || {}; } catch (_) {}
    const o = { ...v }; delete o.body;
    const text = b.text || '';
    return { examId: null, label: null, round: 1, issueIds: [], seconds: 0, correct: null, score: null, maxScore: null,
             ...o, at: Number(at), uid, text, chars: text.length, feedback: b.feedback || null };
  }
  async function settle() {
    if (!_syncing) return;
    await Promise.race([_syncing.catch(() => 0), new Promise(r => setTimeout(r, 4000))]);
  }
  async function pullAll() {
    const uid = _uid;
    if (!_remote || !uid) return 0;
    const base = `case_users/${safeId(uid)}`;
    let srv;
    try {
      const r = await fetch(`${_remote.url}/${base}.json`, { cache: 'no-store' });
      if (!r.ok) return 0;
      srv = (await r.json()) || {};
    } catch (_) { return 0; }           // 오프라인 — 이 기기 것만 쓴다
    if (uid !== _uid) return 0;         // 그 사이 아이디가 바뀌었다
    let n = 0;
    const gone = srv.gone || {};
    const recs = srv.records || {};

    // 기록
    const mine = (await reqP((await tx(ST_RECORDS, 'readonly')).getAll())).filter(r => r.uid === uid);
    const have = new Set(mine.map(r => String(r.at)));
    for (const [at, v] of Object.entries(recs)) {
      if (!v || have.has(at) || gone[at]) continue;
      try { await reqP((await tx(ST_RECORDS, 'readwrite')).add(unpack(at, v, uid))); n++; } catch (_) {}
    }
    for (const r of mine) {
      const at = String(r.at);
      if (gone[at]) { try { await reqP((await tx(ST_RECORDS, 'readwrite')).delete(r.at)); n++; } catch (_) {} continue; }
      if (!recs[at]) remoteSet(`${base}/records/${at}`, pack(r));   // 잇기 전에 이 기기에서만 쓴 것
    }

    // 진도(과목·회차) — 칸을 합친다. 같은 칸이면 이 기기 값(예전 sync 와 같은 규칙)
    const kv = (await reqP((await tx(ST_KV, 'readonly')).getAll())) || [];
    const prog = srv.progress || {};
    const seen = new Set();
    for (const [subj, rounds] of Object.entries(prog)) {
      for (const [rk, obj] of Object.entries(rounds || {})) {
        const k = `prog:${uid}:${subj}:${rk.replace(/^r/, '')}`;
        seen.add(k);
        const local = ((kv.find(x => x.k === k) || {}).v) || {};
        const next = { ...(obj || {}), ...local };
        if (Object.keys(next).length > Object.keys(local).length) { await Store._kvSet(k, next); n++; }
        if (Object.keys(next).length > Object.keys(obj || {}).length) remoteSet(`${base}/progress/${subj}/${rk}`, next);
      }
    }
    const pfx = `prog:${uid}:`;
    for (const x of kv) {
      if (!x.k.startsWith(pfx) || seen.has(x.k) || !x.v || !Object.keys(x.v).length) continue;
      const rest = x.k.slice(pfx.length), i = rest.lastIndexOf(':');
      remoteSet(`${base}/progress/${rest.slice(0, i)}/r${rest.slice(i + 1)}`, x.v);
    }

    // 본문 표시(형광펜·밑줄·고친 글) — 나중에 고친 쪽(t)을 남긴다
    const notes = srv.notes || {};
    const npfx = `note:${uid}:`;
    const local = {};
    kv.forEach(x => { if (x.k.startsWith(npfx)) local[x.k.slice(npfx.length)] = x.v; });
    const upNotes = new Set(Object.keys(local));
    for (const v of Object.values(notes)) {
      if (!v || !v.d) continue;
      const l = local[v.d];
      if (!l || (v.t || 0) > (l.t || 0)) {
        await Store._kvSet(npfx + v.d, { edited: typeof v.edited === 'string' ? v.edited : null, marks: v.marks || [], t: v.t || 0 });
        n++;
      }
      if (l && (l.t || 0) <= (v.t || 0)) upNotes.delete(v.d);
    }
    upNotes.forEach(d => { const l = local[d]; remoteSet(`${base}/notes/${safeId(d)}`, { d, edited: l.edited, marks: l.marks || [], t: l.t || 0 }); });

    if (n) try { global.dispatchEvent(new Event('lawhub-sync')); } catch (_) {}
    return n;
  }

  // ── 공개 API ─────────────────────────────────────────
  const Store = {
    /** @param {{remoteUrl?:string}} opts */
    async init(opts = {}) {
      await openDB();
      if (opts.remoteUrl !== false) _remote = { url: (opts.remoteUrl || DEFAULT_REMOTE).replace(/\/$/, '') };
      _uid = localStorage.getItem('lawhub_uid') || null;
      if (_uid) _syncing = pullAll();
      return { uid: _uid, remote: !!_remote };
    },

    getUser() { return _uid; },

    setUser(uid) {
      _uid = uid || null;
      if (_uid) localStorage.setItem('lawhub_uid', _uid);
      else localStorage.removeItem('lawhub_uid');
      _syncing = _uid ? pullAll() : null;
      return _uid;
    },

    isRemote() { return !!_remote; },

    /**
     * 학습 결과 1건 기록.
     * @param {{
     *   subject:string, mode:'mcq'|'case'|'record'|'memo',
     *   examId?:string, label?:string, round?:number,
     *   issueIds?:string[], text?:string, seconds?:number,
     *   correct?:boolean, score?:number, maxScore?:number,
     *   feedback?:object, taskNo?:number
     * }} result
     */
    async record(result) {
      if (!_uid) throw new Error('Store: 사용자 미설정');
      const rec = {
        at: Date.now(),
        uid: _uid,
        subject: result.subject,
        mode: result.mode || 'case',
        examId: result.examId || null,
        label: result.label || null,
        round: result.round ?? 1,
        issueIds: result.issueIds || [],
        text: result.text || '',
        chars: (result.text || '').length,
        seconds: result.seconds ?? 0,
        correct: result.correct ?? null,
        score: result.score ?? null,
        maxScore: result.maxScore ?? null,
        feedback: result.feedback || null,
        // 기록형은 한 회차에 서면이 여럿이고 채점도 서면 단위다.
        // 이 값이 없으면 지난 첨삭을 어느 탭에 붙일지 label 로 추측해야 한다.
        taskNo: result.taskNo ?? null,
      };
      const s = await tx(ST_RECORDS, 'readwrite');
      await reqP(s.add(rec));
      // 원격에도 전문까지 올린다 — 기기를 바꾸면 답안·첨삭이 이어져야 한다(의견 #21)
      remoteSet(`case_users/${safeId(_uid)}/records/${rec.at}`, pack(rec));
      return rec;
    },

    /** @param {{subject?:string, examId?:string, mode?:string, limit?:number}} filter */
    async getRecords(filter = {}) {
      if (!_uid) return [];
      await settle();
      const s = await tx(ST_RECORDS, 'readonly');
      const all = await reqP(s.getAll());
      let out = all.filter(r => r.uid === _uid);
      if (filter.subject) out = out.filter(r => r.subject === filter.subject);
      if (filter.examId) out = out.filter(r => r.examId === filter.examId);
      if (filter.mode) out = out.filter(r => r.mode === filter.mode);
      out.sort((a, b) => b.at - a.at);
      return filter.limit ? out.slice(0, filter.limit) : out;
    },

    async deleteRecord(at) {
      const s = await tx(ST_RECORDS, 'readwrite');
      await reqP(s.delete(at));
      remoteSet(`case_users/${safeId(_uid)}/records/${at}`, null);
      remoteSet(`case_users/${safeId(_uid)}/gone/${at}`, true);
    },

    /**
     * 쟁점별 숙달도 집계 — 암기장·통계 화면이 이 값을 읽는다.
     * @returns {Object<string,{attempts:number,lastSeen:number,correct:number,
     *                          avgScore:number|null, modes:string[]}>}
     */
    async getMastery(subject) {
      const recs = await this.getRecords({ subject });
      const m = {};
      for (const r of recs) {
        for (const iid of (r.issueIds || [])) {
          if (!m[iid]) m[iid] = { attempts: 0, correct: 0, scored: 0, scoreSum: 0, lastSeen: 0, modes: new Set() };
          const e = m[iid];
          e.attempts++;
          if (r.correct === true) e.correct++;
          if (typeof r.score === 'number' && r.maxScore) { e.scored++; e.scoreSum += r.score / r.maxScore; }
          e.lastSeen = Math.max(e.lastSeen, r.at);
          e.modes.add(r.mode);
        }
      }
      const out = {};
      for (const [k, e] of Object.entries(m)) {
        out[k] = {
          attempts: e.attempts,
          correct: e.correct,
          lastSeen: e.lastSeen,
          avgScore: e.scored ? +(e.scoreSum / e.scored).toFixed(3) : null,
          modes: [...e.modes],
        };
      }
      return out;
    },

    // ── 진도(회독) ───────────────────────────────────
    async getProgress(subject, round = 1) {
      await settle();
      const v = await this._kvGet(`prog:${_uid}:${subject}:${round}`);
      return v || {};
    },
    async setProgress(subject, round, obj) {
      await this._kvSet(`prog:${_uid}:${subject}:${round}`, obj);
      remoteSet(`case_users/${safeId(_uid)}/progress/${subject}/r${round}`, obj);
    },

    // ── 답안 임시저장 ─────────────────────────────────
    async getDraft(key) { return (await this._kvGet(`draft:${_uid}:${key}`)) || ''; },
    async setDraft(key, text) { return this._kvSet(`draft:${_uid}:${key}`, text); },
    async clearDraft(key) {
      const s = await tx(ST_KV, 'readwrite');
      return reqP(s.delete(`draft:${_uid}:${key}`));
    },

    // ── 본문 표시(형광펜·밑줄)와 고친 글 — core/richdoc.js 가 쓴다 ─────────
    //   docId 예: "공법_변시_15회_사례:rubric". 값 {edited: string|null, marks: [...]}
    //   기기 안(IndexedDB)에만 둔다. 표시도 고친 글도 없으면 지운다.
    async getNote(docId) { if (!_uid) return null; await settle(); return await this._kvGet(`note:${_uid}:${docId}`); },
    async setNote(docId, v) {
      if (!_uid) return;
      if (!v || (typeof v.edited !== 'string' && !(v.marks || []).length)) {
        const s = await tx(ST_KV, 'readwrite');
        remoteSet(`case_users/${safeId(_uid)}/notes/${safeId(docId)}`, null);
        return reqP(s.delete(`note:${_uid}:${docId}`));
      }
      const val = { edited: typeof v.edited === 'string' ? v.edited : null, marks: v.marks || [], t: Date.now() };
      remoteSet(`case_users/${safeId(_uid)}/notes/${safeId(docId)}`, { d: docId, ...val });
      return this._kvSet(`note:${_uid}:${docId}`, val);
    },

    // ── 내부 KV ──────────────────────────────────────
    async _kvGet(k) {
      const s = await tx(ST_KV, 'readonly');
      const v = await reqP(s.get(k));
      return v ? v.v : null;
    },
    async _kvSet(k, v) {
      const s = await tx(ST_KV, 'readwrite');
      return reqP(s.put({ k, v }));
    },

    /** 원격 → 로컬 병합. 현재는 진도만. (Firestore 전환 시 확장) */
    async sync(subject) {
      if (!_remote || !_uid) return { synced: false };
      if (!subject) { _syncing = pullAll(); return { synced: true, merged: await _syncing }; }
      let merged = 0;
      for (let r = 1; r <= 4; r++) {
        const remote = await remoteGet(`case_users/${safeId(_uid)}/progress/${subject}/r${r}`);
        if (!remote) continue;
        const local = await this.getProgress(subject, r);
        const next = { ...remote, ...local };   // 로컬 우선
        await this._kvSet(`prog:${_uid}:${subject}:${r}`, next);
        merged++;
      }
      return { synced: true, merged };
    },
  };

  global.Store = Store;
})(window);
