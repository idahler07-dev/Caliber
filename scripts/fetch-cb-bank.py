#!/usr/bin/env python3
"""
Fetches the official College Board Digital SAT Question Bank directly from
College Board's JSON APIs (both modern `external_id` items with MathML/inline SVG
and disclosed `ibn` items with HTML/base64 math images), normalizes and sanitizes
the HTML for modern browsers and mobile viewports, validates every question, and
writes a compact gzipped JSON file to `data/sat/cb-questions.json.gz`.

Usage:
  python3 scripts/fetch-cb-bank.py --out data/sat/cb-questions.json.gz
"""
from __future__ import annotations

import argparse
import concurrent.futures
import gzip
import html
import json
import re
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any

LIST_URL = "https://qbank-api.collegeboard.org/msreportingquestionbank-prod/questionbank/digital/get-questions"
ITEM_URL = "https://qbank-api.collegeboard.org/msreportingquestionbank-prod/questionbank/digital/get-question"
IBN_URL = "https://saic.collegeboard.org/disclosed/{ibn}.json"

HEADERS = {
    "Content-Type": "application/json",
    "Accept": "application/json",
    "User-Agent": "Mozilla/5.0 (compatible; CaliberSATImporter/1.0)",
}

DOMAIN_TO_SKILL = {
    "Information and Ideas": "info-ideas",
    "Craft and Structure": "craft-structure",
    "Expression of Ideas": "expression",
    "Standard English Conventions": "conventions",
    "Algebra": "algebra",
    "Advanced Math": "advanced-math",
    "Problem-Solving and Data Analysis": "data-analysis",
    "Geometry and Trigonometry": "geometry",
}

DIFF_MAP = {"E": 1, "M": 2, "H": 3}
DIFF_LABEL = {1: "Easy", 2: "Medium", 3: "Hard"}

VALID_LETTERS = {"A", "B", "C", "D"}

# Tags removed completely (along with inner content).
DROP_BLOCK_RE = re.compile(
    r"<(script|style|iframe|object|embed|form|noscript)\b[^>]*>.*?</\1>",
    re.I | re.S,
)
# Standalone/void dangerous tags removed.
DROP_TAG_RE = re.compile(r"</?(?:script|style|iframe|object|embed|link|meta|form|input|button)\b[^>]*>", re.I)
# Stray accessibility highlight helper injected in some College Board disclosed JSONs.
AE_INVIS_RE = re.compile(r'<div[^>]*data-ae_invis="true"[^>]*>.*?</div>', re.I | re.S)
# Event handler attributes (on*) and javascript: URLs.
ON_ATTR_RE = re.compile(r"""\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)""", re.I)
JS_URL_RE = re.compile(r"""(\s(?:href|src|xlink:href)\s*=\s*)(["'])\s*javascript:[^"']*\2""", re.I)
DATA_COMMENT_RE = re.compile(r"<!--.*?-->", re.S)
# External http(s) img tags are stripped to prevent broken hotlinks or tracking.
EXTERNAL_IMG_RE = re.compile(r"""<img\b[^>]*\bsrc\s*=\s*["']https?://[^"']*["'][^>]*>""", re.I)


def http_json(url: str, payload: dict[str, Any] | None = None, retries: int = 4) -> Any:
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    req = urllib.request.Request(url, data=data, headers=HEADERS if data else {"Accept": "application/json", "User-Agent": HEADERS["User-Agent"]})
    last_err: Exception | None = None
    for attempt in range(retries):
        try:
            with urllib.request.urlopen(req, timeout=25) as resp:
                return json.loads(resp.read().decode("utf-8"))
        except (urllib.error.HTTPError, urllib.error.URLError, TimeoutError, json.JSONDecodeError) as err:
            last_err = err
            if isinstance(err, urllib.error.HTTPError) and err.code == 404:
                raise
            time.sleep(0.5 * (2 ** attempt))
    raise RuntimeError(f"Failed fetching {url}: {last_err}")


def _attr_val(attrs: str, name: str, default: str) -> str:
    m = re.search(rf"""\b{name}\s*=\s*(?:"([^"]*)"|'([^']*)')""", attrs, re.I)
    if not m:
        return default
    return html.unescape(m.group(1) if m.group(1) is not None else m.group(2))


