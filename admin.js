const $ = (id) => document.getElementById(id);
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const flag = (c) => (c && c.length === 2 ? String.fromCodePoint(...[...c.toUpperCase()].map((ch) => 127397 + ch.charCodeAt(0))) : "🌐");
const dur = (s) => { s = Math.round(s || 0); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60); return h ? `${h} h ${String(m).padStart(2, "0")} min` : `${m} min`; };
const localTime = (tz) => { try { return new Date().toLocaleTimeString("es", { timeZone: tz, hour: "2-digit", minute: "2-digit" }); } catch (e) { return "—"; } };
let rows = [], offset = 0, listening = false;
const now = () => Date.now() + offset;
const live = (v) => now() - (v.last || 0) < 75000;
const ago = (ms) => { const s = Math.round((now() - ms) / 1000); return s < 75 ? "ahora" : s < 3600 ? `hace ${Math.round(s / 60)} min` : s < 86400 ? `hace ${Math.round(s / 3600)} h` : `hace ${Math.round(s / 86400)} d`; };

function msg(t) { const e = $("a-msg"); e.textContent = t; e.classList.toggle("hidden", !t); }

function render() {
  const q = $("a-q").value.trim().toLowerCase(), key = $("a-sort").value;
  const day = new Date(now()); day.setHours(0, 0, 0, 0);
  $("a-stats").innerHTML = [
    ["Visitantes totales", rows.length], ["En línea ahora", rows.filter(live).length],
    ["Activos hoy", rows.filter((v) => v.last >= day.getTime()).length], ["Nuevos hoy", rows.filter((v) => v.first >= day.getTime()).length],
    ["Países", new Set(rows.map((v) => v.c).filter(Boolean)).size]
  ].map(([l, n]) => `<div class="stat"><b>${n}</b>${l}</div>`).join("");
  $("a-rows").innerHTML = rows
    .filter((v) => !q || `${v.name} ${v.cn} ${v.c}`.toLowerCase().includes(q))
    .sort((a, b) => (b[key] || 0) - (a[key] || 0))
    .map((v) => `<tr><td><span class="on-dot ${live(v) ? "live" : ""}"></span>${live(v) ? "En línea" : "Ausente"}</td><td><strong>${esc(v.name)}</strong></td><td>${flag(v.c)} ${esc(v.cn || v.c || "—")}</td><td>${localTime(v.tz)} <small>${esc(v.tz || "")}</small></td><td>${ago(v.last)}</td><td>${v.visits || 1}</td><td>${dur(v.secs)}</td><td>${esc(v.p || "")}</td></tr>`).join("");
}
$("a-q").addEventListener("input", render);
$("a-sort").addEventListener("change", render);
setInterval(() => rows.length && render(), 30000);

function start(user) {
  $("a-login").classList.add("hidden");
  $("a-uid").classList.remove("hidden"); $("btn-out").classList.remove("hidden");
  $("a-mail").textContent = user.email || user.displayName || "Google";
  $("a-uidv").textContent = user.uid;
  if (listening) return;
  listening = true;
  const db = firebase.database();
  db.ref(".info/serverTimeOffset").on("value", (s) => (offset = s.val() || 0));
  db.ref("visitors").on("value", (s) => {
    msg(""); $("a-data").classList.remove("hidden");
    rows = Object.values(s.val() || {}); render();
  }, (err) => {
    listening = false; $("a-data").classList.add("hidden");
    msg(/permission/i.test(err.message) ? "Este UID aún no está autorizado: copia el UID de arriba, pégalo en las reglas de Firebase (en lugar de OWNER_UID_AQUI) y publica." : "Error de Firebase: " + err.message);
  });
}

$("btn-google").addEventListener("click", () => firebase.auth().signInWithPopup(new firebase.auth.GoogleAuthProvider()).catch((e) => msg(/operation-not-allowed/.test(e.code) ? "Activa el proveedor «Google» en Firebase > Authentication > Método de acceso." : authMsg(e))));
$("btn-out").addEventListener("click", () => firebase.auth().signOut().then(() => location.reload()));
$("btn-copy-uid").addEventListener("click", () => (navigator.clipboard ? navigator.clipboard.writeText($("a-uidv").textContent) : Promise.reject()).catch(() => window.prompt("UID:", $("a-uidv").textContent)));

window.authReady.catch((e) => msg(authMsg(e)));
if (typeof firebase !== "undefined" && firebase.apps.length) {
  firebase.auth().onAuthStateChanged((u) => { if (u && !u.isAnonymous) start(u); });
}

