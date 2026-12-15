#!/usr/bin/env python3
"""
Extracts Reading & Writing and Math questions from College Board Question Bank PDFs.
Reconstructs MathJax vector-path formulas (fractions, exponents, subscripts, symbols)
and merges them at exact (x, y) coordinates into the surrounding question text.

Usage:
  python3 scripts/extract-cb-pdfs.py --rw cb1.pdf --math cb2.pdf --out cb-questions.jsonl
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path
import pymupdf

DOMAIN_TO_SKILL = {
    "Information and Ideas": "info-ideas",
    "Craft and Structure": "craft-structure",
    "Expression of Ideas": "expression",
    "Standard English": "conventions",
    "Algebra": "algebra",
    "Advanced Math": "advanced-math",
    "Problem-Solving": "data-analysis",
    "Geometry and": "geometry",
}

DIFF_MAP = {"Easy": 1, "Medium": 2, "Hard": 3}

# Maps top 140 normalized vector-glyph signatures (generated from cb2.pdf) to characters.
TOP140_CHARS = [
    "x", "1", "0", "=", "2", "y", "4", "5", "(", ")", "3", "+", "-", "8",
    "6", "7", ",", ".", "9", "f", "[", "m", "-", "b", "_FRAC_", "0", "_FRAC_", "1",
    "2", "$", "t", "4", "k", "r", "6", "p", "d", "h", "-", "a", "8", "<=",
    "n", "g", "(", ")", "c", ">", "s", "x", "%", "5", "<", "v", "j", "3",
    "l", "A", "m", ">=", "w", "B", "p", "s", "C", "_FRAC_", "7", "O", "y", "x",
    "i", "_FRAC_", "9", "h", "e", "_FRAC_", "_FRAC_", "_FRAC_", "r", "_FRAC_", "_ARROW_", "_ARROW_", "t", "F",
    "S", "D", "E", "e", "u", "_ARROW_", "_ARROW_", "_ARROW_", "_FRAC_", "_FRAC_", "_FRAC_", "s", "e", "_FRAC_",
    "_ARROW_", "n", "l", "P", "r", "o", "s", "c", "r", "o", "_DOT_", "r", "n", "n",
    "q", "_FRAC_", "o", "t", "u", "m", "a", "a", "_FRAC_", "$", "_DOT_", "_FRAC_", "u", "m",
    "a", "b", "f", "t", "p", "q", "L", "i", "_FRAC_", "n", "p", "_FRAC_", "_FRAC_", "_FRAC_",
]


def glyph_sig(d: dict) -> tuple | None:
    r = d["rect"]
    if r.width <= 0 or r.height <= 0:
        return None
    ops = "".join(it[0] for it in d["items"])
    pts = []
    for it in d["items"][:12]:
        op = it[0]
        if op == "re":
            pts.append(("re",))
        elif op in ("l", "c"):
            p1 = it[1]
            pts.append((op, round((p1.x - r.x0) / r.width, 1), round((p1.y - r.y0) / r.height, 1)))
    ar = round(r.width / r.height, 1) if r.height > 0 else 0
    return (ops, ar, tuple(pts[:6]))


def load_sig_map(sigs_path: Path) -> dict[tuple, str]:
    raw = json.loads(sigs_path.read_text("utf-8"))
    sig_map: dict[tuple, str] = {}
    for idx, s in enumerate(raw):
        if idx >= len(TOP140_CHARS):
            break
        key = (s[0], s[1], tuple(tuple(p) for p in s[2]))
        sig_map[key] = TOP140_CHARS[idx]
    return sig_map


def is_frac_bar(d: dict) -> bool:
    r = d["rect"]
    return r.height <= 1.5 and 3.5 <= r.width <= 120


def reconstruct_linear(tokens: list[dict]) -> str:
    """Reconstructs a 1D/exponent/subscript sequence of tokens ordered left-to-right."""
    if not tokens:
        return ""
    tokens = sorted(tokens, key=lambda t: (t["x0"], t["y0"]))
    # Estimate baseline from normal alphanumeric characters (excluding fractions, parens, signs)
    normal = [
        t for t in tokens
        if not t.get("is_frac") and t["ch"] not in ("-", "=", "+", ".", ",", "(", ")", "[", "]", "<", ">", "<=", ">=")
    ]
    heights = sorted(t["h"] for t in normal)
    med_h = heights[len(heights) // 2] if heights else 6.0
    # Use the largest cluster of heights (the main baseline font size, not exponents)
    main_tokens = [t for t in normal if t["h"] >= med_h * 0.85]
    baselines = sorted(t["y1"] for t in main_tokens)
    base_y1 = baselines[len(baselines) // 2] if baselines else tokens[0]["y1"]
    base_y0 = base_y1 - med_h

    out: list[str] = []
    i = 0
    while i < len(tokens):
        t = tokens[i]
        ch = t["ch"]
        # Check superscript (exponent): noticeably smaller and raised above baseline
        if (
            not t.get("is_frac")
            and t["h"] <= med_h * 0.80
            and t["y1"] <= base_y1 - med_h * 0.42
            and ch not in ("-", "+", "=", ",", ".", "(", ")")
        ):
            sup = [ch]
            j = i + 1
            while (
                j < len(tokens)
                and not tokens[j].get("is_frac")
                and tokens[j]["y1"] <= base_y1 - med_h * 0.38
                and tokens[j]["x0"] - tokens[j - 1]["x1"] < 5.5
                and tokens[j]["ch"] not in ("=", "<", ">")
            ):
                sup.append(tokens[j]["ch"])
                j += 1
            s = "".join(sup)
            out.append(f"^{s}" if len(s) == 1 else f"^{{{s}}}")
            i = j
            continue
        # Check subscript: noticeably smaller and below baseline
        if (
            not t.get("is_frac")
            and t["h"] <= med_h * 0.80
            and t["y0"] >= base_y0 + med_h * 0.48
            and ch not in ("-", "+", "=", ",", ".", "(", ")")
        ):
            sub = [ch]
            j = i + 1
            while (
                j < len(tokens)
                and not tokens[j].get("is_frac")
                and tokens[j]["y0"] >= base_y0 + med_h * 0.44
                and tokens[j]["x0"] - tokens[j - 1]["x1"] < 5.5
                and tokens[j]["ch"] not in ("-", "=", "<", ">")
            ):
                sub.append(tokens[j]["ch"])
                j += 1
            s = "".join(sub)
            out.append(f"_{s}" if len(s) == 1 else f"_{{{s}}}")
            i = j
            continue
        if ch in ("=", "+", "-", "<", ">", "<=", ">="):
            prev = out[-1].strip() if out else ""
            if ch == "-" and (not out or prev in ("(", "[", "=", "+", "-", "<", ">", "<=", ">=", ",")):
                out.append("-")
            else:
                out.append(f" {ch} ")
        else:
            out.append(ch)
        i += 1
    res = "".join(out)
    res = re.sub(r"\s{2,}", " ", res).strip()
    return res


def extract_math_expr(drawings: list[dict], sig_map: dict[tuple, str]) -> str:
    """Reconstructs a 2D math expression from a cluster of vector drawings."""
    bars = [d for d in drawings if is_frac_bar(d)]
    glyphs: list[dict] = []
    for d in drawings:
        if is_frac_bar(d):
            continue
        r = d["rect"]
        s = glyph_sig(d)
        ch = sig_map.get(s) if s else None
        if not ch or ch in ("_FRAC_", "_ARROW_", "_DOT_"):
            if ch == "_FRAC_":
                bars.append(d)
            continue
        glyphs.append({"ch": ch, "x0": r.x0, "y0": r.y0, "x1": r.x1, "y1": r.y1, "h": r.height, "w": r.width})

    used_glyphs = set()
    frac_tokens: list[dict] = []
    for bar in sorted(bars, key=lambda b: -b["rect"].width):
        br = bar["rect"]
        num_g = []
        den_g = []
        for idx, g in enumerate(glyphs):
            if idx in used_glyphs:
                continue
            cx = (g["x0"] + g["x1"]) / 2
            cy = (g["y0"] + g["y1"]) / 2
            if br.x0 - 2.0 <= cx <= br.x1 + 2.0 and abs(cy - br.y0) <= 16.0:
                if cy < br.y0:
                    num_g.append((idx, g))
                else:
                    den_g.append((idx, g))
        if num_g and den_g:
            for idx, _ in num_g + den_g:
                used_glyphs.add(idx)
            num_s = reconstruct_linear([g for _, g in num_g])
            den_s = reconstruct_linear([g for _, g in den_g])
            if any(op in num_s for op in ("+", "-", " ")) and not (num_s.startswith("(") and num_s.endswith(")")):
                num_s = f"({num_s})"
            if any(op in den_s for op in ("+", "-", " ")) and not (den_s.startswith("(") and den_s.endswith(")")):
                den_s = f"({den_s})"
            frac_tokens.append({
                "ch": f"{num_s}/{den_s}",
                "is_frac": True,
                "x0": br.x0,
                "y0": min(g["y0"] for _, g in num_g),
                "x1": br.x1,
                "y1": max(g["y1"] for _, g in den_g),
                "h": 8.0,
                "w": br.width,
            })

    remaining = [g for idx, g in enumerate(glyphs) if idx not in used_glyphs] + frac_tokens
    return reconstruct_linear(remaining)


def detect_figure_boxes(drawings: list[dict], y_min: float = 115.0) -> list[pymupdf.Rect]:
    """Detects large non-glyph drawing clusters (coordinate planes, geometry figures, tables)."""
    large = [
        d["rect"]
        for d in drawings
        if d["rect"].y0 > y_min
        and d.get("fill") != (1.0, 1.0, 1.0)
        and (d["rect"].width > 45 or d["rect"].height > 45)
    ]
    if not large:
        return []
    boxes: list[pymupdf.Rect] = []
    for r in large:
        merged = False
        for i, b in enumerate(boxes):
            expanded = pymupdf.Rect(b.x0 - 25, b.y0 - 25, b.x1 + 25, b.y1 + 25)
            if expanded.intersects(r):
                boxes[i] = b | r
                merged = True
                break
        if not merged:
            boxes.append(pymupdf.Rect(r))
    return [b for b in boxes if b.width >= 60 and b.height >= 45]


def page_lines_with_math(page: pymupdf.Page, sig_map: dict[tuple, str] | None, has_math: bool) -> tuple[str, bool]:
    """Extracts text lines on a page, reconstructing inline vector math if has_math=True."""
    raw_words = page.get_text("words")
    items: list[tuple[float, float, float, float, str]] = []
    for x0, y0, x1, y1, w, *_ in raw_words:
        items.append((x0, y0, x1, y1, w))

    has_fig = False
    if has_math and sig_map is not None:
        drawings = page.get_drawings()
        fig_boxes = detect_figure_boxes(drawings)
        has_fig = len(fig_boxes) > 0
        # Exclude axis labels/tick marks near figure boxes as well as anything inside them
        fig_expanded = [pymupdf.Rect(b.x0 - 24, b.y0 - 18, b.x1 + 20, b.y1 + 20) for b in fig_boxes]
        items = [
            it for it in items
            if not any(fb.intersects(pymupdf.Rect(it[0], it[1], it[2], it[3])) for fb in fig_expanded)
        ]
        math_ds = []
        for d in drawings:
            r = d["rect"]
            if r.y0 <= 115 or d.get("fill") == (1.0, 1.0, 1.0):
                continue
            if any(fb.intersects(r) for fb in fig_expanded):
                continue
            if r.width < 120 and r.height < 30:
                math_ds.append(d)

        # Cluster math drawings into inline expressions; keep vertical gap tight (3.5pt) so separate lines never merge
        clusters: list[list[dict]] = []
        for d in sorted(math_ds, key=lambda x: (round(x["rect"].y0 / 6), x["rect"].x0)):
            r = d["rect"]
            placed = False
            for cl in clusters:
                cx0 = min(c["rect"].x0 for c in cl)
                cy0 = min(c["rect"].y0 for c in cl)
                cx1 = max(c["rect"].x1 for c in cl)
                cy1 = max(c["rect"].y1 for c in cl)
                if r.x0 <= cx1 + 8.0 and r.x1 >= cx0 - 8.0 and r.y0 <= cy1 + 3.5 and r.y1 >= cy0 - 3.5:
                    cl.append(d)
                    placed = True
                    break
            if not placed:
                clusters.append([d])

        for cl in clusters:
            expr = extract_math_expr(cl, sig_map)
            if expr:
                x0 = min(c["rect"].x0 for c in cl)
                y0 = min(c["rect"].y0 for c in cl)
                x1 = max(c["rect"].x1 for c in cl)
                y1 = max(c["rect"].y1 for c in cl)
                items.append((x0, y0, x1, y1, expr))

    # Group items into visual lines by y-center
    items.sort(key=lambda it: ((it[1] + it[3]) / 2, it[0]))
    lines: list[list[tuple[float, float, float, float, str]]] = []
    for it in items:
        cy = (it[1] + it[3]) / 2
        if lines and abs(cy - ((lines[-1][0][1] + lines[-1][0][3]) / 2)) <= 6.0:
            lines[-1].append(it)
        else:
            lines.append([it])

    out_lines: list[str] = []
    for ln in lines:
        ln.sort(key=lambda it: it[0])
        parts: list[str] = []
        prev_x1 = None
        for x0, y0, x1, y1, txt in ln:
            if prev_x1 is not None:
                gap = x0 - prev_x1
                if gap < 1.35 and re.match(r"^[A-Za-z]+$", txt) and parts and re.match(r"^[A-Za-z]+$", parts[-1]):
                    parts[-1] += txt
                    prev_x1 = x1
                    continue
                if txt in (".", ",", ";", ":", "?", "!") and parts:
                    parts[-1] += txt
                    prev_x1 = x1
                    continue
                parts.append(txt)
            else:
                parts.append(txt)
            prev_x1 = x1
        out_lines.append(" ".join(parts))

    return "\n".join(out_lines), has_fig


def parse_questions(pdf_path: Path, sig_map: dict[tuple, str] | None, is_math: bool, limit: int = 0) -> list[dict]:
    doc = pymupdf.open(str(pdf_path))
    pages_data: list[tuple[str, bool]] = []
    for pno, page in enumerate(doc):
        if limit and pno >= limit:
            break
        text, has_fig = page_lines_with_math(page, sig_map, is_math)
        pages_data.append((text, has_fig))

    # Split into per-question chunks starting at "Question ID: <id>"
    chunks: list[tuple[str, bool]] = []
    cur_lines: list[str] = []
    cur_fig = False
    for text, has_fig in pages_data:
        if re.search(r"^Question ID:\s*[a-f0-9]+", text, re.M):
            if cur_lines:
                chunks.append(("\n".join(cur_lines), cur_fig))
            cur_lines = [text]
            cur_fig = has_fig
        else:
            cur_lines.append(text)
            cur_fig = cur_fig or has_fig
    if cur_lines:
        chunks.append(("\n".join(cur_lines), cur_fig))

    results: list[dict] = []
    for raw, has_fig in chunks:
        qid_m = re.search(r"Question ID:\s*([a-f0-9]+)", raw)
        if not qid_m:
            continue
        qid = qid_m.group(1)
        # Find Domain / Skill / Difficulty from header lines (domains can wrap across lines)
        head_flat = re.sub(r"\s+", " ", raw[:500])
        skill_slug = None
        for dom, slug in DOMAIN_TO_SKILL.items():
            if dom in head_flat:
                skill_slug = slug
                break
        if not skill_slug:
            continue
        diff = 2
        for dname, dval in DIFF_MAP.items():
            if re.search(rf"\b{dname}\b", head_flat):
                diff = dval
                break

        # Match standalone "Question" section header (not "Question ID: ...")
        q_start = re.search(r"^Question\s*$", raw, re.M)
        if not q_start:
            continue
        body = raw[q_start.end():].strip()

        corr_m = re.search(r"^Correct Answer:\s*(.+)$", body, re.M)
        rat_m = re.search(r"^Rationale\b(.*)$", body, re.M | re.S)
        rationale = ""
        if rat_m:
            rationale = body[rat_m.start() + len("Rationale"):].strip()
            rationale = re.sub(r"\n{3,}", "\n\n", rationale)[:1950]

        answer = corr_m.group(1).strip() if corr_m else ""
        if not answer and rationale:
            m_choice = re.match(r"Choice\s+([A-D])\s+is\s+(?:correct|the best answer)", rationale)
            m_val = re.match(r"The correct answer is\s+([^\n]+?)(?:\.\s|\.$|\n|$)", rationale)
            if m_choice:
                answer = m_choice.group(1)
            elif m_val:
                answer = m_val.group(1).strip().rstrip(".")
        if not answer:
            continue

        split_idx = corr_m.start() if corr_m else (rat_m.start() if rat_m else len(body))
        before_corr = body[:split_idx].strip()
        ans_hdr = re.search(r"^Answer\s*$", before_corr, re.M)
        choices: list[str] = []
        stem_block = before_corr
        if ans_hdr:
            stem_block = before_corr[:ans_hdr.start()].strip()
            ch_block = before_corr[ans_hdr.end():].strip()
            # Parse A. ... B. ... C. ... D. ...
            parts = re.split(r"(?m)^([A-D])\.\s*", ch_block)
            by_letter: dict[str, str] = {}
            for k in range(1, len(parts) - 1, 2):
                by_letter[parts[k]] = re.sub(r"\s+", " ", parts[k + 1]).strip()
            if all(L in by_letter for L in ("A", "B", "C", "D")):
                choices = [by_letter[L][:490] for L in ("A", "B", "C", "D")]

        stem_clean = re.sub(r"[ \t]+", " ", stem_block).strip()
        if has_fig:
            stem_clean = f"[Figure/graph shown in College Board ID {qid}]\n\n{stem_clean}"

        results.append({
            "ref": f"cb-{qid}",
            "skill": skill_slug,
            "difficulty": diff,
            "passage": None,
            "stem": stem_clean[:1950],
            "choices": choices,
            "answer": answer[:60],
            "hint": f"College Board {skill_slug} ({'Hard' if diff==3 else 'Medium' if diff==2 else 'Easy'}) — ID {qid}.",
            "explanation": rationale or f"Correct answer: {answer}.",
        })
    return results


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--rw", type=Path, required=True)
    ap.add_argument("--math", type=Path, required=True)
    ap.add_argument("--sigs", type=Path, required=True)
    ap.add_argument("--out", type=Path, required=True)
    ap.add_argument("--limit", type=int, default=0, help="Max pages per PDF (0 = all)")
    args = ap.parse_args()

    sig_map = load_sig_map(args.sigs)
    rw = parse_questions(args.rw, None, is_math=False, limit=args.limit)
    math = parse_questions(args.math, sig_map, is_math=True, limit=args.limit)
    all_q = rw + math
    args.out.write_text(json.dumps(all_q, ensure_ascii=False, indent=2), "utf-8")
    print(f"Extracted RW={len(rw)}, Math={len(math)}, Total={len(all_q)} -> {args.out}")


if __name__ == "__main__":
    main()