def _split_top_level_elements(inner: str) -> list[str]:
    """Splits a MathML fragment into direct child elements (nested-safe)."""
    parts: list[str] = []
    pos = 0
    n = len(inner)
    tag_re = re.compile(r"<(/?)([a-zA-Z0-9:_-]+)(?:[^>]*?)(/?)>")
    while pos < n:
        while pos < n and inner[pos].isspace():
            pos += 1
        if pos >= n:
            break
        if inner[pos] != "<":
            nxt = inner.find("<", pos)
            if nxt == -1:
                parts.append(inner[pos:].strip())
                break
            parts.append(inner[pos:nxt].strip())
            pos = nxt
            continue
        m = tag_re.match(inner, pos)
        if not m:
            parts.append(inner[pos:].strip())
            break
        if m.group(1) == "/" or m.group(3) == "/":
            parts.append(inner[pos : m.end()])
            pos = m.end()
            continue
        tag_name = m.group(2).lower()
        depth = 1
        cur = m.end()
        while depth > 0:
            nm = tag_re.search(inner, cur)
            if not nm:
                cur = n
                break
            if nm.group(2).lower() == tag_name and nm.group(3) != "/":
                depth += -1 if nm.group(1) == "/" else 1
            cur = nm.end()
        parts.append(inner[pos:cur])
        pos = cur
    return [p for p in parts if p]


def convert_mfenced(s: str) -> str:
    """
    Converts deprecated MathML <mfenced open="O" close="C" separators="S"> elements
    to MathML Core <mrow><mo>O</mo>...<mo>C</mo></mrow> (handles arbitrary nesting).
    """
    pattern = re.compile(r"<mfenced\b([^>]*)>((?:(?!<mfenced\b).)*?)</mfenced>", re.I | re.S)
    for _ in range(40):
        new_s, count = pattern.subn(_replace_one_mfenced, s)
        s = new_s
        if count == 0:
            break
    return s


def _replace_one_mfenced(match: re.Match[str]) -> str:
    attrs = match.group(1)
    inner = match.group(2)
    open_ch = _attr_val(attrs, "open", "(")
    close_ch = _attr_val(attrs, "close", ")")
    has_seps_attr = re.search(r"\bseparators\s*=", attrs, re.I) is not None
    if has_seps_attr:
        seps = _attr_val(attrs, "separators", "")
        sep_list = [ch for ch in seps if not ch.isspace()]
    else:
        sep_list = [","]

    children = _split_top_level_elements(inner)
    pieces: list[str] = []
    if open_ch:
        pieces.append(f"<mo>{html.escape(open_ch)}</mo>")
    for idx, child in enumerate(children):
        if idx > 0 and sep_list:
            sep = sep_list[min(idx - 1, len(sep_list) - 1)]
            prev_is_sep = re.fullmatch(r"\s*<mo[^>]*>\s*[,;]\s*</mo>\s*", children[idx - 1], re.I) is not None
            curr_is_sep = re.fullmatch(r"\s*<mo[^>]*>\s*[,;]\s*</mo>\s*", child, re.I) is not None
            if not prev_is_sep and not curr_is_sep:
                pieces.append(f"<mo>{html.escape(sep)}</mo>")
        pieces.append(child)
    if close_ch:
        pieces.append(f"<mo>{html.escape(close_ch)}</mo>")
    return f"<mrow>{''.join(pieces)}</mrow>"


def _parse_svg_dim(val: str) -> float | None:
    m = re.match(r"^\s*([0-9]+(?:\.[0-9]+)?)\s*(pt|px)?\s*$", val, re.I)
    if not m:
        return None
    return float(m.group(1))


def normalize_svg_tag(match: re.Match[str]) -> str:
    attrs = match.group(1)
    # Remove inline style that could pin width/overflow on phones.
    attrs = re.sub(r"""\s+style\s*=\s*(?:"[^"]*"|'[^']*')""", "", attrs, flags=re.I)
    has_viewbox = re.search(r"\bviewBox\s*=", attrs, re.I) is not None
    if not has_viewbox:
        wm = re.search(r"""\bwidth\s*=\s*["']([^"']+)["']""", attrs, re.I)
        hm = re.search(r"""\bheight\s*=\s*["']([^"']+)["']""", attrs, re.I)
        w = _parse_svg_dim(wm.group(1)) if wm else None
        h = _parse_svg_dim(hm.group(1)) if hm else None
        if w and h and w > 0 and h > 0:
            attrs = f'{attrs} viewBox="0 0 {w:g} {h:g}"'
    return f"<svg{attrs}>"


