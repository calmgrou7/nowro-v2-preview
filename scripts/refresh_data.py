#!/usr/bin/env python3
"""NOWRO 코리아 data.json 일일 자동 갱신 스크립트 (초안 v1, 2026-12-30).

배치 위치(권장): 저장소의 `scripts/refresh_data.py`
실행:           python3 scripts/refresh_data.py --apply --report refresh-report.json

설계 원칙
1. 매일 갱신할 대상은 '일일 점검 12건'뿐이다.
   - 행사 8건 + 문화시설 3곳 + 기상특보 Plan B 1건 = 12건
   - 나머지 61건('기준 정보'), 숨김 4건(help-ihc + STAY B. 3), 데모 1건은 절대 건드리지 않는다.
2. 각 항목은 어댑터(공공 API / 공식 페이지 키워드)로 확인한다.
   - 확인 성공(verified)한 항목만 checked_at/expires_at/info_date/status/evidence.note를 갱신한다.
   - 페이지 파싱 실패·필수 문구 누락·취소/변경 감지(needs_review) 시 그 항목은 기존 값을 그대로 둔다.
3. 모든 변경은 메모리의 복사본에서 일어나며, 검증 게이트(validate)를 전부 통과한 뒤에만
   data.json / sw.js / index.html을 원자적(atomic)으로 쓴다. 실패 시 어떤 파일도 바뀌지 않는다.
4. 숨김 4건 보호는 여러 겹이다.
   - 숨김 4건은 어댑터 대상 목록(DAILY_IDS)에 없음 → 변경 시도 자체를 하지 않음.
   - 게이트에서 before와 byte 단위(딥 이퀄) 동일함을 확인.
   - 게이트에서 visible 목록(앱과 동일 로직)에 help-ihc/STAY B.가 0건임을 확인.
5. 외부 HTTP 요청은 표준 라이브러리 urllib만 사용한다(GitHub Actions에서 pip install 불필요).

종료 코드
  0  정상(전부 확인 또는 일부만 확인되어 부분 갱신 — report.status 로 구분)
  2  확인된 항목 0건 → 파일 쓰지 않음(기존 data.json 보존)
  3  검증 게이트 실패 → 파일 쓰지 않음
  4  설정/입출력 오류

환경 변수(Secrets)
  KMA_SERVICE_KEY : 공공데이터포털 '일반 인증키(Decoding)' — 기상청_기상특보 조회서비스
  TOUR_API_KEY    : 공공데이터포털 '일반 인증키(Decoding)' — 한국관광공사_국문 관광정보 서비스_GW
  (두 키는 같은 계정 인증키일 수 있다. 비어 있으면 해당 API 점검은 건너뛰고 페이지 대체 점검을 시도한다.)
"""
from __future__ import annotations

import argparse
import copy
import datetime as dt
import html
import json
import os
import re
import sys
import tempfile
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

# --------------------------------------------------------------------------
# 상수
# --------------------------------------------------------------------------
KST = dt.timezone(dt.timedelta(hours=9))
CATS = ("events", "places", "planb", "courses", "food", "convenience", "stays", "stayb", "emergency")
EXPECTED_COUNTS = {
    "events": 8, "places": 16, "planb": 3, "courses": 3, "food": 15,
    "convenience": 20, "stays": 1, "stayb": 3, "emergency": 9,
}
EXPECTED_TOTAL = 78
EXPECTED_VISIBLE = 74
EXPECTED_HIDDEN = 4

# 매일 자동 점검하는 12건 (2026-12-29 수동 갱신분과 동일)
DAILY_IDS = (
    "ev-light", "ev-drone", "ev-countdown", "ev-busan-moa", "ev-moca-busan",
    "ev-f1963", "ev-chagall", "ev-gwangbok",
    "pl-busan-moa", "pl-moca-busan", "pl-f1963",
    "pb-wind",
)
# 숨김 4건: 어떤 경우에도 변경·노출 금지
PROTECTED_HIDDEN_IDS = ("help-ihc", "stayb-d-7", "stayb-d-plus-1", "stayb-d-plus-30")
DEMO_IDS = ("stay-demo", "stayb-d-7", "stayb-d-plus-1", "stayb-d-plus-30")

CHECKED_BY_OFFICIAL = "쿠키(공식 페이지 확인)"
FORBIDDEN_VISIBLE_TERMS = ("유학생", "STAY B.", "스테이비")
USER_AGENT = "Mozilla/5.0 (compatible; NOWRO-data-check/1.0; +https://calmgrou7.github.io/nowro-v2-preview/)"
HTTP_TIMEOUT = 18

