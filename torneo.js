const $ = (id) => document.getElementById(id);
let initMsg = "Aún conectando con Firebase: espera unos segundos y vuelve a intentarlo. Si no se arregla, recarga la página.";
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
let uid = ""; // se asigna al iniciar sesión (Firebase Auth)
const ask = (o) => (window.confirmBox ? window.confirmBox(o) : Promise.resolve(window.confirm(o.title)));
const parseIds = (raw) => raw.split(/[\s,;|]+/).map((t) => t.replace(/\D/g, "").slice(0, 10)).filter(Boolean).slice(0, 10);
const lst = (v) => (v ? (Array.isArray(v) ? v : Object.keys(v).sort((a, b) => a - b).map((k) => v[k])) : []).filter(Boolean);
const thumbs = (ids, bans) => (ids || []).map((id) => `<figure class="acard${bans && bans.map(String).includes(String(id)) ? " banned" : ""}"><img src="https://axiecdn.axieinfinity.com/axies/${esc(id)}/axie/axie-full-transparent.png" alt="Axie ${esc(id)}" loading="lazy" onerror="this.style.opacity=.3"><figcaption>#${esc(id)}</figcaption></figure>`).join("");
const makeCode = (len) => Array.from({ length: len }, () => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.floor(Math.random() * 32)]).join("");
async function sha(s) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
}

// <pure>
function mulberry(a) {
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
// Carrera determinista: misma semilla => mismo resultado en todos los dispositivos (sirve para la repetición)
function simulate(seed, n, dur) {
  const r = mulberry(seed), steps = dur * 10;
  const sp = Array.from({ length: n }, () => 0.6 + r() * 0.8);
  const hist = Array.from({ length: n }, () => [0]);
  for (let t = 1; t <= steps; t++) for (let i = 0; i < n; i++) { sp[i] = Math.max(0.2, sp[i] + (r() - 0.5) * 0.35); hist[i].push(hist[i][t - 1] + sp[i]); }
  const fin = hist.map((h) => h[steps]);
  const order = [...fin.keys()].sort((x, y) => fin[y] - fin[x] || x - y).map((i) => i + 1);
  return { hist, order, max: Math.max(...fin) };
}
// Doble eliminación. Series mejor de 5, 3 o 1 (según el torneo) y Gran Final mejor de 7, 5 o 3; el invicto parte con 1 victoria.
function buildBracket(order, n, bo = 5, gf = 7) {
  if (n === 6) {
    // 6 jugadores: los sembrados 1 y 2 descansan en la Ronda 1 (bye). Winners en 3 rondas, Losers en 4.
    const M = {}, add = (id, br, round, b, a = 0, bb = 0) => (M[id] = { id, br, round, bo: b, a, b: bb, wa: 0, wb: 0, winner: 0, winTo: null, loseTo: null });
    const o = (p) => order[p - 1];
    add("W1-1", "W", 1, bo, o(3), o(6)); add("W1-2", "W", 1, bo, o(4), o(5));
    add("W2-1", "W", 2, bo, o(1)); add("W2-2", "W", 2, bo, o(2)); add("W3-1", "W", 3, bo);
    add("L1-1", "L", 1, bo); add("L2-1", "L", 2, bo); add("L3-1", "L", 3, bo); add("L4-1", "L", 4, bo);
    add("GF", "G", 1, gf); M.GF.wa = 1;
    const w = (id, win, lose) => { M[id].winTo = win; M[id].loseTo = lose; };
    w("W1-1", ["W2-2", "b"], ["L1-1", "a"]); w("W1-2", ["W2-1", "b"], ["L1-1", "b"]);
    w("W2-1", ["W3-1", "a"], ["L2-1", "a"]); w("W2-2", ["W3-1", "b"], ["L2-1", "b"]);
    w("W3-1", ["GF", "a"], ["L4-1", "b"]);
    w("L1-1", ["L3-1", "a"], null); w("L2-1", ["L3-1", "b"], null); w("L3-1", ["L4-1", "a"], null); w("L4-1", ["GF", "b"], null);
    return M;
  }
  const k = Math.ceil(Math.log2(n)), M = {}, sl = (i) => (i % 2 ? "a" : "b"), lay = seedLayout(n);
  const add = (id, br, round, bo) => (M[id] = { id, br, round, bo, a: 0, b: 0, wa: 0, wb: 0, winner: 0, winTo: null, loseTo: null });
  for (let r = 1; r <= k; r++) for (let i = 1; i <= n >> r; i++) add(`W${r}-${i}`, "W", r, bo);
  for (let lr = 1; lr <= 2 * (k - 1); lr++) for (let i = 1; i <= n >> (Math.ceil(lr / 2) + 1); i++) add(`L${lr}-${i}`, "L", lr, bo);
  add("GF", "G", 1, gf); M.GF.wa = 1;
  for (let r = 1; r <= k; r++) for (let i = 1; i <= n >> r; i++) {
    const m = M[`W${r}-${i}`];
    m.winTo = r < k ? [`W${r + 1}-${Math.ceil(i / 2)}`, sl(i)] : ["GF", "a"];
    // Los perdedores de la ronda 2 entran invertidos para evitar revanchas inmediatas
    m.loseTo = r === 1 ? [`L1-${Math.ceil(i / 2)}`, sl(i)] : r === 2 ? [`L2-${(n >> 2) + 1 - i}`, "b"] : [`L${2 * (r - 1)}-${i}`, "b"];
  }
  for (let lr = 1; lr <= 2 * (k - 1); lr++) for (let i = 1; i <= n >> (Math.ceil(lr / 2) + 1); i++) {
    M[`L${lr}-${i}`].winTo = lr === 2 * (k - 1) ? ["GF", "b"] : lr % 2 ? [`L${lr + 1}-${i}`, "a"] : [`L${lr + 1}-${Math.ceil(i / 2)}`, sl(i)];
  }
  // order[p - 1] es quien ocupa la posición p. Ronda 1 con sembrado estándar: 1 vs 16, 8 vs 9, 4 vs 13…
  for (let i = 1; i <= n / 2; i++) { M[`W1-${i}`].a = order[lay[2 * i - 2] - 1]; M[`W1-${i}`].b = order[lay[2 * i - 1] - 1]; }
  return M;
}
function seedLayout(n) { let s = [1]; while (s.length < n) { const t = s.length * 2 + 1; s = s.flatMap((x) => [x, t - x]); } return s; }
// </pure>

let db, offset = 0, tid = null, tab = "players", playedAt = 0, seen = {}, pendingSave = {}, playersLoaded = false, raf, saveTimer;
let me = { admin: false, helper: false, slot: 0 };
const T = { avm: {}, assign: {}, bans: {}, rg: {}, meta: null, players: {}, draw: null, bracket: null, presence: {}, edits: {}, released: null, own: {}, idsAll: {}, myIds: [], wallets: {}, pw: {}, pw2: {}, pn2: {}, tc: {}, grants: {}, sec: {} };
const TS = () => firebase.database.ServerValue.TIMESTAMP;
const isDuo = () => !!T.meta && T.meta.mode === "duo";
const NMAX = () => (isDuo() ? 40 : 20); // un duo se llama «A & B»
const unit = (n, mode) => (mode === "duo" ? (n === 1 ? "duo" : "duos") : n === 1 ? "jugador" : "jugadores");
const myPW = () => (window.Perfil && Perfil.pw()) || "";
const nrm = (w) => String(w || "").trim().toLowerCase().replace(/^ronin:/, "0x");
let nameFilled = false, orgInfo = null, lastNums = {}, isOwner = false, lastList = null, autoBusy = false, lastAuto = "", lastCheck = 0;
const REVERT_MS = 24 * 3600 * 1000; // ventana para revertir un resultado
const closed = () => !!T.meta && (T.meta.status === "cancelado" || T.meta.status === "final");
// ---------- Avisos a Discord (opcional): solo si AVISOS_URL tiene la dirección de tu Worker ----------
const AV = { tid: "", st: undefined, win: undefined };
function avisar(tipo, mid) {
  try {
    const u = typeof AVISOS_URL !== "undefined" && AVISOS_URL, cu = firebase.auth().currentUser;
    if (!u || !cu || !staffRole() || !tid || (T.meta && (T.meta.test || T.meta.hidden))) return; // solo la administración avisa, así no se repite
    cu.getIdToken().then((tok) => fetch(u, { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + tok }, body: JSON.stringify({ tipo, tid, mid: mid || "" }) }).catch(() => {})).catch(() => {});
  } catch (e) { /* los avisos nunca deben romper el torneo */ }
}
const staff = () => (me.admin || me.helper || isOwner) && !closed();
const manager = () => (me.admin || isOwner) && !!T.meta && !closed() && T.meta.status !== "final";
const rawName = (s) => `#${s} ${(T.players[s] || {}).name || "sin nombre"}`;
const psd = (s) => (s ? `<span class="pnum">${rankOf(s)}</span> ${avOf(s, "xs")}${pn(s)}` : "Por definir"); // sembrado + nombre
const pl = (s) => (s ? `<span class="pnum">#${s}</span> ${pn(s)}` : "Por definir"); // número + nombre, en todos lados
const now = () => Date.now() + offset;
const avOf = (s, cls = "") => { // foto del jugador: primero por su usuario (quien tomó el puesto), si no por su Ronin; en duos, las dos
  const P = window.Perfil; if (!P || !P.avBubble || !s) return "";
  const a = [P.avByUid(T.own[s]) || P.avFor(T.pw[s]), T.pw2 && T.pw2[s] ? P.avFor(T.pw2[s]) : ""].filter((v, n, r) => v && r.indexOf(v) === n);
  return a.length > 1 ? `<span class="mavs">${a.map((v) => P.avBubble(v, cls)).join("")}</span>` : a.length ? P.avBubble(a[0], cls) : "";
};
const pn = (s) => (s ? esc((T.players[s] || {}).name || "Jugador " + s) : "Por definir");
const readyCount = () => Object.values(T.players).filter((p) => p && p.ready).length;
const allReady = () => T.meta && readyCount() === T.meta.size;
const claimed = (s) => !!T.own[s];
const idsOf = (s) => (T.released ? lst((T.idsAll[s] || {}).l) : s && s === me.slot ? T.myIds : []);
const byName = () => (isOwner ? "Administrador supremo" : me.admin ? (T.meta && T.meta.adminName) || "Administrador" : "Ayudante");
const staffRole = () => me.admin || me.helper || isOwner;
const drawDone = () => T.draw && (T.draw.manual || now() > T.draw.at + T.draw.duration * 1000 + 1000);
const base = () => `tourn/${tid}`;

function showErr(msg) { const e = $("t-error"); e.textContent = typeof msg === "string" ? msg : "Error de Firebase: " + msg.message; e.classList.remove("hidden"); try { e.scrollIntoView({ block: "nearest" }); } catch (x) { /* sigue */ } }
function copyText(t) { (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).catch(() => window.prompt("Copia manualmente:", t)); }

// ---------- Inicio ----------
function renderList(snap) { lastList = snap.val() || {}; drawList(); scanAssigned(); }
let myAssigned = {}, myAssignedDb = {}, scanned = {}, scanTime = {};
// Busca en los torneos activos si la administración me asignó un puesto (también sirve para asignaciones hechas antes del aviso)
async function scanAssigned() {
  const my = window.Perfil && Perfil.uid && Perfil.uid(); if (!db || !my || !(window.Perfil.has && Perfil.has())) return;
  const all = lastList || {}, now = Date.now();
  for (const id of Object.keys(all)) {
    const t = all[id]; if (!(t.status === "registro" || t.status === "progreso") || t.hidden) continue;
    if (now - (scanTime[id] || 0) < 45000) continue; scanTime[id] = now;
    for (let i = 1; i <= (t.size || 0); i++) {
      let a = null; try { a = (await db.ref(`tourn/${id}/assign/${i}`).once("value")).val(); } catch (e) { continue; }
      if (a && a.uid === my) { scanned[id] = String(i); break; }
    }
    if (scanned[id] && !(await db.ref(`tourn/${id}/assign/${scanned[id]}`).once("value").then((s) => s.exists()).catch(() => true))) delete scanned[id];
  }
  myAssigned = { ...scanned, ...myAssignedDb }; drawList();
}
function drawList() {
  const all = lastList || {}, sorted = Object.keys(all).sort((a, b) => all[b].created - all[a].created);
  const ids = sorted.filter((id) => !all[id].hidden && (isOwner || !all[id].test)), hid = isOwner ? sorted.filter((id) => all[id].hidden) : []; // los ocultos solo los ve el administrador supremo
  const lbl = { progreso: "En progreso", registro: "Inscripciones abiertas", final: "Finalizado", cancelado: "Cancelado" };
  const fmt = (ts) => (ts ? new Date(ts).toLocaleDateString("es", { day: "2-digit", month: "short", year: "numeric" }) : "");
  const item = (id) => {
    const t = all[id], active = t.status === "registro" || t.status === "progreso";
    const extra = t.status === "final" && t.championName ? ` · 🏆 ${esc(t.championName)}` : "";
    return `<div class="t-row"><button type="button" class="t-item" data-t="${esc(id)}"><span class="dot ${esc(t.status)}"></span><span><strong>${esc(t.name)}</strong><br><small>${lbl[t.status] || ""}${extra} · ${t.size} ${unit(t.size, t.mode)}${t.mode === "duo" ? " · 👥 Duos" : ""} · Admin: ${esc(t.adminName)} · ${fmt(t.created)}</small></span></button>${isOwner && active && !t.hidden ? `<button type="button" class="hud-btn danger" data-cancel="${esc(id)}">⛔ Cancelar</button>` : ""}${isOwner && !t.hidden ? `<button type="button" class="hud-btn" data-hide="${esc(id)}" title="Solo tú lo verás; sus logros dejan de contar">🙈 Ocultar</button>` : ""}${isOwner && t.hidden ? `<button type="button" class="hud-btn" data-unhide="${esc(id)}">👁️ Restaurar</button>` : ""}${canDelete(id, t) ? `<button type="button" class="hud-btn danger" data-del="${esc(id)}">🗑️ Borrar definitivamente</button>` : ""}</div>`;
  };
  const act = ids.filter((id) => all[id].status === "registro" || all[id].status === "progreso"), hist = ids.filter((id) => !act.includes(id));
  const mine = Object.keys(myAssigned).filter((id) => all[id] && (all[id].status === "registro" || all[id].status === "progreso"));
  const assignedHtml = mine.length ? `<div class="t-assigned"><h4>🎟️ Te asignaron un puesto</h4>${mine.map((id) => `<button type="button" class="t-item" data-t="${esc(id)}"><span class="dot ${esc(all[id].status)}"></span><span><strong>${esc(all[id].name)}</strong><br><small>Puesto ${esc(myAssigned[id])} · toca para entrar, sin código</small></span></button>`).join("")}</div>` : "";
  $("t-list").innerHTML = assignedHtml + (act.length ? act.map(item).join("") : '<p class="muted">No hay torneos activos. Crea uno nuevo más abajo.</p>') +
    (hist.length ? `<details class="hist"><summary>📜 Historial (${hist.length})</summary>${hist.map(item).join("")}</details>` : "") +
    (hid.length ? `<details class="hist hid"><summary>🙈 Ocultos — solo los ves tú (${hid.length})</summary><p class="muted">No cuentan para la Sala de la Fama ni para los logros. Si los restauras, vuelven a sumar. Aquí puedes borrarlos para siempre.</p>${hid.map(item).join("")}</details>` : "");
}

// Solo el dueño o quien tenga un código de administrador puede crear torneos
const canCreate = () => isOwner || !!orgInfo;
function renderCreate() {
  const ok = canCreate();
  $("create-form").classList.toggle("hidden", !ok);
  $("create-lock").classList.toggle("hidden", ok);
  if (ok && !$("c-admin").dataset.set) { $("c-admin").dataset.set = "1"; if (!$("c-admin").value) $("c-admin").value = ((window.Perfil && Perfil.name()) || (orgInfo && orgInfo.name) || "").slice(0, 20); }
  $("btn-create-test").classList.toggle("hidden", !isOwner);
  $("owner-tools").classList.toggle("hidden", !isOwner);
  $("create-who").textContent = isOwner ? "Administrador supremo" : orgInfo ? `Administrador: ${orgInfo.name}` : "";
}
$("btn-backup").addEventListener("click", () => window.Duenio && Duenio.backup(db));
$("btn-check").addEventListener("click", () => window.Duenio && Duenio.check(db));
async function loadOrg() { try { orgInfo = await Org.current(); } catch (e) { orgInfo = null; } renderCreate(); }
$("btn-org").addEventListener("click", async () => {
  const r = await Org.enter($("org-in").value);
  if (!r.ok) return showErr(r.err);
  $("t-error").classList.add("hidden"); $("org-in").value = ""; await loadOrg();
});
$("btn-org-out").addEventListener("click", async () => { await Org.leave(); orgInfo = null; renderCreate(); });
// ---------- Torneo de PRUEBA (solo el administrador supremo): jugadores con datos automáticos ----------
const rndHex = (n) => Array.from({ length: n }, () => "0123456789abcdef"[Math.floor(Math.random() * 16)]).join("");
function testData(i, duo) {
  const ids = new Set(); while (ids.size < 10) ids.add(String(1000 + Math.floor(Math.random() * 8000000)));
  return { name: duo ? `Prueba ${i}A & ${i}B` : `Prueba ${i}`, wallet: "0x" + rndHex(40), ids: [...ids] };
}
// Llena los puestos libres con nombre, wallet y 10 Axies, ya confirmados. codes: { slot: código } (solo al crear)
async function fillTest(id, size, duo, codes) {
  const taken = {}, up = {};
  await Promise.all(Array.from({ length: size }, (_, k) => db.ref(`tourn/${id}/owners/${k + 1}/uid`).once("value").then((s) => { taken[k + 1] = s.val(); })));
  for (let i = 1; i <= size; i++) {
    if (taken[i]) continue;
    const d = testData(i, duo);
    up[`players/${i}`] = { name: d.name, joined: true, n: 10, ready: true };
    up[`wallets/${i}`] = d.wallet; up[`ids/${i}/l`] = d.ids;
    if (codes && codes[i]) up[`tcodes/${i}`] = codes[i];
  }
  await db.ref(`tourn/${id}`).update(up);
}
async function doCreate(test) {
  if (!db) return showErr(initMsg);
  if (!canCreate()) return showErr("Solo un administrador autorizado puede crear torneos.");
  const adminName = $("c-admin").value.trim() || (test ? "Administrador" : ""), name = (test ? "🧪 PRUEBA · " : "") + ($("c-name").value.trim() || (test ? "Torneo de prueba" : "")), size = +$("c-size").value, mode = $("c-mode").value === "duo" ? "duo" : "solo", [bo, gf] = $("c-format").value.split("-").map(Number);
  if (test && !isOwner) return showErr("Solo el administrador supremo puede crear torneos de prueba.");
  if (!adminName || !name) return showErr("Escribe tu nombre y el nombre del torneo.");
  const id = makeCode(5);
  const roles = [{ role: "admin", slot: 0, label: "Administrador" }, { role: "helper", slot: 0, label: "Ayudante" },
    ...Array.from({ length: size }, (_, i) => ({ role: "player", slot: i + 1, label: `Jugador ${i + 1}` }))];
  const codes = {};
  let adminHash = "";
  for (const r of roles) { r.code = makeCode(6); const h = await sha(`${id}:${r.code}`); if (r.role === "admin") adminHash = h; codes["codes/" + h] = { role: r.role, slot: r.slot, ss: String(r.slot) }; }
  try {
    await db.ref(`tourn/${id}/creator`).set(uid);
    await db.ref("tourn/" + id).update(codes);
    await db.ref(`tourn/${id}/roles/${uid}/admin`).set({ code: adminHash });
    await db.ref("tlist/" + id).set({ name, adminName, size, mode, bo, gf, status: "registro", created: TS(), owner: uid, v: 2, ...(test ? { test: true } : {}), orgH: isOwner ? "owner" : orgInfo.h });
  } catch (e) { return showErr(e); }
  localStorage["axieRoles_" + id] = JSON.stringify(roles.map((r) => ({ label: r.label, code: `${id}-${r.code}` })));
  localStorage["axieAcc_" + id] = JSON.stringify([roles[0].code]);
  if (test) { try { await fillTest(id, size, mode === "duo", Object.fromEntries(roles.filter((r) => r.role === "player").map((r) => [r.slot, r.code]))); } catch (e) { showErr(e); } }
  tab = "admin";
  openTourney(id);
}
$("btn-create").addEventListener("click", () => doCreate(false));
$("btn-create-test").addEventListener("click", () => doCreate(true));

async function enterWithCode(raw) {
  if (!db) return showErr(initMsg);
  const bad = (t) => window.modalBox({ icon: "🔑", title: "No se pudo entrar", body: t, buttons: [{ label: "Entendido", kind: "gold", value: true }] });
  const [id, ...r] = String(raw).replace(/\s+/g, "").toUpperCase().split("-"), sec = r.join("-");
  if (!id || !sec) return bad("Escribe el código completo: la sala y el código separados por un guion. Ejemplo: K7M2P-A9F3KX.");
  let snap;
  try { snap = await db.ref(`tourn/${id}/codes/${await sha(`${id}:${sec}`)}`).once("value"); } catch (e) { return bad("No se pudo comprobar el código: " + e.message); }
  if (!snap.exists()) return bad("Ese código no existe o el administrador lo reemplazó por uno nuevo. Pídele que te dé otro.");
  $("t-error").classList.add("hidden");
  const cc = snap.val();
  const tsnap = cc.role === "player" ? await db.ref(`tlist/${id}/test`).once("value").catch(() => null) : null, isTest = !!tsnap && tsnap.val() === true; // en las pruebas no hace falta perfil
  if (cc.role === "player" && window.Perfil && !isTest) { // para inscribirse hace falta el perfil (así el puesto queda ligado a tu usuario)
    await Perfil.ready;
    if (!Perfil.has()) {
      try { sessionStorage.axiePendingCode = raw; } catch (e) { /* sigue */ }
      const ok = await Perfil.open({ why: "Para inscribirte en el torneo necesitas tu perfil: así tu progreso se guarda en la Sala de la Fama con tu Ronin personal, aunque juegues con una cuenta secundaria." });
      if (!ok) { try { sessionStorage.removeItem("axiePendingCode"); } catch (e) { /* sigue */ } }
      return;
    }
  }
  if (cc.role === "player" && (isOwner || localStorage["axieRoles_" + id] || (tid === id && (me.admin || me.helper)))) {
    const okp = await ask({ icon: "⚠️", title: "¿Entrar como jugador?", body: "Eres parte de la administración. Si entras con el código de un jugador, ese puesto quedará a tu nombre: sus Axies serán privados para ti y el jugador real ya no podrá entrar. Úsalo solo si de verdad vas a jugar con ese puesto.", okLabel: "Sí, entrar como jugador", cancelLabel: "No, cancelar", danger: true });
    if (!okp) return;
  }
  const list = JSON.parse(localStorage["axieAcc_" + id] || "[]");
  if (list.includes(sec)) list.splice(list.indexOf(sec), 1);
  list.push(sec); // el último código de jugador es el activo
  localStorage["axieAcc_" + id] = JSON.stringify(list);
  const offList = JSON.parse(localStorage["axieOff_" + id] || "[]").filter((x) => x !== sec);
  localStorage["axieOff_" + id] = JSON.stringify(offList);
  if (tid === id) { await resolveAccess(); render(); } else await openTourney(id);
  const c = snap.val(), nm = c.role === "player" ? (T.players[c.slot] || {}).name : "";
  if (c.role === "player" && (access.find((a) => a.sec === sec) || {}).blocked) return bad("Este puesto ya fue tomado por otro dispositivo o navegador, y los Axies son privados de quien lo tomó. Entra desde el mismo navegador donde lo abriste por primera vez. Si perdiste ese acceso, pide al administrador que reinicie tu código (tendrás que registrar tus Axies otra vez).");
  await window.modalBox({ icon: "✅", title: "Acceso confirmado", body: c.role === "admin" ? "Entraste como administrador del torneo." : c.role === "helper" ? "Entraste como ayudante del administrador." : `Entraste como participante #${c.slot}${nm ? " · " + nm : ""}. Revisa tus datos y sigue desde aquí.`, buttons: [{ label: "Continuar", kind: "gold", value: true }] });
}
$("btn-code").addEventListener("click", () => enterWithCode($("code-in").value));
$("btn-code2").addEventListener("click", () => enterWithCode($("code-in2").value));
$("t-home").addEventListener("click", () => { localStorage.removeItem("axieTid"); location.href = location.pathname; });


