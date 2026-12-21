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

// Aviso suave: muchas visitas y casi nada de tiempo, o navegador automatizado
const sus = (v) => (/automatizado|Bot/.test(v.ua || "") || ((v.visits || 1) >= 10 && (v.secs || 0) / (v.visits || 1) < 20)) ? ' <span title="Muchas visitas muy cortas o navegador automático: revísalo">⚠️</span>' : "";
const trailHtml = (t) => !t ? "—" : String(t).split(";").filter(Boolean).slice(-6).map((x) => { const [s, e] = x.split("|"); return `<span title="${esc(new Date(s * 1000).toLocaleString("es"))}"><small>${esc(new Date(s * 1000).toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" }))}</small> ${esc(e)}</span>`; }).join(" › ");

function render() {
  const q = $("a-q").value.trim().toLowerCase(), key = $("a-sort").value;
  const day = new Date(now()); day.setHours(0, 0, 0, 0);
  $("a-stats").innerHTML = [
    ["Visitantes totales", rows.length], ["En línea ahora", rows.filter(live).length],
    ["Activos hoy", rows.filter((v) => v.last >= day.getTime()).length], ["Nuevos hoy", rows.filter((v) => v.first >= day.getTime()).length],
    ["Países", new Set(rows.map((v) => v.c).filter(Boolean)).size]
  ].map(([l, n]) => `<div class="stat"><b>${n}</b>${l}</div>`).join("");
  $("a-rows").innerHTML = rows
    .filter((v) => !q || `${v.name} ${v.cn} ${v.c} ${v.ua || ""} ${v.ref || ""}`.toLowerCase().includes(q))
    .sort((a, b) => (b[key] || 0) - (a[key] || 0))
    .map((v) => `<tr><td><span class="on-dot ${live(v) ? "live" : ""}"></span>${live(v) ? "En línea" : "Ausente"}</td><td><strong>${esc(v.name)}</strong></td><td>${flag(v.c)} ${esc(v.cn || v.c || "—")}</td><td>${localTime(v.tz)} <small>${esc(v.tz || "")}</small></td><td>${ago(v.last)}</td><td>${v.visits || 1}</td><td>${dur(v.secs)}</td><td>${esc(v.p || "")}</td><td>${esc(v.ua || "—")}${sus(v)}</td><td>${esc(v.ref || "directo")}</td><td class="trail">${trailHtml(v.trail)}</td></tr>`).join("");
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

$("btn-theme").addEventListener("click", () => window.siteThemePicker && window.siteThemePicker());
$("btn-backup").addEventListener("click", () => window.Duenio && Duenio.backup(firebase.database()));
$("btn-check").addEventListener("click", () => window.Duenio && Duenio.check(firebase.database()));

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

// ---------- Perfiles de jugadores ----------
let profs = {}, tlAll = {};
const nrmW = (w) => String(w || "").trim().toLowerCase().replace(/^ronin:/, "0x"), RONX = /^0x[a-f0-9]{40}$/;
const fdate = (t) => (t ? new Date(t).toLocaleDateString("es", { day: "2-digit", month: "short", year: "numeric" }) : "");
function renderProfs() {
  if (!$("p-list")) return;
  const q = $("p-q").value.trim().toLowerCase(), all = Object.entries(profs);
  const rows = all.filter(([, p]) => !q || `${p.u} ${p.pw}`.toLowerCase().includes(q)).sort((a, b) => (b[1].at || 0) - (a[1].at || 0));
  $("p-count").textContent = `${all.length} perfil${all.length === 1 ? "" : "es"}`;
  $("p-list").innerHTML = rows.length ? rows.map(([uid, p]) => `<div class="mrow2"><div class="who"><span class="num">👤</span><div><strong>${esc(p.u)}</strong><small>${fdate(p.at)} · ${esc(uid.slice(0, 8))}…</small></div></div><div class="codebox"><code>${esc(p.pw)}</code></div><div class="mng-btns"><button type="button" class="hud-btn danger" data-pfree="${esc(uid)}">🗑️ Liberar usuario y Ronin</button></div></div>`).join("") : '<p class="muted">No hay perfiles que coincidan.</p>';
}
$("p-q").addEventListener("input", renderProfs);
$("p-list").addEventListener("click", (e) => {
  const b = e.target.closest("[data-pfree]"); if (!b) return;
  const uid = b.dataset.pfree, p = profs[uid]; if (!p) return;
  if (!confirm(`¿Liberar el perfil «${p.u}»? Se borra su usuario y su Ronin queda libre para registrarse otra vez. Sus resultados en los torneos no se pierden.`)) return;
  firebase.database().ref().update({ ["profiles/" + uid]: null, ["usernames/" + p.u.toLowerCase()]: null, ["walletOwners/" + p.pw]: null }).catch((er) => msg(er.message));
});

// ---------- Sala de la Fama: vincular torneos ----------
function renderLinkList() {
  if (!$("lk-list")) return;
  const items = Object.entries(tlAll).sort((a, b) => (b[1].created || 0) - (a[1].created || 0));
  $("lk-list").innerHTML = items.length ? items.map(([id, t]) => `<div><div class="mrow2"><div class="who"><span class="num">🏟️</span><div><strong>${esc(t.name)}</strong><small>${t.mode === "duo" ? "👥 Duos" : "🧍 Individual"} · ${t.size} · ${esc(t.status)}${t.hidden ? " · 🙈 oculto" : ""}</small></div></div><div></div><div class="mng-btns"><button type="button" class="hud-btn" data-lk="${esc(id)}">🔗 Vincular Ronin personales</button></div></div><div id="lk-${esc(id)}" class="lk-box hidden"></div></div>`).join("") : '<p class="muted">Aún no hay torneos.</p>';
}
async function openLink(id) {
  const box = $("lk-" + id), t = tlAll[id]; if (!box || !t) return;
  if (!box.classList.contains("hidden")) { box.classList.add("hidden"); return; }
  box.classList.remove("hidden"); box.textContent = "Cargando…";
  const db = firebase.database(), duo = t.mode === "duo";
  const [pl, wa, pw, pw2, pn2] = await Promise.all(["players", "wallets", "pw", "pw2", "pn2"].map((n) => db.ref(`tourn/${id}/${n}`).once("value").then((s) => s.val() || {})));
  let h = "";
  for (let i = 1; i <= t.size; i++) {
    const nm = (pl[i] || {}).name || "Puesto " + i;
    h += `<div class="lk-row"><div><strong>#${i} ${esc(nm)}</strong><small>Juega con: ${esc((wa[i] || "—").slice(0, 14))}${wa[i] && wa[i].length > 14 ? "…" : ""}</small></div><div class="ins"><input class="text-input" data-s="${i}" data-f="pw" placeholder="Ronin personal ${duo ? "del primero" : ""}(0x…)" value="${esc(pw[i] || "")}"><button type="button" class="linkbtn" data-same="${i}">Usar la misma con la que jugó</button>${duo ? `<input class="text-input" data-s="${i}" data-f="pn2" maxlength="16" placeholder="Usuario del compañero" value="${esc(pn2[i] || "")}"><input class="text-input" data-s="${i}" data-f="pw2" placeholder="Ronin personal del compañero (0x…)" value="${esc(pw2[i] || "")}">` : ""}</div></div>`;
  }
  h += `<div class="paste-row"><button type="button" class="action-pill gold" data-lksave="${esc(id)}">Guardar vínculos</button><span class="muted" id="lkm-${esc(id)}"></span></div>`;
  box.innerHTML = h; box._wa = wa; box._pw = pw; box._pw2 = pw2; box._pn2 = pn2;
}
$("lk-list").addEventListener("click", async (e) => {
  const o = e.target.closest("[data-lk]"), sm = e.target.closest("[data-same]"), sv = e.target.closest("[data-lksave]");
  if (o) return openLink(o.dataset.lk).catch((er) => msg(er.message));
  if (sm) { const box = sm.closest(".lk-box"), i = sm.dataset.same, inp = box.querySelector(`[data-s="${i}"][data-f="pw"]`); if (inp) inp.value = nrmW((box._wa || {})[i]); return; }
  if (sv) {
    const id = sv.dataset.lksave, box = $("lk-" + id), t = tlAll[id], up = {}, note = $("lkm-" + id); let bad = "";
    for (let i = 1; i <= t.size; i++) {
      const g = (f) => { const el = box.querySelector(`[data-s="${i}"][data-f="${f}"]`); return el ? el.value.trim() : null; };
      const w = nrmW(g("pw")), w2 = nrmW(g("pw2")), n2 = g("pn2");
      if (w && !RONX.test(w)) bad = `Puesto ${i}: la Ronin personal no es válida.`;
      if (w2 && !RONX.test(w2)) bad = `Puesto ${i}: la Ronin del compañero no es válida.`;
      if (t.mode === "duo" && w && ((w2 && !n2) || (!w2 && n2))) bad = `Puesto ${i}: el compañero necesita usuario y Ronin.`;
      up[`pw/${i}`] = w || null;
      if (t.mode === "duo") { up[`pw2/${i}`] = w2 || null; up[`pn2/${i}`] = n2 || null; }
    }
    if (bad) { note.textContent = bad; return; }
    sv.disabled = true; note.textContent = "Guardando…";
    try { await firebase.database().ref("tourn/" + id).update(up); note.textContent = "✅ Guardado. La Sala de la Fama lo recalcula sola."; }
    catch (er) { note.textContent = "No se pudo guardar: " + er.message; }
    sv.disabled = false;
  }
});
if (typeof firebase !== "undefined" && firebase.apps.length) firebase.auth().onAuthStateChanged((u) => {
  if (u && !u.isAnonymous) {
    firebase.database().ref("profiles").on("value", (s) => { profs = s.val() || {}; renderProfs(); }, () => {});
    firebase.database().ref("tlist").on("value", (s) => { tlAll = s.val() || {}; renderLinkList(); }, () => {});
  }
});
