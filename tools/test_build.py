"""运行 python -m unittest discover -s tools 检查公开版和两个演算示例。"""

import io
import json
import re
import tempfile
import unittest
from contextlib import redirect_stdout
from pathlib import Path
from unittest.mock import patch
from zipfile import ZipFile

import build


class WorkbenchTests(unittest.TestCase):
    def test_links_and_tables(self):
        notes = build.load_sources()
        converted = build.convert(notes)
        self.assertIn(r"[[模板/选题卡\|选题卡]]", converted[build.HOME])
        self.assertIn("[[论文进度.base|", converted[build.HOME])
        for name, text in notes.items():
            cols = None
            for number, line, active in build.prose(text):
                if active and line.startswith("|"):
                    count = line.count("|")
                    if cols is None:
                        cols = count
                    self.assertEqual(cols, count, f"{name}:{number}")
                else:
                    cols = None

    def test_markdown(self):
        notes = {
            build.HOME: "[页](组/页.md#小节)\n",
            "组/页.md": "## 小节\n[返回](../00-论文发表路线图.md)\n"
                       "[来源](https://example.org/)\n`[演示](x.md)`",
        }
        out = build.convert(notes)
        self.assertIn("[[组/页#小节|页]]", out[build.HOME])
        self.assertIn("[来源](https://example.org/)", out["组/页.md"])
        self.assertIn("[演示](x.md)", out["组/页.md"])
        for link in ("[错页](不存在.md)", "[错标题](组/页.md#错)", "没有入口"):
            with self.subTest(link=link), self.assertRaises(ValueError):
                build.convert({**notes, build.HOME: link})

    def test_forbidden_entries(self):
        with tempfile.TemporaryDirectory() as tmp, patch.object(build, "ROOT", Path(tmp)):
            for name in ("论文记录/样稿.md", "../外部.md", ".obsidian/信息.md",
                         "目录/../其他.md", "材料.pdf", "C:/目录/页.md"):
                (Path(tmp) / "manifest.txt").write_text(name, encoding="utf-8")
                with self.subTest(name=name), self.assertRaises(ValueError):
                    build.load_sources()

    def test_archive(self):
        with tempfile.TemporaryDirectory() as tmp, patch.object(build, "ROOT", Path(tmp)):
            root = Path(tmp)
            (root / "vault/论文记录").mkdir(parents=True)
            (root / "vault/论文记录/样稿.md").write_text("private", encoding="utf-8")
            (root / "vault" / build.HOME).write_text("# 入口", encoding="utf-8")
            (root / "manifest.txt").write_text(build.HOME, encoding="utf-8")
            path = root / "dist" / build.ARCHIVE
            with patch("sys.argv", ["build"]), redirect_stdout(io.StringIO()):
                build.main()
                first = path.read_bytes()
                build.main()
            self.assertEqual(first, path.read_bytes())
            with ZipFile(path) as archive:
                self.assertIsNone(archive.testzip())
                self.assertIn("学术论文工作台/论文记录/", archive.namelist())
                self.assertFalse(any("样稿" in item for item in archive.namelist()))
                config = archive.read("学术论文工作台/.obsidian/templates.json")
                self.assertEqual(json.loads(config), {"folder": "模板"})

    def test_paired_example(self):
        note = build.load_sources()["示例/补充表S1与复算.md"]
        rows = re.findall(r"^\| ([甲乙]\d\d) \| ([01]) \| ([01]) \| ([01]) \|", note, re.M)
        self.assertEqual(len(rows), 20)
        self.assertEqual(len({row[0] for row in rows}), 20)
        misses = [{key for key, truth, a, b in rows if truth == "1" and pred(a, b) == "0"}
                  for pred in (lambda a, b: a, lambda a, b: b)]
        self.assertEqual(misses, [{"甲04", "甲05", "乙05"}, {"甲05", "乙03", "乙04"}])
        for region in "甲乙":
            negatives = [row for row in rows if row[0][0] == region and row[1] == "0"]
            self.assertEqual(len(negatives), 5)
            self.assertEqual([sum(int(row[i]) for row in negatives) for i in (2, 3)], [1, 2])

    def test_review_example(self):
        note = build.load_sources()["专题/综述从定题到综合证据.md"]
        rows = re.findall(r"\| S\d \| (\d+)/(\d+) \| (\d+)/(\d+) \| ([+−]\d+) 个百分点", note)
        self.assertEqual(len(rows), 3)
        for old, n1, new, n2, delta in rows:
            self.assertEqual(n1, n2)
            self.assertEqual(100 * (int(new) - int(old)), int(delta.replace("−", "-")) * int(n1))


if __name__ == "__main__":
    unittest.main()