_STRUCTURAL_TAGS = {
    "p", "div", "table", "thead", "tbody", "tfoot", "tr", "th", "td",
    "ul", "ol", "li", "figure", "figcaption", "blockquote", "br", "hr",
    "svg", "g", "defs", "clippath", "marker", "lineargradient", "radialgradient",
    "math", "mrow", "mfrac", "msqrt", "mroot", "msup", "msub", "msubsup",
    "mover", "munder", "munderover", "mtable", "mtr", "mtd", "colgroup", "col",
}


def _collapse_intertag_ws(s: str) -> str:
    """Drop whitespace between structural tags, but preserve a single space between inline tags."""
    pattern = re.compile(r"(<(/?)([a-zA-Z0-9:_-]+)(?:[^>]*)>)(\s+)(?=<(/?)([a-zA-Z0-9:_-]+))")

    def repl(m: re.Match[str]) -> str:
        left_tag = m.group(3).lower()
        right_tag = m.group(6).lower()
        sep = "" if (left_tag in _STRUCTURAL_TAGS or right_tag in _STRUCTURAL_TAGS) else " "
        return f"{m.group(1)}{sep}"

    return pattern.sub(repl, s)


def sanitize_html(raw: str | None) -> str:
    if not raw:
        return ""
    s = raw
    s = DATA_COMMENT_RE.sub("", s)
    s = AE_INVIS_RE.sub("", s)
    s = DROP_BLOCK_RE.sub("", s)
    s = DROP_TAG_RE.sub("", s)
    s = EXTERNAL_IMG_RE.sub("", s)
    s = ON_ATTR_RE.sub("", s)
    s = JS_URL_RE.sub("", s)
    s = convert_mfenced(s)
    s = re.sub(r"<svg\b([^>]*)>", normalize_svg_tag, s, flags=re.I)
    # Remove xmlns noise on inner divs/tables if present while preserving SVG xmlns.
    s = re.sub(r'\s+xmlns="http://www\.imsglobal\.org/[^"]*"', "", s, flags=re.I)
    s = s.replace("\r\n", "\n").replace("\r", "\n")
    s = _collapse_intertag_ws(s)
    s = re.sub(r"[ \t]+", " ", s)
    s = re.sub(r"\n+", "\n", s)
    return s.strip()


def unwrap_outer_p(fragment: str) -> str:
    """Unwraps a single outer <p ...>...</p> wrapper so MCQ choices render neatly inline."""
    s = fragment.strip()
    m = re.match(r"^<p\b[^>]*>(.*)</p>$", s, re.I | re.S)
    if not m:
        return s
    inner = m.group(1)
    # Only unwrap if there is no nested </p> inside (meaning it really was a single outer <p>).
    if "</p>" not in inner.lower() and "<p" not in inner.lower():
        return inner.strip()
    return s


def has_visible_content(fragment: str) -> bool:
    if not fragment:
        return False
    if re.search(r"""<img\b[^>]*\bsrc\s*=\s*["']data:image/(?:png|jpe?g|gif|webp);base64,[^"']+["']""", fragment, re.I):
        return True
    if re.search(r"<svg\b[\s\S]*?<(?:path|circle|ellipse|rect|line|polyline|polygon|text)\b", fragment, re.I):
        return True
    if re.search(r"""<math\b[^>]*\balttext\s*=\s*["'][^"']*\S[^"']*["']""", fragment, re.I):
        return True
    plain = html.unescape(re.sub(r"</?[a-zA-Z][a-zA-Z0-9:_-]*(?:\s[^>]*)?/?>", "", fragment)).replace("\xa0", " ").strip()
    return len(plain) > 0


def _strip_tags_keep_alt(fragment: str) -> str:
    s = re.sub(r"""<math\b[^>]*alttext\s*=\s*["']([^"']*)["'][^>]*>.*?</math>""", r" \1 ", fragment, flags=re.I | re.S)
    s = re.sub(r"""<img\b[^>]*alt\s*=\s*["']([^"']*)["'][^>]*>""", r" \1 ", s, flags=re.I)
    s = re.sub(r"</?[a-zA-Z][a-zA-Z0-9:_-]*(?:\s[^>]*)?/?>", " ", s)
    return html.unescape(s).replace("\xa0", " ")


