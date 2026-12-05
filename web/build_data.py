"""Build units_topics.json for the ISR Study Notes web app from Unit_1..Unit_6 Markdown files."""

from __future__ import annotations

import html
import json
import re
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
WEB_DIR = Path(__file__).resolve().parent
DATA_OUT = WEB_DIR / "data" / "units_topics.json"

UNITS_META = [
    {
        "id": "unit-1",
        "dir": "Unit_1",
        "roman": "Unit I",
        "title": "Introduction to Information Retrieval",
        "accent": "#38bdf8",
    },
    {
        "id": "unit-2",
        "dir": "Unit_2",
        "roman": "Unit II",
        "title": "Indexing, Classical & Neural IR Models",
        "accent": "#34d399",
    },
    {
        "id": "unit-3",
        "dir": "Unit_3",
        "roman": "Unit III",
        "title": "Query Processing & Intelligent Search",
        "accent": "#a78bfa",
    },
    {
        "id": "unit-4",
        "dir": "Unit_4",
        "roman": "Unit IV",
        "title": "Evaluation, UX & Human-Centered Retrieval",
        "accent": "#818cf8",
    },
    {
        "id": "unit-5",
        "dir": "Unit_5",
        "roman": "Unit V",
        "title": "Web Search, Mining & Privacy-Aware Retrieval",
        "accent": "#fbbf24",
    },
    {
        "id": "unit-6",
        "dir": "Unit_6",
        "roman": "Unit VI",
        "title": "Advanced & Emerging Retrieval Systems",
        "accent": "#fb7185",
    },
]


def slugify(text: str) -> str:
    s = text.lower()
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return s or "topic"


def clean_heading_title(raw_title: str, filename: str) -> tuple[str, str, str]:
    """Return (badge_kind, number_str, clean_title) from the H1 heading and filename."""
    num_match = re.match(r"^(\d+)_", filename)
    num_str = num_match.group(1) if num_match else "00"

    title = raw_title.strip()
    # Strip emoji/unit prefixes like "# 🗺️ Unit I • " or "# Module 2 • Topic 5: "
    title = re.sub(r"^[\U00010000-\U0010ffff\u2600-\u27bf\ufe0f\s]+", "", title)
    title = re.sub(
        r"^(?:Unit\s+[IVX]+|Module\s+\d+)\s*[•\-–—:]\s*",
        "",
        title,
        flags=re.IGNORECASE,
    )
    title = re.sub(r"^Topic\s+\d+\s*[:•\-–—]\s*", "", title, flags=re.IGNORECASE)
    title = re.sub(r"\s*—\s*Study Roadmap$", " — Study Roadmap", title)
    title = title.strip()

    lower_fn = filename.lower()
    if num_str == "00" or "roadmap" in lower_fn:
        badge_kind = "ROADMAP"
        if title.lower().startswith("unit"):
            title = re.sub(r"^Unit\s+[IVX]+\s*[•\-–—]?\s*", "", title, flags=re.IGNORECASE)
    elif "revision" in lower_fn or "quiz" in lower_fn:
        badge_kind = "REVISION"
    else:
        badge_kind = f"TOPIC {num_str}"

    return badge_kind, num_str, title


