const $ = (id) => document.getElementById(id);
let initMsg = "Aún conectando con Firebase: espera unos segundos y vuelve a intentarlo. Si no se arregla, recarga la página.";
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
let uid = ""; // se asigna al iniciar sesión (Firebase Auth)
const parseIds = (raw) => raw.split(/[\s,;|]+/).map((t) => t.replace(/\D/g, "")).filter(Boolean).slice(0, 10);
const thumbs = (ids) => (ids || []).map((id) => `<figure class="acard"><img src="https://axiecdn.axieinfinity.com/axies/${esc(id)}/axie/axie-full-transparent.png" alt="Axie ${esc(id)}" loading="lazy" onerror="this.style.opacity=.3"><figcaption>#${esc(id)}</figcaption></figure>`).join("");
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
// Doble eliminación. Mejor de 5 (gana 3); final mejor de 7 (gana 4) y el invicto parte con 1 victoria.
function buildBracket(order, n) {
  const k = Math.log2(n), M = {}, sl = (i) => (i % 2 ? "a" : "b");
  const add = (id, br, round, bo) => (M[id] = { id, br, round, bo, a: 0, b: 0, wa: 0, wb: 0, winner: 0, winTo: null, loseTo: null });
  for (let r = 1; r <= k; r++) for (let i = 1; i <= n >> r; i++) add(`W${r}-${i}`, "W", r, 5);
  for (let lr = 1; lr <= 2 * (k - 1); lr++) for (let i = 1; i <= n >> (Math.ceil(lr / 2) + 1); i++) add(`L${lr}-${i}`, "L", lr, 5);
  add("GF", "G", 1, 7); M.GF.wa = 1;
  for (let r = 1; r <= k; r++) for (let i = 1; i <= n >> r; i++) {
    const m = M[`W${r}-${i}`];
    m.winTo = r < k ? [`W${r + 1}-${Math.ceil(i / 2)}`, sl(i)] : ["GF", "a"];
    m.loseTo = r === 1 ? [`L1-${Math.ceil(i / 2)}`, sl(i)] : [`L${2 * (r - 1)}-${i}`, "b"];
  }
  for (let lr = 1; lr <= 2 * (k - 1); lr++) for (let i = 1; i <= n >> (Math.ceil(lr / 2) + 1); i++) {
    M[`L${lr}-${i}`].winTo = lr === 2 * (k - 1) ? ["GF", "b"] : lr % 2 ? [`L${lr + 1}-${i}`, "a"] : [`L${lr + 1}-${Math.ceil(i / 2)}`, sl(i)];
  }
  for (let i = 1; i <= n / 2; i++) { M[`W1-${i}`].a = order[2 * i - 2]; M[`W1-${i}`].b = order[2 * i - 1]; }
  return M;
}
// </pure>

let db, offset = 0, tid = null, tab = "players", playedAt = 0, formInit = false, playersLoaded = false, raf, saveTimer;
let me = { admin: false, helper: false, slot: 0 };
const T = { meta: null, players: {}, draw: null, bracket: null, presence: {} };
const staff = () => me.admin || me.helper;
const now = () => Date.now() + offset;
const pn = (s) => (s ? esc((T.players[s] || {}).name || "Jugador " + s) : "Por definir");
const readyCount = () => Object.values(T.players).filter((p) => p && p.ready).length;
const allReady = () => T.meta && readyCount() === T.meta.size;
const drawDone = () => T.draw && now() > T.draw.at + T.draw.duration * 1000 + 1000;
const base = () => `tourn/${tid}`;

function showErr(msg) { const e = $("t-error"); e.textContent = typeof msg === "string" ? msg : "Error de Firebase: " + msg.message; e.classList.remove("hidden"); }
function copyText(t) { (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).catch(() => window.prompt("Copia manualmente:", t)); }

