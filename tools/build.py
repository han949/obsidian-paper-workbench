"""检查公开工作台的白名单和导航，生成可直接打开的 Obsidian 库。"""

import argparse
import posixpath
import re
import stat
import tempfile
import zipfile
from pathlib import Path
from unicodedata import normalize
from urllib.parse import unquote

ROOT = Path(__file__).resolve().parents[1]
HOME = "00-论文发表路线图.md"
SOURCE = "https://github.com/han949/obsidian-paper-workbench"
ARCHIVE = "obsidian-paper-workbench.zip"

# 项目约定使用行内 Markdown 链接和 ATX 标题。跳过代码中的演示语法。
INLINE = re.compile(r"`+[^`]*`+|\[([^\]\n]+)\]\(([^)\n]*)\)")
HEADING = re.compile(r"^#{1,6}\s+(.+?)\s*$")


def check_entry(path):
    """逐层检查，避免跟随符号链接及 Windows 目录联接。"""
    info = path.lstat()
    attrs = getattr(info, "st_file_attributes", 0)
    prohibited = stat.FILE_ATTRIBUTE_REPARSE_POINT | stat.FILE_ATTRIBUTE_HIDDEN
    if stat.S_ISLNK(info.st_mode) or attrs & prohibited:
        raise ValueError(f"禁止链接或隐藏项：{path}")
    if not (stat.S_ISREG(info.st_mode) or stat.S_ISDIR(info.st_mode)):
        raise ValueError(f"非常规文件：{path}")


def read_public(name):
    path = ROOT
    for part in name.split("/"):
        path = path / part
        check_entry(path)
    return path.read_text(encoding="utf-8-sig")


def load_sources():
    sources, seen = {}, set()
    for name in read_public("manifest.txt").splitlines():
        if not name or name.startswith("#"):
            continue
        parts = name.split("/")
        if (not name.endswith((".md", ".base"))
                or re.search(r'[\\:*?"<>|#\[\]\x00-\x1f]', name)
                or any(not p or p.startswith(".") or p.endswith(".")
                       or p != p.strip() or p == "论文记录" for p in parts)):
            raise ValueError(f"白名单路径不合法：{name}")
        key = normalize("NFC", name).casefold()
        if key in seen:
            raise ValueError(f"白名单路径重复：{name}")
        seen.add(key)
        sources[name] = read_public("vault/" + name)
    if HOME not in sources:
        raise ValueError(f"白名单缺少入口：{HOME}")
    return sources


def prose(body):
    fence = ""
    for number, line in enumerate(body.splitlines(keepends=True), 1):
        start = line.lstrip()[:3]
        if start in ("```", "~~~"):
            if not fence:
                fence = start
            elif start == fence:
                fence = ""
            yield number, line, False
        else:
            yield number, line, not fence


def convert_note(name, body, headings, links):
    def replace(match):
        label, url = match.groups()
        if url is None or url.startswith(("https://", "http://")):
            return match[0]
        raw, marker, anchor = url.partition("#")
        target = name
        if raw:
            relative = posixpath.join(posixpath.dirname(name), unquote(raw))
            target = posixpath.normpath(relative)
        anchor = unquote(anchor)
        if not url or target not in links or (marker and headings.get(target, []).count(anchor) != 1):
            raise ValueError(f"{name}:{number} 链接或标题无法唯一定位：{url}")
        links[name].add(target)
        page = target.removesuffix(".md") if raw else ""
        pipe = r"\|" if line.lstrip().startswith("|") else "|"
        return f"[[{page}{marker}{anchor}{pipe}{label}]]"

    lines = []
    for number, line, active in prose(body):
        lines.append(INLINE.sub(replace, line) if active else line)
    return "".join(lines)


def convert(sources):
    headings = {name: [m[1] for _, line, active in prose(body)
                       if active and (m := HEADING.match(line))]
                for name, body in sources.items() if name.endswith(".md")}
    links = {name: set() for name in sources}
    output = sources.copy()
    for name in headings:
        output[name] = convert_note(name, sources[name], headings, links)

    reached, pending = set(), [HOME]
    while pending:
        name = pending.pop()
        if name not in reached:
            reached.add(name)
            pending.extend(links[name])
    if missing := sources.keys() - reached:
        raise ValueError("从路线图无法到达：" + "、".join(sorted(missing)))
    return output


def package(files):
    dist = ROOT / "dist"
    dist.mkdir(exist_ok=True)
    check_entry(dist)
    # 固定条目顺序、时间及权限，同一份内容可得到逐字节相同的压缩包。
    with tempfile.TemporaryDirectory(dir=dist) as temp:
        path = Path(temp) / ARCHIVE
        with zipfile.ZipFile(path, "w") as archive:
            for name, content in sorted(files.items()):
                item = zipfile.ZipInfo("学术论文工作台/" + name)
                item.create_system = 3
                item.external_attr = (0o40755 << 16 | 16) if item.is_dir() else 0o100644 << 16
                archive.writestr(item, content.encode("utf-8"))
        path.replace(dist / ARCHIVE)
    print(f"已生成 dist/{ARCHIVE}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="仅校验，不写入文件")
    args = parser.parse_args()
    files = convert(load_sources())
    print(f"通过校验，共 {len(files)} 个公开文件，均可从路线图访问。")
    files["论文记录/"] = ""
    files[".obsidian/templates.json"] = '{"folder":"模板"}\n'
    files["来源.txt"] = f"《学术论文工作台》 · han949 和贡献者\n{SOURCE}\nCC BY 4.0 · https://creativecommons.org/licenses/by/4.0/\n"
    license_file = ROOT / "LICENSE"
    if license_file.exists() or license_file.is_symlink():
        files["LICENSE.txt"] = read_public("LICENSE")
    if not args.check:
        package(files)


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError) as error:
        raise SystemExit(f"检查或构建失败：{error}") from None