# --------------------------------------------------------------------------
# 점검 규칙
#  - 토큰은 공백을 모두 제거한 정규화 텍스트(squash) 기준으로 비교한다.
#  - verified_at_design: 2026-12-30 설계 시점에 실제 페이지에서 토큰을 확인했는지 여부.
#    False 인 규칙은 첫 실행 로그를 보고 토큰을 보정해야 한다(실패해도 기존 값 보존).
# --------------------------------------------------------------------------
PAGE_RULES = {
    "ev-drone": {
        "url": "https://www.gwangallimdrone.co.kr/notice",
        "mode": "notice_list",
        "recent_days": 14,
        "forbidden_keywords": ["취소", "중단", "연기", "변경"],
        "note": "공지 목록 {stamp} KST 기준 최신 공지 {latest} · 최근 {days}일 취소·변경 공지 없음",
        "verified_at_design": True,
    },
    "ev-countdown": {
        "url": "https://www.gwangallimdrone.co.kr/notice/gwanganri-m-deuronxreijeosyo-12weol-31il-mog-saehae-kaunteudaun-teugbyeol-gongyeon-annae",
        "mode": "page",
        "required": ["23:50", "카운트다운"],
        "forbidden": ["공연취소", "개최취소", "중단안내", "취소안내"],
        "note": "광안리 카운트다운 공식 공지 확인({stamp} KST) · 12/31 23:50 1회 · 취소 공지 없음",
        "verified_at_design": True,
    },
    "ev-busan-moa": {
        "url": "https://art.busan.go.kr/tblTsite07Display/viewFutureClient.nm?id=20261218094441632",
        "mode": "page",
        "required": ["유토피안스테이션", "2028-01-01"],
        "forbidden": [],
        "note": "부산시립미술관 예정전시 페이지 확인({stamp} KST) · 유토피안 스테이션 · 2026-12-20~2028-01-01",
        "verified_at_design": True,
    },
    "ev-moca-busan": {
        "url": "https://www.busan.go.kr/moca/exhibition01/1762023",
        "mode": "page",
        "required": ["세상은어떻게읽히는가"],
        "forbidden": [],
        "note": "부산현대미술관 공식 전시 페이지 확인({stamp} KST) · 《세상은 어떻게 읽히는가》",
        # 설계 시점 busan.go.kr 504(게이트웨이 시간초과) → 토큰 미검증. 첫 성공 응답으로 보정.
        "verified_at_design": False,
    },
    # busan.go.kr이 504/타임아웃일 때 쓰는 대체 공식(부산문화포털 다봄) 페이지
    "ev-moca-busan-bd": {
        "url": "https://busandabom.net/play/view.nm?lang=ko&menuCd=8&res_no=2026120001&url=play",
        "mode": "page",
        "required": ["세상은어떻게읽히는가", "2027.03.28", "10:00-18:00"],
        "forbidden": [],
        "note": "부산문화포털 다봄 전시 페이지 확인({stamp} KST) · 《세상은 어떻게 읽히는가》 · 2026.12.11~2027.03.28 · 화~일 10:00~18:00",
        "verified_at_design": True,
    },
    "ev-f1963": {
        "url": "https://www.f1963.org/ko/?c=art&gbn=viewok&gp=1&ix=496&s=1&syear=2026",
        "mode": "page",
        "required": ["장-미셸오토니엘", "2026.12.31", "17:30"],
        "forbidden": [],
        "note": "F1963 공식 전시 페이지 확인({stamp} KST) · 2026.08.28~12.31 · 10:00~18:00(입장마감 17:30)",
        "verified_at_design": True,
    },
    "ev-chagall": {
        "url": "https://dureraum.org/bcc/ccontents/view.do?contentsCode=20261111002&rbsIdx=39",
        "mode": "page",
        "required": ["샤갈특별전", "2027-04-08", "10:00~19:00"],
        "forbidden": [],
        "note": "영화의전당 공식 공연일정 확인({stamp} KST) · 2026-11-27~2027-04-08 · 10:00~19:00(입장마감 18:00)",
        "verified_at_design": True,
    },
    "pl-busan-moa": {
        "url": "https://art.busan.go.kr/index.nm?menuCd=1",
        "mode": "page",
        "required": ["관람시간", "10:00-18:00", "휴관일", "1월1일"],
        "forbidden": [],
        "note": "부산시립미술관 공식 관람안내 확인({stamp} KST) · 화~일 10:00~18:00 · 월·1/1 휴관 · 한시 무료",
        "verified_at_design": True,
    },
    "pl-moca-busan": {
        "url": "https://www.busan.go.kr/moca/show01",
        "mode": "page",
        "required": ["관람시간", "휴관"],
        "forbidden": [],
        "note": "부산현대미술관 공식 관람안내 확인({stamp} KST) · 화~일 10:00~18:00 · 월·1/1 휴관 · 무료",
        "verified_at_design": False,
    },
    "pl-f1963": {
        "url": "https://www.f1963.org/ko/?c=art&gbn=viewok&gp=1&ix=496&s=1&syear=2026",
        "mode": "page",
        "required": ["장-미셸오토니엘", "17:30", "휴관일"],
        "forbidden": [],
        "note": "F1963 공식 전시 페이지 확인({stamp} KST) · 10:00~18:00(입장마감 17:30) · 월 휴관",
        "verified_at_design": True,
    },
    # TourAPI 1차 점검이 실패했을 때만 쓰는 공식 페이지 대체 점검
    "ev-light": {
        "url": "https://www.mcst.go.kr/site/s_culture/festival/festivalView.jsp?pRo=13&pSeq=12038",
        "mode": "page",
        "required": ["해운대빛축제", "2027.1.10", "18:00~23:00"],
        "forbidden": [],
        "note": "문화체육관광부 지역축제 페이지 확인({stamp} KST) · 해운대 빛축제 · 2026.11.28~2027.1.10 · 18:00~23:00",
        "verified_at_design": True,
    },
    "ev-gwangbok": {
        "url": "https://visitbusan.net/schedule/view.do?boardId=BBS_0000009&dataSid=6505&menuCd=DOM_000000204012000000",
        "mode": "page",
        "required": ["광복로겨울빛트리축제", "2027.01.31", "17:30~22:30"],
        "forbidden": [],
        "note": "Visit Busan 축제·행사 페이지 확인({stamp} KST) · 2026.12.04~2027.01.31 · 17:30~22:30",
        "verified_at_design": True,
    },
}

TOUR_RULES = {
    "ev-light": {
        "keywords": ["빛축제"],
        "start_date": "2026-11-28",
        "end_date": "2027-01-10",
        "note": "TourAPI 축제정보 확인({stamp} KST) · {title} · {start}~{end}",
    },
    "ev-gwangbok": {
        "keywords": ["광복로", "트리축제"],
        "start_date": "2026-12-04",
        "end_date": "2027-01-31",
        "note": "TourAPI 축제정보 확인({stamp} KST) · {title} · {start}~{end}",
    },
}

# 항목별 점검 순서(앞의 것이 verified/needs_review면 중단, failed면 다음으로 폴백)
ITEM_CHECKS = {
    "pb-wind": [("kma", {})],
    "ev-light": [("tour", TOUR_RULES["ev-light"]), ("page", PAGE_RULES["ev-light"])],
    "ev-gwangbok": [("tour", TOUR_RULES["ev-gwangbok"]), ("page", PAGE_RULES["ev-gwangbok"])],
    "ev-drone": [("page", PAGE_RULES["ev-drone"])],
    "ev-countdown": [("page", PAGE_RULES["ev-countdown"])],
    "ev-busan-moa": [("page", PAGE_RULES["ev-busan-moa"])],
    "ev-moca-busan": [("page", PAGE_RULES["ev-moca-busan"]), ("page", PAGE_RULES["ev-moca-busan-bd"])],
    "ev-f1963": [("page", PAGE_RULES["ev-f1963"])],
    "ev-chagall": [("page", PAGE_RULES["ev-chagall"])],
    "pl-busan-moa": [("page", PAGE_RULES["pl-busan-moa"])],
    "pl-moca-busan": [("page", PAGE_RULES["pl-moca-busan"])],
    "pl-f1963": [("page", PAGE_RULES["pl-f1963"])],
}
assert set(ITEM_CHECKS) == set(DAILY_IDS), "ITEM_CHECKS와 DAILY_IDS가 일치해야 합니다"

ALLOWED_ITEM_FIELDS_ON_REFRESH = ("status", "checked_at", "checked_by", "expires_at", "info_date", "source_tier", "evidence")
STRUCTURAL_REQUIRED = ("id", "type", "site", "lang", "title", "status", "demo", "ad", "medical")
REAL_REQUIRED = ("checked_at", "checked_by", "evidence", "expires_at", "info_date", "source_tier")
LANGS = ("ko", "en", "zh-Hant")


# --------------------------------------------------------------------------
# 유틸
# --------------------------------------------------------------------------
def parse_ts(value):
    if not value or not isinstance(value, str):
        return None
    try:
        parsed = dt.datetime.fromisoformat(value)
    except ValueError:
        return None
    if parsed.tzinfo is None:
        return None
    return parsed


def kst_day(value: dt.datetime) -> str:
    return value.astimezone(KST).date().isoformat()


def now_kst() -> dt.datetime:
    return dt.datetime.now(KST).replace(microsecond=0)


def stamp(now: dt.datetime) -> str:
    return now.astimezone(KST).strftime("%Y-%m-%d %H:%M")