// ---------- Inicio ----------
function renderList(snap) {
  const all = snap.val() || {}, ids = Object.keys(all).sort((a, b) => all[b].created - all[a].created);
  const lbl = { progreso: "EN PROGRESO", registro: "Inscripciones abiertas", final: "Finalizado" };
  $("t-list").innerHTML = ids.length ? ids.map((id) => {
    const t = all[id];
    return `<button type="button" class="t-item" data-t="${esc(id)}"><span class="dot ${esc(t.status)}"></span><span><strong>${esc(t.name)}</strong><br><small>Admin: ${esc(t.adminName)} · ${t.size} jugadores · ${lbl[t.status] || ""}</small></span></button>`;
  }).join("") : '<p class="muted">Aún no hay torneos. Crea el primero.</p>';
}

$("btn-create").addEventListener("click", async () => {
  if (!db) return showErr(initMsg);
  const adminName = $("c-admin").value.trim(), name = $("c-name").value.trim(), size = +$("c-size").value;
  if (!adminName || !name) return showErr("Escribe tu nombre y el nombre del torneo.");
  const id = makeCode(5);
  const roles = [{ role: "admin", slot: 0, label: "Administrador" }, { role: "helper", slot: 0, label: "Ayudante" },
    ...Array.from({ length: size }, (_, i) => ({ role: "player", slot: i + 1, label: `Jugador ${i + 1}` }))];
  const codes = {};
  for (const r of roles) { r.code = makeCode(6); codes[await sha(`${id}:${r.code}`)] = { role: r.role, slot: r.slot }; }
  try {
    await db.ref("tourn/" + id).set({ codes });
    await db.ref("tlist/" + id).set({ name, adminName, size, status: "registro", created: firebase.database.ServerValue.TIMESTAMP });
  } catch (e) { return showErr(e); }
  localStorage["axieRoles_" + id] = JSON.stringify(roles.map((r) => ({ label: r.label, code: `${id}-${r.code}` })));
  localStorage["axieAcc_" + id] = JSON.stringify([roles[0].code]);
  tab = "admin";
  openTourney(id);
});

async function enterWithCode(raw) {
  if (!db) return showErr(initMsg);
  const [id, ...r] = raw.trim().toUpperCase().split("-"), sec = r.join("-");
  if (!id || !sec) return showErr("Formato del código: SALA-CODIGO");
  const snap = await db.ref(`tourn/${id}/codes/${await sha(`${id}:${sec}`)}`).once("value");
  if (!snap.exists()) return showErr("Código no válido.");
  $("t-error").classList.add("hidden");
  const list = JSON.parse(localStorage["axieAcc_" + id] || "[]");
  if (!list.includes(sec)) list.push(sec);
  localStorage["axieAcc_" + id] = JSON.stringify(list);
  if (tid === id) { await resolveAccess(); render(); } else openTourney(id);
}
$("btn-code").addEventListener("click", () => enterWithCode($("code-in").value));
$("btn-code2").addEventListener("click", () => enterWithCode($("code-in2").value));
$("t-home").addEventListener("click", () => { localStorage.removeItem("axieTid"); location.href = location.pathname; });

// ---------- Torneo ----------
async function resolveAccess() {
  me = { admin: false, helper: false, slot: 0 };
  for (const sec of JSON.parse(localStorage["axieAcc_" + tid] || "[]")) {
    const c = (await db.ref(`${base()}/codes/${await sha(`${tid}:${sec}`)}`).once("value")).val();
    if (!c) continue;
    if (c.role === "admin") me.admin = true; else if (c.role === "helper") me.helper = true; else me.slot = c.slot;
  }
  if (me.slot) db.ref(`${base()}/players/${me.slot}/joined`).set(true);
}

async function openTourney(id) {
  tid = id; localStorage.axieTid = id;
  $("v-home").classList.add("hidden"); $("v-t").classList.remove("hidden"); $("t-home").classList.remove("hidden");
  db.ref("tlist/" + id).on("value", (s) => { T.meta = s.val(); if (!T.meta) { showErr("Ese torneo no existe."); return; } render(); }, showErr);
  ["players", "draw", "bracket", "presence"].forEach((k) => db.ref(`${base()}/${k}`).on("value", (s) => {
    T[k] = s.val() || (k === "players" || k === "presence" ? {} : null);
    if (k === "players") playersLoaded = true;
    render();
  }, showErr));
  await resolveAccess();
  db.ref(".info/connected").on("value", (s) => {
    if (!s.val()) return;
    const p = db.ref(`${base()}/presence/${uid}`);
    p.onDisconnect().remove();
    p.set({ n: me.slot ? (T.players[me.slot] || {}).name || "Jugador " + me.slot : me.admin || me.helper ? "Staff" : "Espectador", r: me.admin ? "admin" : me.helper ? "ayudante" : me.slot ? "jugador" : "espectador" });
  });
  render();
}

