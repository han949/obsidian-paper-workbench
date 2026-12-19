/* Local-first paper workbench. Only the active paper is written on edit. */
(() => {
"use strict";
const sections = window.PAPER_SECTIONS;
const stages = sections.slice(0, 9);
const fields = sections.flatMap(s => s.groups.flatMap(g => g.fields));
const $ = selector => document.querySelector(selector);
const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const glyphs = {
  spark:'<path d="M10 3c.9 6 2.6 8 8 9-5.4 1-7.1 3-8 9-1-6-2.6-8-8-9 5.4-1 7-3 8-9Z"/><path d="M19 2v6m-3-3h6M20 16v4m-2-2h4"/>',
  help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 5.4 1.8c-.8 1-2.4 1.2-2.4 3M12 17h.01"/>',
  github:'<path d="M9 21.5v-3.7c-4.2 1.4-4.2-2.2-6-2.8m12 6.5v-3.7a3.4 3.4 0 0 0-.9-2.4c3-.3 6.2-1.5 6.2-6.4a4.9 4.9 0 0 0-1.4-3.5 4.6 4.6 0 0 0-.1-3.5s-1.2-.4-3.8 1.4a13.6 13.6 0 0 0-6 0C6.4 1.6 5.2 2 5.2 2a4.6 4.6 0 0 0 0 3.5A5 5 0 0 0 3.7 9c0 4.9 3.2 6.1 6.2 6.4a3.5 3.5 0 0 0-.9 2.4"/>',
  books:'<path d="M4 4v16M8 4v16M12 6v14M16 4l4 16M3 8h6M3 16h6M16.8 8l3-.8"/>',
  panel:'<rect x="2.5" y="4" width="19" height="16" rx="3"/><path d="M9 4v16"/>',
  down:'<path d="m6 9 6 6 6-6"/>', x:'<path d="m6 6 12 12M18 6 6 18"/>',
  file:'<path d="M5 20V4a2 2 0 0 1 2-2h7l5 5v13a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2M13 2v6h6M9 12h6M9 16h4"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
  upload:'<path d="M12 15V3m-5 5 5-5 5 5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
  save:'<circle cx="12" cy="12" r="9"/><path d="m8 12 2.8 2.8 5.5-5.6"/>',
  check:'<path d="M5 12.5 9.5 17 19 7"/>',plus:'<path d="M5 12h14M12 5v14"/>',
  edit:'<path d="m16.5 3.5 4 4M3 21l4.5-1L21 6.5a1.4 1.4 0 0 0 0-2l-2-2a1.4 1.4 0 0 0-2 0L3.5 16z"/>',
  pen:'<path d="m13 5 6 6-2.6 8.1L3 21 5.1 7.6zM3 21l6-6M13 5l3-3 6 6-3 3"/><circle cx="10.5" cy="13.5" r="2"/>',
  book:'<path d="M3 4.5c3.6-1.1 6.7-.5 9 1.4 2.3-1.9 5.4-2.5 9-1.4V19c-3.4-1-6.5-.7-9 1.2C9.5 18.3 6.4 18 3 19zM12 6v14"/>',
  bulb:'<path d="M9 17c0-3.1-4-3.6-4-8a7 7 0 1 1 14 0c0 4.4-4 4.9-4 8zM10 21h4M9 9a3 3 0 0 1 3-3"/>',
  arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',back:'<path d="M20 12H4m6-6-6 6 6 6"/>',
  info:'<rect x="3" y="4" width="18" height="17" rx="3"/><path d="M8 2v4m8-4v4M3 10h18M8 15h3"/>',
  trash:'<path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7"/>',
  lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 5v2"/>',
  eye:'<path d="M2 12c5-10 15-10 20 0-5 10-15 10-20 0z"/><circle cx="12" cy="12" r="3"/>',
  open:'<path d="M10 5H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5M14 3h7v7M21 3 10 14"/>',
};
const icon = name => '<svg aria-hidden="true" class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+glyphs[name]+'</svg>';
document.querySelectorAll("[data-icon]").forEach(e => e.innerHTML=icon(e.dataset.icon));
const btn = (act,text,cls="",value="",label="") => `<button class="${cls}" data-action="${act}" data-value="${esc(value)}" ${label?'title="'+esc(label)+'" aria-label="'+esc(label)+'"':""}>${text}</button>`;
const num = n => String(n).padStart(2, "0");
const current = () => sections.find(s => s.id===page);
const nameOf = p => p.title.trim() || "未命名论文";
const stageName = p => p.stage==="published"?"已发表":(sections.find(s => s.id===p.stage)?.title || "构思选题");
const meta = ["title","owner","due","next","journal","url","published"];
const uid = () => Array.from(crypto.getRandomValues(new Uint32Array(4)), x=>x.toString(16).padStart(8,"0")).join("");
const namespace="paper-workbench.v1.";
const key=id=>namespace+"paper."+id;
const last=namespace+"current";
function fresh(){
  return {id:uid(),stage:"s1",done:[],title:"",owner:"",due:"",next:"",journal:"",published:"",url:"",values:{},updated:Date.now()};
}
function normalize(obj, imported=false){
  const p=fresh();
  if(!obj || !obj.values || Array.isArray(obj.values) || typeof obj.values!=="object" || !Array.isArray(obj.done)) throw Error();
  if(!imported) {
    if(typeof obj.id!=="string" || !/^[0-9a-f]{32}$/.test(obj.id)) throw Error();
    p.id=obj.id;
    p.updated=Number(obj.updated)||0;
  }
  for(const k of meta) {
    if(typeof obj[k]!=="string") throw Error();
    p[k]=obj[k];
  }
  if(![...stages.map(s=>s.id),"published"].includes(obj.stage)) throw Error();
  p.stage=obj.stage;
  if(sections.some(s=>s.id===obj.view))p.view=obj.view;
  p.done=stages.filter(s=>obj.done.includes(s.id)).map(s=>s.id);
  for (const [id,v] of Object.entries(obj.values)){
    const f=fields.find(f=>f.id===id);
    if(!f) throw Error();
    if(f.type==="checks"){
      if(!Array.isArray(v)||v.some(i=>!Number.isInteger(i)||!f.items[i])) throw Error();
      p.values[id]=[...new Set(v)];
    } else if(f.type==="table"){
      if(!Array.isArray(v)||v.length>5000||v.some(r=>!Array.isArray(r)||r.length!==f.cols.length||!r.every(c=>typeof c==="string"))) throw Error();
      p.values[id]=v;
    } else {
      if(typeof v!=="string"||(f.type==="select"&&v&&!f.options.includes(v))) throw Error();
      p.values[id]=v;
    }
  }
  return p;
}
let papers=[],active,page,nowSaving,toastTimer,storageOK=true;
function toast(s){
  const el=$("#toast");
  el.textContent=s;
  el.hidden=false;
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>el.hidden=true,3500);
}
function saveLabel(text,ok=true){
  const node=$("#save-state");
  node.classList.toggle("warn",!ok);
  node.title=text;
  node.innerHTML=icon(ok?"save":"help")+"<span>"+text+"</span>";
}
function storeActive(){
  clearTimeout(nowSaving);
  nowSaving=null;
  try{
    localStorage.setItem(key(active.id),JSON.stringify(active));
    localStorage.setItem(last,active.id);
    storageOK=true;
    saveLabel("已保存到本地");
  }catch{
    storageOK=false;
    saveLabel("未保存，请导出备份",false);
  }
}
function edited(){
  active.updated=Date.now();
  clearTimeout(nowSaving);
  nowSaving=setTimeout(storeActive,220);
  if(storageOK) saveLabel("正在保存");
}
function flush(){if(nowSaving)storeActive()}
function restore(){
  let start;
  try{
    start=localStorage.getItem(last);
    for(let i=0;i<localStorage.length;i++){
      const k=localStorage.key(i);
      if(!k?.startsWith(key("")))continue;
      try{
        const p=normalize(JSON.parse(localStorage.getItem(k)));
        if(key(p.id)===k) papers.push(p);
      }catch{toast("有一份记录无法读取，原记录已保留。")}
    }
  }catch{storageOK=false}
  if(!papers.length)papers.push(fresh());
  active=papers.find(p=>p.id===start)||papers.sort((a,b)=>b.updated-a.updated)[0];
  page=active.view||(active.stage==="published"?"s9":active.stage);
  storeActive();
}
window.addEventListener("pagehide",flush);
document.addEventListener("visibilitychange",()=>{if(document.hidden)flush()});
window.addEventListener("beforeunload",e=>{
  flush();
  if(!storageOK){e.preventDefault();e.returnValue=true}
});
window.addEventListener("storage",e=>{
  if(!e.key?.startsWith(key("")))return;
  const index=papers.findIndex(p=>key(p.id)===e.key);
  if(key(active.id)===e.key){
    window.PaperAssistant?.close();
    // Detach this open draft so further typing cannot overwrite another tab.
    if(!nowSaving && e.newValue){
      try{
        const latest=normalize(JSON.parse(e.newValue));
        papers[index]=active=latest;
        if(modal.open)modal.close();
        render();
        toast("已同步本浏览器另一窗口的编辑。");
        return;
      }catch{}
    }
    active.id=uid();
    edited();
    toast("另一窗口改动了当前论文。本页将作为另一份草稿保存。");
  }else if(index>=0)papers.splice(index,1);
  if(e.newValue)try{papers.push(normalize(JSON.parse(e.newValue)))}catch{}
});

// Navigation and forms
function nav(){
  const done=active.done;
  $("#paper-name").textContent=nameOf(active);
  $("#count").textContent=done.length+" / 9";
  $("#progress").value=done.length;
  $("#stages").innerHTML=stages.map((s,i)=>{
    const finished=done.includes(s.id);
    return `<button data-action="section" data-value="${s.id}" class="step${finished?" complete":""}" ${page===s.id?'aria-current="step"':""}><span class="number">${finished?icon("check"):num(i+1)}</span><span>${s.title}</span>${page===s.id?'<i></i>':""}</button>`;
  }).join("");
  const review=$('#more button');
  if(page==="review")review.setAttribute("aria-current","step");
  else review.removeAttribute("aria-current");
}
const getField=id=>fields.find(f=>f.id===id);
const opts = (choices,pick) => choices.map(([k,v])=>`<option value="${esc(k)}"${pick===k?" selected":""}>${esc(v)}</option>`).join("");
function metaInput(id,label,prompt,type="text",half=false,prefix="m"){
  const base=`id="${prefix}-${id}" data-meta="${id}" placeholder="${esc(prompt)}" autocomplete="off"`;
  const val=esc(active[id]);
  let input=`<input type="${type}" ${base} value="${val}">`;
  if(type==="area")input=`<textarea ${base} rows="2">${val}</textarea>`;
  if(type==="select")input=`<select ${base}>${opts([...stages.map(s=>[s.id,s.title]),["published","已发表"]],active.stage)}</select>`;
  return `<div class="field ${half?"half":""}"><label for="${prefix}-${id}">${label}</label>${input}</div>`;
}
function table(f){
  const rows=active.values[f.id]||[f.cols.map(()=>"")];
  return `<div class="matrix" role="group" aria-label="${esc(f.label)}">
    <table><thead><tr>${f.cols.map(c=>"<th>"+esc(c)+"</th>").join("")}<th class="ops" aria-label="操作"></th></tr></thead><tbody>
    ${rows.map((row,i)=>`<tr>${row.map((c,j)=>`<td><span>${esc(f.cols[j])}</span><textarea rows="2" data-table="${f.id}" data-row="${i}" data-col="${j}" aria-label="${esc(f.label)} 第${i+1}行 ${esc(f.cols[j])}" placeholder="填写…">${esc(c)}</textarea></td>`).join("")}<td class="ops">${btn("remove-row",icon("trash"),"icon",f.id+":"+i,"删除第 "+(i+1)+" 行")}</td></tr>`).join("")}
    </tbody></table>${btn("add-row",icon("plus")+"添加一行","add-row",f.id)}</div>`;
}
function formField(f){
  const v=active.values[f.id];
  const base=`id="f-${f.id}" data-field="${f.id}"`;
  const label=esc(f.label);
  let control;
  switch(f.type){
    case "table":control=table(f); break;
    case "checks":
      control=f.items.map((s,i)=>`<label class="check"><input type="checkbox" data-check="${f.id}" value="${i}" ${v?.includes(i)?"checked":""}><span>${esc(s)}</span></label>`).join("");
      break;
    case "select":
      control=`<select ${base} required><option value="">请选择${label}</option>${opts(f.options.map(s=>[s,s]),v)}</select>`; break;
    case "area":
      control=`<textarea ${base} rows="3" placeholder="${esc(f.placeholder)}">${esc(v)}</textarea>`; break;
    default:
      control=`<input ${base} type="${f.type}" placeholder="${esc(f.placeholder)}" value="${esc(v)}">`;
  }
  const caption=["table","checks"].includes(f.type)?`<div class="label">${label}</div>`:`<label for="f-${f.id}">${label}</label>`;
  const cap=f.type==="area" ? `<div class="ai-caption">${caption}${btn("assistant",icon("spark")+"AI","ai-inline",f.id,"请 AI 帮我处理"+f.label)}</div>` : caption;
  return `<div class="field${f.half?" half":""}" id="wrap-${f.id}">${cap+control}</div>`;
}
function info(){
  const props=[["当前阶段",stageName(active)],["负责人",active.owner],["目标期刊",active.journal],["截止日期",active.due]];
  return `<div class="box-title"><h2>${icon("info")}论文信息</h2>${btn("metadata",icon("edit"),"icon","","编辑论文信息")}</div>
    <dl>${props.map(([k,v])=>`<div><dt>${k}</dt><dd class="${v?"":"empty"}">${esc(v||"未填写")}</dd></div>`).join("")}</dl>
    <div class="next-label">下一步</div><button class="next-action ${active.next?"":"empty"}" data-action="metadata">${esc(active.next||"添加下一步计划…")}</button>`;
}
function bottom(){
  const i=sections.indexOf(current()),done=active.done.includes(page);
  return (i>0?btn("section",icon("back")+(i===9?"回到选题":"上一阶段"),"btn plain",i===9?"s1":stages[i-1].id):"")+
    '<div class="spacer"></div>'+
    (i!==9?btn("complete",icon(done?"save":"check")+(done?"已完成 · 撤销":"标记完成"),"btn "+(done?"plain":"line")):"")+
    (i<8?btn("section","下一阶段"+icon("arrow"),"btn primary",stages[i+1].id):btn("export",icon("download")+"导出","btn primary"));
}
function sizeInput(e){
  if(!e||e.tagName!=="TEXTAREA")return;
  e.style.height="auto";
  e.style.height=Math.min(Math.max(e.scrollHeight+2, e.dataset.table?62:0),540)+"px";
}
function resizeTexts(root=document){root.querySelectorAll("textarea").forEach(sizeInput)}
function render(){
  nav();
  const sec=current(),index=sections.indexOf(sec);
  const titleField=metaInput("title","论文题目","为这篇论文拟一个暂定题目");
  $("#page").innerHTML=`
    <section class="banner">
      <div class="overline">${page==="review"?"综述专题":"阶段 "+num(index+1)}</div>
      <h1>${esc(sec.heading)}</h1><p>${esc(sec.intro)}</p>
    </section>
    <div class="canvas">
      <div class="forms">
      ${sec.groups.map((g,i)=>`<section class="sheet box">
        <div class="box-title"><h2>${icon(i===0?"pen":"file")}${esc(g.title)}</h2>
        ${i===0?'<div class="tools">'+btn("guide",icon("bulb")+"指南","text-btn small-guide")+btn("example",icon("book")+"填写示例","text-btn")+'</div>':""}
        </div><div class="grid">${i===0 && page==="s1"?titleField:""}${g.fields.map(formField).join("")}</div>
      </section>`).join("")}
      <div id="bottom">${bottom()}</div></div>
      <aside class="rail">
        <section class="hint box"><h2>${icon("bulb")}写作提示</h2><p>${esc(sec.tip)}</p>
        ${btn("guide","阅读阶段指南"+icon("arrow"),"text-btn")}</section>
        <section class="details box" id="details">${info()}</section>
        <div class="privacy">${icon("lock")}草稿保存在当前浏览器</div>
      </aside>
    </div>`;
  resizeTexts($("#page"));
  window.scrollTo(0,0);
}
function refreshDetails(){
  $("#paper-name").textContent=nameOf(active);
  $("#details").innerHTML=info();
}
function updateField(e){
  const d=e.dataset;
  if(d.meta){
    active[d.meta]=e.value;
    if(d.meta==="title"&&e.closest("dialog")&&$("#page #m-title"))$("#page #m-title").value=e.value;
    refreshDetails();
  } else if(d.field) active.values[d.field]=e.value;
  else if(d.check){
    const ids=new Set(active.values[d.check]||[]);
    if(e.checked)ids.add(+e.value);else ids.delete(+e.value);
    active.values[d.check]=[...ids].sort((a,b)=>a-b);
  } else if(d.table){
    const rows=active.values[d.table]??=[getField(d.table).cols.map(()=>"")];
    rows[+d.row][+d.col]=e.value;
  } else return;
  sizeInput(e);
  edited();
}
document.addEventListener("input",e=>updateField(e.target));
window.addEventListener("resize",()=>resizeTexts());
function changeRows(id,index){
  const f=getField(id);
  const blank=()=>f.cols.map(()=>"");
  const rows=active.values[id]??=[blank()];
  if(index===undefined&&rows.length>=5000){toast("单表最多 5000 行，请另建记录保存后续内容。");return}
  if(index===undefined)rows.push(blank());
  else{
    if(rows[index].some(c=>c.trim())&&!confirm("确认删除这一行的内容？"))return;
    rows.splice(index,1);
    if(!rows.length)rows.push(blank());
  }
  const wrap=$("#wrap-"+id);
  wrap.querySelector(".matrix").outerHTML=table(f);
  resizeTexts(wrap);
  if(index===undefined)wrap.querySelector("tbody tr:last-child textarea").focus();
  edited();
}

// Dialogs and local file exchange
const modal=$("#modal");
function show(title,body,style=""){
  modal.className=style;
  modal.innerHTML=`<header class="dialog-head"><h2 id="modal-title">${esc(title)}</h2>${btn("close",icon("x"),"icon","","关闭")}</header><div class="dialog-body">${body}</div>`;
  if(!modal.open)modal.showModal();
  modal.querySelector(".dialog-body").scrollTop=0;
  resizeTexts(modal);
}
modal.addEventListener("click",e=>{
  if(e.target!==modal)return;
  const r=modal.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();
});
modal.addEventListener("close",()=>{modal.innerHTML="";flush()});
function metadata(){
  const inputs=[
    ["title","论文题目","输入论文题目","text",false,"edit"],["stage","当前阶段","","select",true],
    ["owner","负责人","填写姓名","text",true],["next","下一步","例如，复核表 2 中的样本数","area"],
    ["due","截止日期","","date",true],["journal","目标期刊","填写期刊名称","text",true],
    ["published","发表日期","","date",true],["url","文章链接","https://…","text",true]
  ].map(args=>metaInput(...args)).join("");
  show("编辑论文信息",'<div class="grid">'+inputs+'</div><div class="dialog-buttons">'+btn("close","完成","btn primary")+"</div>");
}
function paperList(){
  const cards=papers.slice().sort((a,b)=>b.updated-a.updated).map(p=>{
    const text=`<strong>${esc(nameOf(p))}</strong><small>${esc(stageName(p))}　·　${new Date(p.updated).toLocaleDateString("zh-CN")}</small>`;
    return `<div class="paper-row ${active.id===p.id?"selected":""}">${btn("switch",text,"paper-item",p.id)}${active.id===p.id?icon("check"):""}${btn("delete",icon("trash"),"icon",p.id,"删除论文")}</div>`;
  }).join("");
  show("我的论文",'<div class="paper-list">'+cards+'</div><div class="dialog-buttons">'+btn("metadata",icon("edit")+"编辑当前论文","btn line")+btn("new",icon("plus")+"新建论文","btn primary")+"</div>");
}
function switchTo(p){
  flush();
  active=p;
  page=p.view||(p.stage==="published"?"s9":p.stage);
  storeActive();
  if(modal.open)modal.close();
  render();
}
function addPaper(p){
  papers.push(p);
  switchTo(p);
}
function deletePaper(id){
  const p=papers.find(p=>p.id===id);
  if(!p||!confirm("从此浏览器删除《"+nameOf(p)+"》？删除后仅可用已导出的 JSON 备份恢复。"))return;
  flush();
  try{localStorage.removeItem(key(id))}catch{toast("浏览器禁止删除本地记录。");return}
  papers=papers.filter(p=>p.id!==id);
  if(active.id===id){
    if(!papers.length)papers.push(fresh());
    switchTo(papers[0]);
  }else paperList();
}
function exportDialog(){
  const formats=[
    ["docx","W","Word 文档","可编辑的 .docx 文件"],
    ["md","M↓","Markdown","带有 Obsidian 论文进度属性"],
    ["pdf","PDF","打印 / 另存为 PDF","在打印窗口选择保存为 PDF"],
    ["json","{ }","JSON 备份","备份这篇论文的所有内容，可重新导入"]
  ];
  show("导出论文",`<p class="summary">${esc(nameOf(active))}</p>
    <div class="field"><label for="range">导出范围</label><select id="range"><option value="all">整篇论文 · 已填写的内容</option><option value="one">仅本页 · ${esc(current().heading)}</option></select></div>
    <div class="formats">${formats.map(([id,b,t,d])=>btn("download",`<b>${b}</b><span><strong>${t}</strong><small>${d}</small></span>${icon("download")}`,"format "+id,id)).join("")}</div>
    <p class="mini">Word、Markdown 和 PDF 会跳过空白项。JSON 始终包含这篇论文的全部阶段。</p>`);
}
function saveFile(blob,filename){
  const a=document.createElement("a");
  a.download=filename;
  a.href=URL.createObjectURL(blob);
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),45000);
}
function printLayout(scope){
  $("#print").innerHTML=PaperExport.printHTML(active,scope);
}
window.addEventListener("beforeprint",()=>{if(!$("#print").innerHTML)printLayout(sections)});
window.addEventListener("afterprint",()=>{$("#print").innerHTML=""});
function download(format){
  flush();
  const one=$("#range").value==="one"&&format!=="json";
  const scope=one?[current()]:sections;
  const safe=nameOf(active).replace(/[\x00-\x1f\\/:*?"<>|#^\[\]]/g,"_").replace(/[. ]+$/,"").slice(0,95)||"未命名论文";
  const filename=safe+(one?"-"+current().title:"")+"."+format;
  if(format==="pdf"){
    printLayout(scope);
    modal.close();
    const oldTitle=document.title;
    document.title=safe;
    try{window.print()}finally{document.title=oldTitle}
    return;
  }
  try{
    let blob;
    if(format==="json")blob=new Blob([JSON.stringify({app:"obsidian-paper-workbench",version:1,paper:active},null,2)],{type:"application/json"});
    if(format==="md")blob=new Blob([PaperExport.markdown(active,scope)],{type:"text/markdown;charset=utf-8"});
    if(format==="docx")blob=PaperExport.docx(active,scope);
    saveFile(blob,filename);
    modal.close();
    toast("已生成 "+filename);
  }catch{toast("导出未完成，请先保存 JSON 备份。")}
}
$("#load").addEventListener("change",async e=>{
  const file=e.target.files[0];
  if(!file)return;
  e.target.value="";
  if(file.size>16*1024*1024){toast("备份文件过大，请选择 16 MB 以内的 JSON 文件。");return}
  try{
    const data=JSON.parse((await file.text()).replace(/^\uFEFF/,""));
    if(data.app!=="obsidian-paper-workbench"||data.version!==1)throw Error();
    const p=normalize(data.paper,true);
    addPaper(p);
    toast(storageOK?"已导入为独立论文，原有记录未改变。":"已打开，浏览器空间不足，请导出备份。");
  }catch{toast("无法导入。请选择由本工作台导出的完整 JSON 文件。")}
});
function help(){
  show("使用说明",`<article class="reading">
  <h3>从一篇论文开始</h3><p>在选题卡写下题目和研究问题。点击顶部论文名称，可新建、切换或管理论文。点击「论文信息」旁的铅笔，修改期限和负责人。</p>
  <h3>按需要填写</h3><p>从侧栏进入任意阶段。示例只供参考，不会写进你的记录。勾选自查项后，在页面末尾点「标记完成」更新进度。切换页面不影响已完成的阶段。综述专题可随时使用。</p>
  <h3>如何带走或继续编辑</h3><p>点「导出」选择 Word、Markdown 或打印为 PDF。把 Markdown 放入 Obsidian 学术论文工作台的「论文记录」文件夹，它就会出现在论文进度表里。</p>
  <p>换电脑、浏览器或网站地址前，先导出每篇论文的 JSON 备份。在新环境点击「导入」，将创建一份独立记录。</p>
  <h3>使用 AI 助手</h3><p>点击上方「AI 助手」选择阶段任务，也可以从某个字段旁的 AI 按钮进入。核对材料，选用自己的 OpenRouter、DeepSeek 或本机模型。只有点击「生成建议」才把预览中的文字交给所选服务。复制提示词无需连接。</p>
  <p>请先去掉姓名、稿号与保密信息。不要向外部服务发送未经许可的材料。先核对建议再决定是否写入。断开连接会清除本页密钥，若要撤销授权请到服务商的密钥管理页。</p>
  <h3>本地保存</h3><p>稿件保存在当前浏览器的本地存储，不同账号在同一浏览器配置下可见相同的草稿。清理站点数据、使用无痕窗口或更换离线文件位置，可能导致无法找回内容。建议定期导出备份，不要在公用设备上填写保密资料。</p>
  <a href="https://github.com/han949/obsidian-paper-workbench" target="_blank" rel="noreferrer">查看开源项目和 Obsidian 模板 ↗</a></article>`);
}
function goTo(id){
  if(!sections.some(s=>s.id===id))return;
  page=id;
  active.view=id;
  edited();
  document.body.classList.remove("nav-open");
  render();
  $("#page").focus({preventScroll:true});
}
function mark(){
  if(active.done.includes(page))active.done=active.done.filter(id=>id!==page);
  else active.done.push(page);
  const pending=stages.find(s=>!active.done.includes(s.id));
  if(!pending)active.stage="published";
  else if(active.stage==="published"||active.done.includes(active.stage))active.stage=pending.id;
  edited();
  nav();
  refreshDetails();
  $("#bottom").innerHTML=bottom();
  toast(active.done.includes(page)?"已完成「"+current().title+"」":"已撤销本阶段完成标记");
}
document.addEventListener("click",e=>{
  const b=e.target.closest("[data-action]");
  if(!b)return;
  const {action:a,value:v}=b.dataset;
  switch(a){
    case "section":goTo(v);break;
    case "nav":
      document.body.classList.toggle(matchMedia("(max-width:900px)").matches?"nav-open":"collapsed");
      setTimeout(()=>resizeTexts(),150);break;
    case "add-row":changeRows(v);break;
    case "remove-row":{const [id,i]=v.split(":");changeRows(id,+i);break}
    case "assistant":PaperAssistant.open(v);break;
    case "papers":paperList();break;
    case "new":addPaper(fresh());$("#m-title")?.focus();break;
    case "metadata":metadata();break;
    case "switch":switchTo(papers.find(p=>p.id===v));break;
    case "delete":deletePaper(v);break;
    case "complete":mark();break;
    case "close":modal.close();break;
    case "help":document.body.classList.remove("nav-open");help();break;
    case "guide":case "example":{
      const demo=a==="example";
      const demoInfo=demo?'<p class="notice">虚构教学案例，仅供参考，不会改动你的记录。</p>':"";
      show((demo?"填写示例":"阶段指南")+" · "+current().title,'<article class="reading">'+demoInfo+window.PAPER_GUIDES[page][a]+'</article>',"wide");
      break;
    }
    case "export":exportDialog();break;
    case "download":download(v);break;
    case "import":$("#load").click();break;
  }
});
$("#shade").onclick=()=>document.body.classList.remove("nav-open");
document.addEventListener("keydown",e=>{if(e.key==="Escape")document.body.classList.remove("nav-open")});
restore();
render();
PaperAssistant.init({
  notice:toast,
  read:()=>({id:active.id,section:current(),title:active.title,values:active.values}),
  valid:s=>!!s&&s.id===active.id&&s.section.id===page&&s.values===active.values,
  ready:()=>!modal.open,
  flush(){flush();return storageOK},
  apply(s,id,value){
    if(!this.valid(s))return false;
    const field=document.getElementById("f-"+id);
    if(!field||field.dataset.field!==id)return false;
    field.value=value;
    updateField(field);
    requestAnimationFrame(()=>{
      field.focus({preventScroll:true});
      field.scrollIntoView({block:"center",behavior:"smooth"});
    });
    return true;
  }
});
})();