// ---------- Asignar jugadores registrados a los puestos (sin pasar códigos) ----------
// La administración elige usuarios con perfil: el puesto recibe un código nuevo que solo ese usuario puede leer, y entra solo al abrir el torneo.
const takenUids = () => { const s = new Set(); Object.values(T.assign || {}).forEach((a) => a && a.uid && s.add(a.uid)); Object.values(T.own || {}).forEach((u) => u && s.add(u)); return s; };
const freeSlots = () => { const out = []; for (let i = 1; i <= (T.meta ? T.meta.size : 0); i++) if (!claimed(i) && !T.assign[i]) out.push(i); return out; };
async function assignUser(slot, user) {
  // devuelve "" si salió bien, o el motivo en palabras sencillas
  if (!staff()) return "No tienes permiso de administración en este torneo.";
  if (!T.meta) return "El torneo aún está cargando.";
  if (T.meta.test) return "Es un torneo de PRUEBA: sus puestos ya están llenos con datos automáticos y los jugadores no lo ven. Crea un torneo normal para asignar jugadores.";
  if (T.meta.status !== "registro") return "El torneo ya no está en inscripción.";
  if (T.released) return "Los Axies ya fueron liberados; ya no se pueden asignar puestos.";
  if (claimed(slot)) return `El puesto ${slot} ya tiene dueño.`;
  try {
    const codes = (await db.ref(base() + "/codes").once("value")).val() || {}, up = {};
    Object.entries(codes).forEach(([h, c]) => { if (c.role === "player" && c.slot === slot) up["codes/" + h] = null; });
    const secret = makeCode(6);
    up["codes/" + (await sha(`${tid}:${secret}`))] = { role: "player", slot, ss: String(slot) };
    up[`assign/${slot}`] = { uid: user.uid, u: user.u, sec: secret };
    up[`assignedTo/${user.uid}/${tid}`] = String(slot);
    up[`players/${slot}/name`] = user.u.slice(0, NMAX());
    const full = {}; Object.entries(up).forEach(([k, v]) => { full[k.startsWith("assignedTo/") ? k : `${base()}/${k}`] = v; });
    await db.ref().update(full);
    return "";
  } catch (e) {
    const m = String((e && (e.code || e.message)) || e);
    return /permission|denied|PERMISSION/i.test(m) ? "Firebase rechazó el cambio. Casi seguro falta publicar las reglas nuevas (el archivo database.rules.json más reciente) en Firebase → Realtime Database → Reglas → Publicar." : "Error: " + m;
  }
}
async function unassign(slot) {
  const a = T.assign[slot]; if (!a || !staff()) return;
  if (!(await ask({ icon: "↩️", title: `¿Quitar la asignación del puesto ${slot}?`, body: `${a.u} ya no podrá entrar a ese puesto. El puesto queda libre.`, okLabel: "Sí, quitar" }))) return;
  const codes = (await db.ref(base() + "/codes").once("value")).val() || {}, up = { [`assign/${slot}`]: null, [`players/${slot}/name`]: null, [`assignedTo/${a.uid}/${tid}`]: null };
  Object.entries(codes).forEach(([h, c]) => { if (c.role === "player" && c.slot === slot) up["codes/" + h] = null; });
  const full = {}; Object.entries(up).forEach(([k, v]) => { full[k.startsWith("assignedTo/") ? k : `${base()}/${k}`] = v; });
  db.ref().update(full).catch(showErr);
}
// mode "one": un puesto; mode "many": varios jugadores, en el orden en que se eligen, a los puestos libres en orden
async function pickUsers(mode, slot) {
  let list; try { list = await Perfil.list(); } catch (e) { return showErr(e); }
  const used = takenUids(), free = freeSlots(), picked = []; let q = "";
  const avail = () => list.filter((u) => !used.has(u.uid) && (!q || u.u.toLowerCase().includes(q)));
  const maxPick = mode === "one" ? 1 : free.length;
  const paint = () => {
    const rows = avail();
    $("as-list").innerHTML = rows.length ? rows.map((u) => { const k = picked.findIndex((x) => x.uid === u.uid); return `<button type="button" class="as-u${k >= 0 ? " on" : ""}" data-au="${esc(u.uid)}"><b>${k >= 0 ? (mode === "one" ? "✔" : "#" + free[k]) : "＋"}</b><span>${esc(u.u)}</span></button>`; }).join("") : '<p class="muted">No hay jugadores registrados disponibles.</p>';
    $("as-info").textContent = mode === "one" ? `Puesto ${slot}: elige un jugador.` : `${picked.length} elegido${picked.length === 1 ? "" : "s"} · ${free.length} puestos libres. Se asignan en el orden que los elijas (${picked.map((x, i) => x.u + " → #" + free[i]).join(", ") || "…"}).`;
  };
  const pr = window.modalBox({
    icon: "👥", title: mode === "one" ? `Asignar jugador al puesto ${slot}` : "Asignar jugadores registrados", html: true,
    body: `<div class="mbox-form"><input id="as-q" class="text-input" placeholder="🔎 Buscar usuario…" autocomplete="off"><p id="as-info" class="hint"></p><div id="as-list" class="as-list"></div><p class="hint">Cada jugador entra solo a su puesto cuando abre el torneo con su usuario. No necesita código.</p></div>`,
    buttons: [{ label: "Cancelar", kind: "dark", value: false }, { label: "Asignar", kind: "gold", keep: true, onClick: async (el, done) => {
      if (!picked.length) { $("as-info").textContent = "Elige al menos un jugador."; return; }
      el.disabled = true; let ok = 0; const fails = [];
      for (let i = 0; i < picked.length; i++) { const r = await assignUser(mode === "one" ? slot : free[i], picked[i]); if (!r) ok++; else fails.push(`• ${picked[i].u}: ${r}`); }
      done(true);
      const reasons = [...new Set(fails.map((x) => x.split(": ").slice(1).join(": ")))];
      await window.modalBox({ icon: ok === picked.length ? "✅" : "⚠️", title: ok === picked.length ? "Jugadores asignados" : "Algunos no se pudieron asignar", body: ok === picked.length ? `${ok} de ${picked.length} asignados. Cada uno entra a su puesto al abrir el torneo con su usuario.` : `${ok} de ${picked.length} asignados.\n\nMotivo:\n${reasons.join("\n")}` });
    } }]
  });
  setTimeout(() => { if (!$("as-list")) return; paint(); $("as-q").addEventListener("input", () => { q = $("as-q").value.trim().toLowerCase(); paint(); });
    $("as-list").addEventListener("click", (e) => { const b = e.target.closest("[data-au]"); if (!b) return; const u = list.find((x) => x.uid === b.dataset.au), k = picked.findIndex((x) => x.uid === u.uid); if (k >= 0) picked.splice(k, 1); else if (picked.length < maxPick) picked.push(u); else if (mode === "one") { picked[0] = u; } paint(); }); }, 0);
  return pr;
}
// Jugador: si la administración lo asignó, recibe su código solo y entra al puesto (sin escribir nada)
async function claimAssigned() {
  const my = window.Perfil && Perfil.uid && Perfil.uid(); if (!my || !window.Perfil.has() || !tid) return;
  let meta = T.meta; if (!meta) { try { meta = (await db.ref("tlist/" + tid).once("value")).val(); } catch (e) { return; } }
  if (!meta || meta.status === "final" || meta.status === "cancelado") return;
  const got = []; let list = JSON.parse(localStorage["axieAcc_" + tid] || "[]");
  for (let i = 1; i <= meta.size; i++) {
    let a = null; try { a = (await db.ref(`${base()}/assign/${i}`).once("value")).val(); } catch (e) { continue; }
    if (!a || a.uid !== my || !a.sec) continue;
    list = list.filter((x) => x !== a.sec); list.push(a.sec); got.push(i);
    localStorage["axieOff_" + tid] = JSON.stringify(JSON.parse(localStorage["axieOff_" + tid] || "[]").filter((x) => x !== a.sec));
  }
  if (got.length) { localStorage["axieAcc_" + tid] = JSON.stringify(list); claimedNow = got; }
}
let claimedNow = [];
// ---------- Torneo ----------
let access = []; // accesos guardados en este navegador: { sec, role, slot, off }
async function resolveAccess() {
  me = { admin: false, helper: false, slot: 0 };
  access = [];
  try { await claimAssigned(); } catch (e) { /* sin asignación */ }
  const off = JSON.parse(localStorage["axieOff_" + tid] || "[]");
  for (const sec of JSON.parse(localStorage["axieAcc_" + tid] || "[]")) {
    const c = (await db.ref(`${base()}/codes/${await sha(`${tid}:${sec}`)}`).once("value")).val();
    if (!c) continue;
    access.push({ sec, h: await sha(`${tid}:${sec}`), role: c.role, slot: c.slot || 0, off: off.includes(sec) });
  }
  // Solo puede haber un jugador activo: el último código de jugador que no esté desactivado
  const sup = access.filter((a) => a.role === "player" && !a.off).slice(0, -1);
  if (sup.length) { // los jugadores anteriores quedan desactivados de forma explícita, para que no reaparezcan al salir del actual
    sup.forEach((a) => (a.off = true));
    localStorage["axieOff_" + tid] = JSON.stringify([...new Set([...off, ...sup.map((a) => a.sec)])]);
  }
  for (const a of access.filter((x) => !x.off)) {
    if (a.role === "admin" || a.role === "helper") { // las reglas del servidor reconocen al staff por este registro
      const have = (await db.ref(`${base()}/roles/${uid}/${a.role}`).once("value")).exists();
      if (!have) { try { await db.ref(`${base()}/roles/${uid}/${a.role}`).set({ code: a.h }); } catch (e) { showErr(e); continue; } }
      if (a.role === "admin") me.admin = true; else me.helper = true;
    } else { // el primero que entra con el código de un puesto se queda con él: nadie más podrá verlo ni entrar
      const cur = (await db.ref(`${base()}/owners/${a.slot}/uid`).once("value")).val();
      if (cur && cur !== uid) { a.blocked = true; continue; }
      try { await db.ref(`${base()}/owners/${a.slot}`).set({ uid, k: a.h }); } catch (e) { a.blocked = true; continue; }
      me.slot = a.slot;
      db.ref(`${base()}/players/${a.slot}/joined`).set(true).catch(() => {});
      db.ref(`${base()}/uids/${uid}`).set(String(a.slot)).catch(() => {}); // permite registrar los resultados de mis partidas
    }
  }
  claimedNow.forEach((s) => { if (me.slot === s) { db.ref(`${base()}/assign/${s}`).remove().catch(() => {}); if (uid) db.ref(`assignedTo/${uid}/${tid}`).remove().catch(() => {}); } }); claimedNow = [];
  syncPrivate();
}
// Salir de un rol (o volver a activarlo) sin perder el código
async function toggleAccess(sec) {
  const a = access.find((x) => x.sec === sec);
  if (!a) return;
  const offKey = "axieOff_" + tid, accKey = "axieAcc_" + tid, off = JSON.parse(localStorage[offKey] || "[]");
  if (a.off) {
    if (off.includes(sec)) off.splice(off.indexOf(sec), 1);
    if (a.role === "player") { const list = JSON.parse(localStorage[accKey] || "[]").filter((x) => x !== sec); list.push(sec); localStorage[accKey] = JSON.stringify(list); } // pasa a ser el jugador activo
  } else if (!off.includes(sec)) off.push(sec);
  localStorage[offKey] = JSON.stringify(off);
  await resolveAccess();
  render();
}
function renderRoles() {
  const chips = [];
  if (isOwner) chips.push('<span class="role on solo">👑 Administrador supremo</span>');
  access.forEach((a) => {
    const nm = (T.players[a.slot] || {}).name;
    const label = a.role === "admin" ? "Administrador" : a.role === "helper" ? "Ayudante" : `Jugador #${a.slot}${nm ? " · " + esc(nm) : ""}${a.blocked ? " · 🔒 puesto tomado en otro dispositivo" : ""}`;
    chips.push(`<span class="role ${a.off ? "off" : "on"}">${label}<button type="button" class="rbtn" data-toggle="${esc(a.sec)}" title="${a.off ? "Volver a usar este acceso" : "Dejar de usar este acceso en este navegador"}">${a.off ? "Activar" : "Salir"}</button></span>`);
  });
  $("t-me").innerHTML = '<span class="muted">Estás como:</span>' + (chips.length ? chips.join("") : '<span class="role off solo">Espectador · si participas, entra con tu código aquí abajo</span>');
}

// ---------- Datos privados: cada uno solo se suscribe a lo que las reglas le permiten leer ----------
const subs = {};
function unlisten(key) { if (subs[key]) { subs[key].ref.off("value", subs[key].fn); delete subs[key]; } }
function listen(key, ref, cb) {
  if (subs[key] && subs[key].url === ref.toString()) return;
  unlisten(key);
  subs[key] = { ref, url: ref.toString(), fn: ref.on("value", cb, () => {}) };
}
function syncPrivate() {
  if (!db || !tid || !T.meta) return;
  const n = T.meta.size, st = staffRole(), mine = me.slot;
  for (let i = 1; i <= n; i++) listen("own" + i, db.ref(`${base()}/owners/${i}/uid`), (s) => { T.own[i] = s.val(); render(); });
  if (T.released) listen("ids", db.ref(`${base()}/ids`), (s) => { T.idsAll = s.val() || {}; render(); });
  else if (mine) listen("ids", db.ref(`${base()}/ids/${mine}`), (s) => { T.myIds = lst((s.val() || {}).l); render(); });
  else { unlisten("ids"); T.myIds = []; }
  if (staffRole()) listen("assign", db.ref(`${base()}/assign`), (s) => { T.assign = s.val() || {}; if (tab === "admin") render(); }); else { unlisten("assign"); T.assign = {}; }
  listen("bans", db.ref(`${base()}/bans`), (s) => { T.bans = s.val() || {}; if (tab === "bracket") render(); }); // baneos guardados de cada serie
  listen("wal", db.ref(`${base()}/wallets`), (s) => { T.wallets = s.val() || {}; render(); }); // las wallets son públicas
  listen("pw", db.ref(`${base()}/pw`), (s) => { T.pw = s.val() || {}; render(); }); // Ronin personal (Sala de la Fama)
  listen("pw2", db.ref(`${base()}/pw2`), (s) => { T.pw2 = s.val() || {}; render(); }); // duos: Ronin personal del compañero
  listen("pn2", db.ref(`${base()}/pn2`), (s) => { T.pn2 = s.val() || {}; render(); }); // duos: nombre del compañero
  if (T.meta.test && st) listen("tc", db.ref(`${base()}/tcodes`), (s) => { T.tc = s.val() || {}; render(); }); // códigos de los jugadores de prueba (solo la administración los lee)
  else unlisten("tc");
  if (T.meta.test && mine) listen("fake", db.ref(`${base()}/fake/${mine}`), onFake); // avisos de logros falsos para este puesto
  else unlisten("fake");
  if (st) listen("gr", db.ref(`${base()}/grants`), (s) => { T.grants = s.val() || {}; render(); });
  else if (mine) listen("gr", db.ref(`${base()}/grants/${mine}`), (s) => { T.grants = s.val() ? { [mine]: s.val() } : {}; render(); });
  else { unlisten("gr"); T.grants = {}; }
  if (T.released) listen("sec", db.ref(`${base()}/editsec`), (s) => { T.sec = s.val() || {}; render(); });
  else unlisten("sec");
}
// Avisos de logros de mentira: la administración los manda y el que juega ese puesto ve la notificación
let fakeInit = false;
function onFake(s) {
  const v = s.val() || {}, key = "axieFake_" + tid;
  let seenF = []; try { seenF = JSON.parse(localStorage[key] || "[]"); } catch (e) { /* sigue */ }
  Object.entries(v).sort((a, b) => (a[1].at || 0) - (b[1].at || 0)).forEach(([k, x]) => {
    if (seenF.includes(k)) return; seenF.push(k);
    if (fakeInit || now() - (x.at || 0) < 120000) { if (window.Logros && Logros.fake) Logros.fake(x.id); } // al abrir, no repite los viejos
  });
  fakeInit = true;
  try { localStorage[key] = JSON.stringify(seenF.slice(-60)); } catch (e) { /* sigue */ }
}
// Antes de la liberación, solo el dueño del puesto puede leer el detalle de sus propios cambios
function loadMySec() {
  if (T.released || !me.slot) return;
  Object.entries(T.edits || {}).forEach(([id, e]) => {
    if (e.type === "change" && String(e.slot) === String(me.slot) && !T.sec[id]) { T.sec[id] = 0; db.ref(`${base()}/editsec/${id}`).once("value").then((s) => { if (s.val()) { T.sec[id] = s.val(); render(); } }).catch(() => { delete T.sec[id]; }); }
  });
}

async function openTourney(id) {
  window.vlog && vlog("torneo " + id.slice(0, 8));
  let meta;
  try { meta = (await db.ref("tlist/" + id).once("value")).val(); } catch (e) { return showErr(e); }
  if (!meta) { localStorage.removeItem("axieTid"); return showErr("Ese torneo no existe."); }
  if (meta.v !== 2) { localStorage.removeItem("axieTid"); return showErr("Ese torneo es de la versión anterior (sin Axies privados) y ya no se puede abrir. Crea uno nuevo; el administrador supremo puede cancelar el viejo desde la lista."); }
  tid = id; localStorage.axieTid = id;
  try { // al volver de una sala: misma pestaña y misma posición en la que estabas
    const bk = JSON.parse(sessionStorage.axieBack || "null"); sessionStorage.removeItem("axieBack");
    if (bk && bk.t === id && ["players", "draw", "bracket"].includes(bk.tab)) { tab = bk.tab; [400, 1200, 2200].forEach((ms) => setTimeout(() => window.scrollTo(0, bk.y || 0), ms)); }
    else if (new URLSearchParams(location.search).get("back")) { const st = localStorage["axieTab_" + id]; if (["players", "draw", "bracket"].includes(st)) tab = st; } // volviste de una sala en otra pestaña/ventana
  } catch (e) { /* sin almacenamiento */ }
  $("v-home").classList.add("hidden"); $("v-t").classList.remove("hidden"); $("t-home").classList.remove("hidden");
  if (window.Fiesta) Fiesta.watch(db, id, () => me.slot);
  AV.tid = id; AV.st = undefined; AV.win = undefined;
  db.ref("tlist/" + id).on("value", (s) => { T.meta = s.val(); if (!T.meta) { showErr("Ese torneo no existe."); return; } if (T.meta.hidden && !isOwner) { showErr("Este torneo no está disponible."); return; } if (T.meta.hidden) $("t-error").classList.add("hidden"); { const st = T.meta.status; if (AV.st !== undefined && AV.st !== "progreso" && st === "progreso") avisar("inicio"); AV.st = st; } syncPrivate(); render(); }, showErr);
  ["players", "draw", "bracket", "presence", "edits", "released"].forEach((k) => db.ref(`${base()}/${k}`).on("value", (s) => {
    T[k] = s.val() || (k === "players" || k === "presence" || k === "edits" ? {} : null);
    if (k === "players") { playersLoaded = true; recheck(); }
    if (k === "bracket" && T.bracket && (me.slot || staffRole())) Object.entries(T.bracket).forEach(([mid, x]) => { if (x.va && x.vb && !x.winner) Series.apply(db, tid, mid).catch(() => {}); });
    if (k === "bracket") { const cur = {}; Object.values(T.bracket || {}).forEach((x) => { if (x && x.winner) cur[x.id] = 1; }); if (AV.win) Object.keys(cur).forEach((mid) => { if (!AV.win[mid]) avisar("serie", mid); }); AV.win = cur; }
    if (k === "released") syncPrivate();
    if (k === "edits") loadMySec();
    render(k === "presence" ? 2500 : 0);
  }, showErr));
  await resolveAccess();
  db.ref(".info/connected").on("value", (s) => {
    if (!s.val()) return;
    const p = db.ref(`${base()}/presence/${uid}`);
    p.onDisconnect().remove();
    p.set({ n: me.slot ? (T.players[me.slot] || {}).name || "Jugador " + me.slot : isOwner ? "Administrador supremo" : me.admin || me.helper ? "Staff" : "Espectador", r: isOwner ? "supremo" : me.admin ? "admin" : me.helper ? "ayudante" : me.slot ? "jugador" : "espectador" });
  });
  render();
  startChat();
}

// Los cambios en vivo llegan de a muchos (presencia, jugadores, marcadores): se agrupan para no redibujar toda la página decenas de veces.
// Como mucho 4 dibujos por segundo; los avisos de «quién está conectado» esperan 2,5 s; con la pestaña oculta no se dibuja nada hasta volver.
let rLast = 0, rTimer = 0, rDue = 0;
function render(wait) {
  if (document.hidden) { rDue = -1; return; }
  const now = Date.now(), due = Math.max(now + (wait || 0), rLast + 250);
  if (due <= now) { clearTimeout(rTimer); rTimer = 0; rDue = 0; rLast = now; renderNow(); return; }
  if (rTimer && rDue <= due) return;
  clearTimeout(rTimer); rDue = due;
  rTimer = setTimeout(() => { rTimer = 0; rDue = 0; if (document.hidden) { rDue = -1; return; } rLast = Date.now(); renderNow(); }, due - now);
}
document.addEventListener("visibilitychange", () => { if (!document.hidden && rDue === -1) { rDue = 0; render(); } });
function renderNow() {
  if (!T.meta) return;
  const m = T.meta, vac = m.size - Object.values(T.players).filter((p) => p && (p.joined || p.name)).length;
  const lbl = { progreso: "🟢 TORNEO EN PROGRESO", registro: "🟡 Inscripciones abiertas", final: "🏁 Finalizado", cancelado: "⛔ Cancelado" }[m.status];
  $("t-title").textContent = m.name;
  $("t-sub").innerHTML = `<span class="chip">${lbl}</span><span class="chip">Administrador: <strong>${esc(m.adminName)}</strong></span><span class="chip">${m.size} ${unit(m.size, m.mode)}</span>${m.mode === "duo" ? '<span class="chip">👥 Duos</span>' : ""}<span class="chip">Vacantes: ${vac}</span>${T.draw && T.draw.manual ? '<span class="chip">✍️ Sorteo manual</span>' : ""}${m.champion ? `<span class="chip champ">🏆 Campeón: ${pl(m.champion)}</span>` : ""}`;
  renderRoles();
  $("tab-admin").classList.toggle("hidden", !staff());
  if (tab === "admin" && !staff()) tab = "players";
  try { localStorage["axieTab_" + tid] = tab; } catch (e) { /* sin almacenamiento */ }
  syncRooms(); renderAnnounce(); renderForm(); renderPlayers(); renderDraw(); renderBracket(); renderAdmin();
  ["players", "draw", "bracket", "admin"].forEach((t) => $("p-" + t).classList.toggle("hidden", t !== tab));
  document.body.classList.toggle("tab-bk", tab === "bracket"); if (tab === "bracket") requestAnimationFrame(drawBkLine);
  document.querySelectorAll(".t-tabs button").forEach((b) => b.classList.toggle("on", b.dataset.tab === tab));
  autoForfeit();
  updateChatUI();
  renderHistory();
  trackLogros();
}
// Guarda mi wallet y, cuando cambian los resultados, revisa si desbloqueé un logro
function trackLogros() {
  const w = me.slot && !(T.meta && T.meta.test) && myPW(), w2 = isDuo() ? T.pw2[me.slot] : ""; if (!w || !window.Logros) return; // tu Ronin personal; en duos, también la de la pareja (si juegas solo en un torneo de duos, cuentas como persona)
  Logros.maybe(db, w, (isDuo() ? "d" : "") + Object.values(T.bracket || {}).filter((m) => m.winner).length + ":" + ((T.meta && T.meta.status) || ""), w2);
}
document.querySelector(".t-tabs").addEventListener("click", (e) => { const b = e.target.closest("[data-tab]"); if (b) { tab = b.dataset.tab; window.vlog && vlog("torneo " + tab); renderNow(); } });