function render() {
  if (!T.meta) return;
  const m = T.meta, vac = m.size - Object.values(T.players).filter((p) => p && (p.joined || p.name)).length;
  const lbl = { progreso: "🟢 TORNEO EN PROGRESO", registro: "🟡 Inscripciones abiertas", final: "🏁 Finalizado" }[m.status];
  $("t-title").textContent = m.name;
  $("t-sub").innerHTML = `<span class="chip">${lbl}</span><span class="chip">Administrador: <strong>${esc(m.adminName)}</strong></span><span class="chip">${m.size} jugadores</span><span class="chip">Vacantes: ${vac}</span>${m.champion ? `<span class="chip champ">🏆 Campeón: ${pn(m.champion)}</span>` : ""}`;
  $("t-me").textContent = "Tú: " + ([me.admin && "Administrador", me.helper && "Ayudante", me.slot && "Jugador " + me.slot].filter(Boolean).join(" + ") || "Espectador");
  $("tab-admin").classList.toggle("hidden", !staff());
  renderForm(); renderPlayers(); renderDraw(); renderBracket(); renderAdmin();
  ["players", "draw", "bracket", "admin"].forEach((t) => $("p-" + t).classList.toggle("hidden", t !== tab));
  document.querySelectorAll(".t-tabs button").forEach((b) => b.classList.toggle("on", b.dataset.tab === tab));
}
document.querySelector(".t-tabs").addEventListener("click", (e) => { const b = e.target.closest("[data-tab]"); if (b) { tab = b.dataset.tab; render(); } });

// ---------- Inscripción del jugador ----------
const readForm = () => ({ name: $("f-name").value.trim(), wallet: $("f-wallet").value.trim(), ids: parseIds($("f-ids").value) });
function renderForm() {
  const mine = me.slot ? T.players[me.slot] || {} : null;
  $("me-form").classList.toggle("hidden", !mine);
  if (!mine) return;
  if (!formInit && playersLoaded) {
    formInit = true;
    $("f-name").value = mine.name || ""; $("f-wallet").value = mine.wallet || ""; $("f-ids").value = (mine.ids || []).join(" ");
  }
  const locked = !!mine.ready || T.meta.status !== "registro";
  ["f-name", "f-wallet", "f-ids"].forEach((i) => ($(i).disabled = locked));
  $("btn-ready").classList.toggle("hidden", locked);
  $("btn-alert").classList.toggle("hidden", !mine.ready || T.meta.status !== "registro");
  $("btn-alert").textContent = mine.alert ? "⚠️ Administrador avisado" : "⚠️ Avisar al administrador de un error";
  $("f-note").textContent = locked ? "Tus Axies están confirmados 🔒. Solo el administrador puede desbloquearlos si hubo un error." : "Tu progreso se guarda solo. Nada queda fijo hasta que pulses «Listo».";
  const ids = parseIds($("f-ids").value);
  $("f-prev").innerHTML = thumbs(ids);
  $("f-count").textContent = `${ids.length}/10 Axies`;
}
["f-name", "f-wallet", "f-ids"].forEach((i) => $(i).addEventListener("input", () => {
  if (!me.slot || (T.players[me.slot] || {}).ready) return;
  clearTimeout(saveTimer);
  const ids = parseIds($("f-ids").value);
  $("f-prev").innerHTML = thumbs(ids); $("f-count").textContent = `${ids.length}/10 Axies`;
  saveTimer = setTimeout(() => db.ref(`${base()}/players/${me.slot}`).update({ ...readForm(), joined: true }), 500);
}));
$("btn-ready").addEventListener("click", () => {
  const d = readForm();
  if (!d.name || !/^(ronin:)?0x[a-fA-F0-9]{40}$/.test(d.wallet) || d.ids.length !== 10 || new Set(d.ids).size !== 10) {
    $("f-note").textContent = "Completa tu nombre, una dirección Ronin válida y 10 IDs distintos."; return;
  }
  if (!window.confirm("Al confirmar, tus 10 Axies NO podrán modificarse. Si te equivocas, solo el administrador puede desbloquearlos. ¿Confirmar?")) return;
  db.ref(`${base()}/players/${me.slot}`).update({ ...d, joined: true, ready: true });
});
$("btn-alert").addEventListener("click", () => db.ref(`${base()}/players/${me.slot}/alert`).set(true));

