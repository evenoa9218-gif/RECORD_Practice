#!/usr/bin/env python3
"""글 자동 교정 — 다섯 앱이 같은 규칙을 쓴다 (2026-12-17).

데이터 파일 안의 글(JSON 문자열, data-*.js 의 글)에 확실한 교정만 한다.
  punct   전각 부호(（），：；。)→반각, 「제8 조」→「제8조」, 마침표·쉼표 앞 군더더기 띄어쓰기,
          번호·날짜의 「1 . 」「II . 」「21 .까지」, 법령 문구로 확정되는 가운뎃점(「작위 . 부작위」→「작위·부작위」)
  cite    판례 표기: (대판 1 999.0917. 98다 31301) → (대판 1999.09.17. 98다31301)
  dict    OCR 글자 오독 사전(dict.json replace — 말뭉치 빈도로 뽑아 사람이 거른 것만)
  join    떨어진 조사·어미(「판례 에」→「판례에」), 확실한 구절(phrase)
  header  책 쪽 머리가 줄 끝에 새어 든 것(「장담 0」「I 문 80」「2027년 변호사시험 대비…」) — 선택형 책 해설에만
  tone    AI 해설 줄(〔AI 해설〕)의 반말 끝맺음 → 책 해설체(~이다·~판시하였다)
사용: python3 textlint.py [--check] — 설정은 같은 폴더 config.json(대상 파일 묶음과 규칙).
--check 는 고칠 곳이 있으면 목록을 보이고 1로 끝난다(자동 검사용).
새 오독을 찾으면 dict.json 에 넣으면 다음 실행부터 모든 앱 데이터에 적용된다.
"""
import json, re, sys, glob, os
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
D = json.load(open(os.path.join(HERE, 'dict.json'), encoding='utf-8'))
sys.path.insert(0, HERE)

FW = {'（':'(', '）':')', '，':',', '：':':', '；':';'}
def r_punct(e):
    e = re.sub(r'[，：；](?=[^\s\d])', lambda m: FW[m.group(0)] + ' ', e)
    e = ''.join(FW.get(ch, ch) for ch in e)
    e = re.sub(r'\s?。', '.', e)
    e = re.sub(r'[〈{]\s?(대[판결](?:\(전\))?\s?\d)', r'(\1', e)
    e = re.sub(r'제(\d+)\s+조(?=[\s(의]|$)', r'제\1조', e)
    e = re.sub(r'제(\d+)\s+항', r'제\1항', e)
    e = re.sub(r'(?<=[가-힣)\]]) ,(?=\s|$)', ',', e)
    e = re.sub(r'(?<=[다요음함임됨)]) \.(?=\s|$)', '.', e)
    e = re.sub(r'\( (?=전합\))', '(', e)
    # 「 . 」 — 번호·날짜 뒤 군더더기 빈칸(쪽 그림 대조로 확인한 꼴만)
    e = re.sub(r'(?:(?<![\w.,])|(?<=\\n))([1-9]|1\d) \. (?=[가-힣\'‘“(])', r'\1. ', e)          # 「1 . 회사의」
    e = re.sub(r'(?:(?<![A-Za-z])|(?<=\\n))(I{1,3}|IV|VI{0,3}|IX|X|[Ⅰ-Ⅹ]) \. (?=[가-힣])', r'\1. ', e)  # 「II . 피고인」
    e = re.sub(r'(\d{4}\. ?\d{1,2}\. ?\d{1,2}) \.', r'\1.', e)                        # 「2019. 6. 21 .까지」
    for pat in MIDDOT: e = pat.sub('·', e)
    return e

# 가운뎃점이 마침표로 읽힌 자리 — 법령 문구·굳은 법률 용어로 확정되는 짝만(「작위 . 부작위」→「작위·부작위」)
MIDDOT = [re.compile(p) for p in [
    r'(?<=작위) ?\. ?(?=부작위)', r'(?<=부작위) ?\. ?(?=급부)', r'(?<=급부) ?\. ?(?=수인)',
    r'(?<=일탈) ?\. ?(?=남용)', r'(?<=도시) ?\. ?(?=군관리계획|군계획|군기본계획)',
    r'(?<=[^가-힣]시) ?\. ?(?=도지사|도의)', r'(?<=주무부장관(?:이나|또는) 시) ?\. ?(?=도)',
    r'(?<=일반적) ?\. ?(?=추상적)', r'(?<=구체적) ?\. ?(?=개별적)', r'(?<=중대) ?\. ?(?=명백)',
    r'(?<=객관성) ?\. ?(?=비례성)', r'(?<=수집) ?\. ?(?=운반)',
    r'(?<=특별시) ?\. ?(?=광역시)', r'(?<=광역시) ?\. ?(?=시 ?[.·] ?군)', r'(?<=광역시[.·]시) ?\. ?(?=군)',
    r'(?<=채취) ?\. ?(?=제조)', r'(?<=제조) ?\. ?(?=수입)', r'(?<=수입) ?\. ?(?=가공)', r'(?<=가공) ?\. ?(?=사용)',
    r'(?<=사용) ?\. ?(?=조리)', r'(?<=조리) ?\. ?(?=저장)', r'(?<=저장) ?\. ?(?=소분)', r'(?<=소분) ?\. ?(?=운반)',
    r'(?<=조의\d) \. (?=제\d)',
]]