// ---------- Inscripción del jugador ----------
// Los Axies solo los puede leer su dueño (hasta la liberación) y se guardan aparte del resto de los datos
const readForm = () => { const loan = $("f-loan").checked, pw = myPW(); return { name: $("f-name").value.trim(), loan, pw, wallet: loan ? $("f-wallet").value.trim() : pw, ids: parseIds($("f-ids").value) }; };
const FIELD = { "f-name": "name", "f-wallet": "wallet", "f-ids": "ids" };
// Con el bracket armado, solo vale el permiso que dio el administrador supremo (lleva la marca «sup»)
const grantOk = (g) => !!g && (!T.bracket || g.sup === true);
const canGrant = () => staff() && (isOwner || !T.bracket);
const myGrant = () => { const g = me.slot && T.grants[me.slot]; return g && grantOk(g) ? g : null; };
let meTouched = false, loanTouched = false, pwSent = "", walSent = "", soloTouched = false;
const GATE_WHY = "Para inscribirte necesitas tu perfil: así tu progreso se guarda en la Sala de la Fama con tu Ronin personal, aunque juegues con una cuenta secundaria.";
function renderForm() {
  const mine = me.slot ? T.players[me.slot] || {} : null;
  $("me-form").classList.toggle("hidden", !mine);
  if (mine && playersLoaded) { // al confirmar, «Mi inscripción» se minimiza sola; se puede abrir y cerrar cuando quieras
    if (!meTouched) $("me-form").classList.toggle("min", !!mine.ready);
    const mn = $("me-form").classList.contains("min"), tt = window.t || ((k) => k);
    $("me-toggle").textContent = tt(mn ? "tMeShow" : "tMeHide") + (mn ? " ▾" : " ▴"); $("me-toggle").setAttribute("aria-expanded", String(!mn));
  }
  if (!mine || !playersLoaded) return;
  const s = me.slot, tst = !!T.meta.test, prof = !!myPW() || tst, duo = isDuo(); // en las pruebas no hace falta perfil
  $("f-gate").classList.toggle("hidden", prof);
  $("f-pwbox").classList.toggle("hidden", !myPW()); $("f-pw").textContent = myPW();
  $("f-duo").classList.toggle("hidden", !duo);
  $("f-name").maxLength = NMAX();
  $("f-name-l").textContent = duo ? ($("f-solo").checked ? "Tu nombre en este torneo (tu usuario, porque juegas solo)" : "Nombre del duo (se arma solo con los dos usuarios)") : "Tu nombre en este torneo (máx. 20). Viene con tu usuario; puedes poner otro apodo";
  // Mi Ronin personal queda registrada en mi puesto: de ahí sale mi progreso en la Sala de la Fama
  if (!tst && prof && !closed() && nrm(T.pw[s]) !== nrm(myPW()) && pwSent !== s + ":" + myPW()) { pwSent = s + ":" + myPW(); db.ref(`${base()}/pw/${s}`).set(myPW()).catch(showErr); }
  const rw = T.wallets[s] || "", remoteLoan = !!rw && prof && nrm(rw) !== nrm(myPW());
  if (!loanTouched) $("f-loan").checked = remoteLoan;
  const loan = $("f-loan").checked;
  $("f-walbox").classList.toggle("hidden", !loan);
  $("f-loan").disabled = closed() || !prof;
  if (!tst && prof && !loan && !closed() && !rw && walSent !== String(s)) { walSent = String(s); db.ref(`${base()}/wallets/${s}`).set(myPW()).catch(showErr); } // sin cuenta secundaria, juegas con tu Ronin personal
  // Trae lo que escribió el administrador (o otra pestaña) sin pisar lo que el jugador está escribiendo ahora
  const remote = { "f-name": mine.name || "", "f-wallet": rw, "f-ids": T.myIds.join(" ") };
  Object.entries(remote).forEach(([id, v]) => {
    if (id === "f-wallet" && loan && nrm(v) === nrm(myPW())) return; // acabas de marcar «cuenta secundaria» y aún no escribes la otra Ronin
    if (seen[id] !== v && document.activeElement !== $(id) && !(FIELD[id] in pendingSave)) { $(id).value = v; seen[id] = v; }
  });
  const nm0 = (prof && Perfil.name()) || localStorage.axieVisitorName;
  if (!mine.name && !nameFilled && nm0 && !$("f-name").value) { // trae tu usuario; en los duos se completa al elegir compañero
    nameFilled = true; const nm = nm0.slice(0, NMAX()); $("f-name").value = nm; seen["f-name"] = nm;
    if (!closed()) db.ref(`${base()}/players/${s}/name`).set(nm).catch(() => {});
  }
  const g = myGrant(), lockIds = closed() || (!!mine.ready && !g);
  $("f-name").disabled = closed() || duo; // en duos el nombre sale de los dos usuarios
  $("f-wallet").disabled = closed(); // nombre y wallet se pueden corregir aun con los Axies confirmados
  $("f-ids").disabled = lockIds;
  if (duo) {
    const pn2 = T.pn2[s], pw2 = T.pw2[s];
    const lockP = closed() || partnerLocked() || !prof;
    if (!soloTouched) $("f-solo").checked = !!mine.ready && !(pn2 && pw2); // confirmó sin compañero: juega solo
    const solo = $("f-solo").checked;
    $("f-solo").disabled = lockP; $("f-pbox").classList.toggle("hidden", solo);
    $("f-partner").disabled = $("btn-partner").disabled = lockP; $("btn-unpartner").disabled = lockP; $("btn-unpartner").classList.toggle("hidden", !(pn2 && pw2));
    $("f-pinfo").innerHTML = solo ? "🙋 Jugarás solo, con tu usuario y tu Ronin. Si luego encuentras compañero, quita la marca de «jugar solo» y elígelo." : pn2 && pw2 ? `✅ Compañero: <b>${esc(pn2)}</b> · <code>${esc(pw2.slice(0, 8))}…${esc(pw2.slice(-6))}</code>${lockP ? "" : " · ¿te equivocaste? Elige a otro en la lista o pulsa «Quitar»."}` : "Busca a tu compañero en la lista o escribe su usuario. Juegan con la misma cuenta y los mismos 10 Axies, y cada uno suma en su propio perfil.";
    paintPlist();
  }
  $("btn-ready").disabled = !prof;
  $("btn-ready").classList.toggle("hidden", !!mine.ready || closed());
  $("btn-change").classList.toggle("hidden", !(mine.ready && g && !closed()));
  $("btn-ack").classList.toggle("hidden", !mine.byAdmin);
  $("btn-alert").classList.toggle("hidden", !mine.ready || !!g || closed());
  $("btn-alert").textContent = mine.alert ? "⚠️ Administración avisada" : "⚠️ Avisar que hay un error en mis Axies";
  $("f-note").textContent = g && mine.ready
    ? `🔓 ${g.by} te dio permiso para cambiar UN Axie. Motivo: ${g.reason}. Cambia los Axies que necesites (quita y pon desde tu baúl, o edita tu lista) y pulsa «Guardar cambio»: se anunciará públicamente a todos.`
    : mine.byAdmin
      ? (mine.ready ? "El administrador cargó tus datos y los confirmó. Revisa que todo esté bien. Desde que entraste con tu código, tus Axies son privados: nadie más puede verlos ni editarlos."
                    : "El administrador dejó tus datos cargados. Revísalos y pulsa «Listo» cuando estés conforme. Desde que entraste con tu código, tus Axies son privados.")
      : mine.ready ? "Tus Axies están confirmados 🔒 y solo tú puedes verlos hasta que la administración libere los Axies. Para corregir uno, avisa: te darán un permiso y se anunciará el cambio."
                   : "🔐 Tus Axies son privados: nadie más (ni el administrador) puede verlos o editarlos. Tu progreso se guarda solo; nada queda fijo hasta que pulses «Listo».";
  const ids = parseIds($("f-ids").value);
  $("f-prev").innerHTML = thumbs(ids);
  $("f-count").textContent = `${ids.length}/10 Axies`;
  baulStart(); baulPaint();
}
// ---------- Mi baúl de Axies: los IDs del jugador se guardan en su cuenta (privado) para no buscarlos en cada torneo ----------
let baulFail = false, baulRef = null, baulData = {}, baulBulk = false, baulMarks = new Set(), baulQ = "", baulFavOnly = false;
const baulFav = (id) => (baulData[id] || 0) < 0; // favorito = valor guardado en negativo (sin tocar las reglas)
const baulParse = (raw) => [...new Set(String(raw).split(/[\s,;|]+/).map((x) => x.replace(/\D/g, "").slice(0, 10)).filter(Boolean))].slice(0, 200);
const baulIds = () => Object.keys(baulData).sort((a, b) => (baulFav(b) - baulFav(a)) || (Math.abs(baulData[b] || 0) - Math.abs(baulData[a] || 0)));
function baulStart() {
  if (baulRef || baulFail || !uid || typeof db === "undefined") return;
  baulRef = db.ref("chests/" + uid);
  baulRef.on("value", (s) => { baulData = s.val() || {}; baulPaint(); }, () => { baulFail = true; });
}
async function baulAdd(ids) {
  ids = (ids || []).map((x) => String(x).replace(/\D/g, "").slice(0, 10)).filter(Boolean);
  if (!ids.length || !uid) return 0;
  const up = {}, now = Date.now(); let n = 0;
  ids.forEach((id, i) => { if (!baulData[id]) { up[id] = now - i; n++; } });
  if (Object.keys(baulData).length + n > 200) { showErr("El baúl admite hasta 200 Axies. Quita algunos para añadir más."); return 0; }
  if (n) await db.ref("chests/" + uid).update(up).catch(showErr);
  return n;
}
function baulPaint() {
  chgPaint();
  const box = $("baul"); if (!box) return;
  const show = !!uid && (!!myPW() || !!(T.meta && T.meta.test));
  box.classList.toggle("hidden", !show); if (!show) return;
  const all = baulIds(), team = parseIds($("f-ids").value), lock = $("f-ids").disabled;
  const gm = grantMode(), swId = "", newOnes = new Set(gm ? chgSets(team).inn : []); // con permiso: el elegido para cambiar y el nuevo
  $("bl-n").textContent = all.length;
  $("bl-team").classList.toggle("hidden", !!(me.slot && (T.players[me.slot] || {}).ready)); // con los Axies confirmados ya están en el baúl y el único guardar es «Guardar cambio del Axie»
  const q = baulQ.replace(/\D/g, ""), nf = all.filter(baulFav).length, list = (q ? all.filter((id) => id.includes(q)) : all).filter((id) => !baulFavOnly || baulFav(id));
  $("bl-favf").textContent = `⭐ Favoritos (${nf})`; $("bl-favf").classList.toggle("on", baulFavOnly);
  $("bl-sel").textContent = `Equipo: ${team.length}/10`;
  $("bl-bulk").textContent = baulBulk ? "↩️ Cancelar" : "🗑️ Quitar varios";
  $("bl-del").classList.toggle("hidden", !baulBulk); $("bl-del").textContent = `Quitar marcados (${baulMarks.size})`;
  $("bl-grid").innerHTML = list.length ? list.map((id) => {
    const inTeam = team.includes(id), mk = baulMarks.has(id);
    return `<figure class="acard bl-c${inTeam ? " ok" : ""}${baulFav(id) ? " fv" : ""}${mk ? " mk" : ""}${gm && id === swId ? " sw" : ""}${gm && newOnes.has(id) ? " nw2" : ""}${lock && !baulBulk ? " off" : ""}" data-bid="${esc(id)}" title="${inTeam ? "En tu equipo" : "Tocar para usar"}"><img src="https://axiecdn.axieinfinity.com/axies/${esc(id)}/axie/axie-full-transparent.png" alt="Axie ${esc(id)}" loading="lazy" onerror="this.style.opacity=.3"><figcaption>#${esc(id)}</figcaption>${inTeam ? '<span class="bl-tag">✔ Equipo</span>' : ""}${baulBulk ? "" : `<button type="button" class="bl-s${baulFav(id) ? " on" : ""}" data-bfav="${esc(id)}" aria-label="${baulFav(id) ? "Quitar de favoritos" : "Marcar como favorito"}" title="${baulFav(id) ? "Quitar de favoritos" : "Marcar como favorito"}">${baulFav(id) ? "★" : "☆"}</button>` + '<button type="button" class="bl-x" data-bx="' + esc(id) + '" aria-label="Quitar del baúl">✕</button>'}</figure>`;
  }).join("") : `<p class="muted bl-empty">${all.length ? (baulFavOnly && !nf ? "Aún no tienes favoritos. Toca la ☆ de un Axie para marcarlo." : "Ningún Axie coincide con esa búsqueda.") : "Tu baúl está vacío. Añade IDs arriba, o confirma tus Axies y se guardan solos."}</p>`;
}
async function baulRemove(ids) {
  if (!ids.length || !uid) return;
  if (!(await ask({ icon: "🗑️", title: ids.length === 1 ? "¿Quitar este Axie del baúl?" : `¿Quitar ${ids.length} Axies del baúl?`, body: "Solo se quitan de tu baúl; no cambian tu inscripción ni tus torneos.", okLabel: "Sí, quitar" }))) return;
  const up = {}; ids.forEach((id) => { up[id] = null; });
  db.ref("chests/" + uid).update(up).catch(showErr); baulMarks.clear();
}
// Con permiso de la administración el jugador puede cambiar los Axies que necesite, en cualquier orden (se anuncia cuáles salieron y cuáles entraron)
const grantMode = () => { const mine = (me.slot && T.players[me.slot]) || {}; return !!(me.slot && mine.ready && myGrant() && !closed() && (T.myIds || []).length === 10); };
const chgSets = (t) => { const old = T.myIds || []; return { out: old.filter((x) => !t.includes(x)), inn: t.filter((x) => !old.includes(x)) }; };
function chgPaint() { // texto fijo junto al botón «Guardar cambio» (antes los avisos salían arriba y en el celular no se veían)
  const el = $("chg-hint"); if (!el) return;
  const on = grantMode(); el.classList.toggle("hidden", !on); if (!on) return;
  const t = parseIds($("f-ids").value), c = chgSets(t), ok = t.length === 10 && new Set(t).size === 10;
  el.classList.toggle("warn", !ok);
  el.textContent = !ok ? tv("chgCount", { n: t.length }) : c.inn.length ? tv("chgDone", { n: c.inn.length, a: c.out.map((x) => "#" + x).join(", "), b: c.inn.map((x) => "#" + x).join(", ") }) : tt("chgPick");
}
function baulToggleTeam(id) {
  const f = $("f-ids"); if (f.disabled) return;
  let t = parseIds(f.value);
  if (t.includes(id)) t = t.filter((x) => x !== id);
  else if (t.length >= 10) { $("f-note") && ($("f-note").textContent = "Ya tienes 10 Axies. Quita uno del equipo para poner otro."); return; }
  else t.push(id);
  f.value = t.join(" "); f.dispatchEvent(new Event("input", { bubbles: true })); baulPaint();
}
$("bl-grid").addEventListener("click", (e) => {
  const sf = e.target.closest("[data-bfav]"); if (sf) { const id = sf.dataset.bfav, v = Math.abs(baulData[id] || Date.now()); db.ref("chests/" + uid + "/" + id).set(baulFav(id) ? v : -v).catch(showErr); return; }
  const x = e.target.closest("[data-bx]"); if (x) { baulRemove([x.dataset.bx]); return; }
  const c = e.target.closest("[data-bid]"); if (!c) return; const id = c.dataset.bid;
  if (baulBulk) { baulMarks.has(id) ? baulMarks.delete(id) : baulMarks.add(id); baulPaint(); } else baulToggleTeam(id);
});
$("bl-q").addEventListener("input", () => { baulQ = $("bl-q").value; baulPaint(); });
$("bl-addb").addEventListener("click", async () => { const n = await baulAdd(baulParse($("bl-add").value)); $("bl-add").value = ""; if (n) baulQ = "", $("bl-q").value = ""; });
$("bl-add").addEventListener("keydown", (e) => { if (e.key === "Enter") $("bl-addb").click(); });
$("bl-ron").addEventListener("click", async () => {
  const w = window.Perfil && Perfil.pw && Perfil.pw(), b = $("bl-ron"); if (!w) return showErr("Tu perfil no tiene Ronin.");
  b.disabled = true; b.textContent = "⏳ Buscando…";
  try { const l = await Perfil.ownedAxies(w), n = await baulAdd(l); showErr(l.length ? `Se encontraron ${l.length} Axies en tu Ronin (${n} nuevos en el baúl).` : "Tu Ronin no tiene Axies."); }
  catch (e) { showErr(e.message); }
  b.disabled = false; b.textContent = "🔗 Traer mis Axies desde mi Ronin";
});
$("bl-team").addEventListener("click", () => baulAdd(parseIds($("f-ids").value)));
$("bl-favf").addEventListener("click", () => { baulFavOnly = !baulFavOnly; baulPaint(); });
$("bl-bulk").addEventListener("click", () => { baulBulk = !baulBulk; baulMarks.clear(); baulPaint(); });
$("bl-del").addEventListener("click", () => baulRemove([...baulMarks]).then(() => { baulBulk = false; baulPaint(); }));
$("f-ids").addEventListener("input", () => baulPaint());
$("btn-gate").addEventListener("click", () => window.Perfil && Perfil.open({ why: GATE_WHY }));
// ¿Cuenta prestada? Si no, juegas con tu Ronin personal. Si sí, la Ronin de esa cuenta es la que verán tus rivales
$("f-loan").addEventListener("change", () => {
  loanTouched = true; const s = me.slot; if (!s || closed()) return;
  const on = $("f-loan").checked, pw = myPW();
  $("f-walbox").classList.toggle("hidden", !on);
  if (on) { const w = $("f-wallet"); if (nrm(w.value) === nrm(pw)) { w.value = ""; seen["f-wallet"] = ""; } w.focus(); }
  else if (pw) { $("f-wallet").value = pw; seen["f-wallet"] = pw; delete pendingSave.wallet; db.ref(`${base()}/wallets/${s}`).set(pw).catch(showErr); }
});
// Duos: el compañero se elige de la lista de jugadores registrados (su Ronin personal sale de su propio perfil)
let plistCache = null, plistLoading = false;
function paintPlist() {
  const box = $("f-plist"), s = me.slot, mine = T.players[s] || {};
  if (!box) return;
  const can = s && isDuo() && !closed() && !partnerLocked(mine) && myPW() && !$("f-solo").checked;
  box.classList.toggle("hidden", !can); if (!can) return;
  if (!plistCache) { if (!plistLoading) { plistLoading = true; box.textContent = "Cargando jugadores…"; Perfil.list().then((l) => { plistCache = l; plistLoading = false; paintPlist(); }).catch((e) => { plistLoading = false; box.textContent = "No se pudo cargar la lista: " + e.message; }); } return; }
  const q = $("f-partner").value.trim().toLowerCase().replace(/^@/, ""), cur = T.pn2[s] || "";
  const usedBy = {}; Object.keys(T.pn2).forEach((k) => { if (+k !== s && T.pn2[k]) usedBy[String(T.pn2[k]).toLowerCase()] = k; });
  const rows = plistCache.filter((r) => nrm(r.pw) !== nrm(myPW()) && (!q || r.u.toLowerCase().includes(q)));
  const html = rows.length ? rows.map((r) => `<button type="button" class="pl-row${r.u === cur ? " on" : ""}" data-pl="${esc(r.u)}" role="option"><b>${esc(r.u)}</b><small>${r.u === cur ? "✔ elegido" : usedBy[r.u.toLowerCase()] ? "ya está en el puesto #" + usedBy[r.u.toLowerCase()] : esc(r.pw.slice(0, 6) + "…" + r.pw.slice(-4))}</small></button>`).join("") : `<p class="pl-empty">${q ? "Nadie coincide con «" + esc(q) + "». Si tu compañero aún no tiene perfil, pídele que lo cree." : "Todavía no hay otros jugadores registrados."}</p>`;
  if (box._h !== html) { const top = box.scrollTop; box.innerHTML = html; box._h = html; box.scrollTop = top; }
}
const partnerLocked = () => !!T.bracket && drawDone(); // se puede cambiar de compañero hasta que empiecen las series
async function pickPartner(r) {
  const s = me.slot, out = $("f-pinfo"); if (!s || closed() || partnerLocked()) return;
  if (nrm(r.pw) === nrm(myPW())) { out.textContent = "Ese eres tú: tu compañero debe ser otra persona."; return; }
  soloTouched = true; $("f-solo").checked = false;
  const team = `${Perfil.name()} & ${r.u}`.slice(0, 40);
  $("f-name").value = team; seen["f-name"] = team; $("f-partner").value = "";
  db.ref(base()).update({ [`pw2/${s}`]: r.pw, [`pn2/${s}`]: r.u, [`players/${s}/name`]: team, [`players/${s}/joined`]: true }).catch(showErr);
}
// Jugar solo en un torneo de duos: sin compañero, con tu usuario y tu Ronin
$("me-h").addEventListener("click", () => { meTouched = true; $("me-form").classList.toggle("min"); renderForm(); });
$("f-solo").addEventListener("change", () => {
  soloTouched = true; const s = me.slot; if (!s || closed() || partnerLocked()) return;
  if ($("f-solo").checked) {
    const nm = (Perfil.name() || "").slice(0, 40);
    if (nm) { $("f-name").value = nm; seen["f-name"] = nm; }
    db.ref(base()).update({ [`pw2/${s}`]: null, [`pn2/${s}`]: null, ...(nm ? { [`players/${s}/name`]: nm } : {}) }).catch(showErr);
  }
  renderForm();
});
$("btn-partner").addEventListener("click", async () => {
  const s = me.slot, out = $("f-pinfo"); if (!s || closed() || partnerLocked()) return;
  if (!myPW()) return window.Perfil && Perfil.open({ why: GATE_WHY });
  const q = $("f-partner").value.trim(); if (!q) { out.textContent = "Escribe para buscar o toca un jugador de la lista."; return; }
  out.textContent = "Buscando…";
  let r = null; try { r = await Perfil.lookup(q); } catch (e) { out.textContent = "No se pudo buscar: " + e.message; return; }
  if (!r) { out.textContent = "No hay ningún perfil con ese usuario. Pídele a tu compañero que cree el suyo primero."; return; }
  pickPartner(r);
});
$("btn-unpartner").addEventListener("click", () => {
  const s = me.slot; if (!s || closed() || partnerLocked()) return;
  const nm = (Perfil.name() || "").slice(0, 40);
  $("f-name").value = nm; seen["f-name"] = nm;
  db.ref(base()).update({ [`pw2/${s}`]: null, [`pn2/${s}`]: null, [`players/${s}/name`]: nm }).catch(showErr);
});
$("f-plist").addEventListener("click", (e) => { const b = e.target.closest("[data-pl]"); if (!b || !plistCache) return; const r = plistCache.find((x) => x.u === b.dataset.pl); if (r) pickPartner(r); });
$("f-partner").addEventListener("input", paintPlist);
$("f-partner").addEventListener("keydown", (e) => { if (e.key === "Enter") $("btn-partner").click(); });
// Se guarda solo el campo que cambió, para no borrar lo que otra persona haya cargado en los demás
Object.keys(FIELD).forEach((id) => $(id).addEventListener("input", () => {
  const mine = T.players[me.slot] || {};
  if (!me.slot || closed()) return;
  const ids = parseIds($("f-ids").value);
  $("f-prev").innerHTML = thumbs(ids); $("f-count").textContent = `${ids.length}/10 Axies`;
  if (id === "f-ids" && mine.ready) return; // con los Axies confirmados solo se cambia con «Guardar cambio»
  pendingSave[FIELD[id]] = id === "f-ids" ? ids : $(id).value.trim();
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    const p = pendingSave, s = me.slot, up = { [`players/${s}/joined`]: true }; pendingSave = {};
    if (p.name) up[`players/${s}/name`] = p.name.slice(0, NMAX());
    if (p.wallet) up[`wallets/${s}`] = p.wallet.slice(0, 60);
    if (p.ids && p.ids.length) { up[`ids/${s}/l`] = p.ids; up[`players/${s}/n`] = p.ids.length; }
    db.ref(base()).update(up).catch(showErr);
  }, 500);
}));
$("btn-ack").addEventListener("click", () => db.ref(`${base()}/players/${me.slot}/byAdmin`).set(null));
$("btn-ready").addEventListener("click", async () => {
  const tst = !!(T.meta && T.meta.test);
  if (!myPW() && !tst) return window.Perfil && Perfil.open({ why: GATE_WHY });
  const d = readForm(), s = me.slot;
  // Los avisos salen en una ventana (antes salían en una nota pequeña arriba que se borraba sola y parecía que el botón no hacía nada)
  const fail = (t, title, focusId) => {
    $("f-note").textContent = t;
    const go = () => { const el = focusId && $(focusId); if (el) { el.scrollIntoView({ block: "center", behavior: "smooth" }); try { el.focus({ preventScroll: true }); } catch (e) { /* sigue */ } } };
    return window.modalBox ? window.modalBox({ icon: "⚠️", title: title || "Falta algo para confirmar", body: t, buttons: [{ label: "Entendido", kind: "gold", value: true }] }).then(go) : (window.alert(t), go());
  };
  const ids10 = d.ids.length === 10 && new Set(d.ids).size === 10;
  if (isDuo() && !tst && !$("f-solo").checked && !(T.pw2[s] && T.pn2[s])) {
    const q = $("f-partner").value.trim(); // escribió el usuario pero no pulsó «Elegir»: lo elegimos por él
    if (q && !partnerLocked()) {
      let r = null; try { r = await Perfil.lookup(q); } catch (e) { /* cae al aviso de abajo */ }
      if (r && nrm(r.pw) !== nrm(myPW())) { await pickPartner(r); return fail(`Elegimos a «${r.u}» como tu compañero. Revisa que sea la persona correcta y pulsa «Listo» otra vez para confirmar.`, "Compañero elegido", "btn-ready"); }
      if (!r) return fail(`No encontramos ningún perfil con el usuario «${q}». Pídele a tu compañero que cree su perfil primero, o elígelo de la lista.`, "No encontramos a tu compañero", "f-partner");
    }
    return fail("Antes de confirmar, elige a tu compañero: escribe su usuario en «Usuario de tu compañero» y pulsa «Elegir», o tócalo en la lista. Si no tienes compañero, marca «Voy a jugar solo».", "Falta tu compañero", "f-partner");
  }
  if (!d.name) return fail("Falta el nombre en este torneo.", "Falta el nombre", "f-name");
  if (!/^(ronin:)?0x[a-fA-F0-9]{40}$/.test(d.wallet)) return fail(d.loan ? "Escribe una dirección Ronin válida para la cuenta secundaria (empieza por ronin:0x… o 0x…, con 40 caracteres)." : "Tu Ronin personal no es válida. Revisa tu perfil.", "Ronin no válida", d.loan ? "f-wallet" : "");
  if (!ids10) return fail(d.ids.length !== 10 ? `Tienes ${d.ids.length} de 10 Axies. Escribe 10 IDs distintos, separados por espacios.` : "Hay IDs repetidos. Escribe 10 IDs distintos.", "Faltan Axies", "f-ids");
  if (d.loan && nrm(d.wallet) === nrm(d.pw)) return fail("Marcaste «cuenta secundaria» pero escribiste tu propia Ronin. Desmarca la casilla, o escribe la Ronin de la cuenta secundaria.", "Cuenta secundaria", "f-wallet");
  if (!(await ask({ icon: "🔒", title: "¿Confirmar tus 10 Axies?", body: "Después de confirmar no podrás modificarlos. Si te equivocas, la administración puede darte un permiso para cambiar un Axie y se anunciará públicamente.", okLabel: "Sí, confirmar mis Axies" }))) return;
  db.ref(base()).update({ [`players/${s}/name`]: d.name.slice(0, NMAX()), [`players/${s}/joined`]: true, [`players/${s}/n`]: 10, [`players/${s}/byAdmin`]: null, [`players/${s}/alert`]: null, [`wallets/${s}`]: d.wallet.slice(0, 60), ...(tst ? {} : { [`pw/${s}`]: d.pw }), [`ids/${s}/l`]: d.ids, [`players/${s}/ready`]: true }).then(() => baulAdd(d.ids)).catch((e) => { showErr(e); fail("No se pudo guardar la confirmación: " + ((e && e.message) || e) + ". Revisa tu conexión y vuelve a intentarlo. Si sigue igual, avisa a la administración.", "No se confirmó"); });
});
// Cambio de UN Axie con permiso: se anuncia a todos, con el motivo que escribió la administración
$("btn-change").addEventListener("click", async () => {
  const g = myGrant(), s = me.slot, old = T.myIds, nw = parseIds($("f-ids").value);
  const warn = (body, icon, title) => window.modalBox ? window.modalBox({ icon: icon || "⚠️", title: title || tt("chgWarnT"), body, buttons: [{ label: "Entendido", kind: "gold", value: true }] }) : (window.alert(body), Promise.resolve());
  if (!g) return warn(tv("chgFail", { e: "ya no tienes permiso de cambio" }), "⚠️", tt("chgFailT"));
  if (nw.length !== 10 || new Set(nw).size !== 10) return warn(tv("chgCount", { n: nw.length }));
  const c = chgSets(nw); if (!c.inn.length) return warn(tt("chgNone"));
  const a = c.out.map((x) => "#" + x).join(", "), b = c.inn.map((x) => "#" + x).join(", ");
  if (!(await ask({ icon: "✏️", title: `¿Cambiar ${c.inn.length} Axie${c.inn.length > 1 ? "s" : ""}?`, body: `${a} ${c.inn.length > 1 ? "serán reemplazados" : "será reemplazado"} por ${b}. Se anunciará a todos que modificaste tus Axies con permiso de la administración, junto con el motivo. Solo tienes un permiso: después de guardar ya no podrás cambiar más.`, okLabel: "Sí, guardar el cambio" }))) return;
  const name = (T.players[s] || {}).name || "Jugador " + s;
  $("btn-change").disabled = true;
  try {
    await db.ref(base()).update({
      [`ids/${s}/l`]: nw, [`grants/${s}`]: null,
      [`editsec/${g.cid}`]: { slot: String(s), pos: Math.max(0, old.indexOf(c.out[0])), old: c.out[0] || old[0] || "0", new: c.inn[0], n: c.inn.length, olds: c.out.join(" "), news: c.inn.join(" ") },
      [`edits/${g.cid}`]: { type: "change", slot: String(s), pos: Math.max(0, old.indexOf(c.out[0])), n: c.inn.length, by: name, reason: g.reason, at: TS() }
    });
    baulAdd(c.inn);
    warn(tv("chgOk", { a, b }), "✅", tt("chgOkT"));
  } catch (e) { warn(tv("chgFail", { e: (e && e.message) || e }), "⚠️", tt("chgFailT")); }
  finally { $("btn-change").disabled = false; }
});
$("btn-alert").addEventListener("click", () => db.ref(`${base()}/players/${me.slot}/alert`).set(true));

