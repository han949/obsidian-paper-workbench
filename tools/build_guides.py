"""从公开版 Markdown 生成网页只读内容。运行 python tools/build_guides.py。"""

from html import escape
import json
import re

if __package__:
    from . import build
else:
    import build


# 限于工作台中用到的 Markdown。原生 HTML 始终作为普通文本处理。
TOKEN = re.compile(r"`([^`\n]+)`|\*\*(.+?)\*\*|\[([^\]\n]+)\]\(([^)\n]+)\)")
HTTPS = re.compile(r"""https://[a-zA-Z0-9.-]+(?:[/?#][^\s"'<>\\]*)?""")
NAV_LINK = r"\[[^\]\n]+\]\([^)]+\.md(?:#[^)]*)?\)"
NAV = re.compile(rf"{NAV_LINK}(?:\s*·\s*{NAV_LINK})*")


def inline(text):
    parts, end = [], 0
    for match in TOKEN.finditer(text):
        parts.append(escape(text[end:match.start()]))
        code, bold, label, url = match.groups()
        if code is not None:
            parts.append(f"<code>{escape(code)}</code>")
        elif bold is not None:
            parts.append(f"<strong>{inline(bold)}</strong>")
        elif HTTPS.fullmatch(url):
            parts.append(f'<a href="{escape(url)}" target="_blank" rel="noreferrer">'
                         f'{escape(label)}</a>')
        else:
            parts.append(escape(label))
        end = match.end()
    return "".join(parts) + escape(text[end:])


def table(lines):
    rows = [[cell.strip() for cell in line[1:-1].split("|")] for line in lines]
    if (len(rows) < 2 or any(len(row) != len(rows[0]) for row in rows)
            or not all(re.fullmatch(r":?-{3,}:?", cell) for cell in rows[1])):
        raise ValueError(f"请检查表头与列数：{lines[0]}")

    def row(cells, tag):
        content = "".join(f"<{tag}>{inline(cell)}</{tag}>" for cell in cells)
        return f"<tr>{content}</tr>"

    data = "".join(row(cells, "td") for cells in rows[2:])
    return f'<table><thead>{row(rows[0], "th")}</thead><tbody>{data}</tbody></table>'


def block(text):
    lines = text.splitlines()
    if match := re.fullmatch(r"(##|###)\s+(.+)", text):
        tag = "h3" if match[1] == "##" else "h4"
        return f"<{tag}>{inline(match[2])}</{tag}>"
    if all(line.startswith("|") and line.endswith("|") for line in lines):
        return table(lines)
    if all(line.startswith(">") for line in lines):
        quote = " ".join(line[1:].strip() for line in lines)
        return f"<blockquote><p>{inline(quote)}</p></blockquote>"
    for tag, marker in (("ul", r"^[-+*]\s+"), ("ol", r"^\d+\.\s+")):
        if all(re.match(marker, line) for line in lines):
            items = "".join(f"<li>{inline(re.sub(marker, '', line))}</li>" for line in lines)
            return f"<{tag}>{items}</{tag}>"
    return f'<p>{inline(" ".join(lines))}</p>'


def body(text):
    text = re.sub(r"\A---\n.*?\n---\n", "", text, count=1, flags=re.S).strip()
    text = re.sub(r"\A# .+\n", "", text, count=1)
    return "\n".join(line.rstrip() for line in text.splitlines()
                     if not NAV.fullmatch(line.strip())).strip()


def render(text):
    return "\n".join(block(part) for part in re.split(r"\n{2,}", text.strip()) if part)


def sections(text):
    return [part.strip() for part in re.split(r"(?m)(?=^## )", text)
            if part.startswith("## ")]


def make_guides(notes):
    examples = sections(body(notes["示例/一篇评估论文的九个阶段.md"]))
    if len(examples) != 9:
        raise ValueError("评估示例应有九个阶段")
    result = {}
    for index, example in enumerate(examples, 1):
        prefix = f"{index:02d}"
        names = [key for key in notes if key.startswith(f"流程指南/{prefix}-") and key.endswith(".md")]
        if len(names) != 1 or not re.match(rf"^## {prefix}\s", example):
            raise ValueError(f"请检查第 {prefix} 阶段的指南与示例标题")
        # 网页可单独打开每个阶段，给复算与回复补上第 4 阶段的逐格记录。
        if index in (5, 8):
            source = examples[3].partition("\n")[2].strip()
            example += "\n\n### 复算用的网格记录\n\n" + source
        result[f"s{index}"] = {"guide": render(body(notes[names[0]])), "example": render(example)}

    review = body(notes["专题/综述从定题到综合证据.md"])
    by_title = {part.splitlines()[0]: part for part in sections(review)}
    excerpt = "\n\n".join(by_title[heading] for heading in (
        "## 演算一次筛选数量", "## 从三行证据写出一段结果"))
    result["review"] = {"guide": render(review), "example": render(excerpt)}
    return result


def javascript(guides):
    payload = json.dumps(guides, ensure_ascii=False, indent=2)
    # 同一文件也可嵌入离线 HTML 的 script 元素，避免内容意外终止脚本。
    for char in "<>&\u2028\u2029":
        payload = payload.replace(char, f"\\u{ord(char):04x}")
    return f"window.PAPER_GUIDES = {payload};\n"


if __name__ == "__main__":
    data = make_guides(build.load_sources())
    target = build.ROOT / "docs" / "guides.js"
    target.write_bytes(javascript(data).encode("utf-8"))
    print(f"已生成 {len(data)} 章指南与示例：docs/guides.js")
