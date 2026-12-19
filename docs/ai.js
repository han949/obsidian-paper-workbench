// AI tools are isolated from the paper store. Each call uses the visible, editable request only.
(() => {
  "use strict";

  const providers = {
    router: {label:"OpenRouter", model:"openrouter/free", url:"https://openrouter.ai/api/v1/chat/completions"},
    deepseek: {label:"DeepSeek", model:"deepseek-flash", url:"https://api.deepseek.com/chat/completions"},
    ollama: {label:"本机 Ollama", model:"qwen2.5:7b", url:"http://127.0.0.1:11434/v1/chat/completions", local:true},
    llama: {label:"本机 llama.cpp", model:"local-model", url:"http://127.0.0.1:8080/v1/chat/completions", local:true}
  };
  const dialog=document.createElement("dialog");
  dialog.id="assistant";
  dialog.setAttribute("aria-labelledby","ai-title");
  document.body.append(dialog);
  const $=sel=>dialog.querySelector(sel);
  const opt=(label,value)=>new Option(label,value);
  const draftKey="paper-workbench.ai-return.v1";
  const mark='<svg class="ico" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" fill="none"><path d="M10 3c.9 6 2.6 8 8 9-5.4 1-7.1 3-8 9-1-6-2.6-8-8-9 5.4-1 7-3 8-9Z"/><path d="M19 2v6m-3-3h6M20 16v4m-2-2h4"/></svg>';
  let bridge, source, connection=null, work=null, task=0, waiting=false;
  const tasks=()=>PaperPrompts.tasks(source.section.id);
  const same=()=>dialog.open && bridge.valid(source);
  const ctrl=(act,text,cls="btn line")=>'<button type="button" class="'+cls+'" data-ai="'+act+'">'+text+'</button>';
  const nameOf=c=>providers[c.id].label+" · "+c.model;
  const optionIds=["router","deepseek","ollama","llama"];
  function info(s,error=false){
    const el=$("#ai-state");
    el.textContent=s;
    el.hidden=!s;
    el.classList.toggle("bad",error);
  }
  function materials(data){
    const result=[];
    if(data.title.trim())result.push({id:"title",label:"论文题目",text:data.title});
    for(const sec of [data.section,...PAPER_SECTIONS.filter(s=>s.id!==data.section.id)]){
      for(const f of sec.groups.flatMap(g=>g.fields)){
        const value=data.values[f.id];
        if(!value)continue;
        let text;
        if(f.type==="checks")text=value.map(i=>f.items[i]).join("\n");
        else if(f.type==="table")text=value.filter(r=>r.some(c=>c.trim())).map((r,i)=>
          (i+1)+". "+r.map((v,j)=>v.trim()?f.cols[j]+"："+v:"").filter(Boolean).join("、")).join("\n");
        else text=value;
        if(text.trim())result.push({id:f.id,label:sec.title+" · "+f.label,text});
      }
    }
    return result;
  }
  function addMaterial(item){
    if(!item)return;
    const e=$("#ai-material");
    const part="【"+item.label+"】\n"+item.text;
    if(!e.value.includes(part))e.value+=(e.value.trim()?"\n\n":"")+part;
    e.scrollTop=e.scrollHeight;
    preview();
  }
  function choose(index){
    if(index!==-1&&$("#ai-ask").value===$("#ai-ask").dataset.fieldHint)$("#ai-ask").value="";
    task=index;
    dialog.querySelectorAll("[data-task]").forEach(b=>b.setAttribute("aria-pressed",String(Number(b.dataset.task)===index)));
    $("#ai-task-note").textContent=tasks()[index]?.instruction||"直接写出想让 AI 帮你解决的问题。";
    preview();
  }
  function messages(){
    return PaperPrompts.messages(source.section.id,task,$("#ai-ask").value.trim(),$("#ai-material").value.trim());
  }
  function promptText(){
    return messages().map(m=>m.content).join("\n\n");
  }
  function preview(){
    $("#ai-preview").textContent=promptText();
    $("#ai-chars").textContent=$("#ai-material").value.length+" 字符";
  }
  function connectionInfo(){
    const c=connection;
    $("#ai-connected").textContent=c?nameOf(c):"尚未连接模型";
    $("#ai-config-btn").textContent=c?"切换模型":"连接模型";
    $("#ai-disconnect").hidden=!c;
    $("#ai-send").textContent=c?"生成建议":"连接后使用";
    $("#ai-policy").textContent=!c?"可以先复制提示词。连接模型后，仍需点击「生成建议」才会发送。":
      c.id==="router"?"将发送到 OpenRouter 及其选择的免费模型服务商。对方可能保留数据或用于训练，请勿发送保密材料。":
      c.id==="deepseek"?"将发送到 DeepSeek，按你的 API 账户计费。请先去掉敏感内容。":
      "只请求本机地址。请确认已启动服务，所选模型也在本地运行。";
  }
  function configure(id){
    const p=providers[id];
    if(!p)return;
    $("#ai-provider").value=id;
    $("#ai-key").value="";
    $("#ai-secret").hidden=!!p.local;
    $("#ai-local").hidden=!p.local;
    $("#ai-model").value=connection?.id===id?connection.model:p.model;
    $("#ai-signin").hidden=id!=="router"||!PaperAuth.available();
    $("#ai-connect").textContent=p.local?"使用本机模型":"使用个人密钥";
    $("#ai-provider-note").textContent=id==="router"?
      (PaperAuth.available()?"可用自己的 OpenRouter 账号登录，或填写个人 API Key。登录页预填 1 小时有效、0.01 美元上限，请核对后授权。":"离线文件可用个人 API Key。账号授权请在在线版操作。")+
      " 工作台只请求 openrouter/free，模型可能变化，额度用完时不会自动切换到付费模型。":
      id==="deepseek"?"直连 api.deepseek.com，使用 deepseek-flash。需个人 API Key，按你的账户计费。":
      "连接 "+p.url+"。请填入本机服务已加载的模型名，并仅允许可信网页来源访问。";
    $("#ai-caution").textContent=p.local?"本机模式无需密钥。连接设置在刷新或关闭页面后失效。":
      "密钥只在本页内存中使用，不写进论文或备份。刷新后需重新连接。请在可信的个人设备上使用。";
    $("#ai-key-link").href=id==="router"?"https://openrouter.ai/settings/keys":"https://platform.deepseek.com/api_keys";
    $("#ai-setup-error").textContent="";
  }
  function settings(on,id=connection?.id||"router"){
    $("#ai-config").hidden=!on;
    $("#ai-edit").hidden=on;
    if(on)configure(id);
    else {
      $("#ai-key").value="";
      connectionInfo();
    }
    $(".dialog-body").scrollTop=0;
  }
  function connect(){
    const id=$("#ai-provider").value;
    const p=providers[id];
    const key=p.local?"":$("#ai-key").value.trim();
    const model=p.local?$("#ai-model").value.trim():p.model;
    if(id==="ollama"&&/(?:-cloud|:cloud)$/i.test(model)){
      $("#ai-setup-error").textContent="请使用已下载的本机模型，不要选择云端模型。";return;
    }
    if(p.local?!model||model.length>200||/\s/.test(model):!/^\S{8,512}$/.test(key)||/[^\x21-\x7e]/.test(key)){
      $("#ai-setup-error").textContent=p.local?"请填写本机模型名。":"请填写有效的个人 API Key。";
      return;
    }
    connection={id,model,key};
    settings(false);
    info("已选择 "+nameOf(connection)+"。首次生成时验证连接。");
  }
  async function authorize(){
    const error=$("#ai-setup-error");
    if(!bridge.flush()){
      error.textContent="当前浏览器未能保存稿件。请先导出备份，或改用个人密钥连接。";
      return;
    }
    if(waiting)return;
    waiting=true;
    try{
      // Keep the user's unsent AI form through the redirect, only in this tab.
      const draft={time:Date.now(),id:source.id,section:source.section.id,task,
        request:$("#ai-ask").value,context:$("#ai-material").value,target:$("#ai-target").value};
      sessionStorage.setItem(draftKey,JSON.stringify(draft));
      await PaperAuth.start();
    }catch{
      try{sessionStorage.removeItem(draftKey)}catch{}
      waiting=false;
      error.textContent="无法跳转授权。请允许本页使用会话存储，或改用个人密钥。";
    }
  }

  async function init(api){
    bridge=api;
    const query=new URLSearchParams(location.search);
    const callback=["code","state","error"].some(k=>query.has(k));
    let draft;
    try{
      const raw=sessionStorage.getItem(draftKey);
      sessionStorage.removeItem(draftKey);
      if(callback&&raw)draft=JSON.parse(raw);
    }catch{}
    if(!callback)return;
    waiting=true;
    let error="";
    try{
      const key=await PaperAuth.finish();
      if(key)connection={id:"router",model:providers.router.model,key};
    }catch(e){error=e.message}
    finally{waiting=false}
    if(!bridge.ready())return;
    open();
    if(draft&&Number.isFinite(draft.time)&&Date.now()-draft.time<600000&&draft.id===source.id&&draft.section===source.section.id){
      $("#ai-material").value=draft.context||"";
      $("#ai-ask").value=draft.request||"";
      if([...$("#ai-target").options].some(o=>o.value===draft.target))$("#ai-target").value=draft.target;
      choose(Number.isInteger(draft.task)?draft.task:0);
    }
    info(error||"授权成功。核对材料后再点「生成建议」。",!!error);
  }
  function open(field=""){
    if(waiting){bridge.notice("正在完成授权，请稍候。");return}
    source=bridge.read();
    const list=materials(source);
    dialog.innerHTML=`
      <header class="dialog-head"><h2 id="ai-title">${mark}AI 助手<span></span></h2>
        <button type="button" class="icon" data-ai="close" aria-label="关闭 AI 助手">×</button>
      </header>
      <div class="dialog-body">
        <div id="ai-config" hidden>
          <label for="ai-provider">选择你自己的 AI 服务</label>
          <select id="ai-provider"></select>
          <p id="ai-provider-note"></p>
          <section id="ai-signin">
            ${ctrl("login","用 OpenRouter 账号登录","btn primary")}
            <small>将跳转到 OpenRouter 授权。为保留输入，助手草稿在本标签页短暂保存，返回时清除。授权不会自动发送稿件。</small>
          </section>
          <section id="ai-secret">
            <label for="ai-key">个人 API Key <a id="ai-key-link" target="_blank" rel="noreferrer">管理密钥</a></label>
            <input id="ai-key" type="password" inputmode="text" autocomplete="off" spellcheck="false" maxlength="512" placeholder="粘贴个人密钥，仅本页使用">
          </section>
          <section id="ai-local"><label for="ai-model">本机模型名</label><input type="text" id="ai-model" maxlength="200" autocomplete="off"></section>
          <small id="ai-caution"></small>
          <p id="ai-setup-error" role="alert"></p>
          <div class="ai-actions">
            ${ctrl("back","返回","btn plain")}<button type="button" class="btn primary" data-ai="connect" id="ai-connect"></button>
          </div>
        </div>
        <div id="ai-edit">
          <div class="ai-connection">
            <strong id="ai-connected"></strong>
            <button class="text-btn" id="ai-config-btn" data-ai="settings"></button>
            <button class="text-btn" id="ai-disconnect" data-ai="disconnect">断开</button>
          </div>
          <div id="ai-tasks" role="group" aria-label="选择任务"></div>
          <p id="ai-task-note"></p>
          <div class="ai-line">
            <label for="ai-material">提供给 AI 的材料</label>
            <select id="ai-add" aria-label="从论文添加材料"></select>
          </div>
          <textarea id="ai-material" rows="3" placeholder="选择已填字段，或粘贴愿意提供的段落。其余论文内容不会发送。"></textarea>
          <div class="ai-line ai-counter"><span id="ai-chars"></span><button class="text-btn" data-ai="clear">清空材料</button></div>
          <label for="ai-ask">你的要求</label>
          <textarea id="ai-ask" rows="2" placeholder="例如，先指出最可能被审稿人质疑的一点，再给出改写建议。"></textarea>
          <details><summary>查看发给模型的完整文字</summary><pre id="ai-preview"></pre></details>
          <p id="ai-policy"></p>
          <div class="ai-actions">${ctrl("copy-prompt","复制提示词")}
            <button type="button" id="ai-send" class="btn primary" data-ai="send"></button>
            <button type="button" id="ai-stop" class="btn line" data-ai="stop" hidden>停止生成</button>
          </div>
          <div id="ai-state" role="status" hidden></div>
          <div id="ai-result" hidden>
            <label for="ai-answer">AI 建议 · 可直接编辑</label>
            <textarea id="ai-answer" rows="8"></textarea>
            <small>请核对数字、引文与原始证据。未写入的建议在关闭助手后清除。</small>
            <div class="ai-line ai-target"><label for="ai-target">写入本页</label><select id="ai-target"></select></div>
            <div class="ai-actions">${ctrl("copy-answer","复制","btn plain")}${ctrl("follow","继续追问","btn plain")}${ctrl("replace","替换原文")}${ctrl("append","追加到表单","btn primary")}</div>
          </div>
        </div>
      </div>`;
    $("#ai-title span").textContent=source.section.title;
    for(const id of optionIds)$("#ai-provider").add(opt(providers[id].label,id));
    $("#ai-add").add(opt(list.length?"＋ 从论文添加":"还没有已填内容",""));
    for(const item of list)$("#ai-add").add(opt(item.label,item.id));
    $("#ai-add").disabled=!list.length;
    $("#ai-add").onchange=e=>{
      addMaterial(list.find(x=>x.id===e.target.value));
      e.target.value="";
    };
    const choices=source.section.groups.flatMap(g=>g.fields).filter(f=>f.type==="area"||f.type==="text");
    for(const f of choices)$("#ai-target").add(opt(f.label,f.id));
    if(choices.some(f=>f.id===field))$("#ai-target").value=field;
    for(const [i,t] of [...tasks(),{label:"自由提问"}].entries()){
      const b=document.createElement("button");
      b.type="button";
      b.dataset.task=String(i===3?-1:i);
      b.textContent=t.label;
      $("#ai-tasks").append(b);
    }
    connectionInfo();
    if(field)addMaterial(list.find(x=>x.id===field));
    choose(field?-1:0);
    if(field)$("#ai-ask").dataset.fieldHint=$("#ai-ask").value="请帮我改进「"+choices.find(f=>f.id===field)?.label+"」的表述，保留原意，指出还缺少哪些证据。";
    preview();
    dialog.showModal();
    $(".dialog-body").scrollTop=0;
  }
  function busy(on){
    for(const el of dialog.querySelectorAll("#ai-edit input,#ai-edit textarea,#ai-edit button,#ai-edit select")){
      if(el.id==="ai-stop")continue;
      if(on){
        el.dataset.idle=el.disabled?"0":"1";
        el.disabled=true;
      }else el.disabled=el.dataset.idle==="0";
    }
    $("#ai-stop").hidden=!on;
    $("#ai-send").hidden=on;
  }
  function feedback(code){
    if(code===401||code===403)return "授权无效、已过期，或当前模型不可用。请重新连接并核对提供方权限。";
    if(code===402||code===429)return "服务额度不足或请求过于频繁。请稍后再试，或自行切换模型。";
    if(code===400||code===413||code===422)return "模型无法处理本次输入。请缩短材料或核对模型名。";
    if(code===404)return "模型或服务地址不可用，请检查连接设置。";
    return "模型服务暂时不可用，请稍后再试。";
  }
  async function generate(){
    if(!connection){settings(true);return}
    if(work||!same())return;
    if(!$("#ai-ask").value.trim()&&(!$("#ai-material").value.trim()||task===-1)){
      info("请先填写问题，或选择预设任务并添加参考材料。",true);return;
    }
    const c=connection, p=providers[c.id];
    const request=messages();
    if(promptText().length>32000){info("本次输入超过 32,000 字符，请分段处理。",true);return}
    const controller=new AbortController();
    work=controller;
    const timer=setTimeout(()=>controller.abort("timeout"),120000);
    const headers={"Content-Type":"application/json"};
    if(!p.local)headers.Authorization="Bearer "+c.key;
    busy(true);
    info("正在向 "+p.label+" 请求建议…");
    try{
      const response=await fetch(p.url,{
        method:"POST",mode:"cors",cache:"no-store",credentials:"omit",redirect:"error",
        referrerPolicy:"no-referrer",signal:controller.signal,headers,
        body:JSON.stringify({model:c.model,messages:request,stream:false,max_tokens:1800,
          ...(c.id==="deepseek"?{thinking:{type:"disabled"}}:{})})
      });
      if(!same()||work!==controller)return;
      if(!response.ok){info(feedback(response.status),true);return}
      const data=await response.json();
      if(!same()||work!==controller||controller.signal.aborted)return;
      const result=data?.choices?.[0]?.message?.content;
      if(typeof result!=="string"||!result.trim()){
        info("本次没有收到文本。请精简要求或更换模型后重试。",true);
        return;
      }
      $("#ai-answer").value=result.trim();
      $("#ai-result").hidden=false;
      info(data.choices[0].finish_reason==="length"?"回答达到长度上限，可能未完整。":"建议已生成，尚未修改论文。");
      $("#ai-state").scrollIntoView({block:"start"});
    }catch{
      if(!same()||work!==controller)return;
      if(controller.signal.aborted)info(controller.signal.reason==="timeout"?"等待超时，请稍后重试。":"已停止等待，未写入论文。");
      else info(p.local?"未能连接本机服务。请核对地址、模型和跨域权限。":"连接失败。请检查网络、浏览器权限或更换服务。",true);
    }finally{
      clearTimeout(timer);
      if(work===controller){work=null;if(same())busy(false)}
    }
  }
  async function copy(text){
    try{await navigator.clipboard.writeText(text);info("已复制。")}
    catch{
      if(!same())return;
      const box=document.createElement("textarea");
      box.value=text;
      dialog.append(box);
      box.select();
      let ok=false;
      try{ok=document.execCommand("copy")}catch{}
      box.remove();
      info(ok?"已复制。":"浏览器未允许复制，请选中文字手动复制。",!ok);
    }
  }
  function apply(append){
    const id=$("#ai-target").value;
    const answer=$("#ai-answer").value.trim();
    if(!same())return;
    if(!answer){info("建议为空，未修改正文。",true);return}
    const f=source.section.groups.flatMap(g=>g.fields).find(f=>f.id===id);
    if(!f||!["area","text"].includes(f.type))return;
    const before=source.values[id]||"";
    if(!append&&before.trim()&&!confirm("替换「"+f.label+"」中已有的文字？点取消可以先编辑建议。"))return;
    const next=(append&&before.trim()?before+"\n\n":"")+answer;
    if(!bridge.apply(source,id,f.type==="text"?next.replace(/[\r\n]+/g," "):next)){
      info("稿件已经改变，请复制建议并重新打开助手。",true);return;
    }
    dialog.close();
    bridge.notice("已写入「"+f.label+"」。");
  }
  dialog.addEventListener("input",e=>{
    if(["ai-ask","ai-material"].includes(e.target.id))preview();
  });
  dialog.addEventListener("change",e=>{if(e.target.id==="ai-provider")configure(e.target.value)});
  dialog.addEventListener("click",e=>{
    const b=e.target.closest("button");
    if(!b)return;
    if(b.hasAttribute("data-task")){choose(+b.dataset.task);return}
    switch(b.dataset.ai){
      case "settings":settings(true);break;
      case "close":dialog.close();break;
      case "login":authorize();break;
      case "connect":connect();break;
      case "back":settings(false);break;
      case "disconnect":connection=null;connectionInfo();info("本页已断开。撤销授权请前往服务商的密钥管理页。");break;
      case "send":generate();break;
      case "stop":work?.abort("stop");break;
      case "copy-prompt":copy(promptText());break;
      case "copy-answer":copy($("#ai-answer").value);break;
      case "append":apply(true);break;
      case "replace":apply(false);break;
      case "clear":$("#ai-material").value="";preview();break;
      case "follow":
        if(!$("#ai-answer").value.trim())break;
        addMaterial({label:"上次 AI 建议，未经核实",text:$("#ai-answer").value.trim()});
        choose(-1);
        $("#ai-ask").value="";
        preview();
        $("#ai-ask").focus();
        $("#ai-ask").scrollIntoView({block:"center"});
        break;
    }
  });
  function reset(){
    work?.abort("close");
    work=null;
    source=null;
    dialog.replaceChildren();
  }
  dialog.addEventListener("close",()=>{if(!dialog.open)reset()});
  window.addEventListener("pagehide",()=>{
    connection=null;
    if(dialog.open)dialog.close();
    reset();
  });
  window.PaperAssistant={init,open,close(){if(dialog.open)dialog.close()}};
})();
