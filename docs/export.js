// 只在内存中生成文件。三种格式共用一份筛选结果，不向外部服务发送论文内容。
(() => {
  "use strict";

  const list = value => Array.isArray(value) ? value : [];
  const clean = value => String(value ?? "")
    .replace(/\r\n?|[\u0085\u2028\u2029]/g, "\n")
    .replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\ud800-\udfff\ufffe\uffff]/gu, "")
    .trim();

  function filled(field, value) {
    const label = clean(field.label);
    if (field.type === "table") {
      const cols = list(field.cols).map(clean);
      const rows = list(value).map(row => cols.map((_, i) => clean(list(row)[i])))
        .filter(row => row.some(Boolean));
      return rows.length ? { label, cols, rows } : null;
    }
    if (field.type === "checks") {
      const checked = new Set(list(value));
      const items = list(field.items).map((item, i) => ({
        text: clean(item), done: checked.has(i)
      })).filter(item => item.text);
      return items.some(item => item.done) ? { label, items } : null;
    }
    const text = clean(value);
    return text ? { label, text } : null;
  }

  function collect(paper, sections) {
    const all = list(window.PAPER_SECTIONS);
    const selected = list(sections ?? all);
    const current = all.find(section => section.id === paper.stage);
    const stage = paper.stage === "published" ? "已发表" : current?.title ?? paper.stage;
    const meta = [
      ["阶段", stage], ["下一步", paper.next], ["期限", paper.due],
      ["负责人", paper.owner], ["期刊", paper.journal], ["发表日期", paper.published],
      ["文章链接", paper.url]
    ].map(([label, value]) => [label, clean(value)]);
    const done = selected.filter(section => list(paper.done).includes(section.id))
      .map(section => clean(section.title)).filter(Boolean).join("、");
    const progress = [...meta, ["已完成阶段", done]].filter(([, value]) => value);
    const content = selected.map(section => {
      const groups = list(section.groups).map(group => {
        const fields = list(group.fields).map(field => filled(field, paper.values?.[field.id]))
          .filter(Boolean);
        return { title: clean(group.title), fields };
      }).filter(group => group.fields.length);
      return { title: clean(section.heading || section.title), groups };
    }).filter(section => section.groups.length);
    return { title: clean(paper.title), meta, progress, done, content };
  }

  // 只让模板产生标记。正文、表格及标题中的输入一律按纯文本处理。
  const escape = text => text.replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  const html = text => escape(text).replaceAll("\n", "<br>");
  const md = text => html(text).replace(/[\\|\[\]*_\x60~#$^%={}]/g, "\\$&")
    .replace(/^([+!-])(?=\s|[-[])/, "\\$1").replace(/^(\d+)([.)])\s/, "$1\\$2 ");
  function yaml(label, value) {
    if (!value) return label + ":";
    if ((label === "期限" || label === "发表日期") && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return label + ": " + value;
    }
    // JSON 双引号字符串是 YAML 的合法标量，换行和引号不会逃出属性。
    return label + ": " + JSON.stringify(value)
      .replaceAll("<", "\\u003c").replaceAll(">", "\\u003e").replaceAll("&", "\\u0026");
  }

  function markdown(paper, sections) {
    const { title, meta, done, content } = collect(paper, sections);
    const header = ["---", "tags:", "  - 论文发表/单篇记录",
      ...meta.map(([key, value]) => yaml(key, value)), "---"];
    const out = [header.join("\n")];
    if (title) out.push("# " + md(title));
    if (done) out.push("**已完成阶段**　" + md(done));
    const row = cells => "| " + cells.map(md).join(" | ") + " |";
    for (const section of content) {
      out.push("## " + md(section.title));
      for (const group of section.groups) {
        if (group.title) out.push("### " + md(group.title));
        for (const field of group.fields) {
          if (field.label) out.push("#### " + md(field.label));
          if (field.rows) {
            out.push([row(field.cols), "| " + field.cols.map(() => "---").join(" | ") + " |",
              ...field.rows.map(row)].join("\n"));
          } else if (field.items) {
            out.push(field.items.map(item => `- [${item.done ? "x" : " "}] ${md(item.text)}`).join("\n"));
          } else out.push(md(field.text));
        }
      }
    }
    return out.join("\n\n") + "\n";
  }

  function printHTML(paper, sections) {
    const { title, progress, content } = collect(paper, sections);
    const out = title ? [`<h1>${html(title)}</h1>`] : [];
    const row = (cells, tag) => "<tr>" + cells.map(value =>
      `<${tag}>${html(value)}</${tag}>`).join("") + "</tr>";
    for (const [label, value] of progress) {
      out.push(`<p><strong>${label}</strong>　${html(value)}</p>`);
    }
    for (const section of content) {
      out.push(`<h2>${html(section.title)}</h2>`);
      for (const group of section.groups) {
        if (group.title) out.push(`<h3>${html(group.title)}</h3>`);
        for (const field of group.fields) {
          if (field.label) out.push(`<h4>${html(field.label)}</h4>`);
          if (field.rows) {
            out.push(`<table><thead>${row(field.cols, "th")}</thead><tbody>`,
              ...field.rows.map(cells => row(cells, "td")), "</tbody></table>");
          } else if (field.items) {
            out.push("<ul>", ...field.items.map(item =>
              `<li>${item.done ? "☑" : "☐"}　${html(item.text)}</li>`), "</ul>");
          } else out.push(`<p>${html(field.text)}</p>`);
        }
      }
    }
    return out.join("\n");
  }

  // Word 原生段落、标题、跨页表格和页码。纸面宽度以 1/20 磅计。
  const W = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
  const R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
  const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const pageWidth = 12240, margin = 1440, width = pageWidth - 2 * margin;
  function styles() {
    function style(id, name, size, before, after, bold = false, outline = null) {
      const normal = id === "Normal";
      const heading = outline !== null || id === "Title";
      return `<w:style w:type="paragraph" w:styleId="${id}"${normal ? ' w:default="1"' : ""}>
        <w:name w:val="${name}"/>${normal ? "" : '<w:basedOn w:val="Normal"/>'}
        <w:next w:val="Normal"/><w:qFormat/>
        <w:pPr>${heading ? "<w:keepNext/><w:keepLines/>" : ""}<w:widowControl/>
          <w:spacing w:before="${before}" w:after="${after}" w:line="264" w:lineRule="auto"/>
          ${outline === null ? "" : `<w:outlineLvl w:val="${outline}"/>`}
        </w:pPr>
        <w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="${bold ? "黑体" : "宋体"}"/>
          ${bold ? "<w:b/>" : ""}<w:color w:val="141B21"/><w:sz w:val="${size}"/>
          <w:lang w:val="en-US" w:eastAsia="zh-CN"/>
        </w:rPr></w:style>`;
    }
    return `<w:styles xmlns:w="${W}">` + [
      style("Normal", "Normal", 24, 0, 120),
      style("Title", "Title", 36, 0, 220, true),
      style("Heading1", "heading 1", 30, 300, 120, true, 0),
      style("Heading2", "heading 2", 26, 180, 80, true, 1),
      style("Heading3", "heading 3", 23, 120, 60, true, 2),
      style("Summary", "进度", 22, 0, 70),
      style("TableHeader", "表头", 21, 0, 0, true),
      style("TableText", "表格正文", 21, 0, 0)
    ].join("") + "</w:styles>";
  }

  function run(text, properties = "") {
    const value = escape(text).replaceAll("\n", '</w:t><w:br/><w:t xml:space="preserve">')
      .replaceAll("\t", '</w:t><w:tab/><w:t xml:space="preserve">');
    return `<w:r>${properties}<w:t xml:space="preserve">${value}</w:t></w:r>`;
  }
  function paragraph(text, style = "Normal", prefix = "", props = "") {
    return `<w:p><w:pPr><w:pStyle w:val="${style}"/>${props}</w:pPr>${prefix}${run(text)}</w:p>`;
  }

  function table({ cols, rows }) {
    // 长文本列适当加宽。固定总宽，避免长网址挤出页边距。
    const weights = cols.map((label, i) => {
      let longest = label.length;
      for (const row of rows) longest = Math.max(longest, row[i].length);
      return Math.max(6, Math.min(16, longest));
    });
    const sum = weights.reduce((a, b) => a + b, 0);
    const sizes = weights.map(weight => Math.floor(width * weight / sum));
    sizes[sizes.length - 1] += width - sizes.reduce((a, b) => a + b, 0);
    const borders = ["top", "left", "bottom", "right", "insideH", "insideV"]
      .map(side => `<w:${side} w:val="single" w:sz="4" w:color="D9D9D9"/>`).join("");
    const padding = ["top", "left", "bottom", "right"]
      .map(side => `<w:${side} w:w="90" w:type="dxa"/>`).join("");
    const grid = sizes.map(n => `<w:gridCol w:w="${n}"/>`).join("");
    const data = [cols, ...rows].map((cells, i) => {
      const header = i === 0;
      const fill = header ? "E4ECF1" : i % 2 ? "FFFFFF" : "F6F8FA";
      const body = cells.map((value, j) => `<w:tc><w:tcPr>
        <w:tcW w:w="${sizes[j]}" w:type="dxa"/><w:shd w:val="clear" w:fill="${fill}"/>
        <w:vAlign w:val="top"/></w:tcPr>
        ${paragraph(value, header ? "TableHeader" : "TableText", "", header ? "<w:keepNext/>" : "")}
        </w:tc>`).join("");
      return `<w:tr>${header ? "<w:trPr><w:cantSplit/><w:tblHeader/></w:trPr>" : ""}${body}</w:tr>`;
    }).join("");
    return `<w:tbl><w:tblPr><w:tblW w:w="${width}" w:type="dxa"/>
      <w:tblBorders>${borders}</w:tblBorders><w:tblLayout w:type="fixed"/>
      <w:tblCellMar>${padding}</w:tblCellMar></w:tblPr>
      <w:tblGrid>${grid}</w:tblGrid>${data}</w:tbl>`;
  }

  function documentXML({ title, progress, content }) {
    const body = title ? [paragraph(title, "Title")] : [];
    for (const [label, value] of progress) {
      body.push(paragraph(value, "Summary", run(label + "　", "<w:rPr><w:b/></w:rPr>")));
    }
    for (const section of content) {
      body.push(paragraph(section.title, "Heading1"));
      for (const group of section.groups) {
        if (group.title) body.push(paragraph(group.title, "Heading2"));
        for (const field of group.fields) {
          if (field.label) body.push(paragraph(field.label, "Heading3"));
          if (field.rows) body.push(table(field));
          else if (field.items) {
            for (const item of field.items) {
              const box = run(item.done ? "☑ " : "☐ ",
                '<w:rPr><w:rFonts w:ascii="Segoe UI Symbol" w:hAnsi="Segoe UI Symbol" w:eastAsia="Segoe UI Symbol"/></w:rPr>');
              body.push(paragraph(item.text, "Normal", box, '<w:ind w:left="340" w:hanging="340"/>'));
            }
          } else body.push(paragraph(field.text));
        }
      }
    }
    return `<w:document xmlns:w="${W}" xmlns:r="${R}"><w:body>${body.join("")}
      <w:sectPr><w:footerReference w:type="default" r:id="rFooter"/>
      <w:pgSz w:w="${pageWidth}" w:h="15840"/>
      <w:pgMar w:top="${margin}" w:right="${margin}" w:bottom="${margin}" w:left="${margin}"
        w:header="720" w:footer="720" w:gutter="0"/>
      </w:sectPr></w:body></w:document>`;
  }

  // OOXML 是一个 ZIP 包。仅用 STORE 模式写入固定的六个 XML 文件。
  const crcTable = Uint32Array.from({ length: 256 }, (_, i) => {
    for (let j = 0; j < 8; j++) i = (i >>> 1) ^ ((i & 1) ? 0xedb88320 : 0);
    return i;
  });
  const u16 = n => [n & 255, (n >>> 8) & 255];
  const u32 = n => [...u16(n), ...u16(n >>> 16)];
  const mime = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  function zip(files) {
    const encoder = new TextEncoder();
    const local = [], central = [];
    let offset = 0;
    for (const [path, xml] of Object.entries(files)) {
      const name = encoder.encode(path);
      const data = encoder.encode(XML + xml);
      let crc = 0xffffffff;
      for (const byte of data) crc = crcTable[(crc ^ byte) & 255] ^ (crc >>> 8);
      const fields = [...u16(20), ...u16(0x800), ...u16(0), ...u16(0), ...u16(33),
        ...u32(~crc), ...u32(data.length), ...u32(data.length), ...u16(name.length), ...u16(0)];
      const header = new Uint8Array([...u32(0x04034b50), ...fields, ...name]);
      local.push(header, data);
      central.push(new Uint8Array([...u32(0x02014b50), ...u16(20), ...fields,
        ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(offset), ...name]));
      offset += header.length + data.length;
    }
    const size = central.reduce((sum, entry) => sum + entry.length, 0);
    const end = new Uint8Array([...u32(0x06054b50), ...u32(0), ...u16(central.length),
      ...u16(central.length), ...u32(size), ...u32(offset), ...u16(0)]);
    return new Blob([...local, ...central, end], { type: mime });
  }

  function docx(paper, sections) {
    const base = "application/vnd.openxmlformats-officedocument.wordprocessingml";
    const rels = "http://schemas.openxmlformats.org/package/2006/relationships";
    return zip({
      "[Content_Types].xml": `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
        <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
        <Default Extension="xml" ContentType="application/xml"/>
        <Override PartName="/word/document.xml" ContentType="${base}.document.main+xml"/>
        <Override PartName="/word/styles.xml" ContentType="${base}.styles+xml"/>
        <Override PartName="/word/footer1.xml" ContentType="${base}.footer+xml"/></Types>`,
      "_rels/.rels": `<Relationships xmlns="${rels}">
        <Relationship Id="rDocument" Type="${R}/officeDocument" Target="word/document.xml"/></Relationships>`,
      "word/_rels/document.xml.rels": `<Relationships xmlns="${rels}">
        <Relationship Id="rStyles" Type="${R}/styles" Target="styles.xml"/>
        <Relationship Id="rFooter" Type="${R}/footer" Target="footer1.xml"/></Relationships>`,
      "word/styles.xml": styles(),
      "word/document.xml": documentXML(collect(paper, sections)),
      "word/footer1.xml": `<w:ftr xmlns:w="${W}"><w:p><w:pPr><w:jc w:val="center"/></w:pPr>
        <w:fldSimple w:instr="PAGE"><w:r><w:t>1</w:t></w:r></w:fldSimple></w:p></w:ftr>`
    });
  }

  window.PaperExport = { markdown, docx, printHTML };
})();