_WORD_NUMS = {
    "zero": 0, "one": 1, "two": 2, "three": 3, "four": 4, "five": 5,
    "six": 6, "seven": 7, "eight": 8, "nine": 9, "ten": 10,
    "eleven": 11, "twelve": 12,
}
_DENOMS = {
    "half": 2, "halves": 2, "third": 3, "thirds": 3, "fourth": 4, "fourths": 4,
    "quarter": 4, "quarters": 4, "fifth": 5, "fifths": 5, "sixth": 6, "sixths": 6,
    "seventh": 7, "sevenths": 7, "eighth": 8, "eighths": 8, "ninth": 9, "ninths": 9,
    "tenth": 10, "tenths": 10,
}


def _parse_alt_value(alt: str) -> str | None:
    t = alt.strip().lower().replace("\u2212", "-").replace("\u2013", "-")
    t = re.sub(r"(?<=\d),(?=\d{3}(?:\D|$))", "", t)
    if re.match(r"^-?(?:\d+/\d+|\d*\.\d+|\d+)$", t):
        return t
    m = re.match(r"^(negative\s+)?(\w+)\s+(halves|half|thirds?|fourths?|quarters?|fifths?|sixths?|sevenths?|eighths?|ninths?|tenths?)$", t)
    if m and m.group(2) in _WORD_NUMS:
        sign = "-" if m.group(1) else ""
        return f"{sign}{_WORD_NUMS[m.group(2)]}/{_DENOMS[m.group(3)]}"
    return None


def _normalize_spr_plain(text: str) -> str:
    s = text.replace("\u2212", "-").replace("\u2013", "-")
    s = re.sub(r"(?<=\d),(?=\d{3}(?:\D|$))", "", s)
    return re.sub(r"\s+", " ", s).strip()


def extract_ibn_spr_answer(rationale_html: str) -> str | None:
    plain = _normalize_spr_plain(_strip_tags_keep_alt(rationale_html))

    # Pattern 1: "Note that 3/2 and 1.5 are examples of ways to enter a correct answer."
    examples_match = re.search(
        r"Note that\s+([^.]+?)\s+are examples of ways to enter a correct answer",
        plain,
        re.I,
    )
    if examples_match:
        vals = re.findall(r"-?(?:\d+/\d+|\d*\.\d+|\d+)", examples_match.group(1))
        if vals:
            return ", ".join(dict.fromkeys(vals))

    # Pattern 2: "The correct answer is 2.6." or "The correct answer is 3/4 or .75."
    m = re.search(
        r"The correct answer is\s+(-?(?:\d+/\d+|\d*\.\d+|\d+)(?:\s*(?:,|or)\s*-?(?:\d+/\d+|\d*\.\d+|\d+))*)\s*(?:\.|,|\s|$)",
        plain,
        re.I,
    )
    if m:
        vals = re.findall(r"-?(?:\d+/\d+|\d*\.\d+|\d+)", m.group(1))
        if vals:
            return ", ".join(dict.fromkeys(vals))

    # Pattern 3: leading img alt right after "The correct answer is "
    img_m = re.search(
        r"""The correct answer is\s*(?:<span[^>]*>\s*)?<img\b[^>]*\balt\s*=\s*(?:"([^"]+)"|'([^']+)')""",
        rationale_html,
        re.I,
    )
    if img_m:
        parsed = _parse_alt_value(img_m.group(1) or img_m.group(2) or "")
        if parsed:
            return parsed

    # Pattern 4: "The correct answer is either X or Y"
    either_m = re.search(r"The correct answer is either\s+([^.]+?)\.", plain, re.I)
    if either_m:
        vals = re.findall(r"-?(?:\d+/\d+|\d*\.\d+|\d+)", either_m.group(1))
        if vals:
            return ", ".join(dict.fromkeys(vals))

    return None


