// Perfil de jugador: usuario + contraseña (con email opcional) o Google, y tu Ronin personal.
// La Ronin personal es tu identidad en la Sala de la Fama: se queda igual aunque juegues con una cuenta secundaria.
// La sesión queda guardada en el navegador (Firebase Auth), así que solo hay que entrar una vez.
(() => {
  const RON = /^0x[a-f0-9]{40}$/, UNRE = /^[A-Za-z0-9_]{3,16}$/, FAKE = "@axiearena.app";
  const norm = (w) => String(w || "").trim().toLowerCase().replace(/^ronin:/, "0x");
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const PAGE = /hall/.test(location.pathname) ? "hall" : /torneo/.test(location.pathname) ? "torneo" : "arena";
  const S = { user: null, prof: null };
  let done; const ready = new Promise((r) => (done = r));
  const A = () => firebase.auth(), D = () => firebase.database();
  const has = () => !!(S.user && !S.user.isAnonymous && S.prof && S.prof.pw);
  const bad = (m) => Object.assign(new Error(m), { pf: true });

  const errMsg = (e) => {
    const c = String((e && e.code) || ""), m = String((e && e.message) || "");
    if (e && e.pf) return m;
    if (/operation-not-allowed/.test(c)) return "Falta activar este método en Firebase: Authentication → Método de acceso → «Correo electrónico/contraseña» (o «Google»).";
    if (/email-already-in-use|credential-already-in-use/.test(c)) return "Ese email ya tiene un perfil. Usa la pestaña «Entrar».";
    if (/weak-password/.test(c)) return "La contraseña es muy corta: mínimo 6 caracteres.";
    if (/invalid-email/.test(c)) return "El email no es válido.";
    if (/invalid-credential|wrong-password|user-not-found|invalid-login/.test(c)) return "Usuario o contraseña incorrectos. Si te registraste con email, escribe tu email en lugar del usuario.";
    if (/too-many-requests/.test(c)) return "Demasiados intentos. Espera unos minutos y vuelve a probar.";
    if (/popup-closed|cancelled-popup/.test(c)) return "";
    if (/popup-blocked/.test(c)) return "Tu navegador bloqueó la ventana de Google. Permite las ventanas emergentes e inténtalo otra vez.";
    if (/unauthorized-domain/.test(c)) return "Añade " + location.hostname + " en Firebase → Authentication → Configuración → Dominios autorizados.";
    if (/network/.test(c)) return "Sin conexión. Revisa tu internet.";
    if (/permission/i.test(c + m)) return "No se pudo guardar (permisos). Avisa al administrador: pueden faltar por publicar las reglas nuevas de Firebase.";
    return "Error: " + (c || m || "desconocido");
  };

  // ---------- Estado ----------
  async function loadProfile(u) {
    S.user = u; S.prof = null;
    if (u && !u.isAnonymous) { try { S.prof = (await D().ref("profiles/" + u.uid).once("value")).val(); } catch (e) { /* sin permisos: sin perfil */ } }
    try { if (has()) localStorage.axieWallet = S.prof.pw; } catch (e) { /* sin almacenamiento */ }
    paint();
  }
  window.authReady.then(async (u) => { await loadProfile(u); avatars().then(paint).catch(() => {}); done(S); }).catch(() => done(S));

  // Busca el perfil de otra persona por su usuario (para elegir compañero en los duos)
  async function lookup(name) {
    const lu = String(name || "").trim().toLowerCase().replace(/^@/, "");
    if (!UNRE.test(lu)) return null;
    const uid = (await D().ref("usernames/" + lu).once("value")).val();
    if (!uid) return null;
    const p = (await D().ref("profiles/" + uid).once("value")).val();
    return p ? { uid, u: p.u, pw: p.pw } : null;
  }


  // Foto de perfil: el ID de un Axie (guardado en avatars/<uid>, visible para todos los registrados)
  let AV = null;
  let avErrMsg = "";
  async function avatars(force) { if (AV && !force) return AV; try { AV = (await D().ref("avatars").once("value")).val() || {}; avErrMsg = ""; } catch (e) { avErrMsg = String((e && e.message) || e); AV = AV || {}; } return AV; }
  // Foto: "ID" = Axie completo; "ID:x:y:z" = primer plano (x e y en %, z = zoom en décimas, 22 = 2,2×)
  const avParse = (v) => { const m = String(v || "").match(/^(\d{1,10})(?::(\d{1,3}):(\d{1,3}):(\d{2,3}))?$/); return m ? { id: m[1], close: m[2] !== undefined, x: +m[2] || 50, y: +m[3] || 30, z: (+m[4] || 22) / 10 } : null; };
  const avStyle = (v) => { const a = avParse(v); if (!a) return ""; const u = "https://axiecdn.axieinfinity.com/axies/" + a.id + "/axie/axie-full-transparent.png"; return a.close ? `background-image:url(${u});background-size:${a.z * 100}%;background-position:${a.x}% ${a.y}%` : `background-image:url(${u});background-size:86%;background-position:center`; };
  const avHtml = (v) => { if (!avParse(v)) return ""; css(); return `<i class="avimg" style="${avStyle(v)}"></i>`; };
  const axieImg = (id) => "https://axiecdn.axieinfinity.com/axies/" + String(id).replace(/\D/g, "") + "/axie/axie-full-transparent.png";
  const myAvatar = () => (AV && S.user && AV[S.user.uid]) || "";
  async function setAvatar(id) {
    if (!S.user || !has()) throw new Error("Necesitas tu perfil.");
    id = avParse(id) ? String(id) : "";
    await avatars();
    if (!id) { await D().ref("avatars/" + S.user.uid).remove(); delete AV[S.user.uid]; } else { await D().ref("avatars/" + S.user.uid).set(id); AV[S.user.uid] = id; }
    paint(); return id;
  }
  // Burbuja redonda con la foto (HTML) a partir del valor guardado, o "" si no hay foto
  const avBubble = (v, cls = "") => (avParse(v) ? `<span class="mav ${cls}">${avHtml(v)}</span>` : "");
  let avmCache = { t: 0, m: {}, p: null };
  // Mapa Ronin -> foto, con memoria de 60 s (para brackets, partidas y Sala de la Fama)
  function avLoad(force) {
    if (!force && avmCache.p && Date.now() - avmCache.t < 60000) return avmCache.p;
    avmCache.t = Date.now();
    avmCache.p = Promise.all([avatars(true), list().catch(() => [])]).then(([av, l]) => { const m = {}; l.forEach((x) => { if (av[x.uid]) m[norm(x.pw)] = av[x.uid]; }); avmCache.m = m; return m; }).catch(() => avmCache.m);
    return avmCache.p;
  }
  const avByUid = (u) => (u && AV && AV[u]) || "";
  const avFor = (wallet) => avmCache.m[norm(wallet)] || "";
  // Mapa Ronin -> ID del Axie de su foto (para la Sala de la Fama)
  async function avatarMap() {
    const [l, av] = await Promise.all([list(), avatars(true)]), m = {};
    l.forEach((x) => { if (av[x.uid]) m[norm(x.pw)] = av[x.uid]; });
    return m;
  }
  // Lista de jugadores con perfil (para elegir compañero en los duos)
  async function list() {
    const v = (await D().ref("profiles").once("value")).val() || {};
    return Object.entries(v).filter(([, p]) => p && p.u && p.pw).map(([uid, p]) => ({ uid, u: p.u, pw: p.pw })).sort((x, y) => x.u.toLowerCase().localeCompare(y.u.toLowerCase()));
  }

  async function saveProfile(user, name, ron) {
    const lu = name.toLowerCase(), d = D();
    const [un, wo] = await Promise.all([d.ref("usernames/" + lu).once("value"), d.ref("walletOwners/" + ron).once("value")]);
    if (un.exists() && un.val() !== user.uid) throw bad("Ese usuario ya existe. Elige otro.");
    if (wo.exists() && wo.val() !== user.uid) throw bad("Esa Ronin ya pertenece a otro perfil. Si es tuya, entra con ese perfil. Si crees que es un error, avisa al administrador.");
    await d.ref().update({ ["usernames/" + lu]: user.uid, ["walletOwners/" + ron]: user.uid, ["profiles/" + user.uid]: { u: name, pw: ron, at: firebase.database.ServerValue.TIMESTAMP } });
  }

  function checkFields(f, needPass) {
    if (!UNRE.test(f.u)) throw bad("El usuario debe tener de 3 a 16 caracteres: letras, números o _ (sin espacios).");
    if (needPass && (f.p || "").length < 6) throw bad("La contraseña debe tener al menos 6 caracteres.");
    if (f.e && !/^\S+@\S+\.\S+$/.test(f.e)) throw bad("Ese email no parece válido.");
    if (!RON.test(f.r)) throw bad("Escribe una dirección Ronin válida (empieza por ronin:0x… o 0x… y tiene 40 caracteres).");
  }

  async function signUp(f) {
    checkFields(f, true);
    const lu = f.u.toLowerCase(), d = D();
    const [un, wo] = await Promise.all([d.ref("usernames/" + lu).once("value"), d.ref("walletOwners/" + f.r).once("value")]);
    if (un.exists()) throw bad("Ese usuario ya existe. Elige otro, o usa «Entrar» si es tuyo.");
    if (wo.exists()) throw bad("Esa Ronin ya pertenece a otro perfil. Si es tuya, entra con ese perfil. Si crees que es un error, avisa al administrador.");
    const email = f.e || lu + FAKE, cur = A().currentUser;
    let user;
    if (cur && cur.isAnonymous) user = (await cur.linkWithCredential(firebase.auth.EmailAuthProvider.credential(email, f.p))).user; // conserva tu inscripción en este navegador
    else user = (await A().createUserWithEmailAndPassword(email, f.p)).user;
    await user.getIdToken(true);
    await saveProfile(user, f.u, f.r);
  }
  async function signIn(id, pass) {
    id = id.trim(); if (!id || !pass) throw bad("Escribe tu usuario (o email) y tu contraseña.");
    await A().signInWithEmailAndPassword(id.includes("@") ? id : id.toLowerCase() + FAKE, pass);
  }
  async function google() {
    const prov = new firebase.auth.GoogleAuthProvider(), cur = A().currentUser;
    try { if (cur && cur.isAnonymous) await cur.linkWithPopup(prov); else await A().signInWithPopup(prov); }
    catch (e) { if (/credential-already-in-use/.test(e.code) && e.credential) await A().signInWithCredential(e.credential); else throw e; }
  }

  // ---------- Ventana ----------
  function css() {
    if (document.getElementById("pf-css")) return;
    const s = document.createElement("style"); s.id = "pf-css";
    s.textContent = `.pf-btn{position:relative}.pf-btn.ok::after{content:"";position:absolute;right:3px;bottom:3px;width:9px;height:9px;border-radius:50%;background:#22c55e;border:2px solid var(--surface,#121a2b)}
.pf-card{width:min(440px,100%);max-height:94vh;overflow:auto;display:flex;flex-direction:column;gap:10px;position:relative}
.pf-sup{margin:4px 0;padding:12px;border:1px solid var(--gold,#f2c14e);border-radius:14px;display:grid;gap:8px;background:rgba(242,193,78,.07)}.pf-sup h4{margin:0 0 2px;font-size:.95rem;color:var(--gold,#f2c14e)}
.pf-card h3{font:800 1.2rem Montserrat,sans-serif;padding-right:28px}.pf-x{position:absolute;top:10px;right:12px;background:none;border:0;font-size:1.1rem;color:inherit}
.pf-why{background:rgba(242,193,78,.12);border:1px solid var(--line,rgba(242,193,78,.3));border-radius:10px;padding:9px 11px;font-size:.9rem;line-height:1.45}
.pf-tabs{display:grid;grid-template-columns:1fr 1fr;gap:6px}.pf-tabs button{padding:9px;border-radius:10px;border:1px solid var(--line,rgba(242,193,78,.3));background:transparent;font-weight:700}
.pf-tabs button.on{background:var(--gold,#f2c14e);color:var(--on-gold,#0b0f1a)}
.pf-card .mbox-form small{color:var(--muted,#9aa7c2);font-size:.8rem;line-height:1.4;font-weight:400}.pf-err{color:#f87171;min-height:1.3em;font-size:.9rem}.pf-ok{color:#34d399;font-size:.9rem}
.pf-or{text-align:center;color:var(--muted,#9aa7c2);font-size:.82rem}.pf-card .linkbtn{background:none;border:0;color:var(--gold,#f2c14e);text-decoration:underline;font-size:.85rem;text-align:left;padding:0}
.pf-av{display:flex;align-items:center;gap:12px}.pf-av .avbox{position:relative;overflow:hidden;width:76px;height:76px;border-radius:50%;background:rgba(127,127,127,.15);display:grid;place-items:center;font-size:2rem;box-shadow:0 0 0 2px var(--line,rgba(242,193,78,.4))}.avimg{position:absolute;inset:0;background-repeat:no-repeat}.mav.lg{width:72px;height:72px;box-shadow:0 0 0 3px var(--gold,#f2c14e),0 6px 18px rgba(0,0,0,.3)}.mav.empty{display:grid;place-items:center;font-size:1.8rem}
.menu-hello{display:block;margin-top:14px}.hello-card{display:flex;align-items:center;gap:16px;max-width:100%;padding:10px 20px 10px 10px;border-radius:999px;border:1px solid var(--line,rgba(242,193,78,.35));background:var(--surface,#121a2b);color:var(--text,#e8edf7);text-align:left;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.18);transition:transform .15s,border-color .15s}
.hello-card:hover,.hello-card:focus-visible{border-color:var(--gold,#f2c14e);transform:translateY(-1px)}
.hello-tx{display:grid;gap:2px;min-width:0}.hello-name{font:700 1.45rem/1.15 Montserrat,sans-serif;overflow-wrap:anywhere}.hello-name b{color:var(--gold,#f2c14e)}.hello-tx small{font-size:.9rem;color:var(--muted,#9aa7c2);font-weight:600}
.hello-go{font-size:1.8rem;line-height:1;color:var(--gold,#f2c14e);margin-left:4px}
@media (max-width:480px){.mav.lg{width:60px;height:60px}.hello-name{font-size:1.2rem}.hello-card{gap:12px;padding-right:16px}}

.avimg{position:absolute;inset:0;background-repeat:no-repeat}.mav.xs{width:20px;height:20px}.mavs{display:inline-flex;align-items:center;vertical-align:middle}.mavs .mav+.mav{margin-left:-8px}
.mav{position:relative;display:inline-block;overflow:hidden;vertical-align:middle;width:1.7em;height:1.7em;border-radius:50%;background:rgba(127,127,127,.22);box-shadow:0 0 0 1.5px rgba(242,193,78,.6);flex:none}.mav.sm{width:30px;height:30px}.mav.md{width:36px;height:36px}.mav .avimg{position:absolute;inset:0;background-repeat:no-repeat}
.pf-me{display:grid;gap:8px}.pf-me .row{display:flex;justify-content:space-between;gap:10px;align-items:center;padding:9px 11px;border-radius:10px;background:rgba(127,127,127,.12)}.pf-me code{word-break:break-all;font-size:.82rem}
.pf-tip{position:fixed;left:14px;bottom:14px;z-index:900;width:min(330px,calc(100vw - 28px));padding:14px;border-radius:16px;background:var(--surface,#121a2b);color:var(--text,#e8edf7);border:1px solid var(--line,rgba(242,193,78,.3));box-shadow:0 14px 40px rgba(0,0,0,.45);display:grid;gap:8px;animation:pfIn .5s both}
.pf-tip p{font-size:.88rem;line-height:1.45}.pf-tip .b{display:flex;gap:8px}@keyframes pfIn{from{transform:translateY(20px);opacity:0}}`;
    document.head.appendChild(s);
  }

  function open(opts = {}) {
    return new Promise((resolve) => {
      css();
      const old = document.getElementById("pf-ov"); if (old) old.remove();
      const ov = document.createElement("div"); ov.id = "pf-ov"; ov.className = "overlay-modal mbox"; ov.style.zIndex = 1100;
      ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true");
      let mode = S.user && !S.user.isAnonymous ? (has() ? "me" : "done") : (opts.mode === "in" ? "in" : "up"), busy = false;
      const why = opts.why || "";
      const close = (v) => { document.removeEventListener("keydown", onKey); ov.remove(); resolve(!!v); };
      const onKey = (e) => { if (e.key === "Escape") close(false); };
      const $ = (id) => ov.querySelector("#" + id);
      const f = {}; // lo escrito se conserva al cambiar de pestaña
      const keep = () => ["u", "p", "e", "r", "i"].forEach((k) => { const el = $("pf-" + k); if (el) f[k] = el.value; });
      const val = (k) => esc(f[k] || "");
      const note = (t, ok) => { const el = $("pf-err"); if (el) { el.textContent = t || ""; el.className = ok ? "pf-ok" : "pf-err"; } };
      // Menú del administrador supremo: solo aparece si tu cuenta de Google es la del dueño (las reglas de Firebase lo comprueban de verdad)
      const supMenu = () => {
        const u = window.firebase && firebase.apps && firebase.apps.length ? firebase.auth().currentUser : null;
        if (!u || u.isAnonymous || u.uid !== "qzZ5O79UU5eiNfvikWCs6HW0JFm2") return "";
        return '<div class="pf-sup"><h4>👑 Administrador supremo</h4><button type="button" class="action-pill dark" data-a="s-theme">🎨 Tema del sitio</button><a class="action-pill dark" style="text-align:center;text-decoration:none" href="admin.html">📊 Visitantes</a><button type="button" class="action-pill dark" data-a="s-backup">💾 Descargar respaldo</button><button type="button" class="action-pill dark" data-a="s-check">🩺 Revisar los datos</button></div>';
      };
      const wrap = (inner) => `<div class="modal-card pf-card"><button type="button" class="pf-x" data-a="x" aria-label="Cerrar">✕</button>${inner}</div>`;
      const googleBtn = '<div class="pf-or">o</div><button type="button" class="action-pill dark" data-a="g">🔵 Continuar con Google</button>';
      const view = () => {
        if (mode === "me") {
          return wrap(`<h3>👤 ${esc(S.prof.u)}</h3><div class="pf-av"><span class="avbox">${myAvatar() ? avHtml(myAvatar()) : "👤"}</span><button type="button" class="action-pill gold" data-a="avatar">🖼️ ${myAvatar() ? "Cambiar mi foto" : "Poner foto de perfil"}</button></div><div class="pf-me"><div class="row"><span><small>Tu Ronin personal</small><br><code>${esc(S.prof.pw)}</code></span><button type="button" class="mini-btn" data-a="cp">Copiar</button></div><p class="muted" style="font-size:.85rem;line-height:1.45">Tu progreso en la Sala de la Fama se guarda con esta Ronin, juegues con la cuenta que juegues. Si necesitas cambiarla, pídeselo al administrador supremo.</p></div><button type="button" class="action-pill gold" data-a="baul" id="pf-baul">🧰 Mi baúl de Axies</button><a class="action-pill gold" style="text-align:center;text-decoration:none" href="hall.html">🏛️ Ver mi Sala de la Fama</a>${supMenu()}<button type="button" class="action-pill dark" data-a="out">Cerrar sesión</button><p id="pf-err" class="pf-err"></p>`);
        }
        if (mode === "done") { // sesión iniciada (p. ej. con Google) pero sin usuario ni Ronin
          return wrap(`<h3>✨ Un último paso</h3>${why ? `<p class="pf-why">${esc(why)}</p>` : ""}<div class="mbox-form"><label for="pf-u">Elige tu usuario</label><input id="pf-u" class="text-input" maxlength="16" autocomplete="username" value="${val("u")}" placeholder="Tu usuario"><small>3 a 16 caracteres: letras, números o _. Es el nombre con el que te encuentra tu compañero en los duos.</small><label for="pf-r">Tu Ronin personal</label><input id="pf-r" class="text-input" autocomplete="off" value="${val("r")}" placeholder="ronin:0x…"><small>Tu cuenta real: ahí se guarda tu progreso en la Sala de la Fama, aunque juegues con una cuenta secundaria. No se puede cambiar después.</small><div id="pf-err" class="pf-err"></div></div><button type="button" class="action-pill gold" data-a="fin">Guardar mi perfil</button><button type="button" class="linkbtn" data-a="out">Cerrar sesión</button>`);
        }
        const tabs = `<div class="pf-tabs"><button type="button" data-a="m-up" class="${mode === "up" ? "on" : ""}">Crear perfil</button><button type="button" data-a="m-in" class="${mode === "in" ? "on" : ""}">Entrar</button></div>`;
        if (mode === "in") {
          return wrap(`<h3>👤 Entrar a mi perfil</h3>${why ? `<p class="pf-why">${esc(why)}</p>` : ""}${tabs}<div class="mbox-form"><label for="pf-i">Usuario o email</label><input id="pf-i" class="text-input" autocomplete="username" value="${val("i")}"><label for="pf-p">Contraseña</label><input id="pf-p" type="password" class="text-input" autocomplete="current-password"><small>La sesión se queda guardada en este navegador: no tendrás que entrar cada vez.</small><button type="button" class="linkbtn" data-a="forgot">Olvidé mi contraseña</button><div id="pf-err" class="pf-err"></div></div><button type="button" class="action-pill gold" data-a="in">Entrar</button>${googleBtn}<small class="muted" style="font-size:.78rem;line-height:1.4">Si ya te inscribiste en un torneo en este navegador sin perfil, usa «Crear perfil»: así conservas tu inscripción.</small>`);
        }
        return wrap(`<h3>👤 Crea tu perfil</h3>${why ? `<p class="pf-why">${esc(why)}</p>` : '<p class="muted" style="font-size:.88rem;line-height:1.45">Guarda tu progreso en la Sala de la Fama. Es gratis y solo lo haces una vez.</p>'}${tabs}<div class="mbox-form"><label for="pf-u">Usuario</label><input id="pf-u" class="text-input" maxlength="16" autocomplete="username" value="${val("u")}" placeholder="Tu usuario"><small>3 a 16 caracteres: letras, números o _. Tu compañero de duos te buscará con él.</small><label for="pf-p">Contraseña</label><input id="pf-p" type="password" class="text-input" autocomplete="new-password" value="${val("p")}"><label for="pf-e">Email <span style="opacity:.7">(opcional)</span></label><input id="pf-e" type="email" class="text-input" autocomplete="email" value="${val("e")}"><small>Solo sirve para recuperar tu contraseña si la olvidas. Si lo escribes, entrarás con ese email.</small><label for="pf-r">Tu Ronin personal</label><input id="pf-r" class="text-input" autocomplete="off" value="${val("r")}" placeholder="ronin:0x…"><small>Tu cuenta real: ahí se guarda tu progreso en la Sala de la Fama, aunque juegues con una cuenta secundaria. No se puede cambiar después.</small><div id="pf-err" class="pf-err"></div></div><button type="button" class="action-pill gold" data-a="up">Crear mi perfil</button>${googleBtn}`);
      };
      const paintView = () => { ov.innerHTML = view(); const first = ov.querySelector("input"); if (first && !busy) first.focus(); };
      const run = async (fn, okMsg) => {
        if (busy) return; busy = true; ov.querySelectorAll("button").forEach((b) => (b.disabled = true)); note("");
        try { await fn(); if (okMsg) { note(okMsg, true); } else { await new Promise((r) => setTimeout(r, 150)); location.reload(); return; } }
        catch (e) { note(errMsg(e)); }
        busy = false; ov.querySelectorAll("button").forEach((b) => (b.disabled = false));
      };
      ov.addEventListener("click", async (e) => {
        const b = e.target.closest("[data-a]");
        if (!b) return;
        keep(); const a = b.dataset.a;
        if (a === "x") return close(false);
        if (a === "avatar") { close(false); setTimeout(() => window.Baul && Baul.pickAvatar(), 60); return; }
        if (a === "baul") { close(false); setTimeout(() => window.Baul && Baul.open(), 60); return; }
        if (a === "s-theme") { close(false); setTimeout(() => window.siteThemePicker && window.siteThemePicker(), 60); return; }
        if (a === "s-backup" || a === "s-check") {
          close(false);
          const run2 = () => window.Duenio && Duenio[a === "s-backup" ? "backup" : "check"](firebase.database());
          if (window.Duenio) return setTimeout(run2, 60);
          const sc = document.createElement("script"), v = ((document.querySelector('script[src*="perfil.js"]') || {}).src || "").match(/v=\d+/); sc.src = "duenio.js" + (v ? "?" + v[0] : ""); sc.onload = () => setTimeout(run2, 60); document.head.appendChild(sc); return;
        }
        if (a === "m-up" || a === "m-in") { mode = a === "m-up" ? "up" : "in"; return paintView(); }
        if (a === "cp") { try { await navigator.clipboard.writeText(S.prof.pw); b.textContent = "✅"; } catch (x) { window.prompt("Tu Ronin:", S.prof.pw); } return; }
        if (a === "out") return run(async () => { try { localStorage.removeItem("axieWallet"); } catch (x) {} await A().signOut(); });
        if (a === "up") return run(() => signUp({ u: (f.u || "").trim(), p: f.p || "", e: (f.e || "").trim(), r: norm(f.r) }));
        if (a === "in") return run(() => signIn(f.i || "", f.p || ""));
        if (a === "g") return run(async () => { await google(); S.user = A().currentUser; await loadProfile(S.user); if (has()) return; mode = "done"; paintView(); throw bad(""); });
        if (a === "fin") return run(async () => { const x = { u: (f.u || "").trim(), r: norm(f.r) }; checkFields(x, false); await saveProfile(S.user, x.u, x.r); });
        if (a === "forgot") {
          const id = (f.i || "").trim();
          if (!id.includes("@")) return note("Escribe tu email en el campo de arriba. Si tu perfil no tiene email, no se puede recuperar: pide al administrador que libere tu usuario y crea el perfil de nuevo.");
          return run(async () => { await A().sendPasswordResetEmail(id); }, "Listo: te enviamos un correo para crear una contraseña nueva.");
        }
      });
      ov.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.tagName === "INPUT") { const go = ov.querySelector('[data-a="up"],[data-a="in"],[data-a="fin"]'); if (go) go.click(); } });
      document.addEventListener("keydown", onKey);
      document.body.appendChild(ov); paintView();
      if (window.SFX && SFX.open) SFX.open();
    });
  }

  // ---------- Botón en la cabecera + aviso amable ----------
  function paint() {
    // Saludo del menú: tu usuario es tu nombre en el sitio
    document.querySelectorAll("[data-hello]").forEach((el) => {
      el.classList.toggle("hidden", !has());
      if (has()) {
        const tr = (k, d) => (window.t ? window.t(k) : d), a = myAvatar();
        el.innerHTML = `<button type="button" class="hello-card" data-hello-open aria-label="${esc(tr("helloOpen", "Ver mi perfil"))}">${a ? avBubble(a, "lg") : '<span class="mav lg empty">🖼️</span>'}<span class="hello-tx"><span class="hello-name">${esc(tr("helloLbl", "Hola,"))} <b>${esc(S.prof.u)}</b> 👋</span><small>${esc(a ? tr("helloOpen", "Ver mi perfil") : tr("helloPhoto", "Toca aquí para poner tu foto"))}</small></span><span class="hello-go" aria-hidden="true">›</span></button>`;
      }
    });
    document.querySelectorAll("[data-perfil]").forEach((b) => { b.classList.toggle("ok", has()); b.title = has() ? "Mi perfil · " + S.prof.u : "Crear perfil / Entrar"; b.setAttribute("aria-label", b.title); const a = has() && myAvatar(); if (a) { b.innerHTML = avBubble(a, "sm"); b.dataset.av = "1"; } else if (b.dataset.av) { b.textContent = "👤"; delete b.dataset.av; } });
  }
  function initBtn() {
    css();
    document.querySelectorAll("[data-theme-toggle]").forEach((tb) => {
      if (tb.parentNode.querySelector("[data-perfil]")) return;
      const b = document.createElement("button"); b.type = "button"; b.className = tb.className + " pf-btn"; b.setAttribute("data-perfil", ""); b.textContent = "👤";
      tb.parentNode.insertBefore(b, tb);
    });
    paint();
    document.addEventListener("click", (e) => { if (e.target.closest("[data-perfil], [data-hello-open]")) open(); });
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", initBtn) : initBtn();
  document.addEventListener("langchange", paint);

  // Una sola vez cada tanto, y no en la Sala de la Fama (ahí no se pide nada)
  ready.then(() => {
    if (PAGE === "hall" || has()) return;
    let no = 0; try { no = +localStorage.axiePfNo || 0; } catch (e) { /* sigue */ }
    if (Date.now() - no < 3 * 86400000) return;
    setTimeout(() => {
      if (has() || document.querySelector(".overlay-modal:not(.hidden)")) return;
      css();
      const t = document.createElement("div"); t.className = "pf-tip";
      t.innerHTML = '<p><b>👤 Crea tu perfil</b><br>Guarda tu progreso en la Sala de la Fama y entra a los torneos con tu usuario. Solo una vez.</p><div class="b"><button type="button" class="action-pill gold" data-y>Crear perfil</button><button type="button" class="action-pill dark" data-n>Ahora no</button></div>';
      document.body.appendChild(t);
      t.querySelector("[data-y]").onclick = () => { t.remove(); open(); };
      t.querySelector("[data-n]").onclick = () => { t.remove(); try { localStorage.axiePfNo = String(Date.now()); } catch (e) { /* sigue */ } };
    }, 3500);
  });

  // Axies de una Ronin (vía el Worker de Cloudflare; la llave nunca está en la página)
  async function ownedAxies(wallet) {
    const base = typeof AXIE_PROXY === "string" ? AXIE_PROXY.replace(/\/$/, "") : "";
    if (!base) throw new Error("Falta poner la dirección del servicio en AXIE_PROXY (archivo firebase-config.js).");
    const r = await fetch(base + "/axies?owner=" + encodeURIComponent(norm(wallet)));
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.ids) throw new Error(j.error || "No se pudo consultar la Ronin.");
    return j.ids;
  }
  window.Perfil = { ownedAxies, ready, has, open, lookup, list, norm, avatars, avatarMap, axieImg, myAvatar, setAvatar, avParse, avStyle, avHtml, avBubble, avLoad, avFor, avByUid, avErr: () => avErrMsg, pw: () => (has() ? S.prof.pw : ""), name: () => (has() ? S.prof.u : ""), uid: () => (S.user ? S.user.uid : "") };
})();
