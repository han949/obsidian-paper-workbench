// OpenRouter PKCE。只在当前标签页暂存一次授权所需的信息，密钥仅返回给调用方。
// https://openrouter.ai/docs/guides/overview/auth/oauth
(() => {
  "use strict";

  const storageKey = "paper-workbench.openrouter.pkce";
  const ttl = 10 * 60 * 1000;
  const retry = "授权已过期或与当前页面不匹配，请在原标签页重新连接。";
  const unsupported = "请在支持 Web Crypto 的 HTTPS 工作台或本机 localhost 页面连接。";

  function available() {
    const { protocol, hostname } = window.location;
    const local = protocol === "http:" && ["localhost", "127.0.0.1"].includes(hostname);
    return (protocol === "https:" || local) && window.isSecureContext !== false
      && typeof window.crypto?.getRandomValues === "function"
      && typeof window.crypto?.subtle?.digest === "function";
  }

  function base64url(bytes) {
    return btoa(String.fromCharCode(...bytes))
      .replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
  }

  function random() {
    return base64url(window.crypto.getRandomValues(new Uint8Array(32)));
  }

  function callback() {
    return window.location.origin + window.location.pathname;
  }

  async function start() {
    if (!available()) throw new Error(unsupported);
    try {
      const verifier = random();
      const state = random();
      const digest = await window.crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
      const path = callback();
      const auth = new URL("https://openrouter.ai/auth");
      auth.search = new URLSearchParams({
        callback_url: path,
        code_challenge: base64url(new Uint8Array(digest)),
        code_challenge_method: "S256",
        state,
        key_label: "学术论文工作台",
        limit: "0.01",
        expiration: "1-hour"
      }).toString();
      window.sessionStorage.setItem(storageKey, JSON.stringify({ verifier, state, time: Date.now(), path }));
      window.location.assign(auth.href);
    } catch {
      throw new Error("无法启动授权，请检查浏览器是否允许当前标签页使用会话存储和页面跳转。");
    }
  }

  async function finish() {
    const params = new URLSearchParams(window.location.search);
    if (!params.has("code") && !params.has("error") && !params.has("state")) return null;

    // 在任何网络请求前清除回调参数，并一次性取走本地凭证。
    let pending;
    try {
      window.history.replaceState(null, "", callback());
      const raw = window.sessionStorage.getItem(storageKey);
      window.sessionStorage.removeItem(storageKey);
      pending = JSON.parse(raw);
    } catch {
      throw new Error(retry);
    }
    if (!available()) throw new Error(unsupported);
    if (params.has("error")) throw new Error("未完成 OpenRouter 授权，你可以重新连接。");

    const code = params.get("code");
    const validToken = value => typeof value === "string" && /^[\w-]{43}$/.test(value);
    if (!Number.isSafeInteger(pending?.time)) throw new Error(retry);
    const age = Date.now() - pending.time;
    if (params.getAll("code").length !== 1 || params.getAll("state").length !== 1
        || !code || code.length > 2048 || /\s/.test(code)
        || !validToken(pending.verifier) || !validToken(pending.state)
        || pending.state !== params.get("state") || pending.path !== callback()
        || age < 0 || age >= ttl) {
      throw new Error(retry);
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch("https://openrouter.ai/api/v1/auth/keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        redirect: "error", credentials: "omit", cache: "no-store", referrerPolicy: "no-referrer",
        signal: controller.signal,
        body: JSON.stringify({ code, code_verifier: pending.verifier, code_challenge_method: "S256" })
      });
      if (response.ok) {
        const { key } = await response.json();
        if (typeof key === "string" && /^[\x21-\x7e]{1,512}$/.test(key)) return key;
      }
    } catch {
      // 服务端错误或网络异常可能附带敏感内容，不转发给页面或日志。
    } finally {
      clearTimeout(timer);
    }
    throw new Error("未能完成 OpenRouter 连接，请检查网络后重新授权。");
  }

  window.PaperAuth = { available, start, finish };
})();