def fetch_one(meta: dict[str, Any]) -> tuple[dict[str, Any] | None, str | None]:
    qid = meta["questionId"]
    domain = meta.get("primary_class_cd_desc", "")
    skill = DOMAIN_TO_SKILL.get(domain)
    if not skill:
        return None, f"{qid}: unknown domain {domain!r}"

    diff = DIFF_MAP.get(meta.get("difficulty", "M"), 2)
    diff_label = DIFF_LABEL[diff]
    skill_desc = (meta.get("skill_desc") or "").strip()
    hint = f"College Board {domain} ({diff_label})" + (f" — {skill_desc}" if skill_desc else "") + f" (ID {qid})."

    try:
        if meta.get("external_id"):
            d = http_json(ITEM_URL, {"external_id": meta["external_id"]})
            passage = sanitize_html(d.get("stimulus"))
            stem = sanitize_html(d.get("stem"))
            explanation = sanitize_html(d.get("rationale"))
            qtype = (d.get("type") or "").lower()

            if qtype == "mcq":
                opts = d.get("answerOptions") or []
                if len(opts) != 4:
                    return None, f"{qid}: expected 4 MCQ options, got {len(opts)}"
                choices = [unwrap_outer_p(sanitize_html(o.get("content", ""))) for o in opts]
                if not all(has_visible_content(c) for c in choices):
                    return None, f"{qid}: empty MCQ choice after sanitize"

                answer = ""
                ca = d.get("correct_answer") or []
                if ca and str(ca[0]).strip().upper() in VALID_LETTERS:
                    answer = str(ca[0]).strip().upper()
                else:
                    keys = d.get("keys") or []
                    if keys:
                        key_id = str(keys[0])
                        for idx, o in enumerate(opts):
                            if str(o.get("id")) == key_id:
                                answer = "ABCD"[idx]
                                break
                if answer not in VALID_LETTERS:
                    return None, f"{qid}: invalid MCQ answer {ca!r}"
            else:
                choices = []
                raw_ans = d.get("correct_answer") or d.get("keys") or []
                clean_vals = []
                for v in raw_ans:
                    txt = _strip_tags_keep_alt(str(v)).strip()
                    if txt:
                        clean_vals.append(txt)
                answer = ", ".join(dict.fromkeys(clean_vals))
                if not answer:
                    return None, f"{qid}: empty SPR answer"
        elif meta.get("ibn"):
            url = IBN_URL.format(ibn=meta["ibn"])
            arr = http_json(url)
            if not arr or not isinstance(arr, list):
                return None, f"{qid}: empty IBN payload"
            item = arr[0]
            passage = sanitize_html(item.get("body"))
            stem = sanitize_html(item.get("prompt"))
            ans = item.get("answer") or {}
            explanation = sanitize_html(ans.get("rationale"))
            style = (ans.get("style") or "").strip().lower()

            if style == "multiple choice":
                cmap = ans.get("choices") or {}
                choices = [unwrap_outer_p(sanitize_html((cmap.get(k) or {}).get("body", ""))) for k in ("a", "b", "c", "d")]
                if len(choices) != 4 or not all(has_visible_content(c) for c in choices):
                    return None, f"{qid}: empty IBN MCQ choice"
                answer = str(ans.get("correct_choice") or "").strip().upper()
                if answer not in VALID_LETTERS:
                    return None, f"{qid}: invalid IBN answer {answer!r}"
            else:
                choices = []
                extracted = extract_ibn_spr_answer(ans.get("rationale") or "")
                if not extracted:
                    return None, f"{qid}: could not extract IBN SPR answer"
                answer = extracted
        else:
            return None, f"{qid}: neither external_id nor ibn"

        if not has_visible_content(stem):
            return None, f"{qid}: empty stem"

        return {
            "ref": f"cb-{qid}",
            "skill": skill,
            "difficulty": diff,
            "passage": passage if has_visible_content(passage) else None,
            "stem": stem,
            "choices": choices,
            "answer": answer,
            "hint": hint,
            "explanation": explanation or hint,
        }, None
    except Exception as exc:
        return None, f"{qid}: {exc}"


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--out", default="data/sat/cb-questions.json.gz")
    parser.add_argument("--checkpoint", default="data/sat/.cb-checkpoint.jsonl")
    parser.add_argument("--workers", type=int, default=4)
    parser.add_argument("--delay", type=float, default=0.25, help="Seconds to pause per request per worker")
    args = parser.parse_args()

    ckpt_path = Path(args.checkpoint)
    by_ref: dict[str, dict[str, Any]] = {}
    if ckpt_path.exists():
        for line in ckpt_path.read_text("utf-8").splitlines():
            if not line.strip():
                continue
            row = json.loads(line)
            if row.get("ref"):
                by_ref[row["ref"]] = row
        print(f"Resumed {len(by_ref)} cached questions from {ckpt_path}.", flush=True)

    print("Fetching College Board question indexes...", flush=True)
    rw_idx = http_json(LIST_URL, {"asmtEventId": 99, "test": 1, "domain": "INI,CAS,EOI,SEC"})
    math_idx = http_json(LIST_URL, {"asmtEventId": 99, "test": 2, "domain": "H,P,Q,S"})
    dedup: dict[str, dict[str, Any]] = {}
    for row in rw_idx + math_idx:
        qid = row.get("questionId")
        if qid and qid not in dedup:
            dedup[qid] = row
    metas = [m for m in dedup.values() if f"cb-{m['questionId']}" not in by_ref]
    print(f"Found {len(rw_idx)} R&W + {len(math_idx)} Math -> {len(dedup)} unique ({len(metas)} remaining).", flush=True)

    def fetch_polite(meta: dict[str, Any]) -> tuple[dict[str, Any] | None, str | None]:
        if args.delay > 0:
            time.sleep(args.delay)
        return fetch_one(meta)

    skipped: list[str] = []
    done = 0
    started = time.time()
    ckpt_path.parent.mkdir(parents=True, exist_ok=True)
    consecutive_403 = 0

    with ckpt_path.open("a", encoding="utf-8") as ckpt_fh, concurrent.futures.ThreadPoolExecutor(max_workers=args.workers) as pool:
        futs = [pool.submit(fetch_polite, m) for m in metas]
        for fut in concurrent.futures.as_completed(futs):
            rec, err = fut.result()
            done += 1
            if rec is not None:
                consecutive_403 = 0
                by_ref[rec["ref"]] = rec
                ckpt_fh.write(json.dumps(rec, ensure_ascii=False, separators=(",", ":")) + "\n")
                if done % 25 == 0:
                    ckpt_fh.flush()
            elif err:
                skipped.append(err)
                if "403" in err:
                    consecutive_403 += 1
                    if consecutive_403 >= 12:
                        print("Stopping early after repeated HTTP 403 rate-limit responses; progress saved to checkpoint.", flush=True)
                        for pending in futs:
                            pending.cancel()
                        break
            if done % 200 == 0 or done == len(metas):
                elapsed = time.time() - started
                print(f"  Progress: {done}/{len(metas)} (total_ok={len(by_ref)}, skipped={len(skipped)}, {elapsed:.1f}s)", flush=True)

    results = sorted(by_ref.values(), key=lambda r: r["ref"])

    out_path = Path(args.out)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    payload = json.dumps(results, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
    with gzip.open(out_path, "wb", compresslevel=9) as fh:
        fh.write(payload)

    rw_skills = {"info-ideas", "craft-structure", "expression", "conventions"}
    n_rw = sum(1 for q in results if q["skill"] in rw_skills)
    n_math = len(results) - n_rw
    n_mcq = sum(1 for q in results if len(q["choices"]) == 4)
    n_spr = sum(1 for q in results if len(q["choices"]) == 0)
    n_svg = sum(1 for q in results if "<svg" in ((q["passage"] or "") + q["stem"]))
    n_tbl = sum(1 for q in results if "<table" in ((q["passage"] or "") + q["stem"]))
    n_img = sum(1 for q in results if "<img" in ((q["passage"] or "") + q["stem"] + "".join(q["choices"])))
    n_mfenced = sum(1 for q in results if "<mfenced" in ((q["passage"] or "") + q["stem"] + "".join(q["choices"]) + q["explanation"]))

    size_mb = out_path.stat().st_size / (1024 * 1024)
    raw_mb = len(payload) / (1024 * 1024)
    print("\n=== SUMMARY ===", flush=True)
    print(f"Total saved: {len(results)} (R&W={n_rw}, Math={n_math}, MCQ={n_mcq}, SPR={n_spr})", flush=True)
    print(f"Visuals: svg={n_svg}, table={n_tbl}, base64_img={n_img}, remaining_mfenced={n_mfenced}", flush=True)
    print(f"Size: {raw_mb:.2f} MB raw -> {size_mb:.2f} MB gzipped ({out_path})", flush=True)
    print(f"Skipped: {len(skipped)}", flush=True)
    for err in skipped[:25]:
        print(f"  SKIP: {err}", flush=True)
    if len(results) < 3900:
        sys.exit(f"Dataset incomplete ({len(results)} fetched); re-run later to resume from {ckpt_path}.")


if __name__ == "__main__":
    main()
