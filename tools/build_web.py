"""构建无需联网、可用浏览器直接打开的单文件工作台。"""

import base64
import hashlib
import re

from build import ROOT, load_sources
from build_guides import javascript, make_guides

WEB = ROOT / "docs"


def encoded(raw):
    return base64.b64encode(raw).decode("ascii")


def inline():
    page = (WEB / "index.html").read_text(encoding="utf-8")
    css = (WEB / "style.css").read_text(encoding="utf-8")
    page = page.replace('<link rel="stylesheet" href="style.css">', f"<style>{css}</style>")
    for name in ("logo.svg", "coast.svg"):
        data = encoded((WEB / name).read_bytes())
        page = page.replace(f'"{name}"', f'"data:image/svg+xml;base64,{data}"')

    hashes = []
    for name in ("fields.js", "guides.js", "export.js", "ai-prompts.js", "ai-auth.js", "ai.js", "app.js"):
        code = (WEB / name).read_text(encoding="utf-8")
        if re.search("</script", code, re.I):
            raise ValueError(f"脚本不能直接内嵌：{name}")
        hashes.append("'sha256-" + encoded(hashlib.sha256(code.encode()).digest()) + "'")
        page = page.replace(f'<script src="{name}"></script>', f"<script>{code}</script>")
    if "<script src=" in page or 'rel="stylesheet"' in page:
        raise ValueError("存在尚未内嵌的依赖")
    return page.replace("script-src 'self'", "script-src " + " ".join(hashes))


def main():
    guides = javascript(make_guides(load_sources()))
    (WEB / "guides.js").write_bytes(guides.encode())
    path = ROOT / "dist" / "paper-workbench.html"
    path.parent.mkdir(exist_ok=True)
    path.write_bytes(inline().encode())
    print(f"已生成 {path.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