C=re.compile(r'\((대판|대결|대법원|헌재)(\s?\(전합\))?\s?(\d[^()]{5,60}?)\)')
def norm(body):
    b=body
    b=re.sub(r'^(\d)\s(\d{3})\.',r'\1\2.',b)          # 1 999.
    b=re.sub(r'^(\d{2})\s(\d{2})\.',r'\1\2.',b)        # 20 17.
    b=re.sub(r'^(\d{4})(\d{2})\.(\d{2})\.',r'\1.\2.\3.',b)   # 200906.11.
    b=re.sub(r'^(\d{4})\.(\d{2})(\d{2})\.',r'\1.\2.\3.',b)   # 1999.0917.
    b=re.sub(r'^(\d{4})\.(\d{2})\.(\d)\s(\d)\.',r'\1.\2.\3\4.',b)  # 06.1 2.
    b=re.sub(r'^(\d{4}\.\d{1,2}\.\d{1,2}\.)(?=\d)',r'\1 ',b)  # 24.2004다
    # 사건번호 안 띄어쓰기
    b=re.sub(r'(?<=\.\s)(\d)\s(\d{3})(?=[가-힣])',r'\1\2',b)   # 2 003다
    b=re.sub(r'(?<=\.\s)(\d{2})\s(\d{2})(?=[가-힣])',r'\1\2',b) # 20 12다
    b=re.sub(r'(\d{2,4})\s([가-힣]{1,2}(?:카|두|헌[가-힣]{1,2})?)(?=\d)',r'\1\2',b)  # 2007 다21856
    b=re.sub(r'(\d{2,4}[가-힣]{1,3})\s(\d+)(?=[\s,)(등]|$)',r'\1\2',b)  # 2009다 79897
    return b
def fixc(e):
    def rep(m):
        b=norm(m.group(3))
        sp=' ' if not b.startswith(' ') else ''
        return '('+m.group(1)+(m.group(2) or '')+sp+b.lstrip()+')'
    return C.sub(rep,e).replace('(대판2','(대판 2').replace('(대판1','(대판 1')

def r_cite(e): return fixc(e)

_RP = D['replace']
_RPAT = re.compile(r'(?<![가-힣])(' + '|'.join(sorted(map(re.escape, _RP), key=len, reverse=True)) + r')(?![가-힣])') if _RP else None
def r_dict(e): return _RPAT.sub(lambda m: _RP[m.group(1)], e) if _RPAT else e

_JN = D['join']
_JPAT = re.compile(r'(?<![가-힣])(' + '|'.join(re.escape(x) for x in sorted(_JN, key=len, reverse=True)) + r')(?![가-힣])') if _JN else None
def r_join(e):
    if _JPAT: e = _JPAT.sub(lambda m: m.group(1).replace(' ', ''), e)
    for a, b in D.get('phrase', {}).items(): e = e.replace(a, b)
    return e

KEEP={'이 경우에 그 재산이 부동산인 때에는 제1호의 규정을 준용한다 참답 0':'이 경우에 그 재산이 부동산인 때에는 제1호의 규정을 준용한다.',
'▶ 가장재권을 가압류한 지는 통정허위표시의 제3자에 해당한다는 판례':None,
'다만 전속관할이 정하여진 소의 경우에는 그러하지 아니하다혈를@':'다만 전속관할이 정하여진 소의 경우에는 그러하지 아니하다.'}
T=re.compile(r'([.)」\]])([^.)」\]\n]{0,60}?)\s(?:[I|1l]\s?)?문\s?\d{1,3}\s*$')
NS=re.compile(r'\s+(?:@\s+)?(?:[I|1l]\s?)?(?:@\s?)?문\s?\d{1,3}\s*$')
NSA={'A벼| @':''}
def fixline(l):
    if l.startswith('▸ 출처'): return l
    m=T.search(l)
    if m:
        mid=m.group(2).strip()
        if mid in KEEP:
            rep=KEEP[mid]
            return l[:m.start(2)]+(' '+(rep if rep is not None else mid))
        return l[:m.start(2)].rstrip()
    if re.search(r'\s문\s?\d{1,3}\s*$',l) and not l.startswith('▸ 출처'):
        l2=NS.sub('',l)
        l2=re.sub(r'\s@\s*$','',l2)
        if l2.endswith('A벼|'): l2=l2[:-4]+'사례'
        if not l2.endswith(('.',')')): l2+='.'
        return l2
    return l