def next_expiry(day: dt.date) -> str:
    """KST 다음 날 09:00:00+09:00 (앱의 만료 백스톱 시각; 기존 데이터 관례)."""
    return dt.datetime.combine(day + dt.timedelta(days=1), dt.time(9, 0), tzinfo=KST).isoformat()


def squash(text: str) -> str:
    return re.sub(r"\s+", "", text or "")


def strip_html(doc: str) -> str:
    doc = re.sub(r"<script\b.*?</script>|<style\b.*?</style>|<!--.*?-->", " ", doc, flags=re.S | re.I)
    doc = re.sub(r"<[^>]+>", " ", doc)
    return re.sub(r"\s+", " ", html.unescape(doc)).strip()


def truncate(text: str, limit: int) -> str:
    return text if len(text) <= limit else text[: limit - 1].rstrip() + "…"


class FetchError(RuntimeError):
    pass


def fetch_text(url: str, timeout: int = HTTP_TIMEOUT, fixtures: str | None = None, fixture_name: str | None = None) -> str:
    """공식 페이지/공공 API GET. fixtures가 주어지면 네트워크 대신 로컬 파일을 읽는다(테스트용)."""
    if fixtures is not None:
        p = Path(fixtures) / (fixture_name or "")
        if not fixture_name or not p.is_file():
            raise FetchError(f"fixture 없음: {fixture_name}")
        return p.read_text(encoding="utf-8", errors="replace")
    req = urllib.request.Request(url, headers={
        "User-Agent": USER_AGENT,
        "Accept": "text/html,application/json,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "ko,en;q=0.8",
    })
    try:
        with urllib.request.urlopen(req, timeout=timeout) as res:
            raw = res.read()
            ctype = (res.headers.get("Content-Type") or "").lower()
    except urllib.error.HTTPError as exc:
        raise FetchError(f"HTTP {exc.code}") from None
    except Exception as exc:  # timeout, DNS, TLS ...
        raise FetchError(f"{type(exc).__name__}: {exc}") from None
    match = re.search(r"charset=([\w-]+)", ctype)
    enc = match.group(1) if match else ("euc-kr" if "euc-kr" in ctype or "ks_c_5601" in ctype else "utf-8")
    try:
        return raw.decode(enc)
    except Exception:
        return raw.decode("utf-8", errors="replace")


# --------------------------------------------------------------------------
# 점검 결과
# --------------------------------------------------------------------------
class CheckResult:
    def __init__(self, item_id: str, method: str, outcome: str, note: str = "", detail: str = "", url: str = ""):
        assert outcome in ("verified", "needs_review", "failed")
        self.item_id = item_id
        self.method = method
        self.outcome = outcome
        self.note = note
        self.detail = detail
        self.url = url

    def as_dict(self) -> dict:
        return {"id": self.item_id, "method": self.method, "outcome": self.outcome,
                "note": self.note, "detail": self.detail}


# --------------------------------------------------------------------------
# 어댑터 1: 공식 페이지 키워드 감시
# --------------------------------------------------------------------------
def parse_notice_list(doc: str, base_url: str) -> list[dict]:
    """공지 목록 페이지에서 (날짜, 제목, 링크)를 추출한다. 광안리 드론쇼 누리집 구조 기준."""
    notices = []
    seen = set()
    for m in re.finditer(r'<a\b[^>]*href="([^"]+)"[^>]*>(.*?)</a>', doc, re.S | re.I):
        href, inner = m.group(1), m.group(2)
        abs_url = urllib.parse.urljoin(base_url, html.unescape(href))
        path = urllib.parse.urlparse(abs_url).path
        if "/notice/" not in path:
            continue
        slug = path.split("/notice/", 1)[1].strip("/")
        if not slug or abs_url in seen:
            continue
        text = strip_html(inner)
        dm = re.search(r"(20\d{2})[-./](\d{1,2})[-./](\d{1,2})", text)
        if not dm:
            continue
        date = f"{dm.group(1)}-{int(dm.group(2)):02d}-{int(dm.group(3)):02d}"
        title = re.sub(r"\bNotice\b", "", text)
        title = re.sub(r"20\d{2}[-./]\d{1,2}[-./]\d{1,2}", "", title)
        title = re.sub(r"\s+", " ", title).strip(" -·|")
        if not title:
            continue
        seen.add(abs_url)
        notices.append({"date": date, "title": title, "url": abs_url})
    return notices


def check_page(item_id: str, rule: dict, today: dt.date, now: dt.datetime, fixtures: str | None) -> CheckResult:
    url = rule["url"]
    fixture_key = rule.get("fixture_key") or item_id
    try:
        doc = fetch_text(url, fixtures=fixtures, fixture_name=f"{fixture_key}.html")
    except FetchError as exc:
        return CheckResult(item_id, "page", "failed", detail=str(exc), url=url)

    return _check_page_doc(item_id, rule, url, doc, today, now)


def _check_page_doc(item_id, rule, url, doc, today, now):
    if rule.get("mode") == "notice_list":
        notices = parse_notice_list(doc, url)
        if not notices:
            return CheckResult(item_id, "page", "failed", detail="공지 목록 파싱 실패(공지 0건)", url=url)
        notices.sort(key=lambda n: n["date"], reverse=True)
        latest = notices[0]
        recent_days = int(rule.get("recent_days", 14))
        cutoff = (today - dt.timedelta(days=recent_days)).isoformat()
        recent = [n for n in notices if n["date"] >= cutoff]
        hits = []
        for n in recent:
            for kw in rule.get("forbidden_keywords", []):
                if kw in n["title"]:
                    hits.append((n, kw))
        if hits:
            desc = "; ".join(f"{n['date']} {n['title']} (키워드 '{kw}')" for n, kw in hits[:3])
            return CheckResult(item_id, "page", "needs_review",
                               note=f"최근 {recent_days}일 공지에서 취소·변경 키워드 감지: {truncate(desc, 180)}",
                               detail=f"notices={len(notices)} recent={len(recent)}", url=url)
        note = rule["note"].format(
            stamp=stamp(now),
            latest=f"{latest['date']} {truncate(latest['title'], 44)}",
            days=recent_days,
        )
        return CheckResult(item_id, "page", "verified", note=note,
                           detail=f"notices={len(notices)} recent={len(recent)} latest={latest['date']}", url=url)

    plain = strip_html(doc)
    norm = squash(plain)
    missing = [token for token in rule.get("required", []) if squash(token) not in norm]
    if missing:
        return CheckResult(item_id, "page", "failed",
                           detail="필수 문구 없음: " + ", ".join(missing) + f" (응답 {len(plain)}자)",
                           url=url)
    hit_forbidden = [token for token in rule.get("forbidden", []) if squash(token) in norm]
    if hit_forbidden:
        return CheckResult(item_id, "page", "needs_review",
                           note="금지 문구 감지: " + ", ".join(hit_forbidden), detail="forbidden token found", url=url)
    return CheckResult(item_id, "page", "verified", note=rule["note"].format(stamp=stamp(now)),
                       detail=f"required {len(rule.get('required', []))}개 문구 일치", url=url)