def protect_tokens(md: str) -> tuple[str, dict[str, str]]:
    """Extract fenced blocks, inline code, display math, and inline math into placeholders."""
    tokens: dict[str, str] = {}
    counter = 0

    def put(kind: str, val: str) -> str:
        nonlocal counter
        key = f"@@{kind}_{counter}@@"
        counter += 1
        tokens[key] = val
        return key

    # 1. Fenced code blocks
    def repl_code(m: re.Match[str]) -> str:
        lang = (m.group(1) or "").strip().lower()
        body = m.group(2).rstrip("\n")
        escaped = html.escape(body)
        is_diagram = (
            lang == "text"
            or lang == ""
            and any(ch in body for ch in ("+---", "│", "▼", "─►", "┌", "└", "══", "-->"))
        ) or any(ch in body for ch in ("+---", "│", "▼", "─►", "┌", "└", "■", "□"))
        cls = "diagram-ascii" if is_diagram else f"code-block lang-{html.escape(lang or 'plain')}"
        return "\n" + put("BLOCK", f'<pre class="{cls}"><code>{escaped}</code></pre>') + "\n"

    md = re.sub(r"```([a-zA-Z0-9_-]*)\n(.*?)```", repl_code, md, flags=re.DOTALL)

    # 2. Inline code spans (handle double backticks first so `` `$` `` doesn't mis-pair)
    def repl_double_code(m: re.Match[str]) -> str:
        inner = m.group(1).strip()
        if len(inner) >= 2 and inner.startswith("`") and inner.endswith("`"):
            inner = inner[1:-1]
        return put("INLINE", f"<code>{html.escape(inner)}</code>")

    md = re.sub(r"``(.+?)``", repl_double_code, md)

    def repl_inline_code(m: re.Match[str]) -> str:
        return put("INLINE", f"<code>{html.escape(m.group(1))}</code>")

    md = re.sub(r"`([^`\n]+)`", repl_inline_code, md)

    # 3. Display math $$...$$
    def repl_disp_math(m: re.Match[str]) -> str:
        math_src = html.escape(m.group(1).strip())
        return put("BLOCK", f'<div class="math-block">$${math_src}$$</div>')

    md = re.sub(r"\$\$(.+?)\$\$", repl_disp_math, md, flags=re.DOTALL)

    # 4. Inline math $...$ (avoid escaped \$ and multiline spans)
    def repl_inline_math(m: re.Match[str]) -> str:
        inner = m.group(1)
        if not inner.strip():
            return m.group(0)
        math_src = html.escape(inner)
        return put("INLINE", f'<span class="math-inline">\\({math_src}\\)</span>')

    md = re.sub(r"(?<!\\)\$([^\n$]+?)(?<!\\)\$", repl_inline_math, md)
    md = md.replace(r"\$", "$")

    return md, tokens


def render_inline(text: str, tokens: dict[str, str], link_map: dict[str, str]) -> str:
    """Format inline Markdown (links, bold, italic) and restore inline tokens."""
    # Links [label](url)
    def repl_link(m: re.Match[str]) -> str:
        label = m.group(1)
        href = m.group(2).strip()
        if href.startswith("./") and href.endswith(".md"):
            target_file = href[2:]
            if target_file in link_map:
                href = f"#{link_map[target_file]}"
            return f'<a href="{html.escape(href)}" class="internal-topic-link">{label}</a>'
        if href.startswith("http://") or href.startswith("https://"):
            return f'<a href="{html.escape(href)}" target="_blank" rel="noopener noreferrer">{label}</a>'
        return f'<a href="{html.escape(href)}">{label}</a>'

    # Escape HTML outside placeholders
    parts = re.split(r"(@@(?:INLINE|BLOCK)_\d+@@)", text)
    escaped_parts = [p if p.startswith("@@") else html.escape(p) for p in parts]
    s = "".join(escaped_parts)

    s = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", repl_link, s)
    s = re.sub(r"\*\*(.+?)\*\*(?!\*)", r"<strong>\1</strong>", s)
    s = re.sub(r"(?<!\*)\*([^*\n]+)\*(?!\*)", r"<em>\1</em>", s)

    for k, v in tokens.items():
        if k in s and k.startswith("@@INLINE_"):
            s = s.replace(k, v)
    return s