def fix(e): return '\n'.join(fixline(l) for l in str(e).split('\n'))
A=re.compile(r"\s(?:[-:*•'1]?(?:[장정참청광국][담답탐昌]|정답)[:,•]?\s?0(?=\s|$)|MEMO\b|[\^서][1력]태6|(?:선택형 )?20\d\d년 ?변호사?시?험? ?(?:대비|\[)|\S?\S?\d?\d[L”]?년1? ?변호\S{0,4}$|\S?(?:12|26)년”? ?나?사?험\s*$|2가던 10월|-저4-정담|2言 7 저 0)")
NUM=re.compile(r'\s*(?:[I|1l]\s?)?문\s?\d{1,3}\s*$')
def cuthead(l):
    if l.startswith('▸ 출처'): return l
    m=A.search(l)
    if not m: return l
    pre=l[:m.start()]
    k=max(pre.rfind('.'),pre.rfind(')'))
    gap=pre[k+1:] if k>=0 else pre
    if k<0 or re.search(r'[다함음][.\s]|[다함음]$',NUM.sub('',gap).strip()+' ') or len(gap)>130:
        out=NUM.sub('',pre).rstrip(' ,')
        if out and not out.endswith(('.',')')): out+='.'
        return out
    return pre[:k+1]
def fix2(e): return '\n'.join(cuthead(fixline(l)) for l in str(e).split('\n'))

def r_header(e): return fix2(e)

def r_tone(e):
    if '〔AI 해설〕' not in e: return e
    import tone
    return '\n'.join(tone.convert(l, {}) for l in e.split('\n'))

RULES = {'punct': r_punct, 'cite': r_cite, 'dict': r_dict, 'join': r_join, 'header': r_header, 'tone': r_tone}
HANGUL = re.compile('[가-힣]')

def fix_text(s, rules):
    if not isinstance(s, str) or not HANGUL.search(s): return s
    for r in rules: s = RULES[r](s)
    return s

def walk(o, rules, path_ok):
    if isinstance(o, str): return fix_text(o, rules)
    if isinstance(o, list): return [walk(x, rules, path_ok) for x in o]
    if isinstance(o, dict): return {k: walk(v, rules, path_ok) for k, v in o.items()}
    return o

def cols(o, rules, col):
    # 행 목록에서 한 칸만 고칠 때(선택형 책 해설 칸 = 3)
    if isinstance(o, list):
        for r in o:
            if isinstance(r, list) and len(r) > col and isinstance(r[col], str): r[col] = fix_text(r[col], rules)
    return o

JS_STR = re.compile(r'("(?:[^"\\\n]|\\.)*"|\'(?:[^\'\\\n]|\\.)*\'|`(?:[^`\\]|\\.)*`)')
def fix_js(t, rules):
    def f(m):
        s = m.group(1)
        if not HANGUL.search(s): return s
        inner = s[1:-1]
        out = fix_text(inner, rules)
        q = s[0]
        if q != '`' and q in out.replace('\\' + q, ''): return s   # 따옴표가 새로 생기면 건드리지 않는다
        return q + out + q
    return JS_STR.sub(f, t)

def dump_like(path, raw, obj):
    one = '\n' not in raw.strip()
    if one: return json.dumps(obj, ensure_ascii=False, separators=(',', ':'))
    m = re.match(r'[\[{]\n( *)', raw)
    ind = len(m.group(1)) if m else 1
    s = json.dumps(obj, ensure_ascii=False, indent=ind)
    return s + ('\n' if raw.endswith('\n') else '')

def main():
    check = '--check' in sys.argv
    cfg = json.load(open(os.path.join(HERE, 'config.json'), encoding='utf-8'))
    changed = []
    for job in cfg['jobs']:
        files = sorted(set(f for g in job['files'] for f in glob.glob(os.path.join(ROOT, g), recursive=True)))
        skip = [re.compile(x) for x in job.get('skip', [])]
        for f in files:
            rel = os.path.relpath(f, ROOT)
            if any(p.search(rel) for p in skip): continue
            raw = open(f, encoding='utf-8').read()
            if f.endswith('.json'):
                try: obj = json.loads(raw)
                except Exception: continue
                new = cols(obj, job['rules'], job['col']) if 'col' in job else walk(obj, job['rules'], None)
                out = dump_like(f, raw, new)
                if json.loads(out) == json.loads(raw): continue
            else:
                out = fix_js(raw, job['rules'])
                if out == raw: continue
            changed.append(rel)
            if not check: open(f, 'w', encoding='utf-8').write(out)
    print(('고칠 곳 있음: ' if check else '고친 파일: ') + str(len(changed)))
    for c in changed: print('  ' + c)
    sys.exit(1 if (check and changed) else 0)

if __name__ == '__main__': main()