function renderPlayers() {
  const n = T.meta.size, all = allReady();
  let h = '<nav class="pnav" aria-label="Ir a un jugador">';
  for (let i = 1; i <= n; i++) { const p = T.players[i]; h += `<a href="#pl-${i}" class="${p && p.ready ? "ok" : ""}">${p && p.name ? esc(p.name) : "#" + i}</a>`; }
  h += "</nav>";
  for (let i = 1; i <= n; i++) {
    const p = T.players[i], st = !p || !(p.joined || p.name) ? "vac" : p.ready ? "ok" : "wip", own = i === me.slot;
    h += `<article id="pl-${i}" class="pcard ${st}${own ? " mine" : ""}"><header><span class="light"></span><h3>${p && p.name ? esc(p.name) : "Vacante"}</h3><span class="pill">${{ vac: "Vacante", wip: "Preparando…", ok: "Listo" }[st]}${p && p.alert ? " · ⚠️ revisión" : ""}</span><small>Puesto ${i}${own ? " · tú" : ""}</small></header>`;
    if (p && p.ids && p.ids.length && st !== "vac") h += all || own ? `<div class="acards">${thumbs(p.ids)}</div>` : `<div class="acards">${'<figure class="acard lock"><span>🔒</span><figcaption>Oculto</figcaption></figure>'.repeat(10)}</div>`;
    else if (st === "vac") h += '<p class="muted">Esperando a que alguien entre con su código.</p>';
    if (staff() && p && p.wallet) h += `<div class="wallet"><code>${esc(p.wallet)}</code><button type="button" class="mini-btn" data-copy="${esc(p.wallet)}">Copiar</button></div>`;
    if (staff() && p && p.ready && T.meta.status === "registro") h += `<button type="button" class="hud-btn" data-unlock="${i}">🔓 Desbloquear</button>`;
    h += "</article>";
  }
  $("players-grid").innerHTML = h;
  const pr = Object.values(T.presence);
  $("presence").textContent = `🟢 Conectados (${pr.length}): ` + pr.map((p) => `${p.n} (${p.r})`).join(", ");
}

// ---------- Sorteo: carrera de botes ----------
const firstId = (s) => ((T.players[s] || {}).ids || [])[0];
const racer = (s, cls = "") => firstId(s)
  ? `<img class="racer ${cls}" src="https://axiecdn.axieinfinity.com/axies/${esc(firstId(s))}/axie/axie-full-transparent.png" alt="" onerror="this.style.opacity=.3">`
  : '<span class="racer emo">🛶</span>';
