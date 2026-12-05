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
