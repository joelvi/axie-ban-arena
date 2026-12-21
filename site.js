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
    if (/unauthorized-domain/.test(c)) return "Añade tu dominio (" + location.hostname + ") en Firebase > Authentication > Configuración > Dominios autorizados.";
    if (e && e.message === "config") return "Falta configurar Firebase en firebase-config.js.";
    return "Error de autenticación: " + ((e && (e.code || e.message)) || "desconocido");
  };

  window.authReady = new Promise((resolve, reject) => {
    try {
      if (typeof FIREBASE_CONFIG === "undefined" || FIREBASE_CONFIG.apiKey.startsWith("TU_")) throw new Error("config");
      if (!firebase.apps.length) firebase.initializeApp(FIREBASE_CONFIG);
      try { // App Check: comprueba que quien llama es esta web y no un script ajeno
        if (typeof APPCHECK_SITE_KEY !== "undefined" && APPCHECK_SITE_KEY && firebase.appCheck) {
          if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) self.FIREBASE_APPCHECK_DEBUG_TOKEN = true; // solo para pruebas en tu PC
          const P = firebase.appCheck.ReCaptchaEnterpriseProvider; // Fraud Defense (reCAPTCHA Enterprise)
          firebase.appCheck().activate(P ? new P(APPCHECK_SITE_KEY) : APPCHECK_SITE_KEY, true);
        }
      } catch (e) { console.warn("AppCheck", e); }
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

  // La bienvenida es el registro: el usuario del perfil es el nombre del sitio (menú, chat, salas).
  // En cada torneo se puede usar otro apodo. Quien solo quiere mirar puede omitirlo (no se le insiste).
  async function askName() {
    const fallback = () => { try { return localStorage.axieVisitorName || "Visitante"; } catch (e) { return "Visitante"; } };
    if (!window.Perfil) return fallback();
    try { await Perfil.ready; } catch (e) { /* sigue */ }
    if (Perfil.has()) return Perfil.name();
    let seen = false; try { seen = !!(localStorage.axieVisitorName || localStorage.axieWelcomed); } catch (e) { /* sigue */ }
    if (seen) return fallback();
    return new Promise((resolve) => {
      const ov = document.createElement("div");
      ov.className = "overlay-modal"; ov.style.zIndex = 999;
      ov.innerHTML = `<div class="modal-card" style="max-width:480px;max-height:92vh;overflow:auto;display:flex;flex-direction:column;gap:12px">
        <div id="site-lang" style="display:flex;justify-content:flex-end"></div>
        <h3 data-i18n="wTitle">🏆 Comunidad de torneos de Axie Classic</h3>
        <p style="line-height:1.55" data-i18n="wP1">¡Bienvenido! 🎮 Aquí nos reunimos para revivir la emoción de las batallas clásicas con la mejor vibra.</p>
        <p style="line-height:1.55" data-i18n="wP2">Prepara tu equipo, disfruta cada jugada y recuerda que lo más importante es pasarla bien y compartir el juego en buena compañía.</p>
        <p style="line-height:1.55;font-weight:700" data-i18n="wP3">¡Nos vemos en la arena! ⚔️😄</p>
        <p style="line-height:1.5;font-size:.92rem;color:var(--muted)" data-i18n="wHint">Tu usuario es tu nombre en el sitio. En cada torneo podrás usar otro apodo si quieres.</p>
        <button type="button" id="site-up" class="action-pill gold" data-i18n="wReg">Crear mi perfil</button>
        <button type="button" id="site-in" class="action-pill dark" data-i18n="wIn">Ya tengo perfil · Entrar</button>
        <button type="button" id="site-skip" class="linkbtn" style="align-self:center" data-i18n="wSkip">Solo quiero mirar por ahora</button></div>`;
      document.body.appendChild(ov);
      if (window.I18N) { ov.querySelector("#site-lang").appendChild(I18N.makeSelect()); I18N.apply(); }
      const why = "Tu usuario será tu nombre en el menú y en el sitio. En cada torneo podrás poner otro apodo si quieres.";
      // Al crear el perfil o entrar la página se recarga sola; si cierran la ventana, vuelven a esta bienvenida
      ov.querySelector("#site-up").onclick = () => Perfil.open({ why, mode: "up" });
      ov.querySelector("#site-in").onclick = () => Perfil.open({ why, mode: "in" });
      ov.querySelector("#site-skip").onclick = () => {
        try { localStorage.axieWelcomed = "1"; localStorage.axiePfNo = String(Date.now()); } catch (e) { /* sigue */ }
        ov.remove(); resolve(fallback());
      };
      ov.querySelector("#site-up").focus();
    });
  }

  // Datos para que el dueño sepa quién entra: navegador/aparato, de qué sitio viene y por dónde se mueve (sin IP, sin datos personales)
  function deviceInfo() {
    const u = navigator.userAgent || "";
    const br = /Edg\//.test(u) ? "Edge" : /OPR\/|Opera/.test(u) ? "Opera" : /Firefox\//.test(u) ? "Firefox" : /Chrome\//.test(u) ? "Chrome" : /Safari\//.test(u) ? "Safari" : /bot|crawl|spider|headless|curl|python|node/i.test(u) ? "Bot" : "Otro";
    const os = /Windows/.test(u) ? "Windows" : /Android/.test(u) ? "Android" : /iPhone|iPad|iPod/.test(u) ? "iOS" : /Mac OS/.test(u) ? "Mac" : /Linux/.test(u) ? "Linux" : "?";
    const mv = /Mobi|Android|iPhone|iPad/.test(u) ? "móvil" : "PC";
    const hl = navigator.webdriver ? " · automatizado" : "";
    return (br + " · " + os + " · " + mv + hl).slice(0, 40);
  }
  function refHost() { try { const h = document.referrer ? new URL(document.referrer).hostname : ""; return h === location.hostname ? "" : h.slice(0, 40); } catch (e) { return ""; } }
  let trail = [], trailRef = null, lastEv = "";
  window.vlog = function (e) { // recuerda las últimas acciones (máx. 12) en visitors/<uid>/trail
    try {
      e = String(e).replace(/[|;]/g, " ").slice(0, 28); if (!e || e === lastEv) return; lastEv = e;
      trail.push(Math.floor(Date.now() / 1000) + "|" + e); trail = trail.slice(-12);
      if (trailRef) trailRef.set(trail.join(";").slice(-460));
    } catch (er) { /* sin registro */ }
  };

  async function track(user) {
    const name = await askName();
    const adm = document.getElementById("c-admin"); if (adm && !adm.value && name !== "Visitante") adm.value = name.slice(0, 20); // el administrador viene con tu usuario (editable)
    const ref = firebase.database().ref("visitors/" + user.uid), TS = firebase.database.ServerValue.TIMESTAMP;
    const g = await geo();
    const base = { name, c: g.c, cn: g.cn, tz: Intl.DateTimeFormat().resolvedOptions().timeZone || "", p: PAGE, last: TS, ua: deviceInfo(), ref: refHost() };
    const snap = await ref.once("value");
    if (!snap.exists()) Object.assign(base, { first: TS, visits: 1, secs: 0 });
    else if (!sessionStorage.axieCounted) base.visits = firebase.database.ServerValue.increment(1);
    sessionStorage.axieCounted = "1";
    await ref.update(base);
    trailRef = ref.child("trail"); window.vlog("abre " + PAGE);
    // Latido cada 30 s con la pestaña visible: mide «en línea» y tiempo de uso
    setInterval(() => {
      if (document.visibilityState === "visible") ref.update({ last: TS, p: PAGE, secs: firebase.database.ServerValue.increment(30) });
    }, 30000);
  }
  window.authReady.then(track).catch(() => { /* sin Firebase la página sigue funcionando */ });
})();