# --------------------------------------------------------------------------
# 어댑터 2: TourAPI (한국관광공사 국문 관광정보 서비스_GW, KorService2)
# --------------------------------------------------------------------------
def std_items(payload: dict) -> list[dict]:
    body = ((payload or {}).get("response") or {}).get("body") or {}
    items = (body.get("items") or {})
    if isinstance(items, dict):
        items = items.get("item") or []
    if isinstance(items, dict):
        items = [items]
    if not isinstance(items, list):
        items = []
    return [it for it in items if isinstance(it, dict)]


def std_header(payload: dict) -> tuple[str, str]:
    header = ((payload or {}).get("response") or {}).get("header") or {}
    return str(header.get("resultCode", "")), str(header.get("resultMsg", ""))


def check_tour(item_id: str, rule: dict, today: dt.date, now: dt.datetime,
               fixtures: str | None, env: dict) -> CheckResult:
    key = (env.get("TOUR_API_KEY") or "").strip()
    if fixtures is None and not key:
        return CheckResult(item_id, "tour_api", "failed", detail="TOUR_API_KEY 미설정")
    if fixtures is not None:
        try:
            raw = fetch_text("", fixtures=fixtures, fixture_name="tourapi_festivals.json")
        except FetchError as exc:
            return CheckResult(item_id, "tour_api", "failed", detail=str(exc))
    else:
        params = {
            "serviceKey": key,
            "pageNo": "1", "numOfRows": "100",
            "MobileOS": "ETC", "MobileApp": "NOWRO", "_type": "json",
            "lDongRegnCd": "26",  # 부산광역시 법정동 시도코드
            "eventStartDate": (today - dt.timedelta(days=120)).strftime("%Y%m%d"),
        }
        url = "https://apis.data.go.kr/B551011/KorService2/searchFestival2?" + urllib.parse.urlencode(params)
        try:
            raw = fetch_text(url, timeout=HTTP_TIMEOUT)
        except FetchError as exc:
            return CheckResult(item_id, "tour_api", "failed", detail=str(exc))
    try:
        payload = json.loads(raw)
    except Exception as exc:
        return CheckResult(item_id, "tour_api", "failed", detail=f"JSON 파싱 실패: {type(exc).__name__}")
    code, msg = std_header(payload)
    if code not in ("00", "0000"):
        return CheckResult(item_id, "tour_api", "failed", detail=f"TourAPI resultCode={code} {msg}")
    items = std_items(payload)
    matched = [it for it in items if all(squash(k) in squash(str(it.get("title", ""))) for k in rule["keywords"])]
    if not matched:
        return CheckResult(item_id, "tour_api", "failed",
                           detail=f"TourAPI 부산 축제 목록에서 '{'+'.join(rule['keywords'])}' 미발견(총 {len(items)}건)")
    it = matched[0]
    got_start, got_end = str(it.get("eventstartdate", "")), str(it.get("eventenddate", ""))
    want_start, want_end = rule["start_date"].replace("-", ""), rule["end_date"].replace("-", "")
    title = str(it.get("title", "")).strip()
    if got_start != want_start or got_end != want_end:
        return CheckResult(item_id, "tour_api", "needs_review",
                           note=f"TourAPI 기간 불일치: {title} {got_start}~{got_end} (기존 {want_start}~{want_end})",
                           detail="eventstartdate/eventenddate mismatch")
    note = rule["note"].format(stamp=stamp(now), title=title, start=rule["start_date"], end=rule["end_date"])
    return CheckResult(item_id, "tour_api", "verified", note=note, detail=f"contentid={it.get('contentid','')}")


# --------------------------------------------------------------------------
# 어댑터 3: 기상청 기상특보 조회서비스 (WthrWrnInfoService)
# --------------------------------------------------------------------------
def kma_request(op: str, service_key: str, params: dict, fixtures: str | None, fixture_name: str) -> dict:
    if fixtures is not None:
        raw = fetch_text("", fixtures=fixtures, fixture_name=fixture_name)
    else:
        query = dict(params)
        query["serviceKey"] = service_key  # Decoding 키를 urlencode로 한 번만 인코딩
        url = f"https://apis.data.go.kr/1360000/WthrWrnInfoService/{op}?" + urllib.parse.urlencode(query)
        raw = fetch_text(url, timeout=HTTP_TIMEOUT)
    try:
        return json.loads(raw)
    except Exception as exc:
        raise FetchError(f"JSON 파싱 실패: {type(exc).__name__}") from None


def check_kma(item_id: str, today: dt.date, now: dt.datetime, fixtures: str | None, env: dict) -> CheckResult:
    key = (env.get("KMA_SERVICE_KEY") or "").strip()
    if fixtures is None and not key:
        return CheckResult(item_id, "kma_api", "failed", detail="KMA_SERVICE_KEY 미설정")
    stamp_s = stamp(now)
    primary_err = ""
    # 1) 특보현황(getPwnStatus): 현재 발효 중인 특보를 구역별로 반환.
    #    data.go.kr 게이트웨이의 응답 필드는 APIHub 명세(REG_UP_KO/REG_KO/WRN/LVL/CMD) 기준으로 파싱한다.
    try:
        payload = kma_request("getPwnStatus", key, {"pageNo": "1", "numOfRows": "200", "dataType": "JSON"},
                              fixtures, "kma_pwn_status.json")
        code, msg = std_header(payload)
        if code in ("00", "0000"):
            items = std_items(payload)
            busan = []
            for it in items:
                region = str(it.get("REG_UP_KO", "")) + " " + str(it.get("REG_KO", ""))
                if "부산" in region:
                    busan.append(it)
            if not busan:
                return CheckResult(item_id, "kma_api", "verified",
                                   note=f"기상청 기상특보 현황 {stamp_s} KST 기준 부산광역시 특보 없음",
                                   detail=f"total={len(items)} busan=0")
            desc = ", ".join(
                f"{str(it.get('REG_KO') or it.get('REG_UP_KO') or '').strip()} {str(it.get('WRN','')).strip()} {str(it.get('LVL','')).strip()}".strip()
                for it in busan[:3]
            )
            return CheckResult(item_id, "kma_api", "verified",
                               note=f"기상청 기상특보 현황 {stamp_s} KST 기준 부산 특보 {len(busan)}개 구역: {truncate(desc, 160)}",
                               detail=f"total={len(items)} busan={len(busan)}")
        primary_err = f"getPwnStatus resultCode={code} {msg}"
    except Exception as exc:
        primary_err = f"getPwnStatus {exc}"

    # 2) 대체: 오늘 부산지방기상청(stnId=159) 발표 특보 목록. 0건일 때만 '없음'으로 인정.
    try:
        payload = kma_request("getWthrWrnList", key, {
            "pageNo": "1", "numOfRows": "30", "dataType": "JSON", "stnId": "159",
            "fromTmFc": today.strftime("%Y%m%d"), "toTmFc": today.strftime("%Y%m%d"),
        }, fixtures, "kma_wrn_list.json")
        code, msg = std_header(payload)
        if code not in ("00", "0000"):
            return CheckResult(item_id, "kma_api", "failed", detail=f"{primary_err} / getWthrWrnList resultCode={code} {msg}")
        body = ((payload or {}).get("response") or {}).get("body") or {}
        items = std_items(payload)
        total = int(body.get("totalCount") or len(items) or 0)
        if total == 0:
            return CheckResult(item_id, "kma_api", "verified",
                               note=f"기상청 기상특보 목록 {stamp_s} KST 기준 부산지방기상청(stnId=159) 발표 없음",
                               detail=f"{primary_err} / fallback wrn_list total=0")
        titles = "; ".join(str(it.get("title", "")).strip() for it in items[:3])
        return CheckResult(item_id, "kma_api", "needs_review",
                           note=f"기상특보 목록에 오늘 발표 {total}건: {truncate(titles, 140)} — 부산 해당 여부 수동 확인 필요",
                           detail=f"{primary_err} / fallback wrn_list total={total}")
    except Exception as exc:
        return CheckResult(item_id, "kma_api", "failed", detail=f"{primary_err} / fallback {exc}")


