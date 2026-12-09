// Compartido por todas las páginas: Firebase Auth (anónimo), nombre del visitante y registro de uso.
(function () {
  const PAGE = /admin/.test(location.pathname) ? "admin" : /torneo/.test(location.pathname) ? "torneo" : "arena";

  // Ventana modal reutilizable (reemplaza a confirm/alert del navegador)
  window.modalBox = ({ icon = "❓", title = "", body = "", html = false, danger = false, wide = false, buttons = [{ label: "Aceptar", kind: "gold", value: true }] }) => new Promise((resolve) => {
    const ov = document.createElement("div");
    ov.className = "overlay-modal mbox" + (danger ? " danger" : "") + (wide ? " wide" : ""); ov.style.zIndex = 1000;
    ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true");
    ov.innerHTML = '<div class="mbox-card"><div class="mbox-ico"></div><h3></h3><div class="mbox-body"></div><div class="mbox-btns"></div></div>';
    ov.querySelector(".mbox-ico").textContent = icon;
    ov.querySelector("h3").textContent = title;
    const b = ov.querySelector(".mbox-body"); if (html) b.innerHTML = body; else b.textContent = body;
    const done = (v) => { document.removeEventListener("keydown", onKey); ov.remove(); resolve(v); };
    const onKey = (e) => { if (e.key === "Escape") done(false); };
    document.addEventListener("keydown", onKey);
    buttons.forEach((btn) => {
      const el = document.createElement("button");
      el.type = "button"; el.className = "action-pill " + (btn.kind || "gold"); el.textContent = btn.label;
      el.onclick = () => (btn.keep ? btn.onClick && btn.onClick(el, done) : done(btn.value));
      ov.querySelector(".mbox-btns").appendChild(el);
    });
    document.body.appendChild(ov);
    ov.querySelector("button").focus();
  });
  window.confirmBox = (o) => window.modalBox({
    icon: o.icon || "⚠️", title: o.title, body: o.body || "", html: !!o.html, danger: !!o.danger,
    buttons: [{ label: o.cancelLabel || "Volver", kind: "dark", value: false }, { label: o.okLabel || "Confirmar", kind: o.danger ? "danger" : "gold", value: true }]
  });

  window.authMsg = (e) => {
    const c = (e && e.code) || "";
    if (/configuration-not-found/.test(c)) return "Authentication no está iniciado: en Firebase abre Authentication, pulsa «Comenzar» y activa el método Anónimo.";
    if (/operation-not-allowed|admin-restricted/.test(c)) return "Activa el método «Anónimo» en Firebase > Authentication > Método de acceso.";
    if (/unauthorized-domain/.test(c)) return "Añade tu dominio (joelvi.github.io) en Firebase > Authentication > Configuración > Dominios autorizados.";
    if (e && e.message === "config") return "Falta configurar Firebase en firebase-config.js.";
    return "Error de autenticación: " + ((e && (e.code || e.message)) || "desconocido");
  };

  window.authReady = new Promise((resolve, reject) => {
    try {
      if (typeof FIREBASE_CONFIG === "undefined" || FIREBASE_CONFIG.apiKey.startsWith("TU_")) throw new Error("config");
      if (!firebase.apps.length) firebase.initializeApp(FIREBASE_CONFIG);
      if (PAGE === "admin") return; // el panel del dueño gestiona su propio inicio de sesión (Google)
      const auth = firebase.auth();
      auth.onAuthStateChanged((u) => { if (u) resolve(u); else auth.signInAnonymously().catch(reject); });
    } catch (e) { reject(e); }
  });
  if (PAGE === "admin") return;

  async function geo() {
    try { const g = sessionStorage.axieGeo; if (g) return JSON.parse(g); } catch (e) { /* sigue */ }
    try {
      const ctl = new AbortController(); setTimeout(() => ctl.abort(), 4000);
      const j = await (await fetch("https://get.geojs.io/v1/ip/country.json", { signal: ctl.signal })).json();
      const g = { c: String(j.country || "").slice(0, 2), cn: String(j.name || "").slice(0, 60) }; // solo país; la IP no se guarda
      sessionStorage.axieGeo = JSON.stringify(g);
      return g;
    } catch (e) { return { c: "", cn: "" }; }
  }

  function askName() {
    return new Promise((resolve) => {
      const saved = localStorage.axieVisitorName;
      if (saved) return resolve(saved);
      const ov = document.createElement("div");
      ov.className = "overlay-modal"; ov.style.zIndex = 999;
      ov.innerHTML = `<div class="modal-card" style="max-width:480px;max-height:92vh;overflow:auto;display:flex;flex-direction:column;gap:12px">
        <div id="site-lang" style="display:flex;justify-content:flex-end"></div>
        <h3 data-i18n="wTitle">🏆 Comunidad de torneos de Axie Classic</h3>
        <p style="line-height:1.55" data-i18n="wP1">¡Bienvenido! 🎮 Aquí nos reunimos para revivir la emoción de las batallas clásicas con la mejor vibra.</p>
        <p style="line-height:1.55" data-i18n="wP2">Prepara tu equipo, disfruta cada jugada y recuerda que lo más importante es pasarla bien y compartir el juego en buena compañía.</p>
        <p style="line-height:1.55;font-weight:700" data-i18n="wP3">¡Nos vemos en la arena! ⚔️😄</p>
        <label for="site-name" style="font-weight:700;margin-top:4px" data-i18n="wNick">Para empezar, ¿cuál es tu nick?</label>
        <input id="site-name" class="text-input" maxlength="20" autocomplete="nickname" placeholder="Tu nick (máx. 20 caracteres)" data-i18n-ph="wNickPh" />
        <button type="button" id="site-ok" class="action-pill gold" data-i18n="wGo">Entrar a la arena</button></div>`;
      document.body.appendChild(ov);
      if (window.I18N) { ov.querySelector("#site-lang").appendChild(I18N.makeSelect()); I18N.apply(); }
      const inp = ov.querySelector("#site-name"), go = () => {
        const n = inp.value.trim().slice(0, 20);
        if (n.length < 2) { inp.focus(); return; }
        localStorage.axieVisitorName = n; ov.remove(); resolve(n);
      };
      ov.querySelector("#site-ok").onclick = go;
      inp.addEventListener("keydown", (e) => { if (e.key === "Enter") go(); });
      inp.focus();
    });
  }

  async function track(user) {
    const name = await askName();
    ["lobby-name", "c-admin"].forEach((id) => { const el = document.getElementById(id); if (el && !el.value) el.value = name; });
    const ref = firebase.database().ref("visitors/" + user.uid), TS = firebase.database.ServerValue.TIMESTAMP;
    const g = await geo();
    const base = { name, c: g.c, cn: g.cn, tz: Intl.DateTimeFormat().resolvedOptions().timeZone || "", p: PAGE, last: TS };
    const snap = await ref.once("value");
    if (!snap.exists()) Object.assign(base, { first: TS, visits: 1, secs: 0 });
    else if (!sessionStorage.axieCounted) base.visits = firebase.database.ServerValue.increment(1);
    sessionStorage.axieCounted = "1";
    await ref.update(base);
    // Latido cada 30 s con la pestaña visible: mide «en línea» y tiempo de uso
    setInterval(() => {
      if (document.visibilityState === "visible") ref.update({ last: TS, p: PAGE, secs: firebase.database.ServerValue.increment(30) });
    }, 30000);
  }
  window.authReady.then(track).catch(() => { /* sin Firebase la página sigue funcionando */ });
})();

