// 通过 Node 的隔离环境模拟登录。测试不需要账号、密钥或网络。
const test = require("node:test");
const assert = require("node:assert/strict");
const {readFileSync} = require("node:fs");
const {join} = require("node:path");
const {webcrypto} = require("node:crypto");
const vm = require("node:vm");

function page() {
  const store = new Map();
  const path = "/demo/";
  const origin = "https://example.org";
  const events = [];
  const w = {
    isSecureContext:true, crypto:webcrypto,
    location:{pathname:path, origin, protocol:"https:", search:"", assign(v){ events.push(new URL(v)); }},
    history:{replaceState(_state, _title, url){ assert.equal(url,origin+path); w.location.search=""; }},
    sessionStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},
    fetch:async(url,init)=>{
      events.push({url,init});
      assert.equal(w.location.search,"");
      assert.equal(init.redirect,"error");
      assert.equal(init.credentials,"omit");
      return {ok:true,json:async()=>({key:"fake-test-value"})};
    },
    URL,URLSearchParams,TextEncoder,AbortController,btoa,setTimeout,clearTimeout
  };
  w.window=w;
  for(const file of ["fields.js","ai-prompts.js","ai-auth.js"]){
    vm.runInNewContext(readFileSync(join(__dirname,"../docs",file),"utf8"),w);
  }
  return {w,events,store};
}

test("每个阶段提供独立任务，不自动追加上一轮材料",()=>{
  const {w}=page();
  for (const section of w.PAPER_SECTIONS) {
    const presets=w.PaperPrompts.tasks(section.id);
    assert.equal(presets.length,3);
    for (const [i,preset] of presets.entries()) {
      const messages=w.PaperPrompts.messages(section.id,i,"示例要求","示例材料");
      assert.equal(messages[0].role,"system");
      const body=JSON.parse(messages[1].content);
      assert.equal(body["所选任务"],preset.instruction);
      assert.equal(body["参考材料"],"示例材料");
      assert.ok(!JSON.stringify(w.PaperPrompts.messages(section.id,-1,"单独提问")).includes("示例材料"));
    }
  }
});

test("回到正确的站点路径，凭据仅交换一次",async()=>{
  const {w,events,store}=page();
  const api=w.PaperAuth;
  assert.equal(await api.finish(),null);
  await api.start();
  const args=events[0].searchParams;
  assert.equal(args.get("callback_url"),"https://example.org/demo/");
  assert.equal(args.get("code_challenge_method"),"S256");
  assert.ok(!args.has("code_verifier"));
  const response="?code=demo&state="+args.get("state");
  w.location.search=response;
  assert.equal(await api.finish(),"fake-test-value");
  assert.equal(events[1].url,"https://openrouter.ai/api/v1/auth/keys");
  assert.equal(store.size,0);
  w.location.search=response;
  await assert.rejects(api.finish());
  assert.equal(events.length,2);
});

test("无效回调不兑换凭据，离线文件不启动账号跳转",async()=>{
  const {w,events}=page();
  await w.PaperAuth.start();
  w.location.search="?code=demo&state=wrong";
  await assert.rejects(w.PaperAuth.finish());
  assert.equal(events.length,1);
  w.location.protocol="file:";
  assert.equal(w.PaperAuth.available(),false);
});