function renderRelease() {
  if (!T.meta) return "";
  const m = T.meta, n = m.size;
  if (T.released) return `<div class="t-card rel ok"><h3>🔓 Axies liberados</h3><p class="muted">Los Axies de todos son visibles desde ${T.released.at ? new Date(T.released.at).toLocaleString("es", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }) : "ahora"}. Liberó: ${esc(T.released.by)}.</p></div>`;
  if (m.status !== "registro") return "";
  if (!allReady()) return `<div class="t-card rel"><h3>🔐 Axies ocultos</h3><p class="muted">Cada jugador ve solo los suyos. La liberación se podrá iniciar cuando todos estén listos (<b>${readyCount()}/${n}</b>).</p></div>`;
  return staff() && (me.admin || isOwner || me.helper)
    ? `<div class="t-card rel go"><h3>✅ Todos están listos</h3><p>Al iniciar la liberación, los Axies de todos pasan a ser visibles y se habilita el sorteo. No se puede deshacer.</p><button type="button" id="btn-release" class="action-pill gold">🔓 Iniciar la liberación de los Axies</button></div>`
    : '<div class="t-card rel"><h3>✅ Todos están listos</h3><p class="muted">Esperando a que la administración inicie la liberación de los Axies.</p></div>';
}
async function releaseAxies() {
  if (!staff() || T.released || !allReady()) return;
  if (!(await ask({ icon: "🔓", title: "¿Iniciar la liberación de los Axies?", body: "Todos los participantes y espectadores podrán ver los 10 Axies de cada jugador, y se habilitará el sorteo. A partir de aquí los cambios solo se pueden hacer con permiso y quedan anunciados.", okLabel: "Sí, liberar los Axies" }))) return;
  db.ref(`${base()}/released`).set({ at: TS(), by: byName() }).catch(showErr);
}

// ---------- Salas de los enfrentamientos en curso (para mostrar baneos y estado en Participantes) ----------
const rgRefs = {};
let elimOpen = false;
const duelFocus = {}; // enfrentamiento -> puesto que se ve en grande (0 = los dos iguales)
document.addEventListener("toggle", (e) => { if (e.target.classList && e.target.classList.contains("elim")) elimOpen = e.target.open; }, true);
function activeMatches() {
  if (!T.bracket || !T.draw || !drawDone() || !T.meta || T.meta.status !== "progreso") return [];
  return Object.values(T.bracket).filter((m) => m.a && m.b && !m.winner);
}
function syncRooms() {
  const want = {}; activeMatches().forEach((m) => (want[m.id + "|" + roomCode(m)] = m));
  Object.keys(rgRefs).forEach((k) => { if (!want[k]) { rgRefs[k].off(); delete rgRefs[k]; delete T.rg[k.split("|")[0]]; } });
  Object.entries(want).forEach(([k, m]) => {
    if (rgRefs[k]) return;
    rgRefs[k] = db.ref("rooms/" + roomCode(m) + "/game");
    rgRefs[k].on("value", (sn) => { T.rg[m.id] = sn.val(); if (tab === "players") renderPlayers(); }, () => {});
  });
}
const eliminated = () => {
  const out = new Set();
  Object.values(T.bracket || {}).forEach((m) => { if (m.winner && m.a && m.b && (m.br === "L" || m.id === "GF")) out.add(m.winner === m.a ? m.b : m.a); });
  return out;
};
function renderPlayers() {
  const n = T.meta.size, rel = !!T.released;
  const act = activeMatches(), inFight = new Set(), out = eliminated();
  act.forEach((m) => { inFight.add(m.a); inFight.add(m.b); });
  let h = renderRelease() + '<nav class="pnav" aria-label="Ir a un jugador">';
  for (let i = 1; i <= n; i++) { const p = T.players[i]; h += `<a href="#pl-${i}" class="${p && p.ready ? "ok" : ""}${out.has(i) ? " out" : ""}"><b>${i}</b> ${avOf(i, "xs")}${p && p.name ? esc(p.name) : "Vacante"}</a>`; }
  h += "</nav>";
  const card = (i, cls, extra, bans) => {
    let h = "";
    const p = T.players[i], st = !p || !(p.joined || p.name) ? "vac" : p.ready ? "ok" : "wip", own = i === me.slot;
    h += `<article id="pl-${i}" class="pcard ${st}${own ? " mine" : ""}${cls}"><header><span class="num">${i}</span>${avOf(i, "md")}<h3>${p && p.name ? esc(p.name) : "Vacante"}</h3><span class="pill">${{ vac: "Vacante", wip: "Preparando…", ok: "Listo" }[st]}${p && p.alert ? " · ⚠️ revisión" : ""}</span><small>${own ? "Tú" : claimed(i) ? "🔐" : ""}</small></header>`;
    h += extra;
    { const acL = (w, k) => (/^0x[a-f0-9]{40}$/i.test(String(w || "")) ? `<a class="ac-link" href="https://axieclassic.com/profile/${String(w).toLowerCase()}?period=offseason" target="_blank" rel="noopener noreferrer">${tt(k)}</a>` : ""); // abre el perfil público del jugador (sus últimas repeticiones) en otra pestaña
      const gw = String(T.wallets[i] || "").toLowerCase(), ls = gw ? acL(gw, "acLink") : acL(T.pw[i], "acLink"); if (ls) h += `<div class="ac-links">${ls}</div>`; }
    if (isDuo() && T.pn2[i]) h += `<p class="duo-with">👥 Duo</p>`;
    else if (isDuo() && p && p.ready) h += `<p class="duo-with">🙋 Juega solo</p>`;
    if (st !== "vac") {
      const ids = idsOf(i);
      const bn = bans || [];
      if (ids.length) h += `<div class="acards">${thumbs(ids, bn)}</div>`;
      else if (p && (p.ready || p.n)) { // Axies ocultos: los baneados se ven dentro de la misma cuadrícula, el resto sigue con candado
        const tot = p.ready ? 10 : Math.min(10, p.n || 0);
        h += `<div class="acards">${thumbs(bn, bn)}${'<figure class="acard lock"><span>🔒</span><figcaption>Oculto</figcaption></figure>'.repeat(Math.max(0, tot - bn.length))}</div>`;
      }
    } else h += '<p class="muted">Esperando a que alguien entre con su código.</p>';
    if (T.wallets[i]) h += `<div class="wallet"><code>${esc(T.wallets[i])}</code><button type="button" class="mini-btn" data-copy="${esc(T.wallets[i])}">Copiar</button></div>`;
    if (staff() && p && p.ready && !rel && !claimed(i) && T.meta.status === "registro") h += `<button type="button" class="hud-btn" data-unlock="${i}">🔓 Desbloquear</button>`;
    h += "</article>";
    return h;
  };
  const bansOf = (m, i) => { const g = T.rg[m.id], team = g && g["p" + seatOf(m, i) + "Axies"]; return (team || []).filter((x) => x.banned).map((x) => x.id); };
  const phaseTxt = (g) => !g ? "Aún no entran a la sala de baneos" : { LOBBY: "Entrando a la sala…", COIN_CALL: "Sorteo de moneda", COIN_FLIP: "Sorteo de moneda", COIN_DECIDE: "Eligiendo ventaja", BLIND: "Baneo oculto en curso", SEQ_DRAFT: "Baneando…", COMPLETED: "Baneos listos · partidas en curso" }[g.phase] || "En sala";
  // Enfrentamientos en curso: arriba, con marcador, baneos y borde animado
  act.sort((x, y) => (lastNums[x.id] || 0) - (lastNums[y.id] || 0)).forEach((m) => {
    const g = T.rg[m.id], k = Math.ceil(Math.log2(n)), inBans = !!g && /^(BLIND|SEQ_DRAFT|COMPLETED)/.test(g.phase || ""), ba = inBans ? bansOf(m, m.a) : [], bb = inBans ? bansOf(m, m.b) : []; // los baneos solo existen desde que entran a la sala de baneos
    const f = duelFocus[m.id] || 0, big = (s) => (f ? (f === s ? " focused" : " shrunk") : "");
    const fbtn = (s) => `<div class="focus-row"><button type="button" class="hud-btn" data-focus="${esc(m.id)}|${s}">${f === s ? "↩ Ver los dos" : "🔍 Ampliar vista"}</button><span class="who-badge">${s === me.slot ? "Tú" : claimed(s) ? "🔐" : ""}</span></div>`;
    const extra = (ids, s) => fbtn(s) + (inBans && ids.length ? `<div class="pbans"><b>🚫 Axies baneados: ${ids.length}</b></div>` : "");
    h += `<section class="duel"><div class="duel-head"><span>⚔️ ${esc(roundName(m, k))}${lastNums[m.id] ? " · #" + lastNums[m.id] : ""} · mejor de ${m.bo}</span><span class="duel-state">${phaseTxt(g)}</span></div>`
      + `<div class="duel-score"><strong>${m.wa || 0} - ${m.wb || 0}</strong></div>`
      + `<div class="duel-cards${f ? " has-focus" : ""}">${card(m.a, " fighting" + big(m.a), extra(ba, m.a), ba)}${card(m.b, " fighting" + big(m.b), extra(bb, m.b), bb)}</div></section>`;
  });
  const rest = [], gone = [];
  for (let i = 1; i <= n; i++) if (!inFight.has(i)) (out.has(i) ? gone : rest).push(i);
  rest.forEach((i) => (h += card(i, "", "")));
  if (gone.length) h += `<details class="elim"${elimOpen ? " open" : ""}><summary><span>💀 Eliminados (${gone.length})</span><i class="arr" aria-hidden="true"></i></summary>${gone.map((i) => card(i, " out", "")).join("")}</details>`;
  $("players-grid").innerHTML = h;
  const pr = Object.values(T.presence);
  $("presence").textContent = `🟢 Conectados (${pr.length}): ` + pr.map((p) => `${p.n} (${p.r})`).join(", ");
}

// ---------- Anuncios públicos: permisos de edición y Axies modificados ----------
function renderAnnounce() {
  const box = $("announce"), list = Object.entries(T.edits || {}).map(([id, e]) => ({ id, ...e })).sort((a, b) => (b.at || 0) - (a.at || 0));
  const disp = Object.values(T.bracket || {}).filter((x) => x.dispute && !x.winner && x.a && x.b);
  box.classList.toggle("hidden", !list.length && !disp.length);
  if (!list.length && !disp.length) return;
  const nm = (s) => `<b>#${esc(s)} ${esc((T.players[s] || {}).name || "Jugador " + s)}</b>`;
  const when = (t) => (t ? `<time>${new Date(t).toLocaleString("es", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}</time>` : "");
  const xb = (e) => (staff() ? `<button type="button" class="an-x" data-delann="${esc(e.id)}" aria-label="Borrar anuncio" title="Borrar anuncio">🗑️</button>` : "");
  const item = (e) => {
    const why = `<span class="why">Motivo: ${esc(e.reason)}</span>`;
    if (e.type === "grant") return `<div class="an grant">${xb(e)}<span>🔓 ${esc(e.by)} permitió a ${nm(e.slot)} modificar un Axie.</span>${why}${when(e.at)}</div>`;
    if (e.type === "revoke") return `<div class="an rev">${xb(e)}<span>🚫 ${esc(e.by)} canceló el permiso de edición de ${nm(e.slot)}.</span>${when(e.at)}</div>`;
    const sec = T.sec[e.id], det = sec ? ` Cambió <b>${sec.news ? sec.olds.split(" ").map((x) => "#" + esc(x)).join(", ") : "#" + esc(sec.old)}</b> por <b>${sec.news ? sec.news.split(" ").map((x) => "#" + esc(x)).join(", ") : "#" + esc(sec.new)}</b>.` : " Los IDs se mostrarán cuando se liberen los Axies.";
    return `<div class="an chg">${xb(e)}<span>✏️ ${nm(e.slot)} modificó el Axie n.º ${(+e.pos || 0) + 1} de su lista.${det}</span>${why}${when(e.at)}</div>`;
  };
  const dsp = disp.map((x) => `<div class="an dsp"><span>⚠️ Disputa en la partida #${lastNums[x.id] || "—"}: ${pl(x.a)} y ${pl(x.b)} no coincidieron 3 veces sobre el resultado final de la serie.${staff() ? " Decide quién ganó:" : " La administración decidirá."}</span>${staff() ? `<span class="dbtns"><button type="button" class="hud-btn" data-dis="${x.id}|a">Ganó ${pn(x.a)}</button><button type="button" class="hud-btn" data-dis="${x.id}|b">Ganó ${pn(x.b)}</button></span>` : ""}</div>`).join("");
  box.innerHTML = `<h3>📢 Anuncios</h3>${dsp}${list.slice(0, 3).map(item).join("")}${list.length > 3 ? `<details><summary>Ver ${list.length - 3} anterior(es)</summary>${list.slice(3).map(item).join("")}</details>` : ""}`;
}

// ---------- Sorteo: carrera de botes ----------
const firstId = (s) => idsOf(s)[0];
const racer = (s, cls = "") => firstId(s)
  ? `<img class="racer ${cls}" src="https://axiecdn.axieinfinity.com/axies/${esc(firstId(s))}/axie/axie-full-transparent.png" alt="" onerror="this.style.opacity=.3">`
  : `<span class="racer emo ${cls}">🛶</span>`;
function raceResult(d) {
  const { order } = simulate(d.seed, T.meta.size, d.duration);
  $("race-res").innerHTML = '<h3 class="bsec">Orden de llegada</h3><div class="order">' + order.map((s, i) => `<span>${i + 1}° ${racer(s, "mini")} ${pl(s)}</span>`).join("") + "</div>";
}
function playRace(startAt) {
  cancelAnimationFrame(raf);
  const d = T.draw, n = T.meta.size, { hist, max } = simulate(d.seed, n, d.duration);
  $("race").innerHTML = Array.from({ length: n }, (_, i) => `<div class="lane"><span class="lname"><b>#${i + 1}</b> ${pn(i + 1)}</span><div class="track">${racer(i + 1)}</div></div>`).join("");
  $("race-res").innerHTML = "";
  const boats = $("race").querySelectorAll(".racer");
  const tick = () => {
    const el = Math.max(0, Math.min((now() - startAt) / 1000, d.duration)), k = Math.floor(el * 10);
    boats.forEach((b, i) => (b.style.left = `calc(${(hist[i][k] / max) * 100}% - ${(hist[i][k] / max) * 60}px)`));
    if (el < d.duration) raf = requestAnimationFrame(tick); else raceResult(d);
  };
  tick();
}
const playedCount = () => (T.bracket ? Object.values(T.bracket).filter((m) => m.winner || (m.wb || 0) > 0 || (m.wa || 0) > (m.id === "GF" ? 1 : 0)).length : 0);
const drawStarted = () => playedCount() > 0;
function renderDraw() {
  const m = T.meta, n = m.size, d = T.draw, keep = $("race-dur") ? $("race-dur").value : "15";
  const raceCtl = '<label class="field-label" for="race-dur">Duración de la carrera</label><select id="race-dur" class="text-input"><option value="10">10 segundos</option><option value="15">15 segundos</option><option value="20">20 segundos</option></select>';
  let h = "";
  if (m.status === "registro") {
    h = !allReady() ? `<p>Faltan participantes por confirmar sus Axies: <strong>${readyCount()}/${n}</strong>. El sorteo se habilita cuando todos estén listos y se liberen los Axies.</p>`
      : !T.released ? (staff() ? '<p>Todos están listos. Primero hay que iniciar la liberación de los Axies.</p><button type="button" id="btn-release" class="action-pill gold">🔓 Iniciar la liberación de los Axies</button>' : "<p>Todos están listos. Esperando a que la administración libere los Axies para hacer el sorteo…</p>")
      : staff() ? `<div class="draw-opts"><div class="draw-opt"><h4>🎲 Sorteo con carrera</h4><p class="muted">Cada participante corre con el <strong>primer Axie de su lista</strong>. El orden de llegada define el sembrado: el 1.º enfrenta al último, el 2.º al penúltimo, y quien llegue antes será Jugador 1 en los baneos.</p>${raceCtl}<button type="button" id="btn-draw" class="action-pill gold">Iniciar carrera</button></div><div class="draw-opt"><h4>✍️ Sorteo manual</h4><p class="muted">Tú defines la posición de cada participante, por ejemplo con el resultado de una carrera hecha por fuera. Se avisará a todos que el sorteo fue manual.</p><button type="button" id="btn-manual" class="action-pill dark">Armar sorteo manual</button></div></div>`
      : "<p>Todos están listos. Esperando a que el administrador haga el sorteo…</p>";
  } else if (d) {
    h = d.manual
      ? `<div class="notice">✍️ Este sorteo fue hecho manualmente por el administrador.</div><div class="order">${(d.order || []).map((s, i) => `<span><b>${i + 1}</b> ${pl(s)}</span>`).join("")}</div>`
      : '<button type="button" id="btn-replay" class="action-pill dark">🔁 Ver repetición del sorteo</button>';
    if (staff()) {
      const pc = playedCount();
      h += pc
        ? '<div class="notice lock">🔒 El sorteo ya no se puede modificar ni repetir: el torneo ya empezó y hay partidas con resultado o puntos.</div>'
      : `<div class="draw-opt"><h4>Modificar el sorteo</h4>${pc ? `<p class="notice warn">⚠️ Ya hay ${pc} partida(s) con puntos o resultado. Si modificas el sorteo, el bracket se rehace desde cero y esos resultados se pierden.</p>` : '<p class="muted">Puedes rehacer el sorteo y el bracket se actualiza con los cambios.</p>'}<div class="mng-btns"><button type="button" id="btn-manual" class="hud-btn">✍️ Modificar manualmente</button></div>${raceCtl}<button type="button" id="btn-draw" class="hud-btn">🎲 Repetir con carrera</button></div>`;
    }
  }
  $("draw-ctl").innerHTML = h;
  if ($("race-dur")) $("race-dur").value = keep;
  if (d && d.at && d.at !== playedAt) {
    playedAt = d.at;
    if (d.manual) { cancelAnimationFrame(raf); $("race").innerHTML = ""; $("race-res").innerHTML = ""; return; }
    const left = d.at + d.duration * 1000 - now();
    if (left > -3000) { tab = "draw"; playRace(d.at); setTimeout(render, Math.max(0, left + 1200)); } else { raceResult(d); }
  }
}