function raceResult(d) {
  const { order } = simulate(d.seed, T.meta.size, d.duration);
  $("race-res").innerHTML = '<h3 class="bsec">Orden de llegada</h3><div class="order">' + order.map((s, i) => `<span>${i + 1}° ${racer(s, "mini")} ${pn(s)}</span>`).join("") + "</div>";
}
function playRace(startAt) {
  cancelAnimationFrame(raf);
  const d = T.draw, n = T.meta.size, { hist, max } = simulate(d.seed, n, d.duration);
  $("race").innerHTML = Array.from({ length: n }, (_, i) => `<div class="lane"><span class="lname">${pn(i + 1)}</span><div class="track">${racer(i + 1)}</div></div>`).join("");
  $("race-res").innerHTML = "";
  const boats = $("race").querySelectorAll(".racer");
  const tick = () => {
    const el = Math.max(0, Math.min((now() - startAt) / 1000, d.duration)), k = Math.floor(el * 10);
    boats.forEach((b, i) => (b.style.left = `calc(${(hist[i][k] / max) * 100}% - ${(hist[i][k] / max) * 60}px)`));
    if (el < d.duration) raf = requestAnimationFrame(tick); else raceResult(d);
  };
  tick();
}
function renderDraw() {
  const m = T.meta, n = m.size, d = T.draw, keep = $("race-dur") ? $("race-dur").value : "15";
  let h = "";
  if (m.status === "registro") {
    h = !allReady() ? `<p>Faltan participantes por confirmar sus Axies: <strong>${readyCount()}/${n}</strong>. El sorteo se habilita cuando todos estén listos.</p>`
      : staff() ? `<p>Todos listos. Sortea los enfrentamientos con una carrera de botes.</p><label class="field-label" for="race-dur">Duración</label><select id="race-dur" class="text-input"><option value="10">10 segundos</option><option value="15">15 segundos</option><option value="20">20 segundos</option></select><button type="button" id="btn-draw" class="action-pill gold">🎲 Iniciar sorteo</button>`
      : "<p>Todos están listos. Esperando a que el administrador inicie el sorteo…</p>";
  } else if (d) h = '<button type="button" id="btn-replay" class="action-pill dark">🔁 Ver repetición del sorteo</button>';
  $("draw-ctl").innerHTML = '<p class="muted">Cada participante corre con el <strong>primer Axie de su lista</strong>. El orden de llegada decide los enfrentamientos, y quien llegue antes será Jugador 1 en los baneos.</p>' + h;
  if ($("race-dur")) $("race-dur").value = keep;
  if (d && d.at && d.at !== playedAt) {
    playedAt = d.at;
    const left = d.at + d.duration * 1000 - now();
    if (left > -3000) { tab = "draw"; playRace(d.at); setTimeout(render, Math.max(0, left + 1200)); } else { raceResult(d); }
  }
}
document.addEventListener("click", async (e) => {
  if (e.target.id === "btn-draw") {
    const dur = +$("race-dur").value, n = T.meta.size, seed = Math.floor(Math.random() * 2147483647);
    await db.ref(base()).update({ draw: { seed, duration: dur, at: firebase.database.ServerValue.TIMESTAMP }, bracket: buildBracket(simulate(seed, n, dur).order, n) });
    db.ref("tlist/" + tid).update({ status: "progreso" });
  }
  if (e.target.id === "btn-replay") { playRace(now()); }
  const c = e.target.closest("[data-copy]"); if (c) copyText(c.dataset.copy);
  const ci = e.target.closest("[data-copyinput]"); if (ci) copyText($(ci.dataset.copyinput).value);
  const u = e.target.closest("[data-unlock]"); if (u && staff()) db.ref(`${base()}/players/${u.dataset.unlock}`).update({ ready: false, alert: null });
  const t = e.target.closest("[data-t]"); if (t) openTourney(t.dataset.t);
});