def parse_table(lines: list[str], tokens: dict[str, str], link_map: dict[str, str]) -> str:
    rows = []
    for ln in lines:
        cells = [c.strip() for c in ln.strip().strip("|").split("|")]
        rows.append(cells)
    if len(rows) < 2:
        return "<p>" + render_inline(" ".join(lines), tokens, link_map) + "</p>"

    headers = rows[0]
    align_cells = rows[1]
    alignments = []
    for ac in align_cells:
        if ac.startswith(":") and ac.endswith(":"):
            alignments.append("center")
        elif ac.endswith(":"):
            alignments.append("right")
        else:
            alignments.append("left")

    th_html = "".join(
        f'<th style="text-align:{alignments[i] if i < len(alignments) else "left"}">'
        f"{render_inline(cell, tokens, link_map)}</th>"
        for i, cell in enumerate(headers)
    )
    body_rows = []
    for row in rows[2:]:
        tds = "".join(
            f'<td style="text-align:{alignments[i] if i < len(alignments) else "left"}">'
            f"{render_inline(cell, tokens, link_map)}</td>"
            for i, cell in enumerate(row)
        )
        body_rows.append(f"<tr>{tds}</tr>")

    return (
        '<div class="table-wrap"><table class="doc-table">'
        f"<thead><tr>{th_html}</tr></thead>"
        f"<tbody>{''.join(body_rows)}</tbody>"
        "</table></div>"
    )


def parse_lists(lines: list[str], tokens: dict[str, str], link_map: dict[str, str]) -> str:
    """Parse possibly nested ul/ol lists."""
    list_re = re.compile(r"^(\s*)(?:([-*])|(\d+)\.)\s+(.*)$")
    stack: list[tuple[int, str]] = []  # (indent, 'ul'|'ol')
    out: list[str] = []
    li_open: list[bool] = []

    def close_to(target_indent: int, target_tag: str | None = None) -> None:
        while stack and (
            stack[-1][0] > target_indent
            or (stack[-1][0] == target_indent and target_tag and stack[-1][1] != target_tag)
        ):
            if li_open and li_open[-1]:
                out.append("</li>")
                li_open.pop()
            _, tag = stack.pop()
            out.append(f"</{tag}>")

    for ln in lines:
        m = list_re.match(ln)
        if not m:
            if out and li_open and li_open[-1]:
                out.append(" " + render_inline(ln.strip(), tokens, link_map))
            continue
        indent = len(m.group(1).replace("\t", "  "))
        tag = "ul" if m.group(2) else "ol"
        content = render_inline(m.group(4), tokens, link_map)

        if not stack or indent > stack[-1][0]:
            stack.append((indent, tag))
            out.append(f"<{tag}>")
            out.append(f"<li>{content}")
            li_open.append(True)
        else:
            close_to(indent, tag)
            if not stack or stack[-1][0] < indent:
                stack.append((indent, tag))
                out.append(f"<{tag}>")
                out.append(f"<li>{content}")
                li_open.append(True)
            else:
                if li_open and li_open[-1]:
                    out.append("</li>")
                    li_open.pop()
                out.append(f"<li>{content}")
                li_open.append(True)

    close_to(-1)
    return "".join(out)