// ---------- Sorteo manual ----------
const norm = (s) => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
// Convierte un listado pegado (columna de Excel, uno por línea) en la posición de cada participante
function parseOrder(text, n) {
  const names = {}; for (let s = 1; s <= n; s++) names[s] = norm((T.players[s] || {}).name || "");
  const lines = String(text).split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((line) => {
    const cells = line.split(/\t|;/).map((x) => x.trim()).filter(Boolean);
    const cell = (cells.find((x) => /[a-zA-Z]/.test(x) && !/^\+?[\d.,:]+\s*s$/i.test(x)) || cells[0] || "").replace(/^\s*\d+\s*[.)\-:]\s*/, "");
    return cell;
  }).filter((cell) => !/^(rank|puesto|name|nombre|time|tiempo|pos)/i.test(cell));
  const out = lines.map(() => 0), used = new Set();
  const score = (a, q) => { if (!a || !q) return 0; if (a === q) return 100; const m = Math.min(a.length, q.length); if (m < 3) return 0; const s = a.startsWith(q) || q.startsWith(a) ? 80 : a.includes(q) || q.includes(a) ? 60 : 0; return s ? s - Math.abs(a.length - q.length) / 100 : 0; };
  [100, 1].forEach((min, pass) => lines.forEach((cell, li) => {
    if (out[li]) return;
    if (/^\d+$/.test(cell) && +cell >= 1 && +cell <= n && !used.has(+cell)) { out[li] = +cell; used.add(+cell); return; } // número de participante
    const q = norm(cell); let best = 0, bs = 0;
    for (let s = 1; s <= n; s++) { if (used.has(s)) continue; const sc = score(names[s], q); if (sc >= min && sc > bs && (pass === 1 || sc === 100)) { bs = sc; best = s; } }
    if (best) { out[li] = best; used.add(best); }
  }));
  return Array.from({ length: n }, (_, i) => out[i] || 0);
}
async function manualDraw() {
  if (!staff() || !T.meta) return;
  const info = (o) => window.modalBox({ icon: o.icon, title: o.title, body: o.body, buttons: [{ label: "Entendido", kind: "gold", value: true }] });
  const pc = T.draw ? playedCount() : 0;
  if (pc) { await info({ icon: "🔒", title: "Sorteo cerrado", body: "El torneo ya empezó: hay partidas con resultado o puntos. El sorteo ya no se puede modificar." }); return; }
  const n = T.meta.size, cur = T.draw ? (T.draw.manual ? T.draw.order || [] : simulate(T.draw.seed, n, T.draw.duration).order) : [];
  const optList = ['<option value="0">— elegir —</option>'].concat(Array.from({ length: n }, (_, i) => `<option value="${i + 1}">#${i + 1} ${esc((T.players[i + 1] || {}).name || "sin nombre")}</option>`)).join("");
  const rows = Array.from({ length: n }, (_, i) => `<div class="mrow3"><span class="num">${i + 1}</span><select class="text-input">${optList}</select></div>`).join("");
  const sels = () => [...document.querySelectorAll("#md-grid select")];
  const refresh = () => {
    const vals = sels().map((s) => +s.value), lay = n === 6 ? [3, 6, 4, 5] : seedLayout(n), nm = (p) => (vals[p - 1] ? esc((T.players[vals[p - 1]] || {}).name || "#" + vals[p - 1]) : "—");
    sels().forEach((s) => { [...s.options].forEach((o) => (o.disabled = +o.value !== 0 && +o.value !== +s.value && vals.includes(+o.value))); s.classList.toggle("miss", +s.value === 0); });
    $("md-prev").innerHTML = Array.from({ length: n === 6 ? 2 : n / 2 }, (_, i) => `<div><b>${lay[2 * i]}</b> ${nm(lay[2 * i])} <span>vs</span> <b>${lay[2 * i + 1]}</b> ${nm(lay[2 * i + 1])}</div>`).join("") + (n === 6 ? `<div><b>1</b> ${nm(1)} y <b>2</b> ${nm(2)} <span>pasan directo a la Ronda 2</span></div>` : "");
  };
  const save = async (el, done) => {
    const vals = sels().map((s) => +s.value);
    if (vals.includes(0)) { $("md-err").textContent = "Faltan posiciones por asignar."; return; }
    if (new Set(vals).size !== n) { $("md-err").textContent = "Hay participantes repetidos."; return; }
    el.disabled = true;
    try {
      await db.ref(base()).update({ draw: { manual: true, duration: 0, at: firebase.database.ServerValue.TIMESTAMP, order: vals, ...(T.draw ? { v: (T.draw.v || 0) + 1 } : {}), by: isOwner ? "Administrador supremo" : me.admin ? "Administrador" : "Ayudante" }, bracket: buildBracket(vals, n, T.meta.bo || 5, T.meta.gf || 7) });
      await db.ref("tlist/" + tid).update({ status: "progreso" });
      done(true);
    } catch (e) { el.disabled = false; $("md-err").textContent = "No se pudo guardar: " + e.message; }
  };
  const pr = window.modalBox({
    icon: "✍️", title: "Sorteo manual", wide: true, html: true,
    body: `<div class="mbox-form"><span class="hint">Asigna un participante a cada posición (la 1 es el mejor sembrado: enfrenta a la ${n}, la 2 a la ${n - 1}…). La posición decide también quién es Jugador 1 en los baneos.</span><label for="md-paste">Pegar el orden (opcional)</label><textarea id="md-paste" class="text-input" rows="4" placeholder="Un nombre por línea, de la posición 1 a la ${n}. Puedes pegar directamente la columna de un Excel."></textarea><button type="button" class="hud-btn" id="md-apply">Aplicar el orden pegado</button><label>Posiciones</label><div class="mdgrid" id="md-grid">${rows}</div><label>Así quedará la Ronda 1</label><div id="md-prev" class="md-prev"></div><div class="err" id="md-err"></div></div>`,
    buttons: [{ label: "Cancelar", kind: "dark", value: false }, { label: "Guardar sorteo manual", kind: "gold", keep: true, onClick: save }]
  });
  sels().forEach((s, i) => { s.value = cur[i] || 0; s.addEventListener("change", refresh); });
  $("md-apply").addEventListener("click", () => {
    const r = parseOrder($("md-paste").value, n);
    sels().forEach((s, i) => (s.value = r[i] || 0)); refresh();
    const miss = r.filter((x) => !x).length;
    $("md-err").textContent = miss ? `${miss} posición(es) no se reconocieron: elígelas a mano en la lista.` : "";
  });
  refresh();
  await pr;
}
document.addEventListener("click", async (e) => {
  if (e.target.id === "btn-manual") manualDraw();
  if (e.target.id === "btn-release") releaseAxies();
  if (e.target.id === "btn-draw") {
    if (T.draw) {
      const pc = playedCount();
      if (pc) { await window.modalBox({ icon: "🔒", title: "Sorteo cerrado", body: "El torneo ya empezó: hay partidas con resultado o puntos. El sorteo ya no se puede repetir.", buttons: [{ label: "Entendido", kind: "gold", value: true }] }); return; }
      if (!(await ask(pc
        ? { icon: "⚠️", title: "¿Repetir el sorteo y reiniciar el bracket?", body: `Hay ${pc} partida(s) con puntos o resultado. Se perderán y el bracket se armará de nuevo con el resultado de la nueva carrera.`, okLabel: "Sí, repetir", cancelLabel: "No, volver", danger: true }
        : { icon: "🎲", title: "¿Repetir el sorteo?", body: "Se reemplazarán los enfrentamientos actuales.", okLabel: "Sí, repetir" }))) return;
    }
    const dur = +$("race-dur").value, n = T.meta.size, seed = Math.floor(Math.random() * 2147483647);
    await db.ref(base()).update({ draw: { seed, duration: dur, at: firebase.database.ServerValue.TIMESTAMP, ...(T.draw ? { v: (T.draw.v || 0) + 1 } : {}) }, bracket: buildBracket(simulate(seed, n, dur).order, n, T.meta.bo || 5, T.meta.gf || 7) });
    db.ref("tlist/" + tid).update({ status: "progreso" });
  }
  if (e.target.id === "btn-replay") { playRace(now()); }
  const c = e.target.closest("[data-copy]"); if (c) copyText(c.dataset.copy);
  const ci = e.target.closest("[data-copyinput]"); if (ci) copyText($(ci.dataset.copyinput).value);
  const fo = e.target.closest("[data-focus]"); if (fo) { const [fm, fs] = fo.dataset.focus.split("|"); duelFocus[fm] = duelFocus[fm] === +fs ? 0 : +fs; renderPlayers(); const el = $("pl-" + fs); if (el && duelFocus[fm]) el.scrollIntoView({ block: "nearest", behavior: "smooth" }); }
  const u = e.target.closest("[data-unlock]"); if (u && staff()) unlockPlayer(+u.dataset.unlock);
  const cx = e.target.closest("[data-cancel]"); if (cx) cancelTournament(cx.dataset.cancel);
  const dl = e.target.closest("[data-del]"); if (dl) deleteTournament(dl.dataset.del);
  const hd = e.target.closest("[data-hide]"); if (hd) setHidden(hd.dataset.hide, true);
  const uh = e.target.closest("[data-unhide]"); if (uh) setHidden(uh.dataset.unhide, false);
  const asa = e.target.closest("[data-assign-all]"); if (asa) { if (!freeSlots().length) { window.modalBox({ icon: "ℹ️", title: "No hay puestos libres", body: "Todos los puestos ya tienen jugador asignado." }); } else pickUsers("many"); return; }
  const as1 = e.target.closest("[data-assign]"); if (as1) { pickUsers("one", +as1.dataset.assign); return; }
  const uas = e.target.closest("[data-unassign]"); if (uas) { unassign(+uas.dataset.unassign); return; }
  const da = e.target.closest("[data-delann]");
  if (da) { delAnn(da.dataset.delann); return; }
  const rc = e.target.closest("[data-resetcode]"); if (rc) resetCode(+rc.dataset.resetcode, false);
  const nc = e.target.closest("[data-newcode]"); if (nc) resetCode(+nc.dataset.newcode, true);
  const ffb = e.target.closest("[data-ff]"); if (ffb) setForfeit(+ffb.dataset.ff, true);
  const uf = e.target.closest("[data-unff]"); if (uf) setForfeit(+uf.dataset.unff, false);
  const ed = e.target.closest("[data-edit]"); if (ed) editPlayer(+ed.dataset.edit);
  const t = e.target.closest("[data-t]"); if (t) openTourney(t.dataset.t);
  const tg = e.target.closest("[data-toggle]"); if (tg) toggleAccess(tg.dataset.toggle);
  const ds = e.target.closest("[data-dis]"); if (ds && staff()) { const [mid, sd] = ds.dataset.dis.split("|"); const x = T.bracket[mid]; if (x && x.dispute) resolve(x, sd); }
  const gr = e.target.closest("[data-grant]"); if (gr) grantEdit(+gr.dataset.grant);
  const ae = e.target.closest("[data-aedit]"); if (ae) adminEdit(+ae.dataset.aedit);
  const rv2 = e.target.closest("[data-revoke]"); if (rv2) revokeGrant(+rv2.dataset.revoke);
  const cd = e.target.closest("[data-cdel]"); if (cd && canMod()) db.ref(`${base()}/chat/${cd.dataset.cdel}`).remove();
});

// ---------- Brackets ----------
// Cierra una serie: avanza al ganador, manda al perdedor a su destino y, si es la Gran Final, cierra el torneo
async function resolve(m, side, ff) {
  const need = (m.bo + 1) / 2, win = m[side], lose = m[side === "a" ? "b" : "a"], key = side === "a" ? "wa" : "wb";
  const up = { [`${m.id}/winner`]: win, [`${m.id}/${key}`]: Math.max(need, m[key] || 0), [`${m.id}/va`]: null, [`${m.id}/vb`]: null, [`${m.id}/vt`]: 0, [`${m.id}/dispute`]: null };
  if (m.winTo) up[`${m.winTo[0]}/${m.winTo[1]}`] = win; // la Gran Final no tiene siguiente partida
  up[`${m.id}/at`] = firebase.database.ServerValue.TIMESTAMP;
  if (ff) up[`${m.id}/ff`] = lose;
  if (m.loseTo) up[`${m.loseTo[0]}/${m.loseTo[1]}`] = lose;
  await db.ref(`${base()}/bracket`).update(up);
  // Ganar la Gran Final cierra el torneo automáticamente
  if (m.id === "GF") await db.ref("tlist/" + tid).update({ status: "final", champion: win, championName: (T.players[win] || {}).name || "" });
}
async function addGame(id, side, delta) {
  const m = T.bracket[id];
  if (!staff() || m.winner || !m.a || !m.b) return;
  const key = side === "a" ? "wa" : "wb", w = (m[key] || 0) + delta, min = id === "GF" && side === "a" ? 1 : 0;
  if (w < min) return;
  if (w >= (m.bo + 1) / 2) {
    const final = id === "GF", sa = side === "a" ? w : m.wa || 0, sb = side === "b" ? w : m.wb || 0;
    const ok = await ask(final
      ? { icon: "🏆", title: `¿${rawName(m[side])} es el campeón del torneo?`, body: `Resultado de la Gran Final: ${sa} a ${sb}. Al confirmar, el torneo se cierra automáticamente y pasa al historial.`, okLabel: "Sí, cerrar el torneo", cancelLabel: "No, corregir" }
      : { icon: "🏆", title: `¿${rawName(m[side])} gana la serie?`, body: "Avanzará de ronda y el perdedor pasará a su destino. Revisa el marcador antes de confirmar.", okLabel: "Sí, confirmar resultado" });
    if (!ok) return;
    await resolve(m, side, false);
    return;
  }
  db.ref(`${base()}/bracket/${id}`).update({ [key]: w, va: null, vb: null, vt: 0, dispute: null });
}
// Reinicia una partida atascada: sala de baneos nueva y marcador a cero
async function resetMatchRoom(id) {
  const m = T.bracket[id];
  if (!staff() || !m || m.winner || !m.a || !m.b) return;
  const ok = await ask({ icon: "🔄", title: "¿Reiniciar esta partida?", body: `Se abrirá una sala de baneos nueva para ${rawName(m.a)} y ${rawName(m.b)}, y el marcador volverá a ${id === "GF" ? "1 a 0 (ventaja del invicto)" : "0 a 0"}. Los jugadores deberán entrar otra vez con el botón «Baneos».`, okLabel: "Sí, reiniciar partida", danger: true });
  if (!ok) return;
  await db.ref(`${base()}/bracket/${id}`).update({ wa: id === "GF" ? 1 : 0, wb: 0, ff: null, rn: (m.rn || 0) + 1, va: null, vb: null, vt: 0, dispute: null });
}
// ---------- Revertir un resultado cerrado: solo el administrador supremo, durante 24 h ----------
const canRevert = (m) => isOwner && !!m.winner && !!T.meta && T.meta.status !== "cancelado" && (!m.at || now() - m.at <= REVERT_MS);
function revertBlocker(m) { // una partida siguiente que ya tiene puntos o resultado impide revertir
  for (const t of [m.winTo, m.loseTo]) {
    if (!t) continue;
    const x = T.bracket[t[0]];
    if (x.winner || (x.wb || 0) > 0 || (x.wa || 0) > (x.id === "GF" ? 1 : 0)) return x;
  }
  return null;
}
async function revertMatch(id) {
  const m = T.bracket[id], info = (o) => window.modalBox({ icon: o.icon, title: o.title, body: o.body, buttons: [{ label: "Entendido", kind: "gold", value: true }] });
  if (!canRevert(m)) return;
  if (m.ff && T.players[m.ff] && T.players[m.ff].ff) { await info({ icon: "🏳️", title: "Primero perdona el forfeit", body: `Esta partida se cerró por forfeit de ${rawName(m.ff)}. Perdónalo en la pestaña Admin y luego vuelve a revertir.` }); return; }
  const blk = revertBlocker(m);
  if (blk) { await info({ icon: "⛓️", title: "Revierte primero la partida siguiente", body: `El resultado ya avanzó a la partida #${lastNums[blk.id]} (${rawName(blk.a)} vs ${rawName(blk.b)}), que ya tiene puntos o resultado. Revierte esa primero.` }); return; }
  const ok = await ask({ icon: "↩️", title: "¿Revertir este resultado?", body: `${rawName(m.winner)} dejará de ser el ganador y la partida volverá a estar abierta. Solo tú puedes hacerlo, durante las 24 horas posteriores al cierre.`, okLabel: "Sí, revertir resultado", danger: true });
  if (!ok) return;
  const need = (m.bo + 1) / 2, key = m.winner === m.a ? "wa" : "wb";
  const up = { [`${id}/winner`]: null, [`${id}/at`]: null, [`${id}/ff`]: null, [`${id}/va`]: null, [`${id}/vb`]: null, [`${id}/vt`]: 0, [`${id}/dispute`]: null };
  if (m.ff) { up[`${id}/wa`] = id === "GF" ? 1 : 0; up[`${id}/wb`] = 0; } else up[`${id}/${key}`] = need - 1; // deshace el último punto
  if (m.winTo) up[`${m.winTo[0]}/${m.winTo[1]}`] = null;
  if (m.loseTo) up[`${m.loseTo[0]}/${m.loseTo[1]}`] = null;
  await db.ref(`${base()}/bracket`).update(up);
  if (id === "GF") await db.ref("tlist/" + tid).update({ status: "progreso", champion: null, championName: null });
}

// Forfeit automático: si un jugador está eliminado por forfeit, su rival avanza solo
async function autoForfeit() {
  if (autoBusy || !staff() || !T.bracket || !T.meta || T.meta.status !== "progreso" || !drawDone()) return;
  const ff = (s) => !!(s && T.players[s] && T.players[s].ff);
  const m = Object.values(T.bracket).find((x) => x.id !== "GF" && !x.winner && x.a && x.b && ff(x.a) !== ff(x.b));
  if (!m) return;
  const side = ff(m.a) ? "b" : "a", key = `${m.id}:${side}`;
  if (key === lastAuto) return;
  lastAuto = key; setTimeout(() => { if (lastAuto === key) lastAuto = ""; }, 5000);
  autoBusy = true;
  try { await resolve(m, side, true); } finally { autoBusy = false; }
}
// J1/J2 salen de la carrera: quien llegó antes (menor puesto) es Jugador 1
let rankMemo = { k: "", v: [] };
function rankOf(s) {
  if (!T.draw) return s;
  if (T.draw.manual) return (T.draw.order || []).indexOf(s) + 1;
  const k = `${T.draw.seed}-${T.meta.size}-${T.draw.duration}`;
  if (rankMemo.k !== k) rankMemo = { k, v: simulate(T.draw.seed, T.meta.size, T.draw.duration).order };
  return rankMemo.v.indexOf(s) + 1;
}
const seatOf = (m, s) => ((s === m.a) === (rankOf(m.a) < rankOf(m.b)) ? 1 : 2);
const roomCode = (m) => (tid + m.id + (m.rn || "") + (T.draw && T.draw.v ? "V" + T.draw.v : "")).replace(/[^A-Za-z0-9]/g, "").toUpperCase();
function openRoom(id) {
  const m = T.bracket[id], mine = T.players[me.slot], my = idsOf(me.slot);
  const sl1 = seatOf(m, m.a) === 1 ? m.a : m.b, sl2 = sl1 === m.a ? m.b : m.a, who = `&s1=${sl1}&s2=${sl2}`; // quién juega en cada puesto, para mostrar su nombre y Axies aunque aún no se conecte
  let q = "&e=1&t=" + tid + who; // por defecto entra a mirar: no puede ocupar un puesto de otro
  if (mine && (me.slot === m.a || me.slot === m.b) && my.length) {
    localStorage.axiePrefill = my.join(" "); localStorage.axieName = mine.name || "";
    q = "&j=" + seatOf(m, me.slot) + "&t=" + tid + "&mid=" + encodeURIComponent(id) + "&ps=" + me.slot + who;
  } else localStorage.removeItem("axiePrefill");
  try { sessionStorage.axieBack = JSON.stringify({ t: tid, tab, y: window.scrollY }); } catch (e) { /* sin almacenamiento */ }
  location.href = "index.html?sala=" + roomCode(m) + q; // misma pestaña
}