// ---------- Brackets ----------
function addGame(id, side, delta) {
  const m = T.bracket[id];
  if (!staff() || m.winner || !m.a || !m.b) return;
  const key = side === "a" ? "wa" : "wb", w = (m[key] || 0) + delta, min = id === "GF" && side === "a" ? 1 : 0;
  if (w < min) return;
  const up = { [`${id}/${key}`]: w };
  if (w >= (m.bo === 7 ? 4 : 3)) {
    const win = m[side], lose = m[side === "a" ? "b" : "a"];
    if (!window.confirm(`¿Confirmar que ${pn(win)} gana la serie?`)) return;
    up[`${id}/winner`] = win;
    up[`${m.winTo[0]}/${m.winTo[1]}`] = win;
    if (m.loseTo) up[`${m.loseTo[0]}/${m.loseTo[1]}`] = lose;
    if (id === "GF") db.ref("tlist/" + tid).update({ status: "final", champion: win });
  }
  db.ref(`${base()}/bracket`).update(up);
}
// J1/J2 salen de la carrera: quien llegó antes (menor puesto) es Jugador 1
let rankMemo = { k: "", v: [] };
function rankOf(s) {
  if (!T.draw) return s;
  const k = `${T.draw.seed}-${T.meta.size}-${T.draw.duration}`;
  if (rankMemo.k !== k) rankMemo = { k, v: simulate(T.draw.seed, T.meta.size, T.draw.duration).order };
  return rankMemo.v.indexOf(s) + 1;
}
const seatOf = (m, s) => ((s === m.a) === (rankOf(m.a) < rankOf(m.b)) ? 1 : 2);
function openRoom(id) {
  const m = T.bracket[id], mine = T.players[me.slot];
  let q = "";
  if (mine && (me.slot === m.a || me.slot === m.b) && mine.ids) {
    localStorage.axiePrefill = mine.ids.join(" "); localStorage.axieName = mine.name || "";
    q = "&j=" + seatOf(m, me.slot);
  } else localStorage.removeItem("axiePrefill");
  window.open("index.html?sala=" + (tid + id).replace(/[^A-Za-z0-9]/g, "").toUpperCase() + q, "_blank");
}
function matchCard(m, num) {
  const row = (s, w, side) => {
    const won = m.winner && m.winner === s, lost = m.winner && m.winner !== s;
    return `<div class="mrow ${won ? "win" : ""} ${lost ? "lose" : ""}"><i class="seed">${s ? rankOf(s) : "·"}</i><span class="nm">${pn(s)}</span>${m.a && m.b ? `<small class="jtag">J${seatOf(m, s)}</small>` : ""}<b>${w}</b>${staff() && m.a && m.b && !m.winner ? `<button type="button" data-g="${m.id}|${side}|1">+</button>` : ""}</div>`;
  };
  const play = m.a && m.b && !m.winner && (staff() || me.slot === m.a || me.slot === m.b);
  const started = m.id === "GF" ? m.wa > 1 || m.wb : m.wa || m.wb;
  return `<div class="mcard">${row(m.a, m.wa, "a")}${row(m.b, m.wb, "b")}<div class="mfoot"><span class="mno">#${num}</span><span>Mejor de ${m.bo}</span>${m.id === "GF" ? "<span>invicto +1</span>" : ""}${play ? `<button type="button" data-room="${m.id}">⚔️ Baneos</button>` : ""}${staff() && !m.winner && started ? `<button type="button" data-g="${m.id}|${m.wb ? "b" : "a"}|-1">↩</button>` : ""}</div></div>`;
}
function renderBracket() {
  const B = T.bracket, n = T.meta.size;
  if (!B) { $("bracket").innerHTML = '<div class="t-card"><p>Aún no hay brackets: se crean al hacer el sorteo.</p></div>'; return; }
  if (!drawDone()) { $("bracket").innerHTML = '<div class="t-card"><p>🎲 Sorteo en curso… los brackets aparecerán al terminar la carrera.</p></div>'; return; }
  const k = Math.log2(n), list = Object.values(B);
  const get = (br, r) => list.filter((m) => m.br === br && m.round === r).sort((a, b) => +a.id.split("-")[1] - +b.id.split("-")[1]);
  const nums = {}; let c = 0;
  for (let r = 1; r <= k; r++) get("W", r).forEach((m) => (nums[m.id] = ++c));
  for (let r = 1; r <= 2 * (k - 1); r++) get("L", r).forEach((m) => (nums[m.id] = ++c));
  nums.GF = ++c;
  // Árbol: cada partida queda centrada entre las dos que la alimentan; las líneas las dibuja el CSS
  const col = (title, ms, nextCount, hasIn) => `<div class="bcol2"><h4>${title}</h4><div class="mslots">${ms.map((m, i) => `<div class="mslot ${nextCount === 0 ? "" : nextCount === ms.length ? "one" : i % 2 ? "bot" : "top"}${hasIn ? " in" : ""}">${matchCard(m, nums[m.id])}</div>`).join("")}</div></div>`;
  const elim = new Set(), lb = new Set();
  list.forEach((m) => { if (m.winner) (m.br === "W" ? lb : elim).add(m.winner === m.a ? m.b : m.a); });
  const chips = (set, cls) => [...set].filter((s) => cls === "out" || !elim.has(s)).map((s) => `<span class="chip ${cls}">${pn(s)}</span>`).join("") || "—";
  let h = `<div class="t-card"><div class="chips"><b>En Losers:</b> ${chips(lb, "lb")}</div><div class="chips"><b>Eliminados:</b> ${chips(elim, "out")}</div>${T.meta.champion ? `<div class="chips"><span class="chip champ">🏆 Campeón: ${pn(T.meta.champion)}</span></div>` : ""}</div>`;
  h += '<p class="muted">Desliza hacia los lados para ver todas las rondas. El número gris es el puesto en la carrera; J1 y J2 indican quién es Jugador 1 o 2 en los baneos.</p>';
  h += '<h3 class="bsec">Winners Bracket</h3><div class="bscroll"><div class="bround">';
  for (let r = 1; r <= k; r++) h += col(r === k ? "Final de Winners" : r === k - 1 ? "Semifinales" : "Ronda " + r, get("W", r), r < k ? get("W", r + 1).length : 1, r > 1);
  h += col("Gran Final<small>mejor de 7</small>", [B.GF], 0, true) + "</div></div>";
  h += '<h3 class="bsec">Losers Bracket</h3><div class="bscroll"><div class="bround">';
  for (let r = 1; r <= 2 * (k - 1); r++) {
    const last = r === 2 * (k - 1), sub = last ? "el ganador pasa a la Gran Final" : r === 1 ? "caen de Winners R1" : r % 2 === 0 ? `+ caen de Winners R${r / 2 + 1}` : "solo ganadores de Losers";
    h += col(`${last ? "Final de Losers" : "Losers R" + r}<small>${sub}</small>`, get("L", r), last ? 0 : get("L", r + 1).length, r > 1);
  }
  $("bracket").innerHTML = h + "</div></div>";
}
$("bracket").addEventListener("click", (e) => {
  const g = e.target.closest("[data-g]"); if (g) { const [id, side, d] = g.dataset.g.split("|"); addGame(id, side, +d); }
  const r = e.target.closest("[data-room]"); if (r) openRoom(r.dataset.room);
});