def markdown_to_html(md_raw: str, link_map: dict[str, str]) -> tuple[str, list[dict[str, str]], str]:
    """Convert Markdown to rich HTML, returning (html, toc_headings, plain_text)."""
    md, tokens = protect_tokens(md_raw)
    lines = md.splitlines()
    html_parts: list[str] = []
    toc: list[dict[str, str]] = []
    subsec_idx = 0
    skipped_h1 = False

    i = 0
    n = len(lines)
    list_line_re = re.compile(r"^\s*(?:[-*]|\d+\.)\s+")

    while i < n:
        ln = lines[i]
        stripped = ln.strip()

        if not stripped:
            i += 1
            continue

        # Standalone block placeholder (code block, ASCII diagram, or display math)
        if re.fullmatch(r"@@BLOCK_\d+@@", stripped):
            html_parts.append(tokens[stripped])
            i += 1
            continue

        # Headings
        hm = re.match(r"^(#{1,4})\s+(.*)$", stripped)
        if hm:
            level = len(hm.group(1))
            text = render_inline(hm.group(2).strip(), tokens, link_map)
            if level == 1 and not skipped_h1:
                skipped_h1 = True
                i += 1
                continue
            if level == 2:
                sec_id = f"subsec-{subsec_idx}"
                subsec_idx += 1
                plain_h = html.unescape(re.sub(r"<[^>]+>", "", text))
                toc.append({"id": sec_id, "text": plain_h})
                html_parts.append(f'<h2 class="doc-subhead" id="{sec_id}">{text}</h2>')
            elif level == 3:
                html_parts.append(f'<h3 class="doc-h3">{text}</h3>')
            else:
                html_parts.append(f'<h4 class="doc-h4">{text}</h4>')
            i += 1
            continue

        # Horizontal rule
        if re.fullmatch(r"---+", stripped):
            html_parts.append('<hr class="doc-divider" />')
            i += 1
            continue

        # Blockquote
        if stripped.startswith(">"):
            bq_lines = []
            while i < n and lines[i].strip().startswith(">"):
                bq_lines.append(lines[i].strip()[1:].strip())
                i += 1
            inner = " ".join(render_inline(x, tokens, link_map) for x in bq_lines if x)
            html_parts.append(f'<blockquote class="doc-callout">{inner}</blockquote>')
            continue

        # Table
        if (
            stripped.startswith("|")
            and i + 1 < n
            and re.match(r"^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?$", lines[i + 1].strip())
        ):
            tbl_lines = []
            while i < n and lines[i].strip().startswith("|"):
                tbl_lines.append(lines[i])
                i += 1
            html_parts.append(parse_table(tbl_lines, tokens, link_map))
            continue

        # Lists
        if list_line_re.match(ln):
            lst_lines = []
            while i < n and (
                list_line_re.match(lines[i])
                or (
                    lines[i].startswith("  ")
                    and lines[i].strip()
                    and not re.fullmatch(r"@@BLOCK_\d+@@", lines[i].strip())
                    and not lines[i].strip().startswith("#")
                )
            ):
                lst_lines.append(lines[i])
                i += 1
            html_parts.append(parse_lists(lst_lines, tokens, link_map))
            continue

        # Paragraph (collect consecutive text lines)
        para_lines = []
        while i < n:
            cur = lines[i]
            cur_s = cur.strip()
            if (
                not cur_s
                or cur_s.startswith("#")
                or cur_s.startswith(">")
                or cur_s.startswith("|")
                or re.fullmatch(r"---+", cur_s)
                or re.fullmatch(r"@@BLOCK_\d+@@", cur_s)
                or list_line_re.match(cur)
            ):
                break
            para_lines.append(cur_s)
            i += 1

        para_raw = " ".join(para_lines)
        # If paragraph contains embedded @@BLOCK_N@@ (display math), split cleanly
        chunks = re.split(r"(@@BLOCK_\d+@@)", para_raw)
        for ch in chunks:
            ch = ch.strip()
            if not ch:
                continue
            if re.fullmatch(r"@@BLOCK_\d+@@", ch):
                html_parts.append(tokens[ch])
            else:
                html_parts.append(f"<p>{render_inline(ch, tokens, link_map)}</p>")

    full_html = "\n".join(html_parts)
    # Restore any leftover inline tokens
    for k, v in tokens.items():
        if k in full_html:
            full_html = full_html.replace(k, v)

    # Wrap "Mini Quiz — Answer Key" sections in collapsible <details class="answer-reveal">
    full_html = re.sub(
        r'(<h3 class="doc-h3">[^<]*Answer Key[^<]*</h3>)(.*?)(?=<hr class="doc-divider"|<h2 class="doc-subhead"|$)',
        r'<details class="answer-reveal"><summary>Show Answer Key</summary><div class="answer-reveal-body">\1\2</div></details>',
        full_html,
        flags=re.DOTALL,
    )
    # Wrap "Step-by-Step Solution:" blocks inside Practical Q4 (even if extra note sits in same <p>)
    full_html = re.sub(
        r'(<p><strong>Step-by-Step Solution:</strong>.*?</p>)(.*?)(?=<h2 |<h3 |$)',
        r'<details class="answer-reveal"><summary>Show Step-by-Step Solution</summary><div class="answer-reveal-body">\1\2</div></details>',
        full_html,
        flags=re.DOTALL,
    )
    # Wrap Conceptual Q1-Q3 "<ul><li><strong>Answer:</strong>...</ul>" with balanced <ul> nesting
    def wrap_answer_uls(html_str: str) -> str:
        marker = "<ul><li><strong>Answer:</strong>"
        out: list[str] = []
        pos = 0
        while True:
            idx = html_str.find(marker, pos)
            if idx == -1:
                out.append(html_str[pos:])
                break
            out.append(html_str[pos:idx])
            depth = 0
            cur = idx
            end_idx = len(html_str)
            for tag_m in re.finditer(r"<(/?)ul\b[^>]*>", html_str[idx:]):
                if tag_m.group(1) == "":
                    depth += 1
                else:
                    depth -= 1
                    if depth == 0:
                        end_idx = idx + tag_m.end()
                        break
            block = html_str[idx:end_idx]
            out.append(
                f'<details class="answer-reveal"><summary>Show Answer</summary>'
                f'<div class="answer-reveal-body">{block}</div></details>'
            )
            pos = end_idx
        return "".join(out)

    full_html = wrap_answer_uls(full_html)

    plain = re.sub(r"[`#*>$\\]", " ", md_raw)
    plain = re.sub(r"\s+", " ", plain).strip()
    return full_html, toc, plain