// ---------- Baneos de cada serie (guardados): se ven en los brackets, en curso o terminadas ----------
async function showBans(mid) {
  const m = T.bracket && T.bracket[mid]; if (!m) return;
  let rec = T.bans[mid], live = false;
  if (!rec) { // series anteriores a esta función: se intenta leer de la sala si aún existe
    try {
      const g = (await db.ref("rooms/" + roomCode(m) + "/game").once("value")).val();
      if (g && /^(SEQ_DRAFT|COMPLETED)/.test(g.phase || "")) { const pick = (s) => ((g["p" + s + "Axies"] || []).filter((x) => x.banned).map((x) => x.id)).join(","); rec = { a: pick(seatOf(m, m.a)), b: pick(seatOf(m, m.b)), d: g.phase === "COMPLETED" }; live = true; }
    } catch (e) { /* sin permisos */ }
  }
  const side = (s, key) => {
    const ids = idsOf(s), bn = rec && rec[key] ? rec[key].split(",").filter(Boolean) : [];
    return `<div class="bsd"><h4>${pn(s)} <small>${bn.length ? "· 🚫 " + bn.length + " baneados" : ""}</small></h4>${ids.length ? `<div class="acards">${thumbs(ids, bn)}</div>` : '<p class="muted">Sin Axies visibles.</p>'}</div>`;
  };
  const state = !rec ? "Todavía no hay baneos guardados de esta serie." : m.winner ? "Serie terminada." : rec.d ? "Baneos completos; la serie está en juego." : "Baneos en curso…";
  await ask({ icon: "🚫", title: "Baneos de la serie", html: true, body: `<p class="muted">${state}${live ? " (leído de la sala)" : ""}</p>${rec ? '<div class="bans-two">' + side(m.a, "a") + side(m.b, "b") + "</div>" : ""}`, okLabel: "Cerrar", cancelLabel: "Volver" });
}
// ---------- Cara a cara entre los dos de cada serie (historial de todos los torneos, por Ronin personal) ----------
let h2hBase = null, h2hBusy = false, h2hMaps = null, h2hState = "idle", h2hFor = "", h2hInfo = null, h2hTries = 0;
const h2hKind = () => (isDuo() ? "team" : "solo");
const tv = (k, v) => Object.keys(v).reduce((r, x) => r.split("{" + x + "}").join(v[x]), tt(k));
function h2hLoad(force) { // los demás torneos se leen una sola vez; el actual se suma en vivo
  const key = tid + ":" + h2hKind();
  if (h2hFor !== key) { h2hFor = key; h2hBase = null; h2hInfo = null; h2hState = "idle"; h2hTries = 0; } // otro torneo u otro tipo: se vuelve a leer
  if (force && !h2hBusy) { h2hBase = null; h2hState = "idle"; }
  if (h2hState === "err" && !force) return; // tras un fallo solo se reintenta con el temporizador o con el botón (no en bucle)
  if (h2hBase || h2hBusy || !window.Logros || !Logros.h2hBuild || !window.H2H) return;
  h2hBusy = true; h2hState = "load";
  Logros.loadAll(db, !!force).then((ts) => {
    const others = ts.filter((t) => t.id !== tid), M = Logros.h2hBuild(others, h2hKind()), seen = new Map(); // seen: en cuántos torneos anteriores aparece cada persona o duo
    M.forEach((r) => r.list.forEach((x) => [x.ka, x.kb].forEach((q) => { if (!seen.has(q)) seen.set(q, new Set()); seen.get(q).add(x.tid); })));
    h2hInfo = { kindN: others.filter((t) => (t.mode === "duo") === (h2hKind() !== "solo")).length, failed: ts.failed || 0, seen };
    h2hBase = M; h2hState = "ok";
  }).catch(() => { h2hState = "err"; if (h2hTries++ < 2) setTimeout(() => h2hLoad(true), 6000); }) // si falla no se queda vacío: avisa y reintenta
    .finally(() => { h2hBusy = false; if (tab === "bracket" && T.bracket) renderBracket(); });
}
function h2hLive() {
  const M = new Map(), m = T.meta || {};
  Logros.h2hAdd(M, { id: tid, name: m.name, size: m.size, mode: m.mode, bo: m.bo, status: m.status, created: m.created, bracket: T.bracket, players: T.players, pw: T.pw, pw2: T.pw2, pn2: T.pn2 }, h2hKind());
  return M;
}
const h2hKeys = (m) => { const o = { pw: T.pw, pw2: T.pw2 }, ka = Logros.h2hKey(o, m.a, h2hKind()), kb = Logros.h2hKey(o, m.b, h2hKind()); return ka && kb && ka !== kb ? [ka, kb] : null; };
const h2hShow = new Set(); // series con el winrate desplegado (se recuerda al redibujar)
function h2hLine(m) { // franja con el winrate: escondida hasta pulsar «Ver winrate»
  if (!m.a || !m.b || !h2hMaps || !window.H2H) return "";
  const k = h2hKeys(m); if (!k) return "";
  const vs = Logros.h2hVs(h2hMaps, k[0], k[1]);
  return `<div class="h2h-wrap" data-hw="${m.id}"${h2hShow.has(m.id) ? "" : " hidden"}>${H2H.line(vs, m.id)}${h2hNote(m, k, vs)}</div>`;
}
// Aviso bajo el winrate: cargando, error, o (si no hay historial) qué se revisó y por qué no sale
function h2hNote(m, k, vs) {
  if (h2hState === "err") return `<div class="h2h-note err">⚠️ ${esc(tt("h2hErr"))} <button type="button" data-h2hretry>${esc(tt("h2hRetry"))}</button></div>`;
  if (h2hState !== "ok" || !h2hInfo) return `<div class="h2h-note">⏳ ${esc(tt("h2hLoading"))}</div>`;
  if (vs.n) return h2hInfo.failed ? `<div class="h2h-note">${esc(tv("h2hFail", { n: h2hInfo.failed }))}</div>` : "";
  const nm = (s) => (T.players[s] || {}).name || "#" + s, ap = (q) => (h2hInfo.seen.get(q) || new Set()).size;
  const none = [ap(k[0]) ? "" : nm(m.a), ap(k[1]) ? "" : nm(m.b)].filter(Boolean), n = h2hInfo.kindN; // quién no aparece en ningún torneo anterior
  return `<div class="h2h-note">📚 ${esc(none.length ? tv("h2hNoHist", { who: none.join(" / "), n }) : tv("h2hRev", { n }))}${h2hInfo.failed ? " " + esc(tv("h2hFail", { n: h2hInfo.failed })) : ""}</div>`;
}
function h2hBtn(m) {
  if (!m.a || !m.b || !h2hMaps || !window.H2H || !h2hKeys(m)) return "";
  const on = h2hShow.has(m.id);
  return `<button type="button" data-h2hx="${m.id}" aria-expanded="${on}">${on ? "🙈 " + tt("h2hHide") : "📊 " + tt("h2hShow")}</button>`;
}
function h2hOpen(mid) {
  const m = T.bracket && T.bracket[mid], k = m && h2hKeys(m); if (!k || !h2hMaps) return;
  const vs = Logros.h2hVs(h2hMaps, k[0], k[1]);
  H2H.open(vs, { av: (key) => (key === k[0] ? avOf(m.a) : avOf(m.b)), name: (key) => { const sl = key === k[0] ? m.a : m.b; return (T.players[sl] || {}).name || "Jugador " + sl; } });
}
function matchCard(m, num) {
  const row = (s, w, side) => {
    const won = m.winner && m.winner === s, lost = m.winner && m.winner !== s;
    const fd = !s && lastFeed[m.id + "|" + side], sel = !s && bkSel && bkSel.k === m.id + "|" + side;
    const from = fd && lastNums[fd.from] ? `<small class="jtag from" title="${fd.kind === "win" ? "Viene del ganador" : "Viene del perdedor"} de la partida #${lastNums[fd.from]}">${fd.kind === "win" ? tt("bkWin") : tt("bkLose")} #${lastNums[fd.from]}</small>` : "";
    return `<div class="mrow ${won ? "win" : ""} ${lost ? "lose" : ""}${!s ? " tbd" : ""}${sel ? " tbd-sel" : ""}" data-side="${side}"${!s && fd ? ` data-tbd="${m.id}|${side}" role="button" tabindex="0" title="${esc(tt("bkTap"))}"` : ""}><i class="seed">${s ? rankOf(s) : "·"}</i>${avOf(s)}<span class="nm">${pn(s)}</span>${from}${m.ff && m.ff === s ? '<small class="jtag ff">FF</small>' : ""}${m.a && m.b ? `<small class="jtag">J${seatOf(m, s)}</small>` : ""}<b>${w}</b>${staff() && m.a && m.b && !m.winner ? `<button type="button" data-g="${m.id}|${side}|1">+</button>` : ""}</div>`;
  };
  const play = m.a && m.b && !m.winner && !closed(), fighter = staff() || me.slot === m.a || me.slot === m.b; // todos pueden entrar: quien no se enfrenta entra como espectador
  const started = m.id === "GF" ? m.wa > 1 || m.wb : m.wa || m.wb;
  const cls = (m.id === "GF" ? " gf" : "") + (m.a && m.b && !m.winner ? " live" : "") + (me.slot && (me.slot === m.a || me.slot === m.b) ? " mine" : "");
  const isSrc = bkSel && lastFeed[bkSel.k] && lastFeed[bkSel.k].from === m.id;
  return `<div class="mcard${cls}${isSrc ? " src" : ""}" data-mid="${m.id}"><i class="mno-b">${num}</i>${row(m.a, m.wa, "a")}${row(m.b, m.wb, "b")}<div class="mfoot"><span class="mno">#${num}</span><span>Mejor de ${m.bo}</span>${T.released && m.a && m.b ? `<button type="button" data-bans="${m.id}" title="Ver los baneos de esta serie">🚫 Baneos${T.bans[m.id] ? "" : ""}</button>` : ""}${h2hBtn(m)}${m.id === "GF" ? "<span>invicto +1</span>" : ""}${play ? `<button type="button" data-room="${m.id}">${fighter && (me.slot === m.a || me.slot === m.b) ? window.t("rBans") : window.t("rSpecBtn")}</button>` : ""}${staff() && !m.winner && started ? `<button type="button" data-g="${m.id}|${m.wb ? "b" : "a"}|-1">↩</button>` : ""}${m.dispute && !m.winner ? '<span class="dsp">⚠️ Disputa</span>' : ""}${staff() && m.a && m.b && !m.winner ? `<button type="button" data-reset="${m.id}" title="Reiniciar baneos y marcador">🔄 Reiniciar</button>` : ""}${canRevert(m) ? `<button type="button" data-revert="${m.id}" title="Revertir resultado (primeras 24 h)">↩️ Revertir</button>` : ""}</div>${h2hLine(m)}</div>`;
}
const tt = (k, v) => (window.t ? window.t(k, v) : k);
let bkSel = null, lastFeed = {};
// Jugadores que pueden llegar a una casilla vacía: los de la partida que la alimenta (y, si siguen vacíos, los de sus alimentadoras)
function possibleFor(mid, side, seen = new Set()) {
  const m = T.bracket && T.bracket[mid]; if (!m) return [];
  if (m[side]) return [m[side]];
  const f = lastFeed[mid + "|" + side]; if (!f || seen.has(f.from)) return [];
  const fm = T.bracket[f.from]; if (!fm) return [];
  const sn = new Set(seen); sn.add(f.from);
  return [...new Set([...possibleFor(fm.id, "a", sn), ...possibleFor(fm.id, "b", sn)])];
}
function bkInfoHTML() {
  if (!bkSel) return "";
  const [mid, side] = bkSel.k.split("|"), m = T.bracket[mid], f = lastFeed[bkSel.k];
  if (!m || !f || m[side]) { bkSel = null; return ""; } // ya se definió: se cierra sola
  const fm = T.bracket[f.from], os = side === "a" ? "b" : "a", opp = m[os], pos = possibleFor(mid, side), op2 = opp ? [] : possibleFor(mid, os);
  const chips = pos.length ? pos.map((s) => `<span class="chip pos${s === me.slot ? " me" : ""}">${psd(s)}${s === me.slot ? " · " + tt("bkYou") : ""}</span>`).join("") : `<span class="muted">${tt("bkNone")}</span>`;
  return `<div class="bk-pin"><div class="bk-info" id="bk-info"><div class="bk-t"><b>🔮 ${tt(f.kind === "win" ? "bkInfoWin" : "bkInfoLose", { n: lastNums[f.from] })}</b><button type="button" data-bkx aria-label="Cerrar">✕</button></div>`
    + `<div class="bk-m"><span>#${lastNums[f.from]}</span> ${fm && fm.a ? pn(fm.a) : tt("bkTbd")} <em>vs</em> ${fm && fm.b ? pn(fm.b) : tt("bkTbd")}</div>`
    + `<div class="bk-p"><small>${tt("bkPossible")}</small>${chips}</div>`
    + `<div class="bk-o"><small>${tt("bkThenVs")}</small> ${opp ? `<b>${pn(opp)}</b>` : (op2.length ? op2.map((s) => `<span class="chip pos">${psd(s)}</span>`).join("") : `<span class="muted">${tt("bkTbd")}</span>`)}</div></div></div>`;
}
function drawBkLine() {
  const svg = $("bk-lines"); if (!svg) return; svg.innerHTML = "";
  const f = bkSel && lastFeed[bkSel.k]; if (!f) return;
  const [mid, side] = bkSel.k.split("|");
  const tg = document.querySelector(`#bracket .mcard[data-mid="${mid}"] .mrow[data-side="${side}"]`), sr = document.querySelector(`#bracket .mcard[data-mid="${f.from}"]`);
  if (!tg || !sr || !tg.getClientRects().length) return;
  const box = $("bracket").getBoundingClientRect(), A = sr.getBoundingClientRect(), Bc = tg.getBoundingClientRect();
  const clampX = (el, x) => { const r = el.closest(".bscroll").getBoundingClientRect(); return Math.min(Math.max(x, r.left), r.right); };
  const fwd = A.right <= Bc.left + 4;
  const x1 = clampX(sr, fwd ? A.right : A.left) - box.left, y1 = A.top + A.height / 2 - box.top, x2 = clampX(tg, fwd ? Bc.left : Bc.right) - box.left, y2 = Bc.top + Bc.height / 2 - box.top;
  const dx = Math.max(50, Math.abs(x2 - x1) / 2) * (fwd ? 1 : -1), d = `M${x1},${y1} C${x1 + dx},${y1} ${x2 - dx},${y2} ${x2},${y2}`;
  svg.innerHTML = `<path class="bkl-glow" d="${d}"/><path class="bkl" d="${d}"/><circle class="bkd" cx="${x1}" cy="${y1}" r="5"/><circle class="bkd" cx="${x2}" cy="${y2}" r="5"/>`;
}
function fitBk(el) { // acerca la casilla dentro de su barra de desplazamiento horizontal
  const sc = el && el.closest(".bscroll"); if (!sc) return;
  const a = el.getBoundingClientRect(), b = sc.getBoundingClientRect();
  if (a.left < b.left + 14) sc.scrollLeft -= b.left + 14 - a.left; else if (a.right > b.right - 14) sc.scrollLeft += a.right - (b.right - 14);
}
function focusBk() {
  if (!bkSel) return drawBkLine();
  const f = lastFeed[bkSel.k], [mid, side] = bkSel.k.split("|"); if (!f) return;
  const tg = document.querySelector(`#bracket .mcard[data-mid="${mid}"] .mrow[data-side="${side}"]`);
  fitBk(document.querySelector(`#bracket .mcard[data-mid="${f.from}"]`)); fitBk(tg);
  const sr = document.querySelector(`#bracket .mcard[data-mid="${f.from}"]`);
  const place = () => { // que ni el origen ni la casilla elegida queden tapados por el aviso
    const bar = $("bk-info"); if (!bar || !tg || !sr) return;
    const bb = bar.getBoundingClientRect().bottom, a = sr.getBoundingClientRect(), t = tg.getBoundingClientRect();
    const top = Math.min(a.top, t.top), bottom = Math.max(a.bottom, t.bottom);
    if (bottom - top < innerHeight - bb - 40) { // caben los dos: se ven juntos
      if (top < bb + 14) window.scrollBy(0, top - bb - 18); else if (bottom > innerHeight - 20) window.scrollBy(0, bottom - innerHeight + 30);
    } else if (t.top < bb + 14) window.scrollBy(0, t.top - bb - 18); // están lejos: se queda a la vista la casilla que tocaste y la línea sube hacia el origen
    else if (t.bottom > innerHeight - 20) window.scrollBy(0, t.bottom - innerHeight + 30);
  };
  place(); requestAnimationFrame(place);
  requestAnimationFrame(drawBkLine);
}
function renderBracket() {
  const tabsEl = document.querySelector(".t-tabs"); if (tabsEl) document.body.style.setProperty("--bk-top", tabsEl.offsetHeight + 4 + "px");
  const B = T.bracket, n = T.meta.size;
  if (!B) { $("bracket").innerHTML = '<div class="t-card"><p>Aún no hay brackets: se crean al hacer el sorteo.</p></div>'; return; }
  if (!drawDone()) { $("bracket").innerHTML = '<div class="t-card"><p>🎲 Sorteo en curso… los brackets aparecerán al terminar la carrera.</p></div>'; return; }
  const k = Math.ceil(Math.log2(n)), list = Object.values(B);
  h2hLoad(); h2hMaps = window.Logros && Logros.h2hAdd ? [h2hBase || new Map(), h2hLive()] : null;
  lastFeed = {}; list.forEach((m) => { if (m.winTo) lastFeed[m.winTo[0] + "|" + m.winTo[1]] = { from: m.id, kind: "win" }; if (m.loseTo) lastFeed[m.loseTo[0] + "|" + m.loseTo[1]] = { from: m.id, kind: "lose" }; });
  const get = (br, r) => list.filter((m) => m.br === br && m.round === r).sort((a, b) => +a.id.split("-")[1] - +b.id.split("-")[1]);
  const seq = ["W1", "L1", "W2", "L2"]; // orden de numeración: W1, L1, W2, L2, L3, W3, L4, L5, W4, L6…
  for (let r = 3; r <= k; r++) seq.push(`L${2 * r - 3}`, `W${r}`, `L${2 * r - 2}`);
  const nums = {}; let c = 0;
  seq.forEach((tag) => { const ms = get(tag[0], +tag.slice(1)); (tag === "L2" || tag === "L3" ? [...ms].reverse() : ms).forEach((m) => (nums[m.id] = ++c)); });
  nums.GF = ++c;
  lastNums = nums;
  // Árbol: cada partida queda centrada entre las dos que la alimentan; las líneas las dibuja el CSS
  const col = (title, ms, nextCount, hasIn) => `<div class="bcol2"><h4>${title}</h4><div class="mslots">${ms.map((m, i) => `<div class="mslot ${nextCount === 0 ? "" : nextCount === ms.length ? "one" : i % 2 ? "bot" : "top"}${hasIn ? " in" : ""}">${matchCard(m, nums[m.id])}</div>`).join("")}</div></div>`;
  const elim = new Set(), lb = new Set();
  list.forEach((m) => { if (m.winner) (m.br === "W" ? lb : elim).add(m.winner === m.a ? m.b : m.a); });
  const chips = (set, cls) => [...set].filter((s) => cls === "out" || !elim.has(s)).map((s) => `<span class="chip ${cls}">${psd(s)}</span>`).join("") || "—";
  let h = `<div class="t-card"><div class="chips"><b>En Losers:</b> ${chips(lb, "lb")}</div><div class="chips"><b>Eliminados:</b> ${chips(elim, "out")}</div>${T.meta.champion ? `<div class="chips"><span class="chip champ">🏆 Campeón: ${psd(T.meta.champion)}</span></div>` : ""}</div>`;
  if (T.draw && T.draw.manual) h += '<p class="notice">✍️ Este sorteo fue hecho manualmente por el administrador.</p>';
  h += `<div class="bk-leg"><span><i class="lg live"></i>${tt("bkLgLive")}</span><span><i class="lg done"></i>${tt("bkLgDone")}</span><span><i class="lg mine"></i>${tt("bkLgMine")}</span><span class="tip">👆 ${tt("bkLgTap")}</span></div><p class="muted">${tt("bkHelp")}</p>`;
  h = bkInfoHTML() + h;
  h += '<h3 class="bsec">Winners Bracket</h3><div class="bscroll"><div class="bround">';
  for (let r = 1; r <= k; r++) h += col(r === k ? "Final de Winners" : r === k - 1 ? "Semifinales" : "Ronda " + r, get("W", r), r < k ? get("W", r + 1).length : 1, r > 1);
  h += col(`Gran Final<small>mejor de ${B.GF.bo}</small>`, [B.GF], 0, true) + "</div></div>";
  h += '<h3 class="bsec l">Losers Bracket</h3><div class="bscroll lb"><div class="bround">';
  for (let r = 1; r <= 2 * (k - 1); r++) {
    const last = r === 2 * (k - 1), sub = last ? "el ganador pasa a la Gran Final" : r === 1 ? "caen de Winners R1" : r % 2 === 0 ? `+ caen de Winners R${r / 2 + 1}` : "solo ganadores de Losers";
    h += col(`${last ? "Final de Losers" : "Losers R" + r}<small>${sub}</small>`, get("L", r), last ? 0 : get("L", r + 1).length, r > 1);
  }
  const keep = [...document.querySelectorAll("#bracket .bscroll")].map((x) => x.scrollLeft); // no perder el desplazamiento al actualizar
  $("bracket").innerHTML = h + '</div></div><svg id="bk-lines" class="bk-lines" aria-hidden="true"></svg>';
  document.querySelectorAll("#bracket .bscroll").forEach((x, i) => (x.scrollLeft = keep[i] || 0));
  requestAnimationFrame(drawBkLine);
}
$("bracket").addEventListener("scroll", () => bkSel && requestAnimationFrame(drawBkLine), true);
addEventListener("resize", () => bkSel && requestAnimationFrame(drawBkLine));
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && bkSel) { bkSel = null; renderBracket(); } });
$("bracket").addEventListener("keydown", (e) => { const tb = e.target.closest && e.target.closest("[data-tbd]"); if (tb && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); tb.click(); } });
$("bracket").addEventListener("click", (e) => {
  const tb = e.target.closest("[data-tbd]"); if (tb) { const k = tb.dataset.tbd; bkSel = bkSel && bkSel.k === k ? null : { k }; renderBracket(); focusBk(); return; }
  if (e.target.closest("[data-bkx]")) { bkSel = null; renderBracket(); return; }
  const g = e.target.closest("[data-g]"); if (g) { const [id, side, d] = g.dataset.g.split("|"); addGame(id, side, +d); }
  if (e.target.closest("[data-h2hretry]")) { h2hTries = 0; h2hLoad(true); renderBracket(); return; }
  const hx = e.target.closest("[data-h2hx]");
  if (hx) { // mostrar / ocultar el winrate de esa serie
    const id = hx.dataset.h2hx, on = !h2hShow.has(id), w = hx.closest(".mcard").querySelector(".h2h-wrap");
    on ? h2hShow.add(id) : h2hShow.delete(id); if (w) w.hidden = !on;
    hx.setAttribute("aria-expanded", on); hx.textContent = on ? "🙈 " + tt("h2hHide") : "📊 " + tt("h2hShow"); return;
  }
  const hh = e.target.closest("[data-h2h]"); if (hh) { h2hOpen(hh.dataset.h2h); return; }
  const bn = e.target.closest("[data-bans]"); if (bn) { showBans(bn.dataset.bans); return; }
  const r = e.target.closest("[data-room]"); if (r) openRoom(r.dataset.room);
  const rs = e.target.closest("[data-reset]"); if (rs) resetMatchRoom(rs.dataset.reset);
  const rv = e.target.closest("[data-revert]"); if (rv) revertMatch(rv.dataset.revert);
});

// ---------- Admin ----------
async function unlockPlayer(i) {
  if (claimed(i) || T.released) return;
  const ok = await ask({ icon: "🔓", title: `¿Desbloquear los Axies de ${rawName(i)}?`, body: "Podrá corregir su inscripción y tendrá que volver a pulsar Listo. Úsalo solo si avisó de un error.", okLabel: "Sí, desbloquear" });
  if (ok) db.ref(`${base()}/players/${i}`).update({ ready: false, alert: null });
}
// Borrar un torneo: únicamente el administrador supremo (dueño)
const canDelete = (id, t) => isOwner && !!t && !!t.hidden; // solo el administrador supremo, y solo un torneo ya oculto
async function setHidden(id, hide) {
  if (!isOwner) return;
  const t = (await db.ref("tlist/" + id).once("value")).val(); if (!t) return;
  const ok = await ask(hide
    ? { icon: "🙈", title: "¿Ocultar este torneo?", body: `«${t.name}» dejará de verse para todos menos para ti y sus resultados no contarán para la Sala de la Fama ni para los logros. Podrás restaurarlo cuando quieras.`, okLabel: "Sí, ocultar" }
    : { icon: "👁️", title: "¿Restaurar este torneo?", body: `«${t.name}» volverá a verse para todos y sus resultados volverán a sumar logros y puntos.`, okLabel: "Sí, restaurar" });
  if (!ok) return;
  try { await db.ref("tlist/" + id).update({ hidden: hide ? true : null }); } catch (e) { showErr(e); }
}
async function deleteTournament(id) {
  const t = (await db.ref("tlist/" + id).once("value")).val();
  if (!t || !canDelete(id, t)) return; // solo si ya está oculto
  const ok = await ask({ icon: "🗑️", title: "¿Borrar este torneo para siempre?", body: `«${t.name}» se eliminará por completo: participantes, brackets, chat e historial. No se puede deshacer.`, okLabel: "Sí, borrar torneo", cancelLabel: "No, volver", danger: true });
  if (!ok) return;
  try {
    await db.ref("tourn/" + id).remove();
    await db.ref("tlist/" + id).remove();
  } catch (e) { return showErr(e); }
  localStorage.removeItem("axieTid"); ["axieRoles_", "axieAcc_", "axieOff_"].forEach((k) => localStorage.removeItem(k + id));
  if (tid === id) location.href = location.pathname;
}
async function cancelTournament(id) {
  const t = (await db.ref("tlist/" + id).once("value")).val();
  if (!t || t.status === "cancelado" || t.status === "final") return;
  const ok = await ask({ icon: "⛔", title: "¿Cancelar este torneo?", body: `«${t.name}» se cerrará para todos y quedará en el historial como cancelado. No se puede reabrir.`, okLabel: "Sí, cancelar torneo", cancelLabel: "No, volver", danger: true });
  if (!ok) return;
  await db.ref("tlist/" + id).update({ status: "cancelado", cancelledAt: firebase.database.ServerValue.TIMESTAMP, cancelledBy: isOwner ? "Administrador supremo" : t.adminName });
}
// Código nuevo / reinicio. Con el puesto ya tomado y sin liberar, los Axies son privados: solo se puede borrar todo y empezar de cero
async function delAnn(id) {
  if (!staff()) return;
  if (!(await ask({ icon: "🗑️", title: "¿Borrar este anuncio?", body: "Desaparecerá para todos.", okLabel: "Sí, borrar", danger: true }))) return;
  db.ref(`${base()}/edits/${id}`).remove().catch(showErr);
}
async function resetCode(slot, keep) {
  if (!staff()) return;
  const info = (o) => window.modalBox({ icon: o.icon, title: o.title, body: o.body, buttons: [{ label: "Entendido", kind: "gold", value: true }] });
  const isClaimed = claimed(slot);
  if (keep && isClaimed && !T.released) { await info({ icon: "🔐", title: "Ese puesto ya tiene dueño", body: "Sus Axies son privados y nadie puede conservarlos con otro código antes de la liberación. Si perdió su acceso, usa «Reiniciar código»: se borran sus datos y tendrá que registrarlos de nuevo." }); return; }
  if (!keep && T.meta.status !== "registro") return;
  const p = T.players[slot] || {}, who = p.name ? `«${p.name}»` : "la persona", expel = !keep && (isClaimed || !!p.name || !!T.assign[slot]);
  const oldUid = T.own[slot], asg = T.assign[slot];
  const ok = await ask(expel
    ? { icon: "🚪", title: `¿Expulsar a ${who} del torneo?`, body: "Perderá el acceso y se borrarán sus datos (nombre, wallet y Axies). El puesto " + slot + " quedará libre y se creará un código nuevo por si quieres dárselo a otra persona.", okLabel: "Sí, expulsar", danger: true }
    : keep
    ? { icon: "🔑", title: `¿Generar un código nuevo para el puesto ${slot}?`, body: `El código anterior dejará de funcionar y recibirás uno nuevo para entregárselo a ${who}. Los datos que ya están cargados se conservan.`, okLabel: "Sí, generar código" }
    : { icon: "🔁", title: `¿Reiniciar el código del puesto ${slot}?`, body: (p.name ? `«${p.name}» perderá el acceso y se borrarán sus datos (nombre, wallet y Axies). ` : "") + "El código anterior dejará de funcionar y recibirás uno nuevo para dárselo a otra persona.", okLabel: "Sí, reiniciar código", danger: true });
  if (!ok) return;
  const codes = (await db.ref(base() + "/codes").once("value")).val() || {}, up = {};
  Object.entries(codes).forEach(([h, c]) => { if (c.role === "player" && c.slot === slot) up["codes/" + h] = null; });
  const secret = makeCode(6);
  up["codes/" + (await sha(`${tid}:${secret}`))] = { role: "player", slot, ss: String(slot) };
  if (keep) { if (isClaimed) up["owners/" + slot] = null; } // ya liberados: el dueño anterior pierde el puesto
  else ["players", "ids", "wallets", "pw", "pw2", "pn2", "owners", "grants"].forEach((k) => (up[`${k}/${slot}`] = null));
  try { await db.ref(base()).update(up); } catch (e) {
    if (/permission|denied/i.test(String((e && e.message) || e))) return info({ icon: "🔒", title: "Firebase no dejó borrar sus datos", body: "Falta publicar la última versión de database.rules.json en Firebase (Realtime Database → Reglas → Publicar). Después vuelve a intentarlo." });
    return showErr(e);
  }
  if (!keep) { // limpieza extra: asignación, aviso en su lista de torneos y permiso de resultados (si falla no importa)
    const cl = {}; if (asg) cl[`${base()}/assign/${slot}`] = null;
    [oldUid, asg && asg.uid].filter(Boolean).forEach((u) => { cl[`assignedTo/${u}/${tid}`] = null; });
    if (oldUid) cl[`${base()}/uids/${oldUid}`] = null;
    Object.entries(T.edits || {}).forEach(([id, e]) => { if (String(e.slot) === String(slot)) cl[`${base()}/edits/${id}`] = null; }); // sus anuncios ya no aplican
    if (Object.keys(cl).length) await db.ref().update(cl).catch(() => {});
  }
  const full = `${tid}-${secret}`, roles = JSON.parse(localStorage["axieRoles_" + tid] || "[]"), label = `Jugador ${slot}`, idx = roles.findIndex((r) => r.label === label);
  if (idx >= 0) roles[idx] = { label, code: full }; else roles.push({ label, code: full });
  localStorage["axieRoles_" + tid] = JSON.stringify(roles);
  await window.modalBox({ icon: "🔑", title: expel ? "Jugador expulsado" : "Código nuevo listo", html: true, body: (keep ? `Entrega este código a ${esc(who)} para que entre y continúe con los datos que ya están cargados.` : (expel ? `${esc(who)} fue expulsado y el puesto ${slot} quedó libre. ` : "") + `Si quieres, entrega este código a la nueva persona para el puesto ${slot}.`) + `<code>${esc(full)}</code>`, buttons: [{ label: "Copiar código", kind: "gold", keep: true, onClick: (b) => { copyText(full); b.textContent = "✅ Copiado"; } }, { label: "Listo", kind: "dark", value: true }] });
  render();
}
// Permiso para que un jugador cambie UN Axie: queda anunciado a todos con el motivo
async function grantEdit(slot) {
  if (!canGrant() || !claimed(slot) || T.grants[slot]) return;
  const p = T.players[slot] || {};
  const pr = window.modalBox({
    icon: "✏️", title: `Permitir a #${slot} ${p.name || ""} cambiar un Axie`, html: true,
    body: `<div class="mbox-form">${T.bracket ? `<span class="hint"><b>${esc(tt("grNote"))}</b></span>` : ""}<span class="hint">El jugador podrá cambiar <b>los Axies que necesite</b>, en cualquier orden, <b>una sola vez</b>. Tú no verás cuáles. Se publicará un anuncio para todos con tu nombre, el jugador y el motivo; cuando guarde el cambio, el anuncio dirá cuáles fueron modificados.</span><label for="gr-why">Motivo (obligatorio, lo verán todos)</label><textarea id="gr-why" class="text-input" rows="3" maxlength="200" placeholder="Ej: se equivocó al escribir un ID / el Axie fue vendido"></textarea><div class="err" id="gr-err"></div></div>`,
    buttons: [{ label: "Cancelar", kind: "dark", value: false }, { label: "Dar permiso y anunciar", kind: "gold", keep: true, onClick: async (el, done) => {
      const reason = $("gr-why").value.trim();
      if (reason.length < 3) { $("gr-err").textContent = "Escribe el motivo."; return; }
      el.disabled = true;
      const gid = db.ref(`${base()}/edits`).push().key, cid = db.ref(`${base()}/edits`).push().key, by = byName();
      try { await db.ref(base()).update({ [`grants/${slot}`]: { cid, reason, by, at: TS(), ...(isOwner ? { sup: true } : {}) }, [`edits/${gid}`]: { type: "grant", slot: String(slot), by, reason, at: TS() } }); done(true); }
      catch (e) { el.disabled = false; $("gr-err").textContent = "No se pudo guardar: " + e.message; }
    } }]
  });
  await pr;
}
// El administrador supremo cambia directamente los Axies de un jugador (ya liberados): queda anunciado a todos con el motivo
async function adminEdit(slot) {
  if (!isOwner || !T.released || closed()) return;
  const old = lst((T.idsAll[slot] || {}).l), p = T.players[slot] || {};
  if (old.length !== 10) return showErr("Aún no se cargaron los Axies de ese jugador. Espera un momento y vuelve a intentar.");
  const pr = window.modalBox({
    icon: "✏️", title: `Cambiar los Axies de #${slot} ${p.name || ""}`, html: true,
    body: `<div class="mbox-form"><span class="hint">Edita los IDs (10 distintos, separados por espacios). Puedes cambiar los que quieras y en cualquier orden. Se publicará un anuncio para todos con tu nombre, el jugador, el motivo y qué Axies salieron y entraron.</span><label for="ae-ids">Los 10 Axies</label><textarea id="ae-ids" class="text-input" rows="4">${esc(old.join(" "))}</textarea><label for="ae-why">Motivo (obligatorio, lo verán todos)</label><textarea id="ae-why" class="text-input" rows="2" maxlength="200" placeholder="Ej: el jugador se equivocó al escribir un ID"></textarea><div id="ae-err" class="err"></div></div>`,
    buttons: [{ label: "Cancelar", kind: "dark", value: false }, { label: "Guardar y anunciar", kind: "gold", keep: true, onClick: async (el, done) => {
      const nw = parseIds($("ae-ids").value), why = $("ae-why").value.trim(), err = (t) => ($("ae-err").textContent = t);
      if (nw.length !== 10 || new Set(nw).size !== 10) return err(`Debe haber 10 IDs distintos y hay ${nw.length}.`);
      const out = old.filter((x) => !nw.includes(x)), inn = nw.filter((x) => !old.includes(x));
      if (!inn.length) return err("No cambiaste ningún Axie.");
      if (why.length < 3) return err("Escribe el motivo.");
      el.disabled = true;
      const cid = db.ref(`${base()}/edits`).push().key, pos = Math.max(0, old.indexOf(out[0]));
      try {
        await db.ref(base()).update({ [`ids/${slot}/l`]: nw, [`editsec/${cid}`]: { slot: String(slot), pos, old: out[0] || old[0] || "0", new: inn[0], n: inn.length, olds: out.join(" "), news: inn.join(" ") }, [`edits/${cid}`]: { type: "change", slot: String(slot), pos, n: inn.length, by: byName(), reason: why, at: TS() } });
        done(true);
      } catch (e) { el.disabled = false; err("No se pudo guardar: " + ((e && e.message) || e)); }
    } }]
  });
  await pr;
}
async function revokeGrant(slot) {
  if (!canGrant() || !T.grants[slot]) return;
  if (!(await ask({ icon: "🚫", title: "¿Cancelar el permiso de edición?", body: "El jugador ya no podrá cambiar el Axie. Se publicará un aviso de que el permiso se canceló.", okLabel: "Sí, cancelar permiso", danger: true }))) return;
  const id = db.ref(`${base()}/edits`).push().key;
  db.ref(base()).update({ [`grants/${slot}`]: null, [`edits/${id}`]: { type: "revoke", slot: String(slot), by: byName(), reason: "Permiso cancelado por la administración", at: TS() } }).catch(showErr);
}
async function setForfeit(slot, on) {
  if (!staff()) return;
  if (on && !(await ask({ icon: "🏳️", title: `¿Eliminar a ${rawName(slot)} por forfeit?`, body: "Pierde por incomparecencia todas sus partidas pendientes y sus rivales avanzan solos. Las series ya resueltas no cambian.", okLabel: "Sí, eliminar por forfeit", danger: true }))) return;
  db.ref(`${base()}/players/${slot}/ff`).set(on ? true : null);
}
// Si el administrador cambió mi código, pierdo el acceso sin tener que recargar
function recheck() {
  if (!me.slot || Date.now() - lastCheck < 15000) return;
  lastCheck = Date.now();
  resolveAccess().then(render);
}

