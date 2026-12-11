// Mascota del menú principal: un Axie elegido por su ID.
//  - Modo real: el Axie animado de verdad (Spine 2D, como en el marketplace) dibujado con el paquete oficial @axieinfinity/mixer (axie-viewer.js).
//    Necesita los "genes" del Axie; el administrador los busca una vez con el botón 🐾 y se guardan en config/mascot para todos.
//  - Respaldo: la imagen oficial del Axie con una animación sencilla (respira, se mece, juega con una pelota).
(function () {
  const ME = document.currentScript && document.currentScript.src || "";
  const BASE = ME.replace(/[^\/]*$/, "").replace(/\?.*$/, "");
  const VER = (ME.match(/[?&]v=(\d+)/) || [])[1] || "1";
  const REDUCED = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  const GENES_RE = /^0x[0-9a-fA-F]{60,130}$/;
  const OWNER = "qzZ5O79UU5eiNfvikWCs6HW0JFm2";
  const URLS = (id) => [
    "https://assets.axieinfinity.com/axies/" + id + "/axie/axie-full-transparent.png",
    "https://axiecdn.axieinfinity.com/axies/" + id + "/axie/axie-full-transparent.png"
  ];
  const KEY = "axieMascot";
  const BALL = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="var(--b1)"/><path d="M20 2a18 18 0 0 1 0 36z" fill="var(--b2)" opacity=".9"/><path d="M3 15c9 4 25 4 34 0M3 26c9-4 25-4 34 0" stroke="#fff" stroke-width="2.4" fill="none" opacity=".75"/><ellipse cx="13" cy="11" rx="4.5" ry="2.6" fill="#fff" opacity=".55" transform="rotate(-35 13 11)"/><circle cx="20" cy="20" r="18" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="1.5"/></svg>';
  const get = () => { try { return clean(JSON.parse(localStorage.getItem(KEY) || "null")); } catch (e) { return null; } };
  const clean = (v) => (v && /^[0-9]{1,9}$/.test(String(v.id)) ? { id: String(v.id), flip: !!v.flip, genes: typeof v.genes === "string" && GENES_RE.test(v.genes) ? v.genes : "" } : null);
  const put = (v) => { try { v ? localStorage.setItem(KEY, JSON.stringify(v)) : localStorage.removeItem(KEY); } catch (e) { /* sin almacenamiento */ } };
  let el = null, cur = null, token = 0, viewer = null;

  // Prueba las direcciones una por una hasta que alguna cargue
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
  function remove() { token++; if (viewer) { try { viewer.destroy(); } catch (e) { /* ya cerrado */ } viewer = null; } if (el) { el.remove(); el = null; } cur = null; }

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
  let lastErr = "";
  async function upgrade(v, my) {
    try {
      const V = await loadViewer();
      if (my !== token || !el) return "png";
      const slot = el.querySelector(".m-real");
      const box = document.createElement("div"); box.style.cssText = "position:absolute;inset:0"; slot.appendChild(box);
      const ctl = await V.mount(box, v.genes, { base: BASE, size: 320, flip: !!v.flip, reduced: REDUCED });
      if (my !== token || !el) { ctl.destroy(); return "png"; }
      viewer = ctl; el.classList.add("real");
      return "real";
    } catch (e) {
      lastErr = (e && e.message) || String(e);
      if (el) el.querySelectorAll(".m-real *").forEach((n) => n.remove());
      return "png";
    }
  }
  // Muestra la mascota. Devuelve "real", "png" o "none". Con wait=false vuelve en cuanto se ve la imagen (el Axie animado entra después).
  async function render(v, wait) {
    const my = ++token;
    if (!v) { remove(); token = my; return "none"; }
    const host = document.querySelector(".home");
    if (!host) return "none";
    if (cur && el && cur.id === v.id && (cur.genes || "") === (v.genes || "")) {
      el.classList.toggle("flip", !!v.flip);
      if (!!cur.flip !== !!v.flip && viewer) { cur = v; remove(); return render(v, wait); }
      cur = v; return el.classList.contains("real") ? "real" : "png";
    }
    let src = null; try { src = await load(v.id); } catch (e) { if (!v.genes) { if (my === token) remove(); return "none"; } }
    if (my !== token) return "none";
    if (viewer) { try { viewer.destroy(); } catch (e) { /* ya cerrado */ } viewer = null; }
    if (el) { el.remove(); el = null; }
    cur = v;
    el = document.createElement("div");
    el.className = "mascot" + (v.flip ? " flip" : ""); el.setAttribute("aria-hidden", "true");
    el.innerHTML = '<div class="m-stage"><div class="m-shadow"></div>' + (src ? '<div class="m-hop"><div class="m-body"><img alt="" decoding="async"></div></div><div class="m-bshadow"></div><div class="m-ball">' + BALL + '</div>' : "") + '<div class="m-real"></div><span class="m-fx">✨</span></div>';
    if (src) el.querySelector("img").src = src;
    // Al tocarla, se emociona
    el.addEventListener("click", () => {
      if (viewer) viewer.cheer();
      el.classList.remove("cheer"); void el.offsetWidth; el.classList.add("cheer");
    });
    el.addEventListener("animationend", (e) => { if (e.animationName === "mCheer" || e.animationName === "mFx") el.classList.remove("cheer"); });
    const hero = host.querySelector(".home-hero");
    hero ? hero.insertAdjacentElement("afterend", el) : host.appendChild(el);
    layout();
    if (window.ResizeObserver && !ro) { ro = new ResizeObserver(layout); ro.observe(host); if (hero) ro.observe(hero); }
    if (!v.genes) return src ? "png" : "none";
    const up = () => upgrade(v, my);
    if (wait) return up().then((r) => (r === "png" && !src ? "none" : r));
    (window.requestIdleCallback ? requestIdleCallback(up, { timeout: 2500 }) : setTimeout(up, 600));
    return src ? "png" : "none";
  }
  // Pantallas anchas: la mascota se para justo encima de la primera tarjeta, entre la cabecera y las tarjetas, sin tapar nada.
  // Si no cabe (menos de 110 px libres) o la pantalla es angosta, queda en su propia fila.
  let ro = null;
  function layout() {
    if (!el) return;
    const host = el.parentNode, grid = host && host.querySelector(".home-grid"), top = host && host.querySelector(".home-top");
    if (!grid || !top || innerWidth < 900) { el.classList.remove("abs"); el.style.top = el.style.width = el.style.height = ""; return; }
    const floor = top.offsetTop + top.offsetHeight + 6, free = grid.offsetTop - 4 - floor, h = Math.min(190, free);
    if (h < 110) { el.classList.remove("abs"); el.style.top = el.style.width = el.style.height = ""; return; }
    el.classList.add("abs"); el.style.width = el.style.height = h + "px"; el.style.top = grid.offsetTop - 4 - h + "px";
  }
  addEventListener("resize", layout);

  // ---------- Buscar los genes del Axie por su ID (los datos públicos de la blockchain Ronin) ----------
  const AXIE_CONTRACT = "0x32950db2a7164ae833121501c797d79e7b79d74c";
  const RPCS = ["https://api.roninchain.com/rpc", "https://ronin.lgns.net/rpc", "https://ronin.drpc.org"];
  const timeout = (ms) => { const c = new AbortController(); setTimeout(() => c.abort(), ms); return c.signal; };
  async function genesFromChain(id) {
    const data = "0x3e2156aa" + BigInt(id).toString(16).padStart(64, "0"); // axie(uint256)
    for (const url of RPCS) {
      try {
        const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, signal: timeout(7000),
          body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "eth_call", params: [{ to: AXIE_CONTRACT, data }, "latest"] }) });
        const j = await r.json(); const hex = (j && j.result || "").replace(/^0x/, "");
        if (hex.length < 64 * 5) continue;
        const w = (i) => hex.slice(i * 64, i * 64 + 64);   // palabras: padre, madre, nacimiento, genes[0], genes[1], ...
        const g = "0x" + w(3) + w(4);
        if (/^0x0+$/.test(g)) continue;
        return g;
      } catch (e) { /* prueba el siguiente */ }
    }
    return "";
  }
  async function findGenes(id) { return genesFromChain(id); }

  // ---------- Botón 🐾 y ventana del administrador supremo ----------
  function picker() {
    const c = cur || get() || { id: "", flip: false, genes: "" };
    const pr = window.modalBox({ icon: "🐾", title: "Mascota del menú", html: true,
      body: '<div class="mbox-form"><label for="mc-id">ID de tu Axie</label><input id="mc-id" class="text-input" inputmode="numeric" maxlength="9" placeholder="Ej: 1234567" value="' + (c.id || "") + '">' +
        '<label class="chk"><input type="checkbox" id="mc-flip"' + (c.flip ? " checked" : "") + '> Que mire al otro lado</label>' +
        '<label for="mc-genes">Genes del Axie (opcional)</label><input id="mc-genes" class="text-input" placeholder="0x… (si la búsqueda automática falla)" value="">' +
        '<div id="mc-st" class="hint" style="min-height:1.4em"></div>' +
        '<span class="hint">Al pulsar «Ver» busco los genes del Axie con su ID y lo dibujo animado en el menú, detrás de esta ventana. «Guardar para todos» lo pone en el menú de todos.</span><div class="err" id="mc-err"></div></div>',
      buttons: [
        { label: "Cerrar", kind: "dark", value: false },
        { label: "Quitar", kind: "dark", keep: true, onClick: (b, done) => { firebase.database().ref("config/mascot").set(null).then(() => done(true)).catch((er) => { document.getElementById("mc-err").textContent = er.message; }); } },
        { label: "👁 Ver", kind: "dark", keep: true, onClick: () => check(false) },
        { label: "Guardar para todos", kind: "gold", keep: true, onClick: (b, done) => check(true, done) }
      ] });
    async function check(save, done) {
      const id = (document.getElementById("mc-id").value || "").trim(), err = document.getElementById("mc-err"), st = document.getElementById("mc-st");
      const flip = document.getElementById("mc-flip").checked, typed = (document.getElementById("mc-genes").value || "").trim();
      err.textContent = ""; st.textContent = "";
      if (!/^[0-9]{1,9}$/.test(id)) { err.textContent = "Escribe solo el número del Axie."; return; }
      if (typed && !GENES_RE.test(typed)) { err.textContent = "Los genes deben empezar con 0x y ser una cadena larga de letras y números."; return; }
      let genes = typed || (c.id === id && c.genes) || "";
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
      if (mode === "real") st.textContent = "¡Listo! Así se ve el Axie animado en tu menú.";
      c.id = id; c.genes = genes; c.flip = flip;
      if (!save) return;
      try { await firebase.database().ref("config/mascot").set(genes ? { id, flip, genes } : { id, flip }); done(true); } catch (er) { err.textContent = er.message; }
    }
    pr.then(() => render(get()));  // al cerrar vuelve a lo guardado
  }
  document.addEventListener("click", (e) => { if (e.target.closest("[data-mascotpick]")) picker(); });

  let watching = false, listening = false;
  function watch() {
    if (watching || typeof firebase === "undefined" || !firebase.apps || !firebase.apps.length) return;
    watching = true;
    firebase.auth().onAuthStateChanged((u) => {
      if (u && !listening) {
        listening = true;
        firebase.database().ref("config/mascot").on("value", (s) => {
          const ok = clean(s.val());
          put(ok); render(ok);
        }, () => {});
      }
      document.querySelectorAll("[data-mascotpick]").forEach((x) => x.remove());
      if (!u || u.isAnonymous || u.uid !== OWNER) return;
      document.querySelectorAll(".home-actions [data-theme-toggle]").forEach((tb) => {
        const b = document.createElement("button"); b.type = "button"; b.className = tb.className; b.setAttribute("data-mascotpick", "");
        b.title = "Elegir la mascota del menú"; b.setAttribute("aria-label", b.title); b.textContent = "🐾";
        tb.parentNode.insertBefore(b, tb);
      });
    });
  }
  const init = () => { render(get()); watch(); setTimeout(watch, 1500); };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", init) : init();
})();