// ---------- Tiempo máximo como visitante: 10 minutos en total ----------
// Quien no tiene perfil puede mirar 10 minutos acumulados (suma de todas sus visitas, solo con la pestaña a la vista).
// Al agotarse, no se puede seguir sin crear el perfil o entrar. Cerrar, recargar o volver a entrar no lo reinicia:
// el tiempo se guarda en el navegador (dos sitios) y en el servidor con el usuario anónimo.
(function () {
  const LIMIT = 600, K = "axieVT";
  const tr = (k, d, v) => { try { const r = window.t && window.t(k, v); return r && r !== k ? r : d; } catch (e) { return d; } };
  const rd = () => {
    let a = 0, b = 0;
    try { a = +localStorage.getItem(K) || 0; } catch (e) { /* sin almacenamiento */ }
    try { const m = document.cookie.match(/(?:^|; )axieVT=(\d+)/); b = m ? +m[1] : 0; } catch (e) { /* sin cookies */ }
    return Math.max(a, b);
  };
  const wr = (v) => {
    try { localStorage.setItem(K, String(v)); } catch (e) { /* sin almacenamiento */ }
    try { document.cookie = "axieVT=" + v + "; max-age=31536000; path=/; SameSite=Lax"; } catch (e) { /* sin cookies */ }
  };
  let used = rd(), timer = 0, gate = null, pill = null, done = false;
  const mmss = (s) => Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  const openPf = (mode) => { if (window.Perfil) Perfil.open({ why: tr("vtWhy", "Crea tu perfil o entra para seguir en la comunidad."), mode }); };

  function paint() {
    if (done) return;
    if (!pill) {
      pill = document.createElement("button"); pill.type = "button"; pill.id = "vt-pill";
      pill.style.cssText = "position:fixed;left:50%;bottom:calc(6px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:90;padding:6px 14px;border-radius:999px;border:1px solid var(--line,#888);background:var(--panel,#fff);color:var(--text,#222);font:700 .78rem/1.2 inherit;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.25);white-space:nowrap";
      pill.onclick = () => openPf("up"); document.body.appendChild(pill);
    }
    const left = Math.max(0, LIMIT - used);
    pill.textContent = tr("vtLeft", "⏳ Visitante · te quedan {m} · Crear perfil", { m: mmss(left) });
    pill.style.borderColor = left <= 60 ? "#e5484d" : "";
    pill.style.color = left <= 60 ? "#e5484d" : "";
  }
  function block() {
    if (gate || done) return;
    clearInterval(timer); wr(used);
    if (pill) { pill.remove(); pill = null; }
    gate = document.createElement("div"); gate.id = "vt-gate"; gate.className = "overlay-modal"; gate.style.cssText = "z-index:1000;background:var(--bg,#0b1020)";
    gate.innerHTML = `<div class="modal-card" style="max-width:460px;display:flex;flex-direction:column;gap:12px;text-align:center">
      <div id="vt-lang" style="display:flex;justify-content:flex-end"></div>
      <h3>${tr("vtTitle", "⏳ Terminó tu tiempo como visitante")}</h3>
      <p style="line-height:1.55">${tr("vtP", "Como visitante puedes mirar 10 minutos en total. Para seguir en la comunidad crea tu perfil (es gratis y rápido) o entra si ya tienes uno. No perderás nada.")}</p>
      <button type="button" id="vt-up" class="action-pill gold">${tr("vtUp", "Crear mi perfil")}</button>
      <button type="button" id="vt-in" class="action-pill dark">${tr("vtIn", "Ya tengo perfil · Entrar")}</button></div>`;
    document.body.appendChild(gate);
    try { if (window.I18N) gate.querySelector("#vt-lang").appendChild(I18N.makeSelect()); } catch (e) { /* sin selector */ }
    gate.querySelector("#vt-up").onclick = () => openPf("up");
    gate.querySelector("#vt-in").onclick = () => openPf("in");
    // Si alguien borra el aviso desde las herramientas del navegador, vuelve a aparecer
    new MutationObserver(() => { if (!done && gate && !document.body.contains(gate)) document.body.appendChild(gate); }).observe(document.body, { childList: true });
  }
  function free() { done = true; clearInterval(timer); if (gate) { gate.remove(); gate = null; } if (pill) { pill.remove(); pill = null; } }
  function start() {
    if (used >= LIMIT) return block();
    paint();
    timer = setInterval(() => {
      if (document.visibilityState !== "visible") return;
      used++;
      if (used % 5 === 0) used = Math.max(used, rd()), wr(used); // si hay otra pestaña contando, se toma el mayor
      if (used >= LIMIT) return block();
      paint();
    }, 1000);
    addEventListener("pagehide", () => wr(used));
    document.addEventListener("langchange", paint);
  }
  const boot = () => window.authReady.then(async (u) => {
    if (!u || !u.isAnonymous) return; // con perfil o sesión iniciada: sin límite
    try { const sv = await firebase.database().ref("visitors/" + u.uid + "/secs").once("value"); used = Math.max(used, +sv.val() || 0); } catch (e) { /* sin servidor: vale lo guardado aquí */ }
    wr(used); start();
    try { firebase.auth().onAuthStateChanged((x) => { if (x && !x.isAnonymous) free(); }); } catch (e) { /* sigue */ }
  }).catch(() => { /* sin Firebase la página sigue funcionando */ });
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", boot) : boot();
})();