// ---------- El administrador inscribe por un jugador ----------
async function editPlayer(slot) {
  if (!staff() || T.meta.status !== "registro" || T.released || claimed(slot)) return;
  const p = T.players[slot] || {}, hasIds = (p.n || 0) === 10, fresh = !(p.joined || p.name || p.n);
  let busy = false;
  const save = async (done, goNext) => {
    if (busy) return;
    const err = (t) => ($("ed-err").textContent = t), d = { name: $("ed-name").value.trim().slice(0, NMAX()), wallet: $("ed-wallet").value.trim(), pw: nrm($("ed-pw").value), pn2: isDuo() ? $("ed-pn2").value.trim().slice(0, 16) : "", pw2: isDuo() ? nrm($("ed-pw2").value) : "", ids: parseIds($("ed-ids").value) };
    if (!d.name) return err("Escribe el nombre (máx. 20 caracteres).");
    if (!/^(ronin:)?0x[a-fA-F0-9]{40}$/.test(d.wallet)) return err("La dirección Ronin no es válida.");
    if (d.pw && !/^0x[a-f0-9]{40}$/.test(d.pw)) return err("La Ronin personal no es válida.");
    if (d.pw2 && !/^0x[a-f0-9]{40}$/.test(d.pw2)) return err("La Ronin personal del compañero no es válida.");
    const keep = !d.ids.length && hasIds;
    if (!keep && (d.ids.length !== 10 || new Set(d.ids).size !== 10)) return err("Se necesitan 10 IDs distintos.");
    const up = { [`players/${slot}/name`]: d.name, [`wallets/${slot}`]: d.wallet, [`players/${slot}/joined`]: true, [`players/${slot}/byAdmin`]: true, [`players/${slot}/alert`]: null };
    if (!keep) { up[`ids/${slot}/l`] = d.ids; up[`players/${slot}/n`] = 10; }
    up[`players/${slot}/ready`] = $("ed-ready").checked;
    if (d.pw) up[`pw/${slot}`] = d.pw; // sin Ronin personal, esta inscripción no cuenta para la Sala de la Fama
    if (d.pw2 && d.pn2) { up[`pw2/${slot}`] = d.pw2; up[`pn2/${slot}`] = d.pn2; }
    busy = true;
    try { await db.ref(base()).update(up); done(goNext ? "next" : true); } catch (e) { busy = false; err("No se pudo guardar: " + e.message); }
  };
  const buttons = [{ label: "Cancelar", kind: "dark", value: false }, { label: "Guardar", kind: slot < T.meta.size ? "dark" : "gold", keep: true, onClick: (el, done) => save(done, false) }];
  if (slot < T.meta.size) buttons.push({ label: "Guardar y siguiente ›", kind: "gold", keep: true, onClick: (el, done) => save(done, true) });
  const pr = window.modalBox({
    icon: "✏️", title: `Registrar datos · puesto ${slot}`, html: true,
    body: `<div class="mbox-form"><label for="ed-name">${isDuo() ? "Nombre del duo, ej: Ana &amp; Luis (máx. 40)" : "Nombre (máx. 20 caracteres)"}</label><input id="ed-name" class="text-input" maxlength="${NMAX()}"><label for="ed-wallet">Ronin de la cuenta con la que jugará</label><input id="ed-wallet" class="text-input" placeholder="ronin:0x…"><label for="ed-pw">Ronin personal (Sala de la Fama, opcional)</label><input id="ed-pw" class="text-input" placeholder="0x… Si lo dejas vacío, no cuenta para la Sala de la Fama">${isDuo() ? '<label for="ed-pn2">Usuario del compañero (opcional)</label><input id="ed-pn2" class="text-input" maxlength="16"><label for="ed-pw2">Ronin personal del compañero (opcional)</label><input id="ed-pw2" class="text-input" placeholder="0x…">' : ""}<label for="ed-ids">Los 10 Axies (IDs)</label><textarea id="ed-ids" class="text-input" rows="3"></textarea><span class="hint">🔐 Cuando el jugador entre con su código, sus Axies pasan a ser privados: nadie más podrá verlos ni editarlos, tú tampoco.${hasIds ? " Ya hay Axies guardados y no se muestran: si lo dejas vacío se conservan; si escribes 10 IDs, los reemplazas." : ""}</span><label class="chk"><input type="checkbox" id="ed-ready"> Marcar como listo (confirmar sus Axies)</label><div class="err" id="ed-err"></div></div>`,
    buttons
  });
  $("ed-name").value = p.name || ""; $("ed-wallet").value = T.wallets[slot] || ""; $("ed-pw").value = T.pw[slot] || ""; if (isDuo()) { $("ed-pn2").value = T.pn2[slot] || ""; $("ed-pw2").value = T.pw2[slot] || ""; } $("ed-ready").checked = fresh ? true : !!p.ready;
  if ((await pr) === "next") editPlayer(slot + 1);
}

