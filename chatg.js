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
#gc-fab{position:fixed;right:14px;bottom:14px;z-index:900;width:64px;height:64px;border-radius:50%;border:2px solid var(--gold,#f2c14e);background:var(--surface,#121a2b);color:var(--text,#e8edf7);font-size:1.8rem;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.35);display:grid;place-items:center}
.t-body #gc-fab{bottom:96px}
#gc-fab .gc-n{position:absolute;top:-6px;right:-6px;min-width:26px;height:26px;padding:0 6px;border-radius:999px;background:#ef4444;color:#fff;font:800 .85rem Inter,sans-serif;display:grid;place-items:center;border:2px solid var(--bg,#0b0f1a)}
#gc-fab .gc-n.hid{display:none}#gc-fab.ment{animation:gcp 1.2s infinite}#gc-fab.ment::after{content:"@";position:absolute;left:-6px;top:-6px;width:26px;height:26px;border-radius:50%;background:var(--gold,#f2c14e);color:#0b0f1a;font:900 .95rem Inter,sans-serif;display:grid;place-items:center}
@keyframes gcp{50%{box-shadow:0 0 0 10px rgba(242,193,78,.25)}}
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
@media (prefers-reduced-motion:reduce){#gc-fab.ment{animation:none}}`;
    document.head.appendChild(s);
  };
  const P = () => window.Perfil;
  const me = () => (P() && P().has && P().has() ? P().name() : "");
  const hm = (t) => { const d = new Date(t || Date.now()); return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); };
  const mentions = (text) => { const n = me(); return !!n && new RegExp("(^|[^\\w])@" + n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![\\w])", "i").test(text); };
  const body = (text) => { const n = me(); let h = esc(text); h = h.replace(/(^|[^\w])@([A-Za-z0-9_]{3,16})/g, (m, a, w) => `${a}<span class="cmen${n && w.toLowerCase() === n.toLowerCase() ? " me" : ""}">@${w}</span>`); return h; };

  function render() {
    const l = $("gc-list"); if (!l) return;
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
  function badge() { const b = $("gc-fab"); if (!b) return; const c = b.querySelector(".gc-n"); c.textContent = unread > 99 ? "99+" : unread; c.classList.toggle("hid", !unread); b.classList.toggle("ment", ment); }
  function setOpen(v) {
    isOpen = v; $("gc").classList.toggle("on", v);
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
    fab.innerHTML = '🌐<span class="gc-n hid">0</span>'; document.body.appendChild(fab);
    const box = document.createElement("section"); box.id = "gc"; box.setAttribute("aria-label", tr("gcT", "Chat general"));
    box.innerHTML = `<header><div><b>🌐 ${esc(tr("gcT", "Chat general"))}</b><small>${esc(tr("gcSub", "Toda la comunidad"))}</small></div><button type="button" id="gc-x" aria-label="${esc(tr("mnClose", "Cerrar"))}">✕</button></header><div id="gc-list"></div><p id="gc-note"></p><form id="gc-form" autocomplete="off"><input id="gc-in" maxlength="280" placeholder="${esc(tr("gcPh", "Escribe un mensaje…"))}" /><button type="submit">${esc(tr("gcSend", "Enviar"))}</button></form><div id="gc-login"><span>${esc(tr("gcLogin", "Para escribir necesitas tu perfil. Leer es libre."))}</span><button type="button" id="gc-prof">${esc(tr("gcProf", "Crear / abrir mi perfil"))}</button></div>`;
    document.body.appendChild(box);
    fab.addEventListener("click", () => setOpen(!isOpen)); $("gc-x").addEventListener("click", () => setOpen(false));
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
