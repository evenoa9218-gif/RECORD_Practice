# 이 저장소에서 일할 때

변호사시험 공부 앱 묶음(허브 evenoa9218-gif.github.io + MCQ·Core_Notes·CASE_Practice·RECORD_Practice, 윤리)의 한 저장소다. 아래 규칙은 여섯 저장소에 같은 글로 들어 있다 — 고칠 때는 여섯 곳을 같이 고친다.

## 화면 규칙 (다섯 앱 공용 — 허브·선택형·암기장·사례형·기록형, 윤리도 같음)

고치기 전에 읽고, 고친 뒤 `node tools/uilint/uilint.js --hub ../evenoa9218-gif.github.io` 로 확인한다. 같은 규칙을 CI(화면 규칙 점검)도 돈다.

1. **손가락 단추 크기:** `@media (pointer:coarse)` 안에서 단추 높이 36px 이상, 주 단추(뒤로·홈·닫기·제출)는 40px. 색 동그라미만 32px 까지.
2. **떠 있는 단추 자리:** 오른쪽 아래에 의견 단추와 「법」 단추가 늘 떠 있다(바닥에서 14~102px, z-index 2147482990~2147483000). 폰 폭(≤760px)에서 글 끝·목록 끝에 바닥 여백 ~110px 을 두고, 앱의 고정 단추(맨 위로 등)는 그 위(바닥 124px 이상)에 둔다. 앱이 띄우는 설정·의견 창은 z-index 2147483050 이상.
3. **뒤로가기:** 화면·겹창 하나 = 기록 한 칸. 겹창을 앱 단추(✕·바탕·Esc)로 닫으면 `history.back()` 으로 그 칸을 지운다(새 칸을 쌓지 않는다). 같은 화면으로 돌아온 popstate 는 상태를 다시 세우지 않는다(스크롤·펼침 유지). `/lawgo.js`·`/prefs.js` 창은 capture 단계에서 먼저 뒤로를 가져간다(`window.__lawLayers`) — 앱 popstate 는 bubble 단계에 둔다. React 안 겹창의 카드에 `stopPropagation` 을 걸지 않는다(법령 밑줄 클릭이 죽는다) — 바탕 닫기는 `e.target===e.currentTarget` 로 가른다.
4. **CSS:** `font:600 13px inherit` 같은 줄임꼴에 inherit 를 섞지 않는다(통째로 버려짐) — `font-family:inherit;font-weight;font-size` 로 나눈다. 입력칸 글자는 16px 이상(아이폰 확대 방지).
5. **판 올리기:** 화면 파일을 고치면 그 저장소 `sw.js` 캐시 이름을 올리고 맨 앞에 한 줄 메모를 단다. 허브 공용 스크립트(`/auth.js /prefs.js /lawgo.js /feedback.js /readable.js`)를 고치면 허브 `sw.js` 의 `?v=` 를 올리고, **다섯 앱 html 의 `?v=` 도 같이** 올린다(U3).
6. **index.src.html 이 있는 앱(선택형·사례형·기록형):** 원본은 index.src.html. index.html 은 빌드본이므로 둘에 같은 고침이 들어가야 한다.

## 교재 원문(PDF에서 가져온 글) 규칙

- 글자(오독)와 꼴(정렬)을 나눠 다룬다. **꼴**은 `tools/origlint`(암기장)가 자동으로 고친다: 문단 첫머리에 붙은 번호(①·1)·(1)·1.·가.·○·※)를 `o-m` 으로 떼고 내어쓰기(o-hg 1.2em / o-hw 1.9em), 빈 문단 삭제. 글자는 건드리지 않는다.
- **글자**는 원본(PDF 지면·쪽 그림)과 대조한 것만 고친다 — 추측 교정 금지. 대조한 오독은 `tools/textlint/dict.json` 에 넣어 다음부터 자동으로 고치게 한다. 대조 못 한 것은 `node tools/origlint/origlint.js --report 파일` 의 의심 목록으로만 남긴다.
- 자주 나오는 오독 꼴: 원숫자 ②③이 「(삐」「(되」로, 「변시13」이 「변人H3」로, 사건번호 「다」가 「□」로, 가운뎃점이 마침표(「주물. 종물」)로, 굵은 글씨가 글자마다 끊김(`<b>제</b>3<b>자</b>`).
