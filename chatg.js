// Chat general de la comunidad: visible en toda la página. Leer: cualquiera. Escribir: solo usuarios con perfil.
(() => {
  "use strict";
  const OWNER = "qzZ5O79UU5eiNfvikWCs6HW0JFm2";
  const tr = (k, d) => { try { const v = window.t && window.t(k); return v && v !== k ? v : d; } catch (e) { return d; } };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const $ = (id) => document.getElementById(id);
  let db = null, uid = "", msgs = {}, isOpen = false, unread = 0, ment = false, t0 = 0, lastSend = 0, ready = false;

  const css = () => {
    if ($("gc-css")) return;
    const s = document.createElement("style"); s.id = "gc-css";
    s.textContent = `
#gc-fab{position:fixed;right:14px;bottom:14px;z-index:900;height:60px;padding:0 22px 0 16px;border-radius:999px;border:2px solid var(--gold,#f2c14e);background:var(--gold,#f2c14e);color:var(--on-gold,#0b0f1a);font:800 1.05rem Montserrat,sans-serif;cursor:pointer;box-shadow:0 10px 28px rgba(0,0,0,.4);display:flex;align-items:center;gap:10px}
#gc-fab:hover{transform:translateY(-2px)}#gc-fab .gc-ic{font-size:1.6rem;line-height:1}#gc-fab .gc-lb{max-width:170px;overflow:hidden;white-space:nowrap;transition:max-width .25s,opacity .2s}
#gc-fab.mini{padding:0;width:60px;justify-content:center}#gc-fab.mini .gc-lb{max-width:0;opacity:0}#gc-fab.mini:hover{width:auto;padding:0 22px 0 16px}#gc-fab.mini:hover .gc-lb{max-width:170px;opacity:1}
.t-body #gc-fab{bottom:96px}
.gc-n{position:absolute;top:-8px;right:-4px;min-width:26px;height:26px;padding:0 6px;border-radius:999px;background:#ef4444;color:#fff;font:800 .85rem Inter,sans-serif;display:grid;place-items:center;border:2px solid var(--bg,#0b0f1a)}
.gc-n.hid{display:none}#gc-fab.new{animation:gcp 1.6s infinite}#gc-fab.ment::after{content:"@";position:absolute;left:-6px;top:-6px;width:26px;height:26px;border-radius:50%;background:#fff;color:#0b0f1a;font:900 .95rem Inter,sans-serif;display:grid;place-items:center;border:2px solid var(--gold,#f2c14e)}
@keyframes gcp{50%{box-shadow:0 0 0 12px rgba(242,193,78,.3)}}
.gc-top{position:relative;display:inline-flex;align-items:center;gap:6px;border-color:var(--gold,#f2c14e)!important}
.gc-top .gc-n{top:-9px;right:-7px}.gc-top>span:not(.gc-n){display:none}
.gc-last{margin:8px 0 0;padding:9px 12px;border-radius:12px;background:rgba(127,127,127,.14);font-size:.95rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:100%}
.gc-last b{color:var(--gold,#f2c14e)}
.chat-card .action-pill{position:relative}.chat-card .gc-n{top:-10px;right:-6px}
@media (max-width:700px){body{padding-bottom:calc(88px + env(safe-area-inset-bottom))}.arena-wrapper{padding-bottom:12px}.gc-top{display:none!important}#gc-fab{height:56px;padding:0 18px 0 14px;font-size:1rem}#gc-fab.mini{width:56px;padding:0}}
#gc{position:fixed;right:14px;bottom:90px;z-index:1000;width:min(400px,calc(100vw - 20px));height:min(580px,calc(100vh - 110px));display:none;flex-direction:column;border-radius:20px;border:2px solid var(--gold,#f2c14e);background:var(--surface,#121a2b);color:var(--text,#e8edf7);box-shadow:0 18px 50px rgba(0,0,0,.45);overflow:hidden;font-family:Inter,system-ui,sans-serif}
.t-body #gc{bottom:170px;height:min(540px,calc(100vh - 190px))}
#gc.on{display:flex}
#gc header{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;border-bottom:1px solid var(--line-soft,rgba(255,255,255,.12))}
#gc header b{font:800 1.1rem Montserrat,sans-serif}#gc header small{display:block;color:var(--muted,#9aa7c2);font-size:.8rem;font-weight:600}
#gc-x{min-width:48px;min-height:48px;border-radius:14px;border:1px solid var(--line-soft,rgba(255,255,255,.2));background:transparent;color:inherit;font-size:1.3rem;cursor:pointer}
#gc-list{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:8px}
.gc-m{max-width:88%;padding:8px 12px;border-radius:14px;background:rgba(127,127,127,.16);align-self:flex-start;overflow-wrap:anywhere}
.gc-m.me{align-self:flex-end;background:rgba(242,193,78,.18)}.gc-m.ment{border:1px solid var(--gold,#f2c14e)}
.gc-h{display:flex;align-items:center;gap:6px;font-size:.85rem;font-weight:800;color:var(--gold,#f2c14e)}.gc-h small{color:var(--muted,#9aa7c2);font-weight:600}
.gc-h .mav{width:22px;height:22px}.gc-t{font-size:1rem;line-height:1.4;margin-top:2px}
.gc-d{margin-left:auto;border:0;background:transparent;color:var(--muted,#9aa7c2);cursor:pointer;font-size:1rem;min-width:32px;min-height:32px}
.cmen{font-weight:800;color:var(--gold,#f2c14e);background:rgba(242,193,78,.15);border-radius:6px;padding:0 4px}.cmen.me{background:var(--gold,#f2c14e);color:#0b0f1a}
#gc form{display:flex;gap:8px;padding:10px;border-top:1px solid var(--line-soft,rgba(255,255,255,.12))}
#gc form input{flex:1;min-width:0;min-height:54px;padding:0 14px;border-radius:14px;border:1px solid var(--line-soft,rgba(255,255,255,.2));background:rgba(127,127,127,.12);color:inherit;font-size:1.05rem}
#gc form button,#gc-login button{min-height:54px;padding:0 20px;border-radius:14px;border:0;background:var(--gold,#f2c14e);color:#0b0f1a;font-weight:800;font-size:1.05rem;cursor:pointer}
#gc-login{padding:12px;border-top:1px solid var(--line-soft,rgba(255,255,255,.12));display:grid;gap:8px;font-size:.95rem;color:var(--muted,#9aa7c2)}
#gc-note{padding:0 12px 8px;color:#fca5a5;font-size:.85rem;min-height:0}
.gc-e{margin:auto;color:var(--muted,#9aa7c2);text-align:center}
@media (prefers-reduced-motion:reduce){#gc-fab.new{animation:none}}`;
    document.head.appendChild(s);
  };
  const P = () => window.Perfil;
  const me = () => (P() && P().has && P().has() ? P().name() : "");
  const hm = (t) => { const d = new Date(t || Date.now()); return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); };
  const mentions = (text) => { const n = me(); return !!n && new RegExp("(^|[^\\w])@" + n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![\\w])", "i").test(text); };
  const body = (text) => { const n = me(); let h = esc(text); h = h.replace(/(^|[^\w])@([A-Za-z0-9_]{3,16})/g, (m, a, w) => `${a}<span class="cmen${n && w.toLowerCase() === n.toLowerCase() ? " me" : ""}">@${w}</span>`); return h; };

  function render() {
    paintLast(); const l = $("gc-list"); if (!l) return;
    const near = l.scrollHeight - l.scrollTop - l.clientHeight < 80, n = me();
    const ids = Object.keys(msgs).sort();
    l.innerHTML = ids.length ? ids.map((id) => {
      const m = msgs[id], mine = m.uid === uid, mm = !mine && mentions(m.x), av = P() && P().avBubble ? P().avBubble(P().avByUid(m.uid), "xs") : "";
      const del = mine || uid === OWNER ? `<button type="button" class="gc-d" data-del="${esc(id)}" aria-label="Borrar">✕</button>` : "";
      return `<div class="gc-m${mine ? " me" : ""}${mm ? " ment" : ""}"><div class="gc-h">${av}<span>${esc(m.n)}</span><small>${hm(m.t)}</small>${del}</div><div class="gc-t">${body(m.x)}</div></div>`;
    }).join("") : `<p class="gc-e">${esc(tr("gcEmpty", "Aún no hay mensajes. ¡Saluda a la comunidad!"))}</p>`;
    if (near || isOpen && !l.dataset.s) { l.scrollTop = l.scrollHeight; l.dataset.s = "1"; }
    const lg = $("gc-login"), fm = $("gc-form");
    if (lg) lg.style.display = n ? "none" : "grid"; if (fm) fm.style.display = n ? "flex" : "none";
  }
  function badge() {
    document.querySelectorAll("[data-gc-open] .gc-n").forEach((c) => { c.textContent = unread > 99 ? "99+" : unread; c.classList.toggle("hid", !unread); });
    const b = $("gc-fab"); if (b) { b.classList.toggle("new", unread > 0); b.classList.toggle("ment", ment); }
  }
  // Último mensaje en la tarjeta del menú principal
  function paintLast() {
    const el = $("gc-last"); if (!el) return;
    const ids = Object.keys(msgs).sort(), m = msgs[ids[ids.length - 1]];
    el.innerHTML = m ? `💬 <b>${esc(m.n)}</b>: ${esc(String(m.x).slice(0, 90))}` : esc(tr("gcFirst", "Sé el primero en saludar 👋"));
  }
  // Botón «Chat» junto al botón de tema, en la barra de arriba (en pantallas grandes)
  function topBtn() {
    document.querySelectorAll("[data-theme-toggle]").forEach((tb) => {
      if (tb.parentNode.querySelector(".gc-top")) return;
      const k = document.createElement("button"); k.type = "button"; k.className = (tb.className || "hud-btn") + " gc-top"; k.setAttribute("data-gc-open", ""); k.title = tr("gcT", "Chat general");
      k.innerHTML = `🌍 <span>${esc(tr("gcShort", "Chat"))}</span><span class="gc-n hid">0</span>`; tb.parentNode.insertBefore(k, tb);
    });
  }
  function setOpen(v) {
    isOpen = v; const f = $("gc-fab"); if (f && v) f.classList.remove("mini"); $("gc").classList.toggle("on", v);
    if (v) { unread = 0; ment = false; badge(); const l = $("gc-list"); l.dataset.s = ""; render(); l.scrollTop = l.scrollHeight; }
  }
  function send() {
    const inp = $("gc-in"), note = $("gc-note"), x = inp.value.trim(); note.textContent = "";
    if (!x || !me() || !db) return;
    if (Date.now() - lastSend < 1500) { note.textContent = tr("gcSlow", "Vas muy rápido, espera un momento."); return; }
    lastSend = Date.now(); inp.value = "";
    db.ref("gchat").push({ uid, n: me(), x: x.slice(0, 280), t: firebase.database.ServerValue.TIMESTAMP }).catch((e) => {
      note.textContent = /permission|denied/i.test(String(e && e.message)) ? tr("gcPerm", "No se pudo enviar. Falta publicar las reglas nuevas de Firebase.") : tr("gcFail", "No se pudo enviar.");
    });
  }
  function build() {
    css();
    const fab = document.createElement("button"); fab.type = "button"; fab.id = "gc-fab"; fab.setAttribute("aria-label", tr("gcT", "Chat general"));
    fab.setAttribute("data-gc-open", ""); fab.innerHTML = `<span class="gc-ic">🌍</span><span class="gc-lb">${esc(tr("gcT", "Chat general"))}</span><span class="gc-n hid">0</span>`; document.body.appendChild(fab); topBtn();
    const box = document.createElement("section"); box.id = "gc"; box.setAttribute("aria-label", tr("gcT", "Chat general"));
    box.innerHTML = `<header><div><b>🌍 ${esc(tr("gcT", "Chat general"))}</b><small>${esc(tr("gcSub", "Toda la comunidad"))}</small></div><button type="button" id="gc-x" aria-label="${esc(tr("mnClose", "Cerrar"))}">✕</button></header><div id="gc-list"></div><p id="gc-note"></p><form id="gc-form" autocomplete="off"><input id="gc-in" maxlength="280" placeholder="${esc(tr("gcPh", "Escribe un mensaje…"))}" /><button type="submit">${esc(tr("gcSend", "Enviar"))}</button></form><div id="gc-login"><span>${esc(tr("gcLogin", "Para escribir necesitas tu perfil. Leer es libre."))}</span><button type="button" id="gc-prof">${esc(tr("gcProf", "Crear / abrir mi perfil"))}</button></div>`;
    document.body.appendChild(box);
    const sc = (e) => { const x = e && e.target; if (x && x.nodeType === 1 && x.closest("#gc")) return; const y = x && x.nodeType === 1 ? x.scrollTop : window.scrollY; fab.classList.toggle("mini", y > 160 && !isOpen); }; document.addEventListener("scroll", sc, { capture: true, passive: true }); // la página principal se desplaza dentro de su propio contenedor
    document.addEventListener("click", (e) => { if (e.target.closest("[data-gc-open]")) setOpen(!isOpen); }); $("gc-x").addEventListener("click", () => setOpen(false));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && isOpen && !document.querySelector(".pf-card, .mbox-card")) setOpen(false); });
    $("gc-form").addEventListener("submit", (e) => { e.preventDefault(); send(); });
    $("gc-prof").addEventListener("click", () => { if (P() && P().open) P().open(); });
    $("gc-list").addEventListener("click", (e) => { const d = e.target.closest("[data-del]"); if (d && db) db.ref("gchat/" + d.dataset.del).remove().catch(() => {}); });
    render();
  }
  function start() {
    if (!window.firebase || !firebase.apps || !firebase.apps.length) return;
    db = firebase.database(); build();
    firebase.auth().onAuthStateChanged((u) => {
      if (!u || ready) return; ready = true; uid = u.uid; t0 = Date.now();
      const ref = db.ref("gchat").limitToLast(80);
      ref.on("child_added", (s) => {
        msgs[s.key] = s.val(); render();
        if (Date.now() - t0 < 1500 || s.val().uid === uid) return;
        if (!isOpen) { unread++; if (mentions(s.val().x)) ment = true; badge(); }
      });
      ref.on("child_removed", (s) => { delete msgs[s.key]; render(); });
      ref.on("child_changed", (s) => { msgs[s.key] = s.val(); render(); });
      const av = () => P() && P().avLoad && P().avLoad().then(render).catch(() => {}); av(); setInterval(() => !document.hidden && av(), 120000);
      if (P() && P().ready) Promise.resolve(P().ready).then(render).catch(() => {});
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => setTimeout(start, 400)); else setTimeout(start, 400);
})();