// ---------- Tema claro / oscuro / otoño ----------
// Cada persona elige claro u oscuro. El administrador supremo (🎨) puede fijar un tema para todos:
// «autumn» (Bosque de otoño), «winter» (Invierno navideño), «light» o «dark». Se guarda en config/siteTheme.
(function () {
  const root = document.documentElement;
  const OWNER = "qzZ5O79UU5eiNfvikWCs6HW0JFm2";
  const SITE = ["autumn", "winter", "light", "dark"];
  const SKINS = ["autumn", "winter"]; // temas con paisaje: se apoyan en el modo claro
  const get = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const put = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) { /* sin almacenamiento */ } };
  const clean = (v) => (SITE.indexOf(v) >= 0 ? v : null);
  let forced = clean(get("axieSite")); // tema oficial del sitio (lo que ve todo el mundo)
  const reg = () => !!(window.Perfil && Perfil.has && Perfil.has()); // solo quien tiene perfil puede elegir su propio tema
  let mine = clean(get("axieMine")); // tema personal del jugador registrado (gana sobre el del sitio)
  let trial = null;                    // prueba solo para el dueño, sin guardar ("free" = sin tema fijo)
  const own = () => get("axieTheme") || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
  const apply = () => {
    const f = trial !== null ? (trial === "free" ? null : trial) : (mine && reg() ? mine : forced);
    const sk = SKINS.indexOf(f) >= 0; // con un tema de temporada, cada persona elige su versión clara u oscura
    const t = f ? (sk ? (get("axieSkinMode") === "dark" ? "dark" : "light") : f) : own();
    root.dataset.theme = t;
    if (sk) root.dataset.skin = f; else delete root.dataset.skin;
    if (f && !sk) root.dataset.forced = "1"; else delete root.dataset.forced;
    document.querySelectorAll("[data-theme-toggle]").forEach((b) => {
      b.textContent = t === "light" ? "🌙" : "☀️";
      b.title = t === "light" ? "Cambiar a modo oscuro" : "Cambiar a modo claro";
      b.setAttribute("aria-label", b.title);
    });
  };
  document.addEventListener("click", (e) => {
    if (!e.target.closest("[data-theme-toggle]")) return;
    const next = (root.dataset.theme || "dark") === "light" ? "dark" : "light";
    if (root.dataset.skin) { put("axieSkinMode", next); apply(); return; } // otoño / navidad: claro u oscuro a elección de cada jugador
    if (root.dataset.forced && !reg()) return; // el administrador fijó el tema (los registrados pueden cambiarlo)
    if (root.dataset.forced) saveMine(next); else put("axieTheme", next);
    apply();
  });
  function saveMine(v) { // guarda mi tema (en este aparato y en mi cuenta)
    mine = clean(v); put("axieMine", mine);
    try { const u = firebase.auth().currentUser; if (u) firebase.database().ref("themes/" + u.uid).set(mine).catch(() => {}); } catch (e) { /* sin conexión */ }
    apply();
  }
  function myPicker() {
    const cur = mine || "site";
    const opt = (v, t) => '<label class="chk"><input type="radio" name="myth" value="' + v + '"' + (cur === v ? " checked" : "") + '> ' + t + '</label>';
    const val = () => { const r = document.querySelector('input[name="myth"]:checked'); return r ? r.value : "site"; };
    window.modalBox({ icon: "🎨", title: "Mi tema", html: true,
      body: '<div class="mbox-form"><label>Solo lo ves tú, en todos tus aparatos</label>' + opt("dark", "🌙 Oscuro") + opt("light", "☀️ Claro") + opt("autumn", "🍂 Bosque de otoño") + opt("winter", "❄️ Invierno navideño") + opt("site", "🌐 El tema que fijó la administración") + '</div>',
      buttons: [{ label: "Cerrar", kind: "dark", value: false }, { label: "Guardar mi tema", kind: "gold", value: true, onClick: () => { const v = val(); saveMine(v === "site" ? null : v); } }] });
  }
  document.addEventListener("click", (e) => { if (e.target.closest("[data-mypick]")) myPicker(); });
  function syncMyPick() { // botón 🎨 «Mi tema» solo para registrados (el dueño usa el selector del sitio)
    const u = window.firebase && firebase.apps && firebase.apps.length ? firebase.auth().currentUser : null, want = reg() && u && u.uid !== OWNER;
    document.querySelectorAll("[data-theme-toggle]").forEach((tb) => {
      const has = tb.previousElementSibling && tb.previousElementSibling.hasAttribute("data-mypick");
      if (want && !has) { const pk = document.createElement("button"); pk.type = "button"; pk.className = tb.className; pk.setAttribute("data-mypick", ""); pk.title = "Mi tema"; pk.setAttribute("aria-label", "Mi tema"); pk.textContent = "🎨"; tb.parentNode.insertBefore(pk, tb); }
      if (!want && has) tb.previousElementSibling.remove();
    });
    apply();
  }
  setInterval(syncMyPick, 2500); setTimeout(syncMyPick, 800);
  // al entrar, traer mi tema guardado en la cuenta
  const pullMine = () => { try { firebase.auth().onAuthStateChanged((u) => { if (!u) return; firebase.database().ref("themes/" + u.uid).once("value").then((x) => { const v = clean(x.val()); if (v && v !== mine) { mine = v; put("axieMine", v); apply(); } }).catch(() => {}); }); } catch (e) { /* aún no */ } };
  setTimeout(pullMine, 1200);
  apply();

  // Tema oficial: se lee de Firebase en cuanto hay sesión (también en admin.html tras entrar con Google)
  let listening = false, watching = false;
  function watch() {
    if (watching || typeof firebase === "undefined" || !firebase.apps || !firebase.apps.length) return;
    watching = true;
    firebase.auth().onAuthStateChanged((u) => {
      if (u && !listening) {
        listening = true;
        firebase.database().ref("config/siteTheme").on("value", (s) => { forced = clean(s.val()); put("axieSite", forced); apply(); }, () => {});
      }
      document.querySelectorAll("[data-themepick]").forEach((x) => x.remove());
      if (!u || u.isAnonymous || u.uid !== OWNER) return;
      document.querySelectorAll("[data-theme-toggle]").forEach((tb) => {
        const pk = document.createElement("button"); pk.type = "button"; pk.className = tb.className; pk.setAttribute("data-themepick", "");
        pk.title = "Elegir el tema del sitio para todos"; pk.setAttribute("aria-label", pk.title); pk.textContent = "🎨";
        tb.parentNode.insertBefore(pk, tb);
      });
    });
  }
  function picker() {
    const cur = forced || "free";
    const opt = (v, t) => '<label class="chk"><input type="radio" name="sth" value="' + v + '"' + (cur === v ? " checked" : "") + '> ' + t + '</label>';
    const val = () => { const r = document.querySelector('input[name="sth"]:checked'); return r ? r.value : "free"; };
    const pr = window.modalBox({ icon: "🎨", title: "Tema del sitio", html: true,
      body: '<div class="mbox-form"><label>Lo que verán todos los visitantes</label>' +
        opt("autumn", "🍂 Bosque de otoño (cálido, con hojas que caen)") + opt("winter", "❄️ Invierno navideño (nieve, pinos y lucecitas)") + opt("light", "☀️ Claro para todos") + opt("dark", "🌙 Oscuro para todos") +
        opt("free", "🎛 Libre: cada persona elige claro u oscuro") +
        '<span class="hint">«Probar» lo ves solo tú, sin guardar. «Guardar para todos» lo cambia para todo el mundo.</span><div class="err" id="sth-err"></div></div>',
      buttons: [
        { label: "Cerrar", kind: "dark", value: false },
        { label: "👁 Probar", kind: "dark", keep: true, onClick: () => { trial = val(); apply(); } },
        { label: "Guardar para todos", kind: "gold", keep: true, onClick: (el, done) => {
          const v = val();
          firebase.database().ref("config/siteTheme").set(v === "free" ? null : v).then(() => done(true)).catch((er) => { document.getElementById("sth-err").textContent = er.message; }); } }
      ] });
    pr.then(() => { trial = null; apply(); }); // al cerrar vuelve a lo que está guardado
  }
  window.siteThemePicker = picker;
  document.addEventListener("click", (e) => { if (e.target.closest("[data-themepick]")) picker(); });
  const init = () => { apply(); watch(); setTimeout(watch, 1500); };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", init) : init();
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