# --------------------------------------------------------------------------
# 항목 점검 오케스트레이션
# --------------------------------------------------------------------------
def check_item(item: dict, today: dt.date, now: dt.datetime, fixtures: str | None, env: dict) -> CheckResult:
    item_id = item["id"]
    end_date = item.get("end_date")
    if end_date and today.isoformat() > end_date:
        return CheckResult(item_id, "guard", "needs_review",
                           note=f"종료일(end_date={end_date}) 경과 — 자동 갱신 중단, 행사·문구 정리 필요",
                           detail="end_date passed")
    attempts = []
    final_failed = None
    for kind, spec in ITEM_CHECKS[item_id]:
        if kind == "kma":
            res = check_kma(item_id, today, now, fixtures, env)
        elif kind == "tour":
            res = check_tour(item_id, spec, today, now, fixtures, env)
        elif kind == "page":
            res = check_page(item_id, spec, today, now, fixtures)
        else:
            raise ValueError(f"unknown check kind {kind}")
        if res.outcome in ("verified", "needs_review"):
            if attempts:
                res.detail = (res.detail + " / 이전 시도 실패: " + " | ".join(attempts)).strip(" /")
            return res
        attempts.append(f"{res.method}: {res.detail}")
        final_failed = res
    assert final_failed is not None
    final_failed.detail = " | ".join(attempts)[:500]
    return final_failed


# --------------------------------------------------------------------------
# 데이터 인덱스·가시성·유효상태 (app.js 로직의 파이썬 미러)
# --------------------------------------------------------------------------
def index_items(data: dict) -> dict:
    out = {}
    for cat in CATS:
        for it in data.get(cat, []):
            out[it["id"]] = (cat, it)
    return out


def visible_items(data: dict) -> list[dict]:
    """app.js: visibleEvents/help/stayB 필터와 동일."""
    ff = (data.get("meta") or {}).get("feature_flags") or {}
    out = []
    if ff.get("show_stayb") is True:
        out += list(data.get("stayb", []))
    out += [x for x in data.get("emergency", []) if not x.get("hidden")]
    for key in ("events", "places", "planb", "courses", "food", "convenience", "stays"):
        out += list(data.get(key, []))
    return out


def effective_status(item: dict, now: dt.datetime) -> str:
    """app.js 243-252 effectiveStatus 미러."""
    status = item.get("status")
    if status not in ("checked", "changed", "cancelled"):
        return "unconfirmed"
    at = parse_ts(item.get("checked_at"))
    if not at or at > now:
        return "unconfirmed"
    if kst_day(at) != kst_day(now):
        return "unconfirmed"
    if not item.get("checked_by") or not (item.get("evidence") or {}).get("kind"):
        return "unconfirmed"
    exp = parse_ts(item.get("expires_at"))
    if not exp or exp <= now:
        return "unconfirmed"
    return status


def status_of(item: dict, now: dt.datetime) -> str:
    """app.js 255-258 statusOf 미러(expires_at 파싱 가능 여부 선행)."""
    exp = parse_ts(item.get("expires_at"))
    checked_by = item.get("checked_by")
    kind = (item.get("evidence") or {}).get("kind")
    if not exp or not isinstance(checked_by, str) or not checked_by.strip():
        return "unconfirmed"
    if not isinstance(kind, str) or not kind.strip():
        return "unconfirmed"
    return effective_status(item, now)


def compute_stats(data: dict, now: dt.datetime) -> dict:
    vis = visible_items(data)
    real = [x for x in vis if x.get("demo") is False]
    demo = [x for x in vis if x.get("demo") is not False]
    today_checked = [x for x in real if status_of(x, now) == "checked"]
    ref = [x for x in real if status_of(x, now) == "unconfirmed"]
    ff = (data.get("meta") or {}).get("feature_flags") or {}
    hidden = [x for x in data.get("emergency", []) if x.get("hidden")]
    if ff.get("show_stayb") is not True:
        hidden += list(data.get("stayb", []))
    return {
        "total": sum(len(data.get(k, [])) for k in CATS),
        "visible": len(vis),
        "real_visible": len(real),
        "demo": len(demo),
        "today_checked": len(today_checked),
        "today_checked_ids": [x["id"] for x in today_checked],
        "reference": len(ref),
        "hidden": len(hidden),
    }


def source_tier_counts(data: dict) -> dict:
    counts = {"primary": 0, "secondary": 0}
    for cat in CATS:
        for it in data.get(cat, []):
            if it.get("demo") is False:
                tier = it.get("source_tier")
                if tier in counts:
                    counts[tier] += 1
    return counts


# --------------------------------------------------------------------------
# 검증 게이트
# --------------------------------------------------------------------------
def gate(name: str, ok: bool, detail="") -> dict:
    return {"name": name, "ok": bool(ok), "detail": str(detail)[:600]}