// ---------- Admin ----------
function renderAdmin() {
  if (!staff()) return;
  const roles = JSON.parse(localStorage["axieRoles_" + tid] || "[]");
  $("codes-box").innerHTML = roles.length
    ? "<h3>Códigos de acceso</h3><p class='muted'>Entrega cada código a una persona. Estos códigos solo se guardan en el dispositivo donde creaste el torneo: cópialos ahora.</p>" +
      roles.map((r) => `<div class="code-row"><strong>${esc(r.label)}</strong><code>${esc(r.code)}</code><button type="button" class="mini-btn" data-copy="${esc(r.code)}">Copiar</button></div>`).join("") +
      `<button type="button" class="hud-btn" data-copy="${esc(roles.map((r) => r.label + ": " + r.code).join("\n"))}">Copiar todos</button>`
    : "<p>Los códigos solo se muestran en el dispositivo donde se creó el torneo.</p>";
}

// ---------- Inicio ----------
(window.authReady || Promise.reject(new Error("config"))).then((user) => {
  uid = user.uid;
  db = firebase.database();
  $("t-error").classList.add("hidden");
  db.ref(".info/serverTimeOffset").on("value", (s) => (offset = s.val() || 0));
  db.ref("tlist").on("value", renderList, showErr);
  const saved = new URLSearchParams(location.search).get("t") || localStorage.axieTid;
  if (saved) openTourney(saved.toUpperCase());
}).catch((e) => {
  initMsg = window.authMsg ? authMsg(e) : "Faltan archivos en GitHub: sube site.js y las versiones nuevas de torneo.html y torneo.js (todos en la raíz) y recarga con Ctrl+Shift+R.";
  showErr(initMsg);
});
