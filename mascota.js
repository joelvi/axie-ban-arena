// Mascota: un Axie elegido por su ID, fijo en la esquina inferior derecha (te acompaña al bajar por la página).
//  - Modo real: el Axie animado de verdad (Spine 2D, como en el marketplace) dibujado con el paquete oficial @axieinfinity/mixer (axie-viewer.js).
//    Necesita los "genes" del Axie: se buscan una vez con el botón 🐾 (blockchain Ronin) y se guardan junto al ID.
//  - Respaldo: la imagen oficial del Axie con respiración, vaivén y saltitos.
// Cada jugador registrado puede poner su propio Axie (mascots/<uid>). El administrador supremo también puede fijar uno
// para todos los que no tengan el suyo (config/mascot).
(function () {
  const ME = (document.currentScript && document.currentScript.src) || "";
  const BASE = ME.replace(/\?.*$/, "").replace(/[^/]*$/, "");
  const VER = (ME.match(/[?&]v=(\d+)/) || [])[1] || "1";
  const REDUCED = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  const GENES_RE = /^0x[0-9a-fA-F]{60,130}$/;
  const OWNER = "qzZ5O79UU5eiNfvikWCs6HW0JFm2";
  const URLS = (id) => [
    "https://assets.axieinfinity.com/axies/" + id + "/axie/axie-full-transparent.png",
    "https://axiecdn.axieinfinity.com/axies/" + id + "/axie/axie-full-transparent.png"
  ];
  const K_SITE = "axieMascot", K_MINE = "axieMascotMine";
  const clean = (v) => (v && /^[0-9]{1,9}$/.test(String(v.id)) ? { id: String(v.id), flip: !!v.flip, genes: typeof v.genes === "string" && GENES_RE.test(v.genes) ? v.genes : "" } : null);
  const rd = (k) => { try { return clean(JSON.parse(localStorage.getItem(k) || "null")); } catch (e) { return null; } };
  const wr = (k, v) => { try { v ? localStorage.setItem(k, JSON.stringify(v)) : localStorage.removeItem(k); } catch (e) { /* sin almacenamiento */ } };
  let site = rd(K_SITE), mine = rd(K_MINE), uid = null;
  // Tamaño que el administrador fija para todos (50–250 %, 100 = normal)
  const K_SIZE = "axieMascotSize";
  const cleanSize = (n) => { n = Number(n); return isFinite(n) && n >= 50 && n <= 250 ? Math.round(n) : 100; };
  let size = (() => { try { return cleanSize(localStorage.getItem(K_SIZE) || 100); } catch (e) { return 100; } })();
  const applySize = (n) => document.documentElement.style.setProperty("--ms", String(cleanSize(n) / 100));
  applySize(size);
  const effective = () => mine || site;
  let el = null, cur = null, token = 0, viewer = null, lastErr = "";

  // Prueba las direcciones de la imagen una por una hasta que alguna cargue
  function load(id) {
    return new Promise((resolve, reject) => {
      const list = URLS(id); let i = 0;
      const next = () => {
        if (i >= list.length) return reject(new Error("no-carga"));
        const im = new Image(); const u = list[i++];
        im.onload = () => (im.naturalWidth > 1 ? resolve(u) : next());
        im.onerror = next;
        im.src = u;
      };
      next();
    });
  }
  function destroyViewer() { if (viewer) { try { viewer.destroy(); } catch (e) { /* ya cerrado */ } viewer = null; } }
  function remove() { token++; destroyViewer(); if (el) { el.remove(); el = null; } cur = null; }

  // Carga el visor (una sola vez, solo cuando hace falta)
  let vp = null;
  function loadViewer() {
    if (window.AxieViewer) return Promise.resolve(window.AxieViewer);
    if (vp) return vp;
    vp = new Promise((res, rej) => {
      const sc = document.createElement("script"); sc.src = BASE + "axie-viewer.js?v=" + VER; sc.async = true;
      sc.onload = () => (window.AxieViewer ? res(window.AxieViewer) : rej(new Error("visor vacío")));
      sc.onerror = () => { vp = null; rej(new Error("no se pudo bajar el visor")); };
      document.head.appendChild(sc);
    });
    return vp;
  }
  // Cambia la imagen por el Axie animado de verdad. Devuelve "real" o "png" (y guarda el motivo en lastErr).
  async function upgrade(v, my) {
    try {
      const V = await loadViewer();
      if (my !== token || !el) return "png";
      const box = document.createElement("div"); box.style.cssText = "position:absolute;inset:0"; el.querySelector(".m-real").appendChild(box);
      const ctl = await V.mount(box, v.genes, { base: BASE, size: matchMedia("(hover: none) and (pointer: coarse)").matches ? 288 : 512, flip: !!v.flip, reduced: REDUCED });
      if (my !== token || !el) { ctl.destroy(); return "png"; }
      viewer = ctl; el.classList.add("real");
      return "real";
    } catch (e) {
      lastErr = (e && e.message) || String(e);
      if (el) el.querySelectorAll(".m-real *").forEach((n) => n.remove());
      return "png";
    }
  }
  // Muestra la mascota. Devuelve "real", "png" o "none".
  // Con wait=false vuelve en cuanto se ve la imagen (el Axie animado entra después); con wait=true espera al Axie animado.
  async function render(v, wait) {
    if (!v) { remove(); return "none"; }
    // Si es exactamente lo mismo que ya se muestra (o se está cargando), no se toca: así un aviso repetido no cancela la carga del Axie animado
    if (cur && el && cur.id === v.id && (cur.genes || "") === (v.genes || "") && !!cur.flip === !!v.flip) return el.classList.contains("real") ? "real" : "png";
    const my = ++token;
    let src = null; try { src = await load(v.id); } catch (e) { if (!v.genes) { if (my === token) remove(); return "none"; } }
    if (my !== token) return "none";
    destroyViewer(); if (el) { el.remove(); el = null; }
    cur = v;
    el = document.createElement("div");
    el.className = "mascot" + (v.flip ? " flip" : ""); el.setAttribute("aria-hidden", "true");
    el.innerHTML = '<div class="m-stage"><div class="m-shadow"></div>' + (src ? '<div class="m-hop"><div class="m-body"><img alt="" decoding="async"></div></div>' : "") + '<div class="m-real"></div><div class="m-hit"></div><span class="m-fx">✨</span></div>';
    if (src) el.querySelector("img").src = src;
    // Tocarla la emociona; arrastrarla la mueve de lado a lado por la parte de abajo (corre mientras la llevas)
    el.title = "Arrástrame de lado a lado (doble toque: volver a la esquina)";
    el.addEventListener("pointerdown", dragStart);
    el.addEventListener("dblclick", () => { xf = 1; wrX(1); place(); });
    el.addEventListener("animationend", (e) => { if (e.animationName === "mCheer" || e.animationName === "mFx") el.classList.remove("cheer"); });
    document.body.appendChild(el);
    place();
    if (!v.genes) return src ? "png" : "none";
    const up = () => upgrade(v, my);
    if (wait) return up().then((r) => (r === "png" && !src ? "none" : r));
    (window.requestIdleCallback ? requestIdleCallback(up, { timeout: 2500 }) : setTimeout(up, 600));
    return src ? "png" : "none";
  }

  // ---------- Posición horizontal (se guarda en este dispositivo): 0 = izquierda, 1 = derecha ----------
  const K_X = "axieMascotX";
  let xf = (() => { try { const v = parseFloat(localStorage.getItem(K_X)); return isFinite(v) ? Math.min(1, Math.max(0, v)) : 1; } catch (e) { return 1; } })();
  const wrX = (v) => { try { localStorage.setItem(K_X, String(v)); } catch (e) { /* sin almacenamiento */ } };
  const MARGIN = () => Math.min(22, Math.max(6, innerWidth * 0.02));
  function applyX() {
    if (!el) return;
    if (xf >= 0.999) { el.style.left = ""; el.style.right = ""; return; }
    const w = el.getBoundingClientRect().width, m = MARGIN();
    el.style.right = "auto"; el.style.left = Math.round(m + xf * Math.max(0, innerWidth - w - 2 * m)) + "px";
  }
  let drag = null;
  function dragStart(e) {
    if (e.button > 0 || !e.target.closest(".m-hop,.m-hit")) return;
    const r = el.getBoundingClientRect();
    drag = { id: e.pointerId, dx: e.clientX - r.left, x0: e.clientX, w: r.width, l0: r.left, moved: false, last: e.clientX, dir: 0, anchor: e.clientX, face: 0, raf: 0, left: r.left };
    try { e.target.setPointerCapture(e.pointerId); } catch (er) { /* sin captura */ }
    addEventListener("pointermove", dragMove, { passive: false }); addEventListener("pointerup", dragEnd); addEventListener("pointercancel", dragEnd);
  }
  // Se mueve con transform (la tarjeta gráfica lo hace sola, sin recalcular la página) y se dibuja una vez por cuadro
  function dragFrame() {
    if (!drag) return; drag.raf = 0;
    el.style.transform = "translate3d(" + (drag.left - drag.l0).toFixed(1) + "px,0,0)";
  }
  function dragMove(e) {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moved) {
      if (Math.abs(e.clientX - drag.x0) < 6) return;      // hasta que se mueve de verdad, cuenta como toque
      drag.moved = true; el.classList.add("drag");
      el.style.right = "auto"; el.style.left = Math.round(drag.l0) + "px";
      if (viewer) viewer.drag(true, 0);
    }
    const m = MARGIN(), span = Math.max(1, innerWidth - drag.w - 2 * m);
    drag.left = Math.min(innerWidth - drag.w - m, Math.max(m, e.clientX - drag.dx));
    xf = (drag.left - m) / span;
    // Dirección con tolerancia: el dedo tiembla unos píxeles y no debe voltear al Axie a cada rato (solo si retrocede más de 14 px)
    if (drag.dir === 0) { drag.dir = e.clientX > drag.x0 ? 1 : -1; drag.anchor = e.clientX; }
    else if (drag.dir > 0) { if (e.clientX > drag.anchor) drag.anchor = e.clientX; else if (e.clientX < drag.anchor - 14) { drag.dir = -1; drag.anchor = e.clientX; } }
    else { if (e.clientX < drag.anchor) drag.anchor = e.clientX; else if (e.clientX > drag.anchor + 14) { drag.dir = 1; drag.anchor = e.clientX; } }
    if (drag.dir && drag.dir !== drag.face) {
      drag.face = drag.dir;
      el.classList.toggle("face-r", drag.dir > 0);        // imagen: mira hacia donde va
      if (viewer) viewer.drag(true, drag.dir);
    }
    if (!drag.raf) drag.raf = requestAnimationFrame(dragFrame);
    e.preventDefault();
  }
  // El giro del salto de victoria va hacia atrás (de fábrica, hacia la derecha): se elige el lado donde hay espacio para que no se salga de la pantalla
  function cheerSide() {
    const r = el.getBoundingClientRect(), need = r.width * 1.15, right = innerWidth - r.right, left = r.left;
    const natural = cur && cur.flip ? -1 : 1, nat = natural > 0 ? right : left, other = natural > 0 ? left : right;
    return nat >= need || nat >= other ? natural : -natural;
  }
  function dragEnd(e) {
    if (!drag || e.pointerId !== drag.id) return;
    removeEventListener("pointermove", dragMove); removeEventListener("pointerup", dragEnd); removeEventListener("pointercancel", dragEnd);
    const was = drag; drag = null; if (was.raf) cancelAnimationFrame(was.raf);
    if (!el) return;
    if (was.moved) {
      el.classList.remove("drag", "face-r"); el.style.transform = ""; if (viewer) viewer.drag(false);
      xf = Math.min(1, Math.max(0, xf)); if (xf > 0.985) xf = 1; wrX(xf); applyX();
    }
    else if (e.type === "pointerup") { if (viewer) viewer.cheer(cheerSide()); el.classList.remove("cheer"); void el.offsetWidth; el.classList.add("cheer"); }
  }
  addEventListener("resize", applyX);

  // En el menú no se muestra dentro de una sala; y si hay un botón de chat flotante, se sube para no taparlo.
  function place() {
    if (!el) return;
    if (!drag) applyX();
    const home = document.querySelector(".home");
    el.style.display = home && !home.getClientRects().length ? "none" : "";
    el.style.zIndex = home ? "205" : ""; // el menú principal es una capa a pantalla completa (#lobby, 200): la mascota va encima, pero debajo de las ventanas (1000)
    // Con el chat fijo a la derecha, la mascota se pone a su izquierda para no quedar detrás
    const ch = document.getElementById("chat");
    if (!drag && el.style.left === "" && ch && ch.getClientRects().length && matchMedia("(min-width:1280px)").matches) { const l = ch.getBoundingClientRect().left; el.style.right = l < innerWidth ? Math.round(innerWidth - l + 12) + "px" : ""; }
    // botones flotantes visibles en el lado de la mascota (el del historial queda a la izquierda y no cuenta)
    let top = Infinity;
    document.querySelectorAll(".chat-fab").forEach((f) => { if (!f.getClientRects().length) return; const r = f.getBoundingClientRect(); if (r.right > innerWidth / 2 && r.top < top) top = r.top; });
    el.style.bottom = top < Infinity ? Math.max(0, innerHeight - top + 8) + "px" : "";
  }
  setInterval(() => { if (!document.hidden) place(); }, 2000);
  addEventListener("resize", place);
  const show = () => render(effective());

  // ---------- Buscar los genes del Axie por su ID (datos públicos de la blockchain Ronin) ----------
  const AXIE_CONTRACT = "0x32950db2a7164ae833121501c797d79e7b79d74c";
  const RPCS = ["https://api.roninchain.com/rpc", "https://ronin.lgns.net/rpc", "https://ronin.drpc.org"];
  const timeout = (ms) => { const c = new AbortController(); setTimeout(() => c.abort(), ms); return c.signal; };
  async function findGenes(id) {
    const data = "0x3e2156aa" + BigInt(id).toString(16).padStart(64, "0"); // axie(uint256)
    for (const url of RPCS) {
      try {
        const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, signal: timeout(7000),
          body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "eth_call", params: [{ to: AXIE_CONTRACT, data }, "latest"] }) });
        const j = await r.json(); const hex = ((j && j.result) || "").replace(/^0x/, "");
        if (hex.length < 64 * 5) continue;
        const w = (i) => hex.slice(i * 64, i * 64 + 64);   // palabras: padre, madre, nacimiento, genes[0], genes[1], ...
        const g = "0x" + w(3) + w(4);
        if (/^0x0+$/.test(g)) continue;
        return g;
      } catch (e) { /* prueba el siguiente */ }
    }
    return "";
  }

  // ---------- Botón 🐾 y ventana de elección ----------
  const isOwner = () => uid === OWNER;
  function picker() {
    const start = mine || (isOwner() ? site : null) || { id: "", flip: false, genes: "" };
    const owner = isOwner();
    const pr = window.modalBox({ icon: "🐾", title: "Mi mascota", html: true,
      body: '<div class="mbox-form"><label for="mc-id">ID de tu Axie</label><input id="mc-id" class="text-input" inputmode="numeric" maxlength="9" placeholder="Ej: 1234567" value="' + (start.id || "") + '">' +
        '<label class="chk"><input type="checkbox" id="mc-flip"' + (start.flip ? " checked" : "") + '> Que mire al otro lado</label>' +
        '<label for="mc-genes">Genes del Axie (opcional)</label><input id="mc-genes" class="text-input" placeholder="0x… (si la búsqueda automática falla)" value="">' +
        (owner ? '<label class="chk"><input type="checkbox" id="mc-site"> Guardarla como mascota del sitio (la ven todos los que no pongan la suya)</label>' +
          '<label for="mc-size">Tamaño para todos: <b id="mc-sz">' + size + '</b> %</label><input id="mc-size" type="range" min="50" max="250" step="5" value="' + size + '" style="width:100%">' : "") +
        '<div id="mc-st" class="hint" style="min-height:1.4em"></div>' +
        '<span class="hint">Pon el número (ID) de tu Axie y pulsa «Ver»: busco sus genes y lo dibujo animado en la esquina de la página. «Guardar» lo deja como tu mascota.</span><div class="err" id="mc-err"></div></div>',
      buttons: [
        { label: "Cerrar", kind: "dark", value: false },
        ...(owner ? [{ label: "📏 Guardar tamaño", kind: "dark", keep: true, onClick: saveSize }] : []),
        { label: "Quitar", kind: "dark", keep: true, onClick: (b, done) => { ref().set(null).then(() => done(true)).catch((er) => { document.getElementById("mc-err").textContent = er.message; }); } },
        { label: "👁 Ver", kind: "dark", keep: true, onClick: () => check(false) },
        { label: "Guardar", kind: "gold", keep: true, onClick: (b, done) => check(true, done) }
      ] });
    const sl = document.getElementById("mc-size");
    if (sl) sl.addEventListener("input", () => { document.getElementById("mc-sz").textContent = sl.value; applySize(sl.value); });
    async function saveSize() {
      const err = document.getElementById("mc-err"), st = document.getElementById("mc-st"); err.textContent = "";
      const n = cleanSize(sl.value);
      try { await firebase.database().ref("config/mascotSize").set(n); size = n; try { localStorage.setItem(K_SIZE, String(n)); } catch (e) { /* sin almacenamiento */ } st.textContent = "Tamaño guardado: así lo verán todos."; }
      catch (er) { err.textContent = /permission/i.test(er.message || "") ? "No se pudo guardar (permisos). Publica las reglas nuevas de Firebase." : er.message; }
    }
    const toSite = () => { const c = document.getElementById("mc-site"); return !!(c && c.checked); };
    const ref = () => firebase.database().ref(toSite() ? "config/mascot" : "mascots/" + uid);
    async function check(save, done) {
      const id = (document.getElementById("mc-id").value || "").trim(), err = document.getElementById("mc-err"), st = document.getElementById("mc-st");
      const flip = document.getElementById("mc-flip").checked, typed = (document.getElementById("mc-genes").value || "").trim();
      err.textContent = ""; st.textContent = "";
      if (!/^[0-9]{1,9}$/.test(id)) { err.textContent = "Escribe solo el número del Axie."; return; }
      if (typed && !GENES_RE.test(typed)) { err.textContent = "Los genes deben empezar con 0x y ser una cadena larga de letras y números."; return; }
      let genes = typed || (start.id === id && start.genes) || "";
      if (!genes) { st.textContent = "Buscando los genes de tu Axie…"; genes = await findGenes(id); }
      let mode;
      if (genes) {
        st.textContent = "Dibujando el Axie animado… (la primera vez tarda unos segundos)";
        mode = await render({ id, flip, genes }, true);
        if (mode !== "real") { st.textContent = ""; err.textContent = "Encontré los genes pero no pude dibujar el Axie animado (" + (lastErr || "error") + "). Se verá la imagen con animación sencilla."; genes = ""; mode = await render({ id, flip, genes: "" }); }
      } else {
        mode = await render({ id, flip, genes: "" });
        if (mode !== "none") err.textContent = "No pude traer los genes automáticamente: se verá la imagen con animación sencilla. Si los tienes, pégalos arriba para el movimiento real.";
      }
      if (mode === "none") { st.textContent = ""; err.textContent = "No pude cargar ese Axie. Revisa el ID."; return; }
      if (mode === "real") st.textContent = "¡Listo! Así se ve el Axie animado en la esquina.";
      start.id = id; start.genes = genes; start.flip = flip;
      if (!save) return;
      try {
        const val = genes ? { id, flip, genes } : { id, flip };
        await ref().set(val);
        if (toSite()) { site = clean(val); wr(K_SITE, site); } else { mine = clean(val); wr(K_MINE, mine); }
        done(true);
      } catch (er) { err.textContent = /permission/i.test(er.message || "") ? "No se pudo guardar (permisos). Avisa al administrador: pueden faltar por publicar las reglas nuevas de Firebase." : er.message; }
    }
    pr.then(() => { applySize(size); show(); }); // al cerrar vuelve a lo guardado
  }
  document.addEventListener("click", (e) => { if (e.target.closest("[data-mascotpick]")) picker(); });

  // ---------- Firebase: la del sitio, la mía y el botón 🐾 ----------
  let watching = false, offMine = null, siteOn = false, sizeOn = false;
  function watch() {
    if (watching || typeof firebase === "undefined" || !firebase.apps || !firebase.apps.length) return false;
    watching = true;
    firebase.auth().onAuthStateChanged(async (u) => {
      const db = firebase.database();
      if (u && !siteOn) {
        siteOn = true;
        db.ref("config/mascot").on("value", (s) => { site = clean(s.val()); wr(K_SITE, site); show(); }, () => {});
      }
      if (u && !sizeOn) {
        sizeOn = true;
        db.ref("config/mascotSize").on("value", (s) => { size = cleanSize(s.val() == null ? 100 : s.val()); try { localStorage.setItem(K_SIZE, String(size)); } catch (e) { /* sin almacenamiento */ } applySize(size); }, () => {});
      }
      if (offMine) { offMine(); offMine = null; }
      document.querySelectorAll("[data-mascotpick]").forEach((x) => x.remove());
      uid = u && !u.isAnonymous ? u.uid : null;
      if (!uid) { if (mine) { mine = null; wr(K_MINE, null); show(); } return; }
      // Solo los jugadores registrados (con perfil) y el administrador supremo pueden tener la suya
      let ok = uid === OWNER;
      if (!ok) { try { ok = (await db.ref("profiles/" + uid).once("value")).exists(); } catch (e) { ok = false; } }
      if (!ok || !uid) return;
      const r = db.ref("mascots/" + uid), fn = r.on("value", (s) => { mine = clean(s.val()); wr(K_MINE, mine); show(); }, () => {});
      offMine = () => r.off("value", fn);
      document.querySelectorAll(".home-actions [data-theme-toggle]").forEach((tb) => {
        const b = document.createElement("button"); b.type = "button"; b.className = tb.className; b.setAttribute("data-mascotpick", "");
        b.title = "Poner mi Axie como mascota"; b.setAttribute("aria-label", b.title); b.textContent = "🐾";
        tb.parentNode.insertBefore(b, tb);
      });
    });
    return true;
  }
  const init = () => { show(); let n = 0; const t = setInterval(() => { if (watch() || ++n > 20) clearInterval(t); }, 500); };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", init) : init();
})();