def validate_structure(data: dict) -> list[dict]:
    """기준(before) 데이터 자체와 after 데이터의 구조 불변식."""
    gates = []
    if not isinstance(data, dict):
        return [gate("G00 루트 객체", False, type(data).__name__)]
    missing_top = [k for k in ("meta",) + CATS if k not in data]
    if missing_top:
        return [gate("G00 최상위 키", False, missing_top)]

    # G01 스키마·필수필드·3개 언어·중복
    bad, seen = [], set()
    for cat in CATS:
        for it in data[cat]:
            iid = it.get("id", "?")
            for field in STRUCTURAL_REQUIRED:
                if field not in it or it[field] in (None, ""):
                    bad.append(f"{iid}:{field}")
            if it.get("demo") is False:
                for field in REAL_REQUIRED:
                    if field not in it or it[field] in (None, ""):
                        bad.append(f"{iid}:{field}")
                if "source_tier" in it and it.get("source_tier") not in ("primary", "secondary"):
                    bad.append(f"{iid}:tier={it.get('source_tier')}")
                if it.get("status") not in ("checked", "unconfirmed", "changed", "cancelled"):
                    bad.append(f"{iid}:status={it.get('status')}")
                if cat in ("events", "places", "food", "convenience", "emergency") and not it.get("official_url"):
                    bad.append(f"{iid}:official_url")
                if not (it.get("evidence") or {}).get("kind"):
                    bad.append(f"{iid}:evidence.kind")
            title = it.get("title") if isinstance(it.get("title"), dict) else {}
            if not all(isinstance(title.get(lang), str) and title.get(lang) for lang in LANGS):
                bad.append(f"{iid}:title-lang")
            body = it.get("body") if isinstance(it.get("body"), dict) else {}
            if cat != "stays" and body and not all(isinstance(body.get(lang), str) and body.get(lang) for lang in LANGS):
                bad.append(f"{iid}:body-lang")
            if iid in seen:
                bad.append(f"dup:{iid}")
            seen.add(iid)
    gates.append(gate("G01 스키마·필수필드·3개 언어·중복 id 없음", not bad, bad[:10]))

    # G02 숨김 플래그
    flags = (data.get("meta") or {}).get("feature_flags")
    emergency = data.get("emergency", [])
    ihc = next((x for x in emergency if x.get("id") == "help-ihc"), None)
    g02 = (ihc is not None and ihc.get("hidden") is True and flags == {"show_stayb": False, "show_ihc": False})
    gates.append(gate("G02 숨김 불변(help-ihc hidden=true, feature_flags 모두 false)", g02, flags))

    # G03 STAY B. 3건 보존
    stayb = data.get("stayb", [])
    g03 = len(stayb) == 3 and all("stayb" in (x.get("site") or []) for x in stayb)
    gates.append(gate("G03 STAY B. 3건 데이터 보존(site에 stayb 포함)", g03, [x.get("id") for x in stayb]))

    # G04 숨김 4건 노출 0건
    vis = visible_items(data)
    vis_ids = {x.get("id") for x in vis}
    stayb_ids = {x.get("id") for x in stayb}
    g04 = ("help-ihc" not in vis_ids) and not (vis_ids & stayb_ids) and len(vis) == EXPECTED_VISIBLE
    gates.append(gate("G04 숨김 4건 노출 0건·노출 74건", g04, f"visible={len(vis)} hidden_exposed={sorted(vis_ids & ({'help-ihc'} | stayb_ids))}"))

    # G05 노출 텍스트에 유학생·STAY B.·스테이비 0건
    leaks = []
    for x in vis:
        blob = json.dumps(x, ensure_ascii=False)
        if any(term in blob for term in FORBIDDEN_VISIBLE_TERMS):
            leaks.append(x.get("id"))
    gates.append(gate("G05 노출 텍스트에 유학생·STAY B.·스테이비 0건", not leaks, leaks[:8]))

    # G06 터키케밥 halal='self' 유지
    kebab = next((x for x in data.get("food", []) if x.get("id") == "food-turkish-kebab"), None)
    g06 = bool(kebab and kebab.get("halal") == "self" and "사용자 제보" in (kebab.get("body") or {}).get("ko", ""))
    gates.append(gate("G06 터키케밥 halal='self' 유지(사용자 제보 표기)", g06, (kebab or {}).get("halal")))

    # G07 카테고리 건수·총 78·노출 74·meta.counts 일치
    bad_counts = []
    actual = {cat: len(data[cat]) for cat in CATS}
    if actual != EXPECTED_COUNTS:
        bad_counts.append(f"actual={actual}")
    total = sum(actual.values())
    if total != EXPECTED_TOTAL or len(vis) != EXPECTED_VISIBLE:
        bad_counts.append(f"total={total} visible={len(vis)}")
    meta_counts = (data.get("meta") or {}).get("counts") or {}
    for cat in CATS:
        if meta_counts.get(cat) != actual[cat]:
            bad_counts.append(f"meta.counts.{cat}={meta_counts.get(cat)} != {actual[cat]}")
    st_actual = source_tier_counts(data)
    if meta_counts.get("source_tier") != st_actual:
        bad_counts.append(f"source_tier={meta_counts.get('source_tier')} != {st_actual}")
    gates.append(gate("G07 카테고리 건수(78/노출 74)·meta.counts 일치", not bad_counts, bad_counts[:8]))
    return gates