def build() -> None:
    units_out = []
    total_topics = 0

    for umeta in UNITS_META:
        unit_dir = ROOT_DIR / umeta["dir"]
        md_files = sorted(unit_dir.glob("*.md"))

        # First pass: collect hashes for internal roadmap links
        link_map: dict[str, str] = {}
        file_titles: list[tuple[Path, str, str, str, str]] = []
        for fpath in md_files:
            raw = fpath.read_text(encoding="utf-8")
            m = re.match(r"^#\s+(.+)$", raw, flags=re.M)
            raw_h1 = m.group(1) if m else fpath.stem
            badge_kind, num_str, clean_title = clean_heading_title(raw_h1, fpath.name)
            slug = f"{num_str}-{slugify(clean_title)}"
            topic_hash = f"{umeta['id']}--{slug}"
            link_map[fpath.name] = topic_hash
            file_titles.append((fpath, raw, badge_kind, num_str, clean_title))

        topics_out = []
        for fpath, raw, badge_kind, num_str, clean_title in file_titles:
            slug = f"{num_str}-{slugify(clean_title)}"
            topic_hash = f"{umeta['id']}--{slug}"
            body_html, toc, plain = markdown_to_html(raw, link_map)
            topics_out.append(
                {
                    "id": topic_hash,
                    "slug": slug,
                    "num": num_str,
                    "badge": f"{umeta['roman'].upper()} • {badge_kind}",
                    "title": clean_title,
                    "html": body_html,
                    "toc": toc,
                    "plain": plain,
                    "hasAnswers": "answer-reveal" in body_html,
                }
            )
            total_topics += 1

        units_out.append(
            {
                "id": umeta["id"],
                "roman": umeta["roman"],
                "title": umeta["title"],
                "accent": umeta["accent"],
                "topics": topics_out,
            }
        )

    DATA_OUT.parent.mkdir(parents=True, exist_ok=True)
    payload = {
        "courseTitle": "ISR Study Notes",
        "courseSubtitle": "Information Storage & Retrieval",
        "totalTopics": total_topics,
        "units": units_out,
    }
    DATA_OUT.write_text(json.dumps(payload, ensure_ascii=False), encoding="utf-8")
    print(f"Built {DATA_OUT} with {len(units_out)} units and {total_topics} topics.")


if __name__ == "__main__":
    build()
