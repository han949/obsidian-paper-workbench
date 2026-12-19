// 无依赖。执行 node --test tools/test_web.cjs。
const test = require("node:test");
const assert = require("node:assert/strict");
global.window = {};
for (const file of ["fields", "guides", "export"]) require("../docs/" + file + ".js");
const {PAPER_SECTIONS: sections, PAPER_GUIDES: guides, PaperExport: out} = window;
const fields = sections.flatMap(s => s.groups.flatMap(g => g.fields));

test("阶段、指南和表单设置相符", () => {
  assert.deepEqual(sections.map(s => s.id), Object.keys(guides));
  assert.equal(sections.length, 10);
  assert.equal(new Set(fields.map(f => f.id)).size, fields.length);
  for (const {guide, example} of Object.values(guides)) {
    assert.ok(guide.length > 200 && example.length > 80);
  }
  for (const f of fields) {
    assert.match(f.id, /^[a-zA-Z]\w+$/);
    assert.ok(["area", "text", "select", "checks", "date", "table"].includes(f.type));
    if (f.type === "table") assert.ok(f.cols.length);
    if (f.type === "checks") assert.ok(f.items.length);
    if (f.type === "select") assert.ok(f.options.length);
  }
});

const p = {title:"示例", stage:"s2", due:"2030-01-10", done:["s1"], values:{
  question:"<b>主问题</b> & 方向\n第二行", s1Done:[0],
  scenarios:[["A|B", "C", "D"],["","",""]], searchFocus:"仅文献定位"
}};

test("Markdown 包含进度属性、答案和所选阶段，无空白表格行", () => {
  const part = out.markdown(p, [sections[0]]);
  assert.match(part,/论文发表\/单篇记录/);
  assert.match(part,/期限: 2030-01-10/);
  assert.ok(part.includes("A\\|B") && part.includes("- [x]"));
  assert.ok(!part.includes("仅文献定位") && !part.includes("|  |  |  |"));
  assert.ok(out.markdown(p,sections).includes("仅文献定位"));
});

test("打印文本已转义，Word 文件使用 OOXML 容器", async () => {
  const html = out.printHTML(p, sections);
  assert.ok(html.includes("&lt;b&gt;主问题") && !html.includes("<b>主问题"));
  const word = out.docx(p, sections);
  assert.match(word.type,/wordprocessingml/);
  const bytes = Buffer.from(await word.arrayBuffer());
  assert.equal(bytes.readUInt32LE(0), 0x04034b50);
  assert.ok(bytes.includes("word/document.xml") && bytes.includes("仅文献定位"));
});