// ---------- Tema claro / oscuro ----------
(function () {
  const root = document.documentElement;
  const apply = (t) => {
    root.dataset.theme = t;
    document.querySelectorAll("[data-theme-toggle]").forEach((b) => {
      b.textContent = t === "light" ? "🌙" : "☀️";
      b.title = t === "light" ? "Cambiar a modo oscuro" : "Cambiar a modo claro";
      b.setAttribute("aria-label", b.title);
    });
  };
  document.addEventListener("click", (e) => {
    if (!e.target.closest("[data-theme-toggle]")) return;
    const t = (root.dataset.theme || "dark") === "light" ? "dark" : "light";
    try { localStorage.axieTheme = t; } catch (err) { /* sin almacenamiento */ }
    apply(t);
  });
  apply(root.dataset.theme || "dark");
})();

// ---------- Código de administrador (permite crear torneos) ----------
window.Org = (() => {
  const clean = (c) => String(c || "").replace(/\s+/g, "").toUpperCase();
  async function sha(s) {
    const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
    return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
  }
  const dbr = (p) => firebase.database().ref(p);
  // Devuelve { h, name } si este navegador tiene un acceso de administrador vigente
  async function current() {
    const u = await window.authReady;
    const h = (await dbr("orgmembers/" + u.uid + "/h").once("value")).val();
    if (!h) return null;
    const o = (await dbr("orgs/" + h).once("value")).val();
    return o ? { h, name: o.name } : null;
  }
  async function enter(code) {
    const c = clean(code);
    if (c.length < 6) return { ok: false, err: "Escribe el código de administrador completo." };
    try {
      const u = await window.authReady, h = await sha("org:" + c);
      const o = (await dbr("orgs/" + h).once("value")).val();
      if (!o) return { ok: false, err: "Ese código de administrador no existe o fue retirado." };
      await dbr("orgmembers/" + u.uid).set({ h });
      return { ok: true, name: o.name };
    } catch (e) { return { ok: false, err: "No se pudo comprobar el código: " + e.message }; }
  }
  async function leave() { const u = await window.authReady; await dbr("orgmembers/" + u.uid).remove().catch(() => {}); }
  return { current, enter, leave, sha };
})();