def validate_changes(after: dict, before: dict, verified_ids: list[str], now: dt.datetime) -> list[dict]:
    """after가 before 대비 '검증 성공한 12건의 허용 필드'만 바꿨는지 확인."""
    gates = []
    today_iso = kst_day(now)
    exp_iso = next_expiry(now.astimezone(KST).date())
    now_iso = now.replace(microsecond=0).isoformat()
    b_idx, a_idx = index_items(before), index_items(after)
    verified = set(verified_ids)

    def item_of(idx, iid):
        return idx[iid][1] if iid in idx else None

    b_protected_equal = all(item_of(b_idx, iid) == item_of(a_idx, iid) for iid in PROTECTED_HIDDEN_IDS)
    gates.append(gate("G08 숨김 4건 before와 완전 동일(불변)", b_protected_equal,
                      [iid for iid in PROTECTED_HIDDEN_IDS if item_of(b_idx, iid) != item_of(a_idx, iid)]))

    demo_equal = all(item_of(b_idx, iid) == item_of(a_idx, iid) for iid in DEMO_IDS)
    gates.append(gate("G09 데모 4건(stay-demo+STAY B. 3) 불변", demo_equal,
                      [iid for iid in DEMO_IDS if item_of(b_idx, iid) != item_of(a_idx, iid)]))

    # G10/G12: 변경 화이트리스트
    unexpected, non_verified_changed = [], []
    for iid in b_idx:
        b_it, a_it = item_of(b_idx, iid), item_of(a_idx, iid)
        if b_it == a_it:
            continue
        if iid not in verified:
            non_verified_changed.append(iid)
            continue
        if iid not in a_idx:
            unexpected.append(f"missing:{iid}")
            continue
        b_core = {k: v for k, v in b_it.items() if k not in ALLOWED_ITEM_FIELDS_ON_REFRESH}
        a_core = {k: v for k, v in a_it.items() if k not in ALLOWED_ITEM_FIELDS_ON_REFRESH}
        if b_core != a_core:
            diff_keys = sorted(k for k in set(b_core) | set(a_core) if b_core.get(k) != a_core.get(k))
            unexpected.append(f"{iid}:{','.join(diff_keys)}")
        eb, ea = b_it.get("evidence") or {}, a_it.get("evidence") or {}
        for k in (set(eb) | set(ea)) - {"kind", "note"}:
            if eb.get(k) != ea.get(k):
                unexpected.append(f"{iid}:evidence.{k}")
    gates.append(gate("G10 검증 대상은 허용 필드만 변경(그 외 필드·URL 불변)", not unexpected, unexpected[:10]))
    gates.append(gate("G12 검증되지 않은 항목(기준 정보 61·기타) 전부 before와 동일", not non_verified_changed, non_verified_changed[:10]))

    # G11: 검증 성공 항목의 필드 규칙
    bad_refresh = []
    for iid in verified_ids:
        it = item_of(a_idx, iid)
        if not it:
            bad_refresh.append(f"{iid}:missing")
            continue
        if it.get("status") != "checked":
            bad_refresh.append(f"{iid}:status")
        if it.get("checked_at") != now_iso:
            bad_refresh.append(f"{iid}:checked_at={it.get('checked_at')}")
        if it.get("expires_at") != exp_iso:
            bad_refresh.append(f"{iid}:expires_at={it.get('expires_at')}")
        if it.get("info_date") != today_iso:
            bad_refresh.append(f"{iid}:info_date={it.get('info_date')}")
        if it.get("checked_by") != CHECKED_BY_OFFICIAL:
            bad_refresh.append(f"{iid}:checked_by={it.get('checked_by')}")
        if it.get("source_tier") != "primary":
            bad_refresh.append(f"{iid}:source_tier={it.get('source_tier')}")
        if not (it.get("evidence") or {}).get("kind") or not (it.get("evidence") or {}).get("note"):
            bad_refresh.append(f"{iid}:evidence")
        exp = parse_ts(it.get("expires_at"))
        if not exp or exp <= now:
            bad_refresh.append(f"{iid}:expired")
        end_date = it.get("end_date")
        if end_date and today_iso > end_date:
            bad_refresh.append(f"{iid}:past-end_date({end_date})")
    gates.append(gate("G11 검증 성공 항목 갱신값 규칙(checked_at=now, expires=다음날 09:00 KST, info_date=오늘)", not bad_refresh, bad_refresh[:10]))

    # G13: meta 일관성
    bad_meta = []
    bm, am = before.get("meta") or {}, after.get("meta") or {}
    if am.get("feature_flags") != bm.get("feature_flags"):
        bad_meta.append("feature_flags changed")
    if verified_ids:
        if am.get("info_date") != today_iso:
            bad_meta.append(f"info_date={am.get('info_date')}")
        if am.get("checked_at") != now_iso:
            bad_meta.append(f"checked_at={am.get('checked_at')}")
    if am.get("counts", {}).get("source_tier") != source_tier_counts(after):
        bad_meta.append("counts.source_tier mismatch")
    # meta에서 바뀌어도 되는 키 외의 변경 금지
    allowed_meta = {"info_date", "checked_at", "data_sources_note", "counts"}
    for k in (set(bm) | set(am)) - allowed_meta:
        if bm.get(k) != am.get(k):
            bad_meta.append(f"meta.{k} changed")
    # counts에서 category 수치는 그대로, source_tier만 변경 허용
    bc, ac = bm.get("counts") or {}, am.get("counts") or {}
    for k in (set(bc) | set(ac)) - {"source_tier"}:
        if bc.get(k) != ac.get(k):
            bad_meta.append(f"counts.{k} changed")
    gates.append(gate("G13 meta 일관성(feature_flags 불변·info_date/checked_at·source_tier 재계산)", not bad_meta, bad_meta[:10]))

    # G14/G15: 앱 로직 재현 통계
    stats = compute_stats(after, now)
    hidden_ids = set(PROTECTED_HIDDEN_IDS)
    vis_ids = {x.get("id") for x in visible_items(after)}
    g14 = stats["visible"] == EXPECTED_VISIBLE and stats["hidden"] == EXPECTED_HIDDEN and not (vis_ids & hidden_ids)
    gates.append(gate("G14 앱 로직 재현: 노출 74·숨김 4·숨김 id 노출 0", g14, stats))
    if len(verified_ids) == len(DAILY_IDS):
        g15 = stats["today_checked"] == len(DAILY_IDS) and stats["reference"] == 61
        gates.append(gate("G15 전건 확인 시 '오늘 확인' 12·'기준 정보' 61", g15,
                          f"today={stats['today_checked']} ref={stats['reference']}"))
    else:
        gates.append(gate("G15 부분 확인 시 통계 기록(오늘 확인 %d건)" % stats["today_checked"],
                          stats["hidden"] == EXPECTED_HIDDEN and stats["visible"] == EXPECTED_VISIBLE, stats))
    return gates


# --------------------------------------------------------------------------
# 적용·파일 쓰기
# --------------------------------------------------------------------------
def apply_verified(data: dict, results: dict, now: dt.datetime) -> tuple[dict, list[str]]:
    out = copy.deepcopy(data)
    idx = index_items(out)
    today_iso = kst_day(now)
    now_iso = now.replace(microsecond=0).isoformat()
    exp_iso = next_expiry(now.astimezone(KST).date())
    changed = []
    for iid in DAILY_IDS:
        res = results.get(iid)
        if not res or res.outcome != "verified":
            continue
        if iid not in idx:
            raise KeyError(f"missing target item {iid}")
        it = idx[iid][1]
        it["status"] = "checked"
        it["checked_at"] = now_iso
        it["checked_by"] = CHECKED_BY_OFFICIAL
        it["expires_at"] = exp_iso
        it["info_date"] = today_iso
        it["source_tier"] = "primary"
        ev = it.setdefault("evidence", {})
        ev["kind"] = "official"
        ev["note"] = res.note
        changed.append(iid)
    if changed:
        out["meta"]["info_date"] = today_iso
        out["meta"]["checked_at"] = now_iso
        untouched = [i for i in DAILY_IDS if i not in changed]
        summary = (f"{today_iso} {now.astimezone(KST).strftime('%H:%M')} KST 자동 점검: "
                   f"일일 점검 대상 {len(DAILY_IDS)}건 중 {len(changed)}건 재확인")
        if untouched:
            summary += f", {len(untouched)}건은 기존 값 유지({', '.join(untouched)})"
        summary += ". 고정 정보(기준 정보)는 이전 확인값 유지."
        out["meta"]["data_sources_note"] = summary
        for cat in CATS:
            out["meta"]["counts"][cat] = len(out[cat])
        out["meta"]["counts"]["source_tier"] = source_tier_counts(out)
    return out, changed


def render_sw(sw_text: str, today: dt.date) -> tuple[str, str]:
    version = f"nowro-v3-data-{today.strftime('%Y%m%d')}"
    pattern = re.compile(r"const CACHE_VERSION = '[^']+';")
    if len(pattern.findall(sw_text)) != 1:
        raise RuntimeError("sw.js에서 CACHE_VERSION 선언을 정확히 1개 찾지 못했습니다")
    return pattern.sub(f"const CACHE_VERSION = '{version}';", sw_text, count=1), version


def render_index(index_text: str, today_iso: str) -> str:
    patterns = (
        re.compile(r"(기준일 )\d{4}-\d{2}-\d{2}"),
        re.compile(r"(As of )\d{4}-\d{2}-\d{2}"),
        re.compile(r"(資料日期 )\d{4}-\d{2}-\d{2}"),
    )
    text = index_text
    for pat in patterns:
        if len(pat.findall(text)) != 1:
            raise RuntimeError(f"index.html noscript 기준일 패턴을 정확히 1개 찾지 못했습니다: {pat.pattern}")
        text = pat.sub(lambda m: m.group(1) + today_iso, text, count=1)
    return text


def atomic_write(path: Path, text: str) -> None:
    fd, tmp_name = tempfile.mkstemp(dir=str(path.parent), prefix=path.name + ".", suffix=".tmp")
    try:
        with os.fdopen(fd, "w", encoding="utf-8", newline="") as fh:
            fh.write(text)
        os.replace(tmp_name, path)
    except Exception:
        try:
            os.unlink(tmp_name)
        except OSError:
            pass
        raise