function renderAdmin() {
  if (!staff()) return;
  const m = T.meta, n = m.size, roles = JSON.parse(localStorage["axieRoles_" + tid] || "[]");
  const codeOf = (label) => (roles.find((r) => r.label === label) || {}).code;
  const link = (c) => `${location.origin}${location.pathname}?code=${encodeURIComponent(c)}`;
  const codeBox = (c) => c
    ? `<div class="codebox"><code>${esc(c)}</code><div class="btns"><button type="button" class="mini-btn" data-copy="${esc(c)}">Copiar código</button><button type="button" class="hud-btn" data-copy="${esc(link(c))}">Copiar enlace</button></div></div>`
    : '<div class="codebox"><span class="muted">Este código no está guardado en este dispositivo. Genera uno nuevo con «🔑 Código nuevo».</span></div>';
  let h = isOwner ? '<div class="t-card sup"><h3>👑 Administrador supremo</h3><p>Puedes cancelar cualquier torneo, reiniciar cualquier código y gestionar a todos los participantes.</p></div>' : "";
  h += '<div class="t-card"><h3>🛡️ Equipo de administración</h3><div class="mng">';
  [["Administrador", "Acceso completo al torneo"], ["Ayudante", "Ayuda al administrador"]].forEach(([label, sub]) => {
    h += `<div class="mrow2"><div class="who"><span class="num">★</span><div><strong>${label}</strong><small>${sub}</small></div></div>${codeBox(codeOf(label))}<div></div></div>`;
  });
  h += "</div></div>";
  h += '<div class="t-card"><h3>👥 Participantes y códigos</h3><p class="muted"><b>Enlace de acceso:</b> el participante lo abre y entra directo, sin escribir nada. <b>Registrar datos:</b> llenas su inscripción. <b>Código nuevo:</b> entrega otro código conservando sus datos. <b>Expulsar / Reiniciar código:</b> saca al participante, borra sus datos y deja el puesto libre con un código nuevo (solo en inscripciones). Después del sorteo, usa el forfeit.</p><div class="mng">';
  if (m.status === "registro" && !T.released) h += `<div class="btn-row"><button type="button" class="hud-btn gold" data-assign-all>👥 Asignar jugadores registrados (${freeSlots().length} puestos libres)</button></div>`;
  const lines = [];
  for (let i = 1; i <= n; i++) {
    const p = T.players[i], on = p && (p.joined || p.name), st = p && p.ff ? "Forfeit" : !on ? "Vacante" : p.ready ? "Listo" : "Preparando…", code = codeOf("Jugador " + i), own = claimed(i);
    if (code) lines.push(`#${i} ${p && p.name ? p.name : "(sin nombre)"}: ${code}`);
    h += `<div class="mrow2"><div class="who"><span class="num">${i}</span><div><strong>${p && p.name ? esc(p.name) : "Sin nombre"}</strong><small>${st}${own ? " · 🔐 Axies privados" : on ? " · cargado por la administración" : ""}${T.grants[i] ? (grantOk(T.grants[i]) ? " · ⏳ permiso de edición activo" : tt("grOld")) : ""}</small></div></div>${codeBox(code)}<div class="mng-btns">`;
    if (m.status === "registro" && !T.released && !own) h += T.assign[i] ? `<span class="muted">👤 Asignado a <b>${esc(T.assign[i].u)}</b> · esperando que entre</span><button type="button" class="hud-btn" data-unassign="${i}">↩️ Quitar</button>` : `<button type="button" class="hud-btn" data-assign="${i}">👤 Asignar jugador</button>`;
    if (m.status === "registro" && !T.released) h += `${own ? "" : `<button type="button" class="hud-btn" data-edit="${i}">✏️ Registrar datos</button><button type="button" class="hud-btn" data-newcode="${i}">🔑 Código nuevo</button>`}<button type="button" class="hud-btn danger" data-resetcode="${i}">${own || on || T.assign[i] ? "🚪 Expulsar del torneo (borra sus datos)" : "🔁 Reiniciar código"}</button>`;
    if (own && p && p.ready && !T.grants[i] && m.status !== "final") h += canGrant() ? `<button type="button" class="hud-btn" data-grant="${i}">✏️ Permitir cambiar Axies</button>` : `<span class="muted grlock">${esc(tt("grLock"))}</span>`;
    if (isOwner && T.released && p && (p.ready || p.joined) && m.status !== "final") h += `<button type="button" class="hud-btn" data-aedit="${i}">🛠️ Cambiar sus Axies (supremo)</button>`;
    if (T.grants[i] && canGrant()) h += `<button type="button" class="hud-btn danger" data-revoke="${i}">🚫 Cancelar permiso</button>`;
    if (m.status === "progreso") h += `<button type="button" class="hud-btn" data-newcode="${i}">🔑 Código nuevo</button>` + (p && p.ff ? `<button type="button" class="hud-btn" data-unff="${i}">↩ Perdonar</button>` : `<button type="button" class="hud-btn danger" data-ff="${i}">🏳️ Forfeit</button>`);
    h += "</div></div>";
  }
  h += `</div>${lines.length ? `<button type="button" class="hud-btn" data-copy="${esc(lines.join("\n"))}">📋 Copiar todos los códigos</button>` : ""}</div>`;
  if (m.test) {
    const opts = (L, pre) => L.map((a) => `<option value="${esc(a.id)}">${esc(a.name)} · ${esc(window.Logros.RAR[a.r].n)}</option>`).join("");
    h += `<div class="t-card test"><h3>🧪 Torneo de prueba</h3><p class="muted">Aquí nada cuenta para la Sala de la Fama ni para los logros. Entra como cualquier jugador para probar los baneos y todo lo demás: cada persona toma un puesto distinto (si quieres cambiar, usa «Salir» en tu chip de arriba y entra con otro). Para que dos de ustedes se enfrenten, usa el sorteo manual.</p>
      <div class="mng">${Array.from({ length: n }, (_, k) => k + 1).map((i) => { const pl2 = T.players[i] || {}, taken = claimed(i) && T.own[i] !== uid; return `<div class="mrow2"><div class="who"><span class="num">${i}</span><div><strong>${esc(pl2.name || "Sin datos")}</strong><small>${taken ? "🔐 ocupado por otra persona" : i === me.slot ? "Tú juegas aquí" : "libre"}</small></div></div><div></div><div class="mng-btns">${T.tc[i] && !taken && i !== me.slot ? `<button type="button" class="hud-btn" data-playas="${i}">🎮 Jugar como #${i}</button>` : ""}</div></div>`; }).join("")}</div>
      <div class="btnrow"><button type="button" class="hud-btn" data-testfill="1">🧪 Llenar datos de prueba en los puestos libres</button></div>
      <h4 style="margin-top:14px">🎖️ Mandar un aviso de logro falso</h4>
      <p class="muted">Quien juegue ese puesto verá la notificación con su sonido. Sirve para ver cómo se ve, nada se guarda.</p>
      <div class="paste-row"><select id="fk-slot" class="text-input" style="width:auto">${Array.from({ length: n }, (_, k) => `<option value="${k + 1}">Puesto #${k + 1}</option>`).join("")}</select>
      <select id="fk-ach" class="text-input"><optgroup label="Individuales">${opts(window.Logros.ACH)}</optgroup><optgroup label="Duos">${opts(window.Logros.ACH_D)}</optgroup></select>
      <button type="button" class="mini-btn" data-fakesend="1">Mandar aviso</button></div></div>`;
  }
  if (isOwner && T.meta) h += T.meta.hidden
    ? `<div class="t-card zone"><h3>🙈 Torneo oculto</h3><p>Solo tú lo ves y sus resultados no cuentan para los logros. Puedes restaurarlo o borrarlo para siempre.</p><div class="btnrow"><button type="button" class="action-pill gold" data-unhide="${esc(tid)}">👁️ Restaurar</button><button type="button" class="action-pill danger" data-del="${esc(tid)}">🗑️ Borrar definitivamente</button></div></div>`
    : `<div class="t-card zone"><h3>🙈 Ocultar torneo</h3><p>Útil para pruebas: nadie más lo verá y sus logros dejarán de contar. Si lo restauras, vuelven a sumar. Para borrarlo del todo, primero ocúltalo.</p><button type="button" class="action-pill dark" data-hide="${esc(tid)}">🙈 Ocultar torneo</button></div>`;
  if (manager()) h += `<div class="t-card zone"><h3>⛔ Zona de peligro</h3><p>Cancelar cierra el torneo para todos. Quedará en el historial y no se puede reabrir.</p><button type="button" class="action-pill danger" data-cancel="${esc(tid)}">Cancelar torneo</button></div>`;
  $("codes-box").innerHTML = h;
}

$("codes-box").addEventListener("click", async (e) => {
  const pa = e.target.closest("[data-playas]"), tf = e.target.closest("[data-testfill]"), fs = e.target.closest("[data-fakesend]");
  if (pa && T.meta && T.meta.test) return enterWithCode(`${tid}-${T.tc[pa.dataset.playas]}`);
  if (tf && T.meta && T.meta.test && staff()) { try { await fillTest(tid, T.meta.size, isDuo(), null); } catch (er) { showErr(er); } return; }
  if (fs && T.meta && T.meta.test && staff()) {
    const slot = $("fk-slot").value, id = $("fk-ach").value;
    db.ref(`${base()}/fake/${slot}`).push({ id, at: TS() }).then(() => { fs.textContent = "✅ Enviado"; setTimeout(() => (fs.textContent = "Mandar aviso"), 1500); }).catch(showErr);
  }
});

// ---------- Historial de enfrentamientos (como el Battle Log, con el ganador y el perdedor) ----------
function roundName(m, k) {
  if (m.id === "GF") return "Gran Final";
  return m.br === "W" ? (m.round === k ? "Final de Winners" : m.round === k - 1 ? "Semifinales" : "Ronda " + m.round) : (m.round === 2 * (k - 1) ? "Final de Losers" : "Losers R" + m.round);
}
const agoTxt = (ms) => { const s = Math.max(0, Math.round((now() - ms) / 1000)); return s < 90 ? "hace un momento" : s < 3600 ? `hace ${Math.round(s / 60)} min` : s < 86400 ? `hace ${Math.round(s / 3600)} h` : `hace ${Math.round(s / 86400)} d`; };
function renderHistory() {
  if (!T.meta || !$("hist-list")) return;
  const k = Math.ceil(Math.log2(T.meta.size));
  const done = (T.bracket ? Object.values(T.bracket) : []).filter((m) => m.winner && m.a && m.b)
    .sort((x, y) => (y.at || 0) - (x.at || 0) || (lastNums[y.id] || 0) - (lastNums[x.id] || 0));
  $("hist-count").textContent = done.length ? `${done.length} partida${done.length === 1 ? "" : "s"}` : "";
  const side = (s, m, right) => {
    const win = m.winner === s, tag = win ? "VICTORIA" : m.ff === s ? "FORFEIT" : "DERROTA";
    return `<div class="hside ${right ? "r " : ""}${win ? "win" : "lose"}"><span class="hname" title="${esc((T.players[s] || {}).name || "")}">${avOf(s)} ${pn(s)}</span><span class="htag">${tag}</span></div>`;
  };
  $("hist-list").innerHTML = done.length ? done.map((m) =>
    `<article class="hcard"><div class="hhead"><span>⚔️ ${esc(roundName(m, k))} · #${lastNums[m.id] || "—"}</span>${m.at ? `<time>${agoTxt(m.at)}</time>` : ""}</div><div class="hbody">${side(m.a, m, false)}<div class="hvs"><b>VS</b><span class="hscore">${m.wa || 0} – ${m.wb || 0}</span></div>${side(m.b, m, true)}</div></article>`).join("")
    : '<p class="muted">Aún no hay enfrentamientos terminados. Aquí aparecerá cada resultado.</p>';
}

// ---------- Chat del torneo ----------
let chatMin = localStorage.axieChatMin === "1", histMin = localStorage.axieHistMin === "1", chatNew = 0, baseTitle = document.title;
let chatMsgs = {}, chatOpen = false, chatUnread = 0, lastSent = 0, chatStart = 0, chatOn = false, lastMod = null;
const isSmall = () => window.matchMedia("(max-width: 1279px)").matches;
const histDocked = () => window.matchMedia("(min-width: 1600px)").matches;
const chatVisible = () => (isSmall() ? chatOpen : !chatMin);
const nearEnd = () => { const b = $("chat-list"); return b.scrollHeight - b.scrollTop - b.clientHeight < 90; };
function applyDock() { document.body.classList.toggle("chat-min", chatMin); document.body.classList.toggle("hist-min", histMin); requestAnimationFrame(() => window.dispatchEvent(new Event("resize"))); } // avisa a la mascota para que se acomode al instante
function setTitle() { const n = chatUnread + chatNew; document.title = document.hidden && n ? `(${n}) ${baseTitle}` : baseTitle; }
function showNew() { const p = $("chat-new"), n = chatNew; p.classList.toggle("hidden", !n); if (n) p.textContent = tt(n === 1 ? "cNew1" : "cNewN", { n }); }
function toBottom(smooth) { if (typeof markMen === "function") markMen(); const b = $("chat-list"); b.scrollTo({ top: b.scrollHeight, behavior: smooth ? "smooth" : "instant" }); chatNew = 0; showNew(); setTitle(); }
const canMod = () => !!(me.admin || me.helper || isOwner);
const chatRole = () => (isOwner ? "owner" : me.admin ? "admin" : me.helper ? "helper" : me.slot ? "player" : "spec");
const chatName = () => String((me.slot && (T.players[me.slot] || {}).name) || (me.admin && T.meta && T.meta.adminName) || (window.Perfil && Perfil.name()) || localStorage.axieVisitorName || "Visitante").slice(0, 30);
const RX = { like: "👍", love: "❤️", laugh: "😂", wow: "😮", fire: "🔥", clap: "👏" };
let chatRx = {}, replyTo = null, pickFor = "";
// ---------- Menciones @ en el chat ----------
const rxEsc = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const nkey = (s) => String(s || "").trim().toLowerCase().replace(/\s+/g, " ");
const GENERIC = /^(jugador \d+|vacante|visitante|ayudante|admin)$/i;
function chatNames() { // nombres que se pueden mencionar (jugadores, administración y quienes escribieron)
  const set = new Map(), add = (n) => { n = String(n || "").trim(); if (n.length >= 2 && n.length <= 30 && !GENERIC.test(n)) set.set(nkey(n), n); };
  Object.values(T.players || {}).forEach((p) => p && add(p.name));
  if (T.meta) add(T.meta.adminName);
  Object.values(chatMsgs).forEach((m) => m && add(m.n));
  Object.values(T.presence || {}).forEach((p) => p && add(p.n || p.name));
  return [...set.values()].sort((a, b) => b.length - a.length);
}
const myHandles = () => [...new Set([chatName(), window.Perfil && Perfil.name(), me.slot && (T.players[me.slot] || {}).name, me.admin && T.meta && T.meta.adminName].map(nkey).filter((n) => n.length >= 2 && !GENERIC.test(n)))];
function menRx(names) {
  const alt = names.map(rxEsc).join("|");
  return new RegExp("(^|[^\\p{L}\\p{N}_])@(?:" + (alt ? "(" + alt + ")(?![\\p{L}\\p{N}_])|" : "()") + "([\\p{L}\\p{N}_]{2,30}))", "giu");
}
function chatScan(text, rx, mine) { // texto con las @menciones resaltadas + quiénes se mencionan
  const s = String(text || ""); let out = "", last = 0, m; const who = []; let me2 = false; rx.lastIndex = 0;
  while ((m = rx.exec(s))) {
    const at = m.index + m[1].length, raw = s.slice(at, m.index + m[0].length), h = nkey(m[2] || m[3] || ""), isMe = mine.includes(h);
    out += esc(s.slice(last, at)) + `<span class="cmen${isMe ? " me" : ""}">${esc(raw)}</span>`; last = m.index + m[0].length;
    if (isMe) me2 = true; else if (m[2] && !who.includes(raw.slice(1))) who.push(raw.slice(1));
  }
  return { html: out + esc(s.slice(last)), who, me: me2 };
}
const mentionsMe = (m) => !!m && m.uid !== uid && chatScan(m.x, menRx(chatNames()), myHandles()).me;
let menNew = 0, menTimer = 0;
const menKey = () => "axieMen_" + tid;
function markMen() { // el chat se está viendo: lo mencionado ya se leyó
  menNew = 0; const f = $("chat-fab"); if (f) f.classList.remove("has-mention"); const el = $("men-toast"); if (el) el.classList.remove("show");
  try { const t = Math.max(0, ...Object.values(chatMsgs).map((m) => m.t || 0)); if (t) localStorage.setItem(menKey(), String(t)); } catch (e) { /* sin almacenamiento */ }
}
function menToast(title, text, id) {
  let el = $("men-toast"); if (!el) { el = document.createElement("div"); el.id = "men-toast"; el.className = "men-toast"; el.setAttribute("role", "status"); document.body.appendChild(el); }
  el.innerHTML = `<b>${esc(title)}</b><p>${esc(text)}</p><div class="men-btns"><button type="button" class="action-pill" data-men-go="${esc(id || "")}">${esc(tt("mnSee"))}</button><button type="button" class="mini-btn" data-men-x>${esc(tt("mnClose"))}</button></div>`;
  el.classList.add("show"); clearTimeout(menTimer); menTimer = setTimeout(() => el.classList.remove("show"), 12000);
}
function mentionAlert(id, m) {
  const f = $("chat-fab"); try { window.SFX && SFX.open && SFX.open(); } catch (e) { /* sin sonido */ }
  if (chatVisible() && !document.hidden) return; // ya lo estás viendo: solo se resalta en el chat
  menNew++; if (f) f.classList.add("has-mention");
  menToast(tt("mnT"), tt("mnBy", { n: m.n, x: String(m.x).slice(0, 90) }), id);
}
function checkMissed() { // menciones recibidas mientras no estabas
  let last = 0; try { last = +localStorage.getItem(menKey()) || 0; } catch (e) { /* sigue */ }
  const miss = Object.entries(chatMsgs).filter(([, m]) => (m.t || 0) > last && mentionsMe(m));
  if (!miss.length) return;
  if (chatVisible() && !document.hidden) { markMen(); return; }
  menNew = miss.length; const f = $("chat-fab"); if (f) f.classList.add("has-mention");
  menToast(tt("mnT"), tt(miss.length === 1 ? "mnMiss1" : "mnMissN", { c: miss.length }), miss[miss.length - 1][0]);
}
document.addEventListener("click", (e) => {
  const g = e.target.closest("[data-men-go]"), x = e.target.closest("[data-men-x]");
  if (x) { const el = $("men-toast"); if (el) el.classList.remove("show"); return; }
  if (!g) return;
  const id = g.dataset.menGo; (isSmall() ? setChatOpen(true) : setChatMin(false));
  const el = $("men-toast"); if (el) el.classList.remove("show");
  setTimeout(() => { const c = id && $("cm-" + id); if (c) { c.scrollIntoView({ block: "center", behavior: "smooth" }); c.classList.remove("cflash"); void c.offsetWidth; c.classList.add("cflash"); } }, 350);
});
// Sugerencias al escribir «@»
function acUpdate() {
  const inp = $("chat-in"), box = $("chat-ac"); if (!inp || !box) return;
  const pos = inp.selectionStart == null ? inp.value.length : inp.selectionStart, m = /(^|\s)@([^\s@]{0,20})$/u.exec(inp.value.slice(0, pos));
  const names = chatNames(), mine = myHandles(), note = $("chat-note");
  if (m) {
    const f = nkey(m[2]).replace(/\s/g, ""), list = names.filter((n) => !mine.includes(nkey(n)) && (!f || nkey(n).replace(/\s/g, "").includes(f))).slice(0, 6);
    box.innerHTML = list.map((n) => `<button type="button" class="cac" data-ac="${esc(n)}">@${esc(n)}</button>`).join(""); box.classList.toggle("hidden", !list.length); box.dataset.from = String(pos - m[2].length - 1);
  } else box.classList.add("hidden");
  const who = chatScan(inp.value, menRx(names), mine).who; // a quién estás mencionando (se avisa antes de enviar)
  if (who.length) { note.textContent = tt("mnHint", { n: who.join(", ") }); note.dataset.hint = "1"; } else if (note.dataset.hint) { note.textContent = ""; delete note.dataset.hint; }
}
function acPick(name) {
  const inp = $("chat-in"), box = $("chat-ac"), from = +box.dataset.from, pos = inp.selectionStart == null ? inp.value.length : inp.selectionStart;
  inp.value = inp.value.slice(0, from) + "@" + name + " " + inp.value.slice(pos); const c = from + name.length + 2; inp.focus(); try { inp.setSelectionRange(c, c); } catch (e) { /* sigue */ }
  box.classList.add("hidden"); acUpdate();
}
function renderChat() {
  const box = $("chat-list"), near = box.scrollHeight - box.scrollTop - box.clientHeight < 90, mod = canMod();
  const tag = (m) => (m.r === "owner" ? "👑" : m.r === "admin" ? "ADMIN" : m.r === "helper" ? "AYUDANTE" : m.r === "player" ? "#" + (m.s || "") : "");
  const items = Object.entries(chatMsgs).sort((a, b) => (a[1].t || Infinity) - (b[1].t || Infinity) || (a[0] < b[0] ? -1 : 1));
  const names = chatNames(), mine = myHandles(), mrx = menRx(names);
  box.innerHTML = items.length ? items.map(([id, m]) => {
    const sc = chatScan(m.x, mrx, mine), mi = m.uid !== uid && sc.me, pic = window.Perfil && Perfil.avBubble ? Perfil.avBubble(Perfil.avByUid(m.uid), "xs") : "";
    const info = m.uid === uid ? (sc.who.length ? `<div class="cmeninfo">${esc(tt("mnTo", { n: sc.who.map((w) => "@" + w).join(", ") }))}</div>` : "") : mi ? `<div class="cmeninfo me">${esc(tt("mnYou"))}</div>` : "";
    const time = m.t ? new Date(m.t).toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" }) : "";
    const rp = m.rp ? `<button type="button" class="cquote" data-cgo="${esc(m.rp.i || "")}"><b>${esc(m.rp.n || "")}</b><span>${esc(m.rp.x || "")}</span></button>` : "";
    const rx = chatRx[id] || {}, chips = Object.keys(RX).filter((k) => rx[k] && Object.keys(rx[k]).length).map((k) => { const n = Object.keys(rx[k]).length; return `<button type="button" class="crx${rx[k][uid] ? " mine" : ""}" data-crx="${id}|${k}">${RX[k]} <b>${n}</b></button>`; }).join("");
    const picker = pickFor === id ? `<div class="cpick">${Object.keys(RX).map((k) => `<button type="button" data-crx="${id}|${k}" aria-label="${k}">${RX[k]}</button>`).join("")}</div>` : "";
    return `<div class="cmsg${m.uid === uid ? " me" : ""}${mi ? " ment" : ""}" id="cm-${esc(id)}"><div class="chead">${pic}<span class="cname r-${esc(m.r)}">${esc(m.n)}</span>${tag(m) ? `<span class="ctag">${esc(tag(m))}</span>` : ""}<time>${time}</time>${mod ? `<button type="button" class="cdel" data-cdel="${esc(id)}" title="Borrar mensaje">✕</button>` : ""}</div>${rp}<div class="ctext">${sc.html}</div>${info}<div class="cacts">${chips}<button type="button" class="cact" data-cpick="${esc(id)}" title="${esc(tt("cReact"))}">😊</button><button type="button" class="cact" data-creply="${esc(id)}">${esc(tt("cReply"))}</button></div>${picker}</div>`;
  }).join("") : '<p class="muted">Aún no hay mensajes. ¡Rompe el hielo! 👋</p>';
  if (near) box.scrollTo({ top: box.scrollHeight, behavior: "instant" }); // sin animación, para no contar como «lejos» al llegar otro mensaje
}
function setReply(id) {
  const m = id && chatMsgs[id]; replyTo = m ? { i: id, n: String(m.n).slice(0, 30), x: String(m.x).slice(0, 80) } : null;
  $("chat-reply").classList.toggle("hidden", !replyTo);
  if (replyTo) { $("chat-reply-t").textContent = tt("cReplying", { n: replyTo.n }) + ": " + replyTo.x; $("chat-in").focus(); }
}
function toggleRx(mid, key) {
  if (!db || !RX[key]) return;
  const r = db.ref(`${base()}/chatrx/${mid}/${key}/${uid}`), has = !!(chatRx[mid] && chatRx[mid][key] && chatRx[mid][key][uid]);
  (has ? r.remove() : r.set(true)).catch((e) => ($("chat-note").textContent = "No se pudo reaccionar: " + e.message));
  pickFor = "";
}
document.addEventListener("click", (e) => {
  const rx = e.target.closest("[data-crx]"); if (rx) { const [m, k] = rx.dataset.crx.split("|"); toggleRx(m, k); return; }
  const pk = e.target.closest("[data-cpick]"); if (pk) { pickFor = pickFor === pk.dataset.cpick ? "" : pk.dataset.cpick; renderChat(); return; }
  const rp = e.target.closest("[data-creply]"); if (rp) { setReply(rp.dataset.creply); return; }
  const go = e.target.closest("[data-cgo]"); if (go && go.dataset.cgo) { const el = $("cm-" + go.dataset.cgo); if (el) { el.scrollIntoView({ block: "center", behavior: "smooth" }); el.classList.add("flash"); setTimeout(() => el.classList.remove("flash"), 1400); } return; }
  if (pickFor && !e.target.closest(".cpick")) { pickFor = ""; renderChat(); }
});
$("chat-reply-x").addEventListener("click", () => setReply(null));
function setBadge() { const b = $("chat-badge"); b.textContent = chatUnread; b.classList.toggle("hidden", !chatUnread); $("chat-fab").classList.toggle("has-unread", !!chatUnread); setTitle(); }
function closeDrawers(except) { if (except !== "chat") { chatOpen = false; $("chat").classList.remove("open"); } if (except !== "hist") $("histbox").classList.remove("open"); }
function setChatOpen(open) {
  closeDrawers(open ? "chat" : ""); chatOpen = open; $("chat").classList.toggle("open", open); $("chat-scrim").classList.toggle("show", open);
  if (open) { chatUnread = 0; setBadge(); toBottom(false); if (!isSmall()) return; $("chat-in").focus(); }
}
function setChatMin(min) {
  chatMin = min; try { localStorage.axieChatMin = min ? "1" : "0"; } catch (e) { /* sin almacenamiento */ }
  applyDock(); if (!min) { chatUnread = 0; setBadge(); requestAnimationFrame(() => toBottom(false)); }
}
function setHistMin(min) { histMin = min; try { localStorage.axieHistMin = min ? "1" : "0"; } catch (e) { /* sin almacenamiento */ } applyDock(); if (!min) renderHistory(); }
function setHistOpen(open) {
  closeDrawers(open ? "hist" : ""); $("histbox").classList.toggle("open", open); $("chat-scrim").classList.toggle("show", open);
  if (open) renderHistory();
}
function onChat(id, isNew) {
  const near = nearEnd();
  renderChat();
  if (!isNew || Date.now() - chatStart < 1500 || chatMsgs[id].uid === uid) return;
  if (mentionsMe(chatMsgs[id])) mentionAlert(id, chatMsgs[id]);
  if (!chatVisible()) { chatUnread++; setBadge(); return; } // chat cerrado o minimizado: círculo con el número
  if (!near) { chatNew++; showNew(); } // lo estás leyendo más arriba: aviso para bajar
  const c = $("chat"); c.classList.remove("ping"); void c.offsetWidth; c.classList.add("ping"); // destello del panel
  if (document.hidden) setTitle();
}
function sendChat() {
  window.vlog && vlog("chat");
  const inp = $("chat-in"), text = inp.value.trim().slice(0, 280);
  if (!text || !db || !T.meta || T.meta.status === "cancelado") return;
  if (Date.now() - lastSent < 1500) { $("chat-note").textContent = "Vas muy rápido: espera un momento."; return; }
  lastSent = Date.now(); inp.value = ""; $("chat-note").textContent = ""; setReply(null);
  db.ref(`${base()}/chat`).push({ uid, n: chatName(), r: chatRole(), s: String(me.slot || 0), x: text, t: firebase.database.ServerValue.TIMESTAMP, ...(replyTo ? { rp: replyTo } : {}) }).catch((e) => ($("chat-note").textContent = "No se pudo enviar: " + e.message));
}
let whoOpen = false;
const ROLE_TAG = { owner: "👑", admin: "ADMIN", helper: "AYUDANTE", player: "", spec: "" };
function renderWho() { // lista de quién está conectado (se abre tocando el contador)
  const pr = Object.values(T.presence || {}), n = pr.length;
  $("chat-online").textContent = `🟢 ${n} conectados ${whoOpen ? "▴" : "▾"}`; $("chat-online").setAttribute("aria-expanded", whoOpen);
  const box = $("chat-who"); box.classList.toggle("hidden", !whoOpen); if (!whoOpen) return;
  const rank = { owner: 0, admin: 1, helper: 2, player: 3 };
  const list = pr.slice().sort((a, b) => (rank[a.r] ?? 9) - (rank[b.r] ?? 9) || String(a.n).localeCompare(String(b.n)));
  box.innerHTML = `<small>${esc(tt("cWho"))}</small>` + (list.length ? list.map((p) => `<span class="who-chip r-${esc(p.r)}"><i></i>${esc(p.n)}${ROLE_TAG[p.r] ? ` <em>${esc(ROLE_TAG[p.r])}</em>` : ""}</span>`).join("") : '<span class="muted">—</span>');
}
$("chat-online").addEventListener("click", () => { whoOpen = !whoOpen; renderWho(); });
function updateChatUI() {
  if (!chatOn || !T.meta) return;
  const off = T.meta.status === "cancelado";
  $("chat-in").disabled = off; $("chat-in").placeholder = off ? "El torneo está cancelado" : tt("cPh");
  renderWho();
  if (canMod() !== lastMod) { lastMod = canMod(); renderChat(); }
}
function startChat() {
  if (chatOn) return;
  chatOn = true; chatStart = Date.now(); setTimeout(checkMissed, 2400);
  $("chat").classList.remove("hidden"); $("histbox").classList.remove("hidden"); $("chat-fab").classList.remove("hidden"); $("hist-fab").classList.remove("hidden"); document.body.classList.add("has-chat", "has-hist");
  applyDock();
  db.ref(`${base()}/chatrx`).on("value", (s) => { chatRx = s.val() || {}; renderChat(); }, () => {});
  const q = db.ref(`${base()}/chat`).limitToLast(100);
  q.on("child_added", (s) => { chatMsgs[s.key] = s.val(); onChat(s.key, true); }, showErr);
  q.on("child_changed", (s) => { chatMsgs[s.key] = s.val(); onChat(s.key, false); });
  q.on("child_removed", (s) => { delete chatMsgs[s.key]; renderChat(); });
  renderChat(); updateChatUI();
}
$("chat-form").addEventListener("submit", (e) => { e.preventDefault(); sendChat(); });
$("chat-in").addEventListener("input", acUpdate);
$("chat-in").addEventListener("click", acUpdate);
$("chat-in").addEventListener("keydown", (e) => { if (e.key === "Escape") $("chat-ac").classList.add("hidden"); });
$("chat-ac").addEventListener("mousedown", (e) => e.preventDefault()); // no le quita el teclado al campo
$("chat-ac").addEventListener("click", (e) => { const b = e.target.closest("[data-ac]"); if (b) acPick(b.dataset.ac); });
$("chat-form").addEventListener("submit", () => { $("chat-ac").classList.add("hidden"); const n = $("chat-note"); if (n.dataset.hint) { n.textContent = ""; delete n.dataset.hint; } });
$("chat-fab").addEventListener("click", () => (isSmall() ? setChatOpen(!chatOpen) : setChatMin(false)));
$("chat-min").addEventListener("click", () => setChatMin(true));
$("hist-min").addEventListener("click", () => setHistMin(true));
$("chat-new").addEventListener("click", () => toBottom(true));
$("chat-list").addEventListener("scroll", () => { if (chatNew && nearEnd()) { chatNew = 0; showNew(); setTitle(); } }, { passive: true });
document.addEventListener("visibilitychange", () => { if (!document.hidden && chatVisible()) { chatUnread = 0; setBadge(); } setTitle(); });
$("chat-close").addEventListener("click", () => setChatOpen(false));
$("chat-scrim").addEventListener("click", () => { setChatOpen(false); setHistOpen(false); });
$("hist-fab").addEventListener("click", () => (histDocked() ? setHistMin(false) : setHistOpen(!$("histbox").classList.contains("open"))));
$("hist-close").addEventListener("click", () => setHistOpen(false));
setInterval(() => chatOn && renderHistory(), 60000); // refresca el «hace X min»
document.addEventListener("keydown", (e) => { if (e.key === "Escape") { if (chatOpen) setChatOpen(false); setHistOpen(false); } });

// Al volver a la página, los jugadores y espectadores regresan solos a su torneo mientras siga activo.
// La administración (y el administrador supremo) llega al menú, desde donde puede crear torneos o entrar al que quiera.
async function autoOpen(id, explicit, ownerP) {
  if (explicit) return openTourney(id); // enlace con ?t=… : se abre siempre
  try {
    const st = (await db.ref(`tlist/${id}/status`).once("value")).val();
    if (!st || st === "final" || st === "cancelado") { localStorage.removeItem("axieTid"); return; } // ya terminó: al menú
    if (await ownerP) return;
    const [org] = await Promise.all([Org.current().catch(() => null)]);
    if (org) return;
    for (const sec of JSON.parse(localStorage["axieAcc_" + id] || "[]")) {
      const c = (await db.ref(`tourn/${id}/codes/${await sha(`${id}:${sec}`)}`).once("value")).val();
      if (c && (c.role === "admin" || c.role === "helper")) return;
    }
  } catch (e) { /* ante la duda, abre el torneo como antes */ }
  openTourney(id);
}

// ---------- Inicio ----------
(window.authReady || Promise.reject(new Error("config"))).then((user) => {
  uid = user.uid;
  db = firebase.database();
  $("t-error").classList.add("hidden");
  // Administrador supremo: solo el dueño autorizado en las reglas puede leer la lista de visitantes
  const ownerP = db.ref("visitors").limitToFirst(1).once("value").then(() => { isOwner = true; drawList(); renderCreate(); if (tid) { syncPrivate(); } render(); return true; }).catch(() => false);
  db.ref(".info/serverTimeOffset").on("value", (s) => (offset = s.val() || 0));
  loadOrg();
  db.ref("tlist").on("value", renderList, showErr);
  const loadAv = (f) => { if (window.Perfil && Perfil.avLoad) Perfil.avLoad(f).then(() => { if (tid) render(); if (chatOn) renderChat(); }).catch(() => {}); }; loadAv(); setInterval(() => !document.hidden && loadAv(true), 90000);
  db.ref("assignedTo/" + uid).on("value", (s) => { myAssignedDb = s.val() || {}; myAssigned = { ...scanned, ...myAssignedDb }; drawList(); }, () => {}); // puestos que la administración me asignó
  const qs = new URLSearchParams(location.search), qc = qs.get("code"), saved = qs.get("t") || localStorage.axieTid;
  let pend = ""; try { pend = sessionStorage.axiePendingCode || ""; sessionStorage.removeItem("axiePendingCode"); } catch (e) { /* sigue */ }
  Promise.resolve(window.Perfil && Perfil.ready).then(() => {
    if (qc) { history.replaceState(null, "", location.pathname); enterWithCode(qc); } // enlace de acceso: ?code=SALA-CODIGO
    else if (pend && window.Perfil && Perfil.has()) enterWithCode(pend); // acabas de crear tu perfil: seguimos con tu código
    else if (saved) autoOpen(saved.toUpperCase(), !!qs.get("t"), ownerP);
  });
}).catch((e) => {
  initMsg = window.authMsg ? authMsg(e) : "Faltan archivos en GitHub: sube site.js y las versiones nuevas de torneo.html y torneo.js (todos en la raíz) y recarga con Ctrl+Shift+R.";
  showErr(initMsg);
});

// ---------- Formulario de crear torneo: opciones en tarjetas grandes (los selectores siguen debajo, ocultos) ----------
(function segs() {
  const ICON = { solo: "🧑", duo: "👥", "4": "4", "6": "6", "8": "8", "16": "16", "5-7": "🏆", "3-5": "⚔️", "1-3": "⚡" };
  const build = (sel) => {
    let box = sel.nextElementSibling && sel.nextElementSibling.classList.contains("seg") ? sel.nextElementSibling : null;
    if (!box) { box = document.createElement("div"); box.className = "seg"; box.setAttribute("role", "radiogroup"); sel.after(box); sel.classList.add("seg-src"); }
    box.innerHTML = [...sel.options].map((o) => {
      const t = o.textContent.trim(), m = /^(.*?)\s*(?:\(|·)\s*(.*)$/.exec(t), title = m ? m[1] : t, sub = m ? t.slice(title.length).replace(/^\s*[(·]\s*/, "").replace(/\)\s*$/, "").replace(/\)\s*·/, " ·") : "";
      return `<button type="button" role="radio" class="seg-b${o.value === sel.value ? " on" : ""}" aria-checked="${o.value === sel.value}" data-v="${esc(o.value)}"><span class="seg-i">${esc(ICON[o.value] || "•")}</span><b>${esc(title)}</b>${sub ? `<small>${esc(sub)}</small>` : ""}</button>`;
    }).join("");
  };
  const all = () => ["c-mode", "c-size", "c-format"].map((id) => $(id)).filter(Boolean);
  const run = () => all().forEach(build);
  document.addEventListener("click", (e) => {
    const b = e.target.closest(".seg-b"); if (!b) return;
    const sel = b.parentNode.previousElementSibling; if (!sel || sel.tagName !== "SELECT") return;
    sel.value = b.dataset.v; sel.dispatchEvent(new Event("change", { bubbles: true })); build(sel);
  });
  all().forEach((s) => { s.addEventListener("change", () => build(s)); new MutationObserver(() => build(s)).observe(s, { childList: true, characterData: true, subtree: true }); });
  run();
})();