// ---------- Administradores autorizados (códigos para crear torneos) ----------
let orgs = {};
const makeCode = (n) => Array.from({ length: n }, () => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.floor(Math.random() * 32)]).join("");
const orgHash = async (code) => { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("org:" + code)); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join(""); };
function renderOrgs() {
  const items = Object.entries(orgs).sort((a, b) => (b[1].at || 0) - (a[1].at || 0));
  $("o-list").innerHTML = items.length ? items.map(([h, o]) => `<div class="mrow2"><div class="who"><span class="num">🛡️</span><div><strong>${esc(o.name)}</strong><small>creado ${o.at ? new Date(o.at).toLocaleDateString("es", { day: "2-digit", month: "short", year: "numeric" }) : ""}</small></div></div><div class="codebox"><code>${esc(o.code)}</code></div><div class="mng-btns"><button type="button" class="hud-btn" data-ocopy="${esc(o.code)}">Copiar código</button><button type="button" class="hud-btn" data-onew="${esc(h)}">🔑 Código nuevo</button><button type="button" class="hud-btn danger" data-odel="${esc(h)}">⛔ Quitar acceso</button></div></div>`).join("") : '<p class="muted">Aún no hay administradores autorizados.</p>';
}
async function addOrg(name, replaceH) {
  const db = firebase.database(), code = makeCode(8), h = await orgHash(code), at = Date.now(), up = {};
  up["orgs/" + h] = { name, at }; up["orgcodes/" + h] = { code, name, at };
  if (replaceH) { up["orgs/" + replaceH] = null; up["orgcodes/" + replaceH] = null; }
  await db.ref().update(up);
}
$("o-add").addEventListener("click", async () => {
  const name = $("o-name").value.trim();
  if (name.length < 1) return msg("Escribe el nombre del administrador.");
  try { await addOrg(name); $("o-name").value = ""; msg(""); } catch (e) { msg("No se pudo crear: " + e.message); }
});
$("o-list").addEventListener("click", async (e) => {
  const cp = e.target.closest("[data-ocopy]"), nw = e.target.closest("[data-onew]"), dl = e.target.closest("[data-odel]");
  if (cp) (navigator.clipboard ? navigator.clipboard.writeText(cp.dataset.ocopy) : Promise.reject()).then(() => { cp.textContent = "✅ Copiado"; setTimeout(() => (cp.textContent = "Copiar código"), 1500); }).catch(() => window.prompt("Código:", cp.dataset.ocopy));
  if (nw && confirm("El código anterior dejará de funcionar y deberás entregar el nuevo. ¿Continuar?")) addOrg(orgs[nw.dataset.onew].name, nw.dataset.onew).catch((er) => msg(er.message));
  if (dl && confirm(`¿Quitar el acceso de «${orgs[dl.dataset.odel].name}»? Ya no podrá crear torneos ni administrar los suyos.`)) {
    const h = dl.dataset.odel; firebase.database().ref().update({ ["orgs/" + h]: null, ["orgcodes/" + h]: null }).catch((er) => msg(er.message));
  }
});
if (typeof firebase !== "undefined" && firebase.apps.length) firebase.auth().onAuthStateChanged((u) => {
  if (u && !u.isAnonymous) firebase.database().ref("orgcodes").on("value", (s) => { orgs = s.val() || {}; renderOrgs(); }, () => {});
});

// ---------- Música oficial del sitio ----------
let mCur = null, mMenu = null;
function renderMusic() {
  if (!window.Music || !$("m-list")) return;
  $("m-list").innerHTML = window.Music.tracks.map((t) => `<div class="mrow2"><div class="who"><span class="num">🎵</span><div><strong>${t.name}</strong><small>${mCur === t.id ? "🎮 Sala de baneos " : ""}${mMenu === t.id ? "🏠 Música general" : ""}</small></div></div><div class="mng-btns"><button type="button" class="hud-btn" data-mprev="${t.id}">▶ Probar</button><button type="button" class="hud-btn" data-muse="${t.id}"${mCur === t.id ? " disabled" : ""}>🎮 Para baneos</button><button type="button" class="hud-btn" data-mmenu="${t.id}"${mMenu === t.id ? " disabled" : ""}>🏠 Para el menú</button></div></div>`).join("") + '<button type="button" class="hud-btn" data-mstop>⏹ Detener prueba</button> <button type="button" class="hud-btn" data-mnone>🏠 Quitar música general</button>';
}
document.addEventListener("click", (e) => {
  const p = e.target.closest("[data-mprev]"), u = e.target.closest("[data-muse]"), m = e.target.closest("[data-mmenu]");
  const w = (k, v) => firebase.database().ref("config/" + k).set(v).then(() => window.Music.preview(null)).catch((er) => msg(er.message));
  if (p) window.Music.preview(p.dataset.mprev);
  if (e.target.closest("[data-mstop]")) window.Music.preview(null);
  if (u) w("music", u.dataset.muse);
  if (m) w("musicMenu", m.dataset.mmenu);
  if (e.target.closest("[data-mnone]")) w("musicMenu", null);
});
if (typeof firebase !== "undefined" && firebase.apps.length) firebase.auth().onAuthStateChanged((u) => {
  if (u && !u.isAnonymous) firebase.database().ref("config").on("value", (s) => { const c = s.val() || {}; mCur = c.music || "war"; mMenu = c.musicMenu || null; renderMusic(); }, () => {});
});