# --------------------------------------------------------------------------
# main
# --------------------------------------------------------------------------
def main(argv=None) -> int:
    parser = argparse.ArgumentParser(description="NOWRO data.json daily refresh (draft v1)")
    parser.add_argument("--repo", default=str(Path(__file__).resolve().parent.parent),
                        help="저장소 루트(data.json, sw.js, index.html이 있는 곳). 기본값: 스크립트의 부모의 부모")
    parser.add_argument("--apply", action="store_true", help="게이트 통과 시 실제 파일 쓰기(기본은 dry-run)")
    parser.add_argument("--now", default=None, help="테스트용 고정 시각(ISO 8601, 예: 2026-12-30T08:30:00+09:00)")
    parser.add_argument("--fixtures", default=None, help="테스트용 로컬 응답 폴더(네트워크 요청 대신 사용)")
    parser.add_argument("--report", default=None, help="결과 JSON 저장 경로")
    parser.add_argument("--only", default=None, help="쉼표로 구분한 일일 점검 id만 실행(수동 디버그용)")
    args = parser.parse_args(argv)

    repo = Path(args.repo).resolve()
    data_path, sw_path, index_path = repo / "data.json", repo / "sw.js", repo / "index.html"
    if args.now:
        try:
            now = dt.datetime.fromisoformat(args.now)
            if now.tzinfo is None:
                raise ValueError("timezone required")
            now = now.astimezone(KST).replace(microsecond=0)
        except Exception as exc:
            print(f"[ERROR] --now 형식 오류: {exc}", file=sys.stderr)
            return 4
    else:
        now = now_kst()
    today = now.astimezone(KST).date()
    today_iso = today.isoformat()
    env = dict(os.environ)
    only = [x.strip() for x in args.only.split(",") if x.strip()] if args.only else None

    report = {
        "generated_at": now.isoformat(),
        "kst_date": today_iso,
        "mode": "apply" if args.apply else "dry-run",
        "status": "ok",
        "targets": len(only) if only else len(DAILY_IDS),
        "verified": [],
        "needs_review": [],
        "failed": [],
        "results": [],
        "gates": [],
        "would_change": [],
        "changed_files": [],
        "cache_version": None,
        "stats": None,
        "exit_code": 0,
    }

    def finish(code: int) -> int:
        report["exit_code"] = code
        text = json.dumps(report, ensure_ascii=False, indent=2)
        if args.report:
            Path(args.report).write_text(text, encoding="utf-8")
        print("\n=== NOWRO refresh summary ===")
        print(f"status={report['status']} exit={code} verified={len(report['verified'])} "
              f"needs_review={len(report['needs_review'])} failed={len(report['failed'])}")
        for res in report["results"]:
            print(f"  [{res['outcome']:12}] {res['id']:14} ({res['method']}) {res['note'] or res['detail']}"[:220])
        for g in report["gates"]:
            print(("  PASS " if g["ok"] else "  FAIL ") + g["name"] + ((" | " + g["detail"]) if not g["ok"] else ""))
        if report["changed_files"]:
            print("changed_files:", ", ".join(report["changed_files"]))
        return code

    # 1) 기준 데이터 로드 + 기준선 구조 게이트
    try:
        before_text = data_path.read_text(encoding="utf-8")
        before = json.loads(before_text)
        sw_before = sw_path.read_text(encoding="utf-8")
        index_before = index_path.read_text(encoding="utf-8")
    except Exception as exc:
        print(f"[ERROR] 저장소 파일 읽기 실패: {exc}", file=sys.stderr)
        report["status"] = "io_error"
        return finish(4)

    baseline_gates = validate_structure(before)
    report["gates"].extend([dict(g, name="[baseline] " + g["name"]) for g in baseline_gates])
    if not all(g["ok"] for g in baseline_gates):
        report["status"] = "gate_failed"
        report["failed"].append({"id": "baseline", "outcome": "gate_failed",
                                 "note": "기준 data.json이 구조 불변식을 위반해 작업을 중단했습니다(파일 무변경)."})
        return finish(3)

    # 2) 12건 점검
    bidx = index_items(before)
    target_ids = [i for i in DAILY_IDS if (only is None or i in only)]
    results: dict[str, CheckResult] = {}
    for iid in target_ids:
        item = bidx[iid][1]
        res = check_item(item, today, now, args.fixtures, env)
        results[iid] = res
        report["results"].append(res.as_dict())
        if res.outcome == "verified":
            report["verified"].append(iid)
        elif res.outcome == "needs_review":
            report["needs_review"].append({"id": iid, "note": res.note, "detail": res.detail})
        else:
            report["failed"].append({"id": iid, "note": res.note, "detail": res.detail})

    verified_ids = report["verified"]
    if not verified_ids:
        report["status"] = "no_updates"
        report["gates"].append(gate("게이트: 확인 0건 → 파일 무변경", True, "기존 data.json 보존"))
        return finish(2)

    # 3) 메모리 복사본에 적용 + 변경 게이트
    after, changed = apply_verified(before, results, now)
    report["would_change"] = ["data.json", "sw.js", "index.html"] if changed else []
    change_gates = validate_changes(after, before, changed, now)
    report["gates"].extend(change_gates)
    if not all(g["ok"] for g in change_gates):
        report["status"] = "gate_failed"
        return finish(3)

    # 4) sw.js / index.html 렌더(문자열만; 아직 쓰지 않음)
    try:
        sw_after, version = render_sw(sw_before, today)
        index_after = render_index(index_before, today_iso)
        report["cache_version"] = version
    except Exception as exc:
        report["status"] = "gate_failed"
        report["gates"].append(gate("G16 sw.js/index.html 렌더", False, str(exc)))
        return finish(3)

    report["stats"] = compute_stats(after, now)
    report["status"] = "ok" if not report["needs_review"] and not report["failed"] else "partial"

    # 5) 파일 쓰기(원자적): --apply일 때만
    if args.apply:
        written = []
        try:
            data_text = json.dumps(after, ensure_ascii=False, indent=2)
            json.loads(data_text)  # 최종 자기검증
            if data_text != before_text:
                atomic_write(data_path, data_text)
                written.append("data.json")
            if sw_after != sw_before:
                atomic_write(sw_path, sw_after)
                written.append("sw.js")
            if index_after != index_before:
                atomic_write(index_path, index_after)
                written.append("index.html")
        except Exception as exc:
            # 원자적 쓰기 도중 실패: 가능한 범위에서 원복
            try:
                if "data.json" in written:
                    atomic_write(data_path, before_text)
                if "sw.js" in written:
                    atomic_write(sw_path, sw_before)
                if "index.html" in written:
                    atomic_write(index_path, index_before)
            except Exception:
                pass
            report["status"] = "io_error"
            report["gates"].append(gate("G17 파일 쓰기", False, str(exc)))
            return finish(4)
        report["changed_files"] = written
    return finish(0)


if __name__ == "__main__":
    sys.exit(main())
