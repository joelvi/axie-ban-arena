const FALLBACK_SVG = "data:image/svg+xml;utf8," + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 100"><ellipse cx="60" cy="56" rx="38" ry="30" fill="#64748b" stroke="#cbd5e1" stroke-width="4"/><circle cx="48" cy="50" r="5" fill="#fff"/><circle cx="72" cy="50" r="5" fill="#fff"/></svg>`);
const $ = (id) => document.getElementById(id);
const axieUrl = (id) => (String(id || "").trim() ? `https://axiecdn.axieinfinity.com/axies/${String(id).trim()}/axie/axie-full-transparent.png` : FALLBACK_SVG);
const makeImg = (id, alt = "") => {
  const img = document.createElement("img");
  img.src = axieUrl(id); img.alt = alt;
  img.onerror = () => { img.onerror = null; img.src = FALLBACK_SVG; };
  return img;
};
const makeCard = (id, st) => { // st: undefined | "ok" | "banned"
  const f = document.createElement("figure");
  f.className = "acard" + (st ? " " + st : "");
  const cap = document.createElement("figcaption");
  cap.textContent = `#${id}`;
  if (st === "banned") { const b = document.createElement("small"); b.textContent = "BANEADO"; cap.appendChild(b); }
  f.append(makeImg(id, `Axie ${id}`), cap);
  return f;
};
const parseIds = (raw) => raw.split(/[\s,;|]+/).map((t) => t.replace(/\D/g, "").slice(0, 10)).filter(Boolean).slice(0, 10);
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const other = (n) => (n === 1 ? 2 : 1);
let uid = ""; // se asigna al iniciar sesión (Firebase Auth)

async function sha(s) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
}
const randHex = () => [...crypto.getRandomValues(new Uint8Array(12))].map((x) => x.toString(16).padStart(2, "0")).join("");

// ---------- Estado ----------
// phase: LOBBY | COIN_CALL | COIN_FLIP | COIN_DECIDE | BLIND | SEQ_DRAFT | COMPLETED
const state = {
  p1Name: "Jugador 1", p2Name: "Jugador 2", p1Axies: [], p2Axies: [],
  phase: "LOBBY", coinCaller: 1, coinCall: null, coinResult: null, coinWinner: null, coinNonce: 0,
  seqQueue: [], seqStep: 0, history: [], selSide: null, selIndex: null
};
const KEYS = ["p1Name","p2Name","p1Axies","p2Axies","phase","coinCaller","coinCall","coinResult","coinWinner","coinNonce","seqQueue","seqStep","history"];
let db, room = null, code = null, myRole = 0, seats = {}, blind = {}, reveal = {};
let hasGame = false, lastNonce = 0, lastHist = 0, rot = 0;
let mode = "online", prevPhase = "LOBBY", localPicks = {};
// Desde un torneo, el puesto (J1/J2) llega asignado por la carrera: ?j=1 o ?j=2
const AUTO = [1, 2].includes(+new URLSearchParams(location.search).get("j")) ? +new URLSearchParams(location.search).get("j") : 0;
let autoTried = false;
// Partida de torneo: ?t=TORNEO&mid=PARTIDA&ps=MI_PUESTO. Quien juega no puede salir hasta que termine la serie
const QS = new URLSearchParams(location.search);
const TM = { t: (QS.get("t") || "").toUpperCase(), mid: QS.get("mid") || "", ps: +QS.get("ps") || 0 };
const TMODE = !!(TM.t && TM.mid && TM.ps && AUTO);
let tm = null, tnames = {}, twallet = {}, tstatus = "progreso", lastVt = 0, matchShown = false;
const tmLocked = () => TMODE && !(tm && tm.winner) && tstatus !== "cancelado" && tstatus !== "final";
const NOSEAT = new URLSearchParams(location.search).get("e") === "1"; // espectador/staff: sin botones para ocupar puesto
function claimSeat(n) {
  room.child("seats/" + n).transaction((c) => (c ? undefined : { uid, name: ((new URLSearchParams(location.search).get("t") && localStorage.axieName) || (window.Perfil && Perfil.name()) || localStorage.axieVisitorName || `Jugador ${n}`).slice(0, 20), ready: false }));
}
const can = (n) => mode === "local" || myRole === n; // en local, una sola persona opera ambos lados

const nameOf = (n) => (n === 1 ? state.p1Name : state.p2Name);
const teamOf = (n) => (n === 1 ? state.p1Axies : state.p2Axies);
const pushGame = () => {
  if (mode === "local") { onStateChanged(); refresh(); return Promise.resolve(); }
  const g = {}; KEYS.forEach((k) => (g[k] = state[k])); return room.child("game").set(g);
};
const pickKey = () => `axiePick_${code}_${myRole}`;

// Quién puede actuar en ESTE dispositivo
function activeActor() {
  if (mode === "local") {
    const p = state.phase;
    return p === "BLIND_P1" ? 1 : p === "BLIND_P2" ? 2 : p === "SEQ_DRAFT" ? state.seqQueue[state.seqStep] : null;
  }
  if (state.phase === "BLIND") return myRole && !blind[myRole] ? myRole : null;
  if (state.phase === "SEQ_DRAFT") return state.seqQueue[state.seqStep] === myRole ? myRole : null;
  return null;
}

// ---------- Escenario ----------
function setHero(side, axie, banned = false) {
  if (!axie) return;
  const img = $(`hero-img-p${side}`);
  img.onerror = () => { img.onerror = null; img.src = FALLBACK_SVG; };
  img.src = axieUrl(axie.id);
  $(`spotlight-p${side}-label`).textContent = `${nameOf(side).toUpperCase()} • #${axie.id}`;
  const show = axie.banned || banned;
  img.classList.toggle("banned-tint", show);
  $(`hero-ban-seal-p${side}`).classList.toggle("hidden", !show);
}

function clearSelection() {
  state.selSide = state.selIndex = null;
  $("target-preview-text").textContent = "Selecciona un Axie enemigo";
  $("btn-confirm-ban").disabled = true;
}

const LOCK_SVG = `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="rgba(220,38,38,.2)"/><path class="shackle" d="M34 46V34a16 16 0 0 1 32 0v12" fill="none" stroke="#e5e7eb" stroke-width="8" stroke-linecap="round"/><rect x="24" y="44" width="52" height="38" rx="8" fill="#dc2626" stroke="#7f1d1d" stroke-width="4"/><circle cx="50" cy="60" r="5.5" fill="#450a0a"/><rect x="47.5" y="62" width="5" height="12" rx="2" fill="#450a0a"/></svg>`;
let seenBans = new Set(), bansPrimed = false, freshUntil = {};
function renderGrids() {
  // Bloqueos nuevos desde el último dibujo: animación + sonido (el tuyo suena y se ve distinto)
  const cur = new Set(); [1, 2].forEach((sd) => teamOf(sd).forEach((a) => { if (a.banned) cur.add(sd + ":" + a.id); }));
  const fresh = new Set(), nowT = Date.now();
  if (bansPrimed) cur.forEach((k) => { if (!seenBans.has(k)) { fresh.add(k); freshUntil[k] = nowT + 1000; } });
  const animating = new Set([...cur].filter((k) => (freshUntil[k] || 0) > nowT)); // un redibujado dentro de ese segundo no corta la animación
  if (state.phase !== "LOBBY") bansPrimed = true;
  seenBans = cur;
  if (fresh.size && window.SFX) {
    const mineHit = myRole && [...fresh].some((k) => +k[0] === myRole);
    mineHit ? SFX.lockMine() : SFX.lock();
    if (mineHit) { document.body.classList.add("lock-hit"); setTimeout(() => document.body.classList.remove("lock-hit"), 900); }
  }
  const act = activeActor(), enemy = act ? other(act) : null;
  [1, 2].forEach((side) => {
    const grid = $(`grid-p${side}`);
    grid.innerHTML = "";
    teamOf(side).forEach((axie, idx) => {
      const slot = document.createElement("div");
      slot.className = "axie-slot";
      const targetable = enemy === side && !axie.banned;
      slot.classList.add(axie.banned ? "banned" : state.phase === "COMPLETED" ? "survived-final" : targetable ? "targetable" : "disabled-slot");
      if (state.selSide === side && state.selIndex === idx) slot.classList.add("selected-target");
      const tag = document.createElement("span");
      tag.className = "slot-id-label"; tag.textContent = `#${axie.id}`;
      slot.append(makeImg(axie.id, `Axie ${axie.id}`), tag);
      if (axie.banned) {
        const m = document.createElement("div");
        m.className = "slot-ban-mark";
        m.innerHTML = LOCK_SVG;
        const fk = animating.has(side + ":" + axie.id);
        if (fk) { m.classList.add("lock-new"); slot.classList.add(myRole && side === myRole ? "lock-mine" : "lock-anim"); }
        slot.appendChild(m);
      }
      slot.addEventListener("mouseenter", () => { if (state.selSide === null) setHero(side, axie); });
      slot.addEventListener("click", () => {
        // El sello solo se ve en baneos visibles; en el oculto delataría la elección (y a los espectadores)
        setHero(side, axie, false);
        if (!targetable) return;
        state.selSide = side; state.selIndex = idx;
        if (window.SFX) SFX.select();
        if (matchMedia("(max-width:900px)").matches) setTimeout(() => $("confirm-ban-box").scrollIntoView({ block: "nearest", behavior: "smooth" }), 60); // en móvil el botón queda a la vista
        $("target-preview-text").textContent = `Objetivo marcado: #${axie.id} (${nameOf(side)})`;
        $("btn-confirm-ban").disabled = false;
        renderGrids();
      });
      grid.appendChild(slot);
    });
  });
}

function phaseInfo() {
  const p = state.phase, n = nameOf;
  if (p === "LOBBY") return [t("phLobby"), t("lbStart"), t("sbMode")];
  if (p === "COIN_CALL") return [t("phCall", { n: n(state.coinCaller) }), t("lbCoin"), t("sbDraw")];
  if (p === "COIN_FLIP") return [t("phFlip"), t("lbCoin"), t("sbSpin")];
  if (p === "COIN_DECIDE") return [t("phDecide", { n: n(state.coinWinner) }), t("lbOrder"), t("sbAdv")];
  if (p === "BLIND_P1") return [t("phBlindP", { n: n(1), o: n(2) }), t("lbHidden") + " 1/2", n(1)];
  if (p === "BLIND_P2") return [t("phBlindP", { n: n(2), o: n(1) }), t("lbHidden") + " 2/2", n(2)];
  if (p === "BLIND") {
    const c = (blind[1] ? 1 : 0) + (blind[2] ? 1 : 0);
    const msg = !myRole ? t("phBlindWatch") : blind[myRole] ? t("phBlindSent") : t("phBlindPick");
    return [`${msg} (${t("phReady", { c })})`, t("lbHidden"), t("phReady", { c })];
  }
  if (p === "SEQ_DRAFT") {
    const a = state.seqQueue[state.seqStep], tt = state.seqQueue.length, k = state.seqStep + 1;
    return [t("phSeq", { k, t: tt, l: k === tt ? t("phLast") : "", n: n(a) }), `BAN ${k}/${tt}`, n(a)];
  }
  return [t(TMODE ? "phDoneT" : "phDone"), t("phDoneBtn"), t("phDoneSub")];
}

function updateHUD() {
  const p = state.phase;
  $("p1-name-display").textContent = state.p1Name;
  $("p2-name-display").textContent = state.p2Name;
  $("coin-caller-name").textContent = nameOf(state.coinCaller);
  $("p1-ban-count").textContent = state.p2Axies.filter((a) => a.banned).length;
  $("p2-ban-count").textContent = state.p1Axies.filter((a) => a.banned).length;
  document.querySelector(".hud-left-tag").textContent = mode === "local" ? "MODO LOCAL" : `${myRole ? "JUGADOR " + myRole : "ESPECTADOR"} • SALA ${code || "—"}`;

  const turn = mode === "local" ? activeActor() : p === "SEQ_DRAFT" ? state.seqQueue[state.seqStep] : null;
  $("p1-hud").classList.toggle("active-turn", turn === 1);
  $("p2-hud").classList.toggle("active-turn", turn === 2);

  const last = state.history[state.history.length - 1];
  $("btn-undo").classList.toggle("hidden", !(last && (mode === "local" || myRole === other(last.side)) && (p === "SEQ_DRAFT" || p === "COMPLETED")));
  $("btn-reset").classList.toggle("hidden", !(mode === "local" || myRole));
  $("btn-new-match").classList.toggle("hidden", !(mode === "local" || myRole));

  const inCoin = ["COIN_CALL", "COIN_FLIP", "COIN_DECIDE"].includes(p);
  $("coin-box").classList.toggle("hidden", !inCoin);
  $("coin-choice-controls").classList.toggle("hidden", p !== "COIN_CALL");
  $("coin-winner-controls").classList.toggle("hidden", p !== "COIN_DECIDE");
  $("coin-choice-controls").querySelectorAll("button").forEach((b) => (b.disabled = !can(state.coinCaller)));
  $("coin-winner-controls").querySelectorAll("button").forEach((b) => (b.disabled = !can(state.coinWinner)));
  if (state.coinResult) $("coin-result-msg").textContent = `Salió ${state.coinResult} — ¡Gana ${nameOf(state.coinWinner)}!`;
  $("confirm-ban-box").classList.toggle("hidden", !activeActor());

  const [text, label, sub] = phaseInfo();
  $("phase-text").textContent = text;
  $("play-btn-label").textContent = label;
  $("play-btn-sub").textContent = sub;
  const done = p === "COMPLETED";
  $("btn-main-play").classList.toggle("ready-to-play", done);
  $("btn-main-play").disabled = !done;
  if (!done) $("summary-modal").classList.add("hidden");
  if (TMODE && done) renderMatch(); // al terminar los baneos nadie ve resultados todavía: se quedan en la sala y marcan el resultado cuando terminen de jugar
  updateLock();
}
const refresh = () => { updateHUD(); renderGrids(); };

// ---------- Moneda ----------
function animateCoin() {
  const base = Math.ceil(rot / 360) * 360;
  rot = base + 1440 + (state.coinResult === "CARA" ? 0 : 180);
  $("coin-3d").style.transform = `rotateY(${rot}deg)`;
  if (window.SFX) { SFX.coinSpin(1.6); setTimeout(SFX.coinLand, 1550); }
  setTimeout(() => {
    if (can(state.coinCaller) && state.phase === "COIN_FLIP") { state.phase = "COIN_DECIDE"; pushGame(); }
  }, 1650);
}

document.querySelectorAll("[data-call]").forEach((btn) => btn.addEventListener("click", () => {
  if (state.phase !== "COIN_CALL" || !can(state.coinCaller)) return;
  if (mode === "local") { // una sola pantalla: azar del navegador
    const result = crypto.getRandomValues(new Uint8Array(1))[0] & 1 ? "CRUZ" : "CARA";
    Object.assign(state, { phase: "COIN_FLIP", coinResult: result, coinNonce: Date.now(), coinWinner: btn.dataset.call === result ? state.coinCaller : other(state.coinCaller) });
    pushGame(); return;
  }
  // En línea: solo se guarda lo que elegiste y la hora del servidor; el resultado sale de esa hora, sin que nadie pueda escogerlo
  flipPending = true;
  room.child("game").update({ phase: "COIN_FLIP", coinCall: btn.dataset.call, coinNonce: firebase.database.ServerValue.TIMESTAMP })
    .then(() => room.child("game").once("value"))
    .then((s) => { flipPending = false; if (s.val()) applyGame(s.val()); renderLobby(); refresh(); })
    .catch((e) => { flipPending = false; dbErr(e); });
}));

// Oculto: 1 c/u. Secuencial 1-2-1 (4 turnos): 2 baneos c/u. Total 3 c/u → quedan 7.
function chooseAdvantage(takesLast) {
  if (state.phase !== "COIN_DECIDE" || !can(state.coinWinner)) return;
  const first = takesLast ? state.coinWinner : other(state.coinWinner), second = other(first);
  Object.assign(state, { seqQueue: [first, second, second, first], seqStep: 0, phase: mode === "local" ? "BLIND_P1" : "BLIND" });
  pushGame();
  if (mode === "local") showCurtain(1);
}
$("btn-take-advantage").addEventListener("click", () => chooseAdvantage(true));
$("btn-give-advantage").addEventListener("click", () => chooseAdvantage(false));

// ---------- Baneos ----------
$("btn-confirm-ban").addEventListener("click", async () => {
  if (state.selSide === null || !activeActor()) return;
  if (window.SFX) SFX.confirm();
  if (state.phase === "BLIND") {
    const index = state.selIndex, salt = randHex();
    sessionStorage[pickKey()] = JSON.stringify({ index, salt });
    clearSelection();
    setHero(1, state.p1Axies[0]); setHero(2, state.p2Axies[0]);
    // Compromiso: solo se publica el hash; el índice real se revela cuando ambos han confirmado
    await room.child("blind/" + myRole).set({ commit: await sha(`${index}:${salt}`) });
    return;
  }
  if (state.phase === "BLIND_P1") { // local: J1 elige, cortina, luego J2
    localPicks[1] = state.selIndex;
    clearSelection();
    setHero(1, state.p1Axies[0]); setHero(2, state.p2Axies[0]);
    state.phase = "BLIND_P2"; pushGame(); showCurtain(2);
    return;
  }
  if (state.phase === "BLIND_P2") { // revelación simultánea
    state.p2Axies[localPicks[1]].banned = true;
    state.p1Axies[state.selIndex].banned = true;
    clearSelection();
    Object.assign(state, { phase: "SEQ_DRAFT", seqStep: 0 });
    pushGame();
    return;
  }
  const axie = teamOf(state.selSide)[state.selIndex];
  axie.banned = true;
  state.history.push({ side: state.selSide, index: state.selIndex, seqStep: state.seqStep });
  clearSelection();
  state.seqStep++;
  if (state.seqStep >= state.seqQueue.length) state.phase = "COMPLETED";
  pushGame();
});

async function onBlind() {
  updateHUD(); renderGrids();
  if (state.phase !== "BLIND" || !myRole) return;
  const raw = sessionStorage[pickKey()];
  if (blind[1] && blind[2] && raw && !reveal[myRole]) room.child("reveal/" + myRole).set(JSON.parse(raw));
  if (!(reveal[1] && reveal[2])) return;
  for (const n of [1, 2]) {
    if ((await sha(`${reveal[n].index}:${reveal[n].salt}`)) !== blind[n].commit) {
      alert("Un baneo oculto no coincide con su compromiso."); return;
    }
  }
  room.child("game").transaction((g) => {
    if (!g || g.phase !== "BLIND") return g;
    g.p2Axies[reveal[1].index].banned = true; // J1 baneó a J2
    g.p1Axies[reveal[2].index].banned = true; // J2 baneó a J1
    g.phase = "SEQ_DRAFT"; g.seqStep = 0;
    return g;
  });
}

$("btn-undo").addEventListener("click", () => {
  const last = state.history[state.history.length - 1];
  if (!last || (mode !== "local" && myRole !== other(last.side))) return;
  state.history.pop();
  teamOf(last.side)[last.index].banned = false;
  Object.assign(state, { seqStep: last.seqStep, phase: "SEQ_DRAFT" });
  clearSelection();
  pushGame();
});

async function resetMatch() {
  if (!(mode === "local" || myRole)) return;
  const ok = window.confirmBox
    ? await window.confirmBox({ icon: "🔄", title: "¿Reiniciar la partida?", body: "Se borrarán los baneos y se volverá al sorteo de la moneda.", okLabel: "Sí, reiniciar" })
    : window.confirm("¿Reiniciar la partida?");
  if (!ok) return;
  if (mode !== "local") await Promise.all([room.child("blind").remove(), room.child("reveal").remove()]);
  $("privacy-curtain").classList.add("hidden");
  localPicks = {};
  [...state.p1Axies, ...state.p2Axies].forEach((a) => (a.banned = false));
  Object.assign(state, { phase: "COIN_CALL", coinCall: null, coinNonce: 0, coinResult: null, coinWinner: null, seqQueue: [], seqStep: 0, history: [] });
  clearSelection();
  pushGame();
}
$("btn-reset").addEventListener("click", resetMatch);
$("btn-new-match").addEventListener("click", resetMatch);

// ---------- Resumen ----------
$("btn-main-play").addEventListener("click", () => {
  if (state.phase !== "COMPLETED") return;
  [1, 2].forEach((s) => {
    const team = teamOf(s), alive = team.filter((x) => !x.banned).length;
    const title = $(`summary-p${s}-title`);
    title.textContent = nameOf(s);
    const sub = document.createElement("small");
    sub.textContent = `Draft disponible: ${alive} Axies · ${team.length - alive} baneados`;
    title.appendChild(sub);
    $(`btn-copy-p${s}`).textContent = `📋 Copiar ${alive} IDs disponibles de ${nameOf(s)}`;
    const box = $(`summary-p${s}-axies`);
    box.className = "acards"; box.innerHTML = "";
    team.forEach((axie) => box.appendChild(makeCard(axie.id, axie.banned ? "banned" : "ok")));
  });
  $("summary-modal").classList.remove("hidden"); if (window.SFX) SFX.open();
});
$("btn-close-summary").addEventListener("click", () => $("summary-modal").classList.add("hidden"));

function copyIds(side, btn) {
  const text = teamOf(side).filter((a) => !a.banned).map((a) => a.id).join("\n");
  (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject())
    .then(() => { const prev = btn.textContent; btn.textContent = "✅ ¡IDs copiados!"; setTimeout(() => (btn.textContent = prev), 1800); })
    .catch(() => window.prompt("Copia manualmente los IDs:", text));
}
$("btn-copy-p1").addEventListener("click", () => copyIds(1, $("btn-copy-p1")));
$("btn-copy-p2").addEventListener("click", () => copyIds(2, $("btn-copy-p2")));

// ---------- Sala en vivo ----------
function applyGame(g) {
  Object.assign(state, g, { seqQueue: g.seqQueue || [], history: g.history || [], coinCall: g.coinCall || null, coinResult: g.coinResult || null, coinWinner: g.coinWinner || null });
  // La moneda en línea no la decide ningún jugador: sale de la hora del servidor de Firebase (par = CARA, impar = CRUZ). Todos calculan lo mismo.
  if (g.coinCall && g.coinNonce > 0) {
    state.coinResult = g.coinNonce % 2 === 0 ? "CARA" : "CRUZ";
    state.coinWinner = g.coinCall === state.coinResult ? state.coinCaller : other(state.coinCaller);
  }
  onStateChanged();
}


// Baneos de la serie: se guardan aparte para verlos en los brackets (en curso y ya terminadas)
let bansSig = "", bansTimer = null;
function saveBans() {
  if (!TMODE || !tm || tm.winner || !/^(SEQ_DRAFT|COMPLETED)$/.test(state.phase)) return;
  const seatA = tm.a === TM.ps ? AUTO : other(AUTO), seatB = other(seatA);
  const ids = (s) => teamOf(s).filter((x) => x.banned).map((x) => x.id).join(",");
  const rec = { a: ids(seatA), b: ids(seatB), d: state.phase === "COMPLETED" }, sig = JSON.stringify(rec);
  if (sig === bansSig) return; bansSig = sig;
  clearTimeout(bansTimer);
  bansTimer = setTimeout(() => db.ref(`tourn/${TM.t}/bans/${TM.mid}`).set({ ...rec, at: firebase.database.ServerValue.TIMESTAMP }).catch(() => { bansSig = ""; }), 400);
}

function onStateChanged() {
  const prev = prevPhase;
  if (state.phase === "COIN_CALL" && prev !== "COIN_CALL") { setHero(1, state.p1Axies[0]); setHero(2, state.p2Axies[0]); clearSelection(); }
  if (prev.startsWith("BLIND") && state.phase === "SEQ_DRAFT") [1, 2].forEach((s) => setHero(s, teamOf(s).find((a) => a.banned), true));
  if (state.history.length > lastHist) {
    const h = state.history[state.history.length - 1];
    setHero(h.side, teamOf(h.side)[h.index], true);
  }
  lastHist = state.history.length;
  prevPhase = state.phase;
  if (window.Music) window.Music.room(/^(COIN_|BLIND|SEQ_DRAFT|COMPLETED)/.test(state.phase));
  if (state.phase === "COIN_FLIP" && state.coinNonce !== lastNonce) { lastNonce = state.coinNonce; animateCoin(); }
  saveBans();
}

let idsTimer, wantSpec = false, flipPending = false;
const IN_TOURNEY = !!TM.t || NOSEAT || AUTO;
// Datos del torneo para los puestos que aún no se conectan: quién juega en cada puesto (nombre y, si ya se liberaron, sus Axies)
const SLOT = { 1: +QS.get("s1") || 0, 2: +QS.get("s2") || 0 };
const tseat = { 1: null, 2: null };
let tPlayers = {}, tIds = {};
function watchTournamentSeats() {
  if (!TM.t || !(SLOT[1] || SLOT[2]) || !db) return;
  const upd = () => [1, 2].forEach((n) => { const sl = SLOT[n]; tseat[n] = sl && tPlayers[sl] ? { name: tPlayers[sl].name || "", ids: Array.isArray(tIds[sl] && tIds[sl].l) ? tIds[sl].l : Object.values((tIds[sl] && tIds[sl].l) || {}) } : null; });
  db.ref(`tourn/${TM.t}/players`).on("value", (s) => { tPlayers = s.val() || {}; upd(); renderLobby(); }, () => {});
  db.ref(`tourn/${TM.t}/ids`).on("value", (s) => { tIds = s.val() || {}; upd(); renderLobby(); }, () => {});
}
const T_ = (k, v) => (window.t ? window.t(k, v) : k);
function renderLobby() {
  $("lobby").classList.toggle("hidden", hasGame);
  $("lobby-home").classList.toggle("hidden", !!room);
  $("lobby-room").classList.toggle("hidden", !room);
  if (!room) return;
  $("room-code-label").textContent = code;
  const box = $("seats");
  box.innerHTML = "";
  [1, 2].forEach((n) => {
    const s = seats[n], card = document.createElement("div");
    card.className = "seat-card" + (myRole === n ? " me" : "");
    const t = document.createElement("h4");
    t.textContent = s ? `${T_("rPlayer", { n })}: ${s.name} ${s.online !== true ? T_("rOffline") : s.ready ? T_("rReadyTag") : T_("rPrep")}` : `${T_("rPlayer", { n })}:${IN_TOURNEY && tseat[n] && tseat[n].name ? " " + tseat[n].name : ""} ${IN_TOURNEY ? T_("rOffline") : T_("rFree")}`; // en torneos, el puesto vacío es alguien que aún no se conecta
    card.appendChild(t);
    if (!s && !myRole && !AUTO && !NOSEAT && !TM.t && !wantSpec) { // en torneos los puestos se asignan solos a quienes se enfrentan
      const b = document.createElement("button");
      b.type = "button"; b.className = "action-pill gold"; b.textContent = T_("rTake", { n });
      b.onclick = () => claimSeat(n);
      card.appendChild(b);
    }
    if (!s && IN_TOURNEY) { // puesto aún vacío: 10 espacios para sus Axies, igual que el otro jugador
      const th = document.createElement("div"); th.className = "acards";
      const known = (tseat[n] && tseat[n].ids || []).filter(Boolean);
      if (known.length) known.forEach((id) => th.appendChild(makeCard(id)));
      else th.innerHTML = '<figure class="acard lock empty"><span>—</span></figure>'.repeat(10);
      card.appendChild(th);
    }
    if (s && s.ids) {
      const th = document.createElement("div"); th.className = "acards";
      s.ids.forEach((id) => th.appendChild(makeCard(id)));
      card.appendChild(th);
    }
    box.appendChild(card);
  });
  { // texto de la sala y botón de espectador
    const fight = !!myRole, tourney = !!TM.t || NOSEAT || AUTO, spec = !fight && (tourney || wantSpec);
    $("room-note").textContent = T_(fight ? "rNoteSeat" : spec ? "rNoteSpec" : "rNotePick");
    const row = $("room-spec-row"); row.innerHTML = "";
    if (!fight && !tourney) {
      const b = document.createElement("button"); b.type = "button"; b.className = "hud-btn";
      b.textContent = T_(wantSpec ? "rPlayBtn" : "rSpecBtn"); b.onclick = () => { wantSpec = !wantSpec; renderLobby(); };
      row.appendChild(b);
    }
  }
  const mine = myRole && seats[myRole];
  $("setup-box").classList.toggle("hidden", !mine);
  if (mine) {
    const ta = $("ids-input");
    if (TMODE) { // partida de torneo: los Axies ya los confirmaste al inscribirte, aquí solo se muestran
      const pre = (localStorage.axiePrefill || "").trim(), cur = parseIds(ta.value).join(" ");
      ta.readOnly = true; ta.classList.add("locked"); $("ids-lock").classList.remove("hidden");
      ta.classList.add("hidden"); $("ids-preview").classList.add("hidden"); const lb = document.querySelector('#setup-box label[for="ids-input"]'); if (lb) lb.classList.add("hidden"); // oculto: ya están guardados y nadie puede tocarlos
      if (pre && cur !== parseIds(pre).join(" ")) { ta.value = pre; ta.dispatchEvent(new Event("input")); }
    }
    if (!ta.value && mine.ids) ta.value = mine.ids.join(" ");
    else if (!ta.value && localStorage.axiePrefill) { ta.value = localStorage.axiePrefill; ta.dispatchEvent(new Event("input")); }
    $("btn-ready").textContent = T_(mine.ready ? "rUnready" : "rReady");
  }
  // Cuando ambos están listos, un jugador crea la partida (la transacción evita duplicados)
  if (myRole && seats[1] && seats[2] && seats[1].ready && seats[2].ready && seats[1].ids && seats[2].ids && !hasGame) {
    room.child("game").transaction((g) => g || {
      p1Name: seats[1].name, p2Name: seats[2].name,
      p1Axies: seats[1].ids.map((id) => ({ id, banned: false })),
      p2Axies: seats[2].ids.map((id) => ({ id, banned: false })),
      phase: "COIN_CALL", coinCaller: 1, coinCall: null, coinNonce: 0, seqStep: 0
    });
  }
}

$("ids-input").addEventListener("input", () => {
  const ids = parseIds($("ids-input").value);
  const pv = $("ids-preview");
  pv.innerHTML = "";
  ids.forEach((id) => pv.appendChild(makeCard(id)));
  clearTimeout(idsTimer);
  // Se publica mientras escribe para que los espectadores vean la selección
  idsTimer = setTimeout(() => room && myRole && room.child("seats/" + myRole).update({ ids, ready: false }), 400);
});
$("btn-ready").addEventListener("click", () => {
  const s = seats[myRole], ids = parseIds($("ids-input").value);
  if (!s) return;
  if (!s.ready && (ids.length !== 10 || new Set(ids).size !== 10)) { alert(T_("rNeed10")); return; }
  room.child("seats/" + myRole).update({ ids, ready: !s.ready });
});

function showErr(msg) {
  const e = $("lobby-error");
  e.textContent = msg;
  e.classList.remove("hidden");
}
const dbErr = (err) => showErr(/permission/i.test(err.message) ? "Firebase rechazó el acceso: publica las reglas en Realtime Database > Reglas." : "Error de Firebase: " + err.message);

// Presencia: cada jugador marca su puesto como conectado y Firebase lo marca desconectado solo si cierra la página o pierde la conexión
function markOnline() {
  if (!room || !myRole || !seats[myRole]) return;
  const r = room.child("seats/" + myRole + "/online");
  r.onDisconnect().set(false).then(() => r.set(true)).catch(() => {});
}
function joinRoom(c) {
  code = c.toUpperCase();
  room = db.ref("rooms/" + code);
  sessionStorage.axieRoom = code;
  try { window.history.replaceState(null, "", (TMODE || TM.t) ? location.search : "?sala=" + code); } catch (e) { /* no crítico */ }
  renderLobby(); // muestra la sala al instante, sin esperar a la red
  room.child("seats").on("value", (s) => {
    seats = s.val() || {};
    myRole = [1, 2].find((n) => seats[n] && seats[n].uid === uid) || 0;
    if (myRole && seats[myRole] && seats[myRole].online !== true) markOnline(); // «preparando» solo se muestra mientras de verdad estás conectado
    if (AUTO && !myRole && !seats[AUTO] && !autoTried) { autoTried = true; claimSeat(AUTO); }
    renderLobby(); refresh();
  }, dbErr);
  watchTournamentSeats();
  db.ref(".info/connected").on("value", (s) => { if (s.val()) markOnline(); }); // al reconectar vuelve a marcarse conectado
  room.child("blind").on("value", (s) => { blind = s.val() || {}; onBlind(); });
  room.child("reveal").on("value", (s) => { reveal = s.val() || {}; onBlind(); });
  room.child("game").on("value", (s) => {
    const g = s.val();
    hasGame = !!g;
    if (g && flipPending && g.phase === "COIN_FLIP") return; // espera la hora real del servidor antes de mostrar la moneda
    if (g) applyGame(g);
    renderLobby(); refresh();
  }, dbErr);
}

$("btn-create-room").addEventListener("click", () => {
  const abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  joinRoom(Array.from({ length: 5 }, () => abc[Math.floor(Math.random() * abc.length)]).join(""));
});
$("btn-join-room").addEventListener("click", () => {
  const c = $("room-code-input").value.trim();
  if (c.includes("-")) { location.href = "torneo.html?code=" + encodeURIComponent(c); return; } // es un código de torneo (SALA-CODIGO)
  if (c.length >= 4) joinRoom(c);
});
$("btn-tcode").addEventListener("click", () => {
  const c = $("tcode-input").value.trim();
  if (c) location.href = "torneo.html?code=" + encodeURIComponent(c);
});
$("btn-copy-link").addEventListener("click", () => {
  const url = `${location.origin}${location.pathname}?sala=${code}`;
  (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).catch(() => window.prompt(T_("rLinkPrompt"), url));
});

// ---------- Modo local (una sola pantalla) ----------
const SAMPLE = {
  1: ["11268195","12188801","4148780","12162441","12070166","12179007","12113980","12261266","12208254","12287669"],
  2: ["11845210","11930412","12014588","11789234","12219044","11654321","12098765","11876543","12143210","11987654"]
};
function showCurtain(actor) {
  $("curtain-title").textContent = `Turno secreto de ${nameOf(actor)}`;
  $("curtain-opponent").textContent = nameOf(other(actor));
  $("curtain-actor").textContent = nameOf(actor);
  $("privacy-curtain").classList.remove("hidden");
}
$("btn-curtain-ready").addEventListener("click", () => $("privacy-curtain").classList.add("hidden"));

const goHome = () => { sessionStorage.removeItem("axieRoom"); location.replace(TM.t ? "torneo.html?t=" + TM.t + "&back=1" : location.pathname); }; // replace: la sala no queda en el historial del navegador
if (TM.t && $("btn-home")) { $("btn-home").setAttribute("data-i18n", "hBackT"); $("btn-home").textContent = t("hBackT"); $("btn-home").title = t("hBackT"); }
["btn-home", "btn-leave-room", "btn-leave-local"].forEach((id) => $(id).addEventListener("click", goHome));

$("btn-local").addEventListener("click", () => {
  $("lobby-home").classList.add("hidden");
  $("lobby-local").classList.remove("hidden");
  $("lobby-error").classList.add("hidden");
});
[1, 2].forEach((n) => $(`local-ids-${n}`).addEventListener("input", () => {
  const pv = $(`local-prev-${n}`);
  pv.innerHTML = "";
  parseIds($(`local-ids-${n}`).value).forEach((id) => pv.appendChild(makeCard(id)));
}));
$("btn-local-sample").addEventListener("click", () => [1, 2].forEach((n) => {
  $(`local-ids-${n}`).value = SAMPLE[n].join(" ");
  $(`local-ids-${n}`).dispatchEvent(new Event("input"));
}));
$("btn-start-local").addEventListener("click", () => {
  const ids = [1, 2].map((n) => parseIds($(`local-ids-${n}`).value));
  if (ids.some((l) => l.length !== 10 || new Set(l).size !== 10)) { alert("Cada jugador necesita 10 IDs distintos."); return; }
  mode = "local"; hasGame = true; lastHist = 0; localPicks = {};
  Object.assign(state, {
    p1Name: $("local-name-1").value.trim() || "Jugador 1", p2Name: $("local-name-2").value.trim() || "Jugador 2",
    p1Axies: ids[0].map((id) => ({ id, banned: false })), p2Axies: ids[1].map((id) => ({ id, banned: false })),
    phase: "COIN_CALL", coinCaller: 1, coinResult: null, coinWinner: null, seqQueue: [], seqStep: 0, history: []
  });
  $("lobby").classList.add("hidden");
  onStateChanged(); refresh();
});

// ---------- Torneo: bloqueo de salida y votación de cada partida ----------
function updateLock() {
  const lock = tmLocked();
  ["btn-home", "btn-leave-room", "btn-leave-local"].forEach((id) => $(id).classList.toggle("tm-hide", lock));
  ["btn-reset", "btn-new-match"].forEach((id) => $(id).classList.toggle("tm-hide", TMODE));
  $("btn-start-games").classList.toggle("hidden", !(TMODE && state.phase === "COMPLETED"));
  $("btn-summary-play").classList.toggle("hidden", !TMODE);
}
window.addEventListener("beforeunload", (e) => { if (tmLocked()) { e.preventDefault(); e.returnValue = ""; } });
const openMatch = () => { matchShown = true; $("summary-modal").classList.add("hidden"); $("match-modal").classList.remove("hidden"); renderMatch(); };
$("btn-start-games").addEventListener("click", openMatch);
$("btn-summary-play").addEventListener("click", openMatch);
$("btn-close-match").addEventListener("click", () => $("match-modal").classList.add("hidden"));
$("btn-match-draft") && $("btn-match-draft").addEventListener("click", () => { $("match-modal").classList.add("hidden"); $("btn-main-play").click(); });
function renderMatch() {
  const body = $("match-body");
  if (!TMODE || !tm) { if (body) body.innerHTML = `<p class="muted">${t("mLoading")}</p>`; return; }
  const mySide = tm.a === TM.ps ? "a" : "b", opp = mySide === "a" ? "b" : "a";
  const sideOf = (seat) => (seat === AUTO ? mySide : opp); // lado del bracket que ocupa cada puesto de baneos
  const L = sideOf(1), R = sideOf(2), nmOf = (side) => esc(tnames[tm[side]] || "Jugador " + tm[side]);
  const sc = (side) => tm["w" + side] || 0, need = Series.need(tm), g = Series.gameNo(tm);
  const wallet = twallet[tm[opp]] || "", mine = tm[mySide === "a" ? "va" : "vb"];
  let h = `<div class="mscore"><div class="mp"><small>${t("mP1")}</small>${avSeat(1)}<b>${nmOf(L)}</b></div><div class="mnum">${sc(L)} – ${sc(R)}</div><div class="mp r"><small>${t("mP2")}</small>${avSeat(2)}<b>${nmOf(R)}</b></div></div><p class="muted center">${t("mBo", { bo: tm.bo, need })}${tm.id === "GF" ? t("mGfNote") : ""}</p>`;
  if (tm.winner) {
    h += `<div class="mdone"><h4>${t("mDoneH")}</h4><p>${t("mDoneP", { w: nmOf(tm.winner === tm.a ? "a" : "b"), a: sc(L), b: sc(R) })}</p><button type="button" class="action-pill gold" id="btn-back-t">${t("mBack")}</button></div>`;
  } else {
    h += `<div class="mfriend"><h4>${t("mFriendH")}</h4><p>${t("mRonin", { n: nmOf(opp) })}</p>${wallet ? `<div class="paste-row"><code>${esc(wallet)}</code><button type="button" class="mini-btn" data-copyw="${esc(wallet)}">${t("copy")}</button></div>` : `<p class="muted">${t("mNoWallet")}</p>`}<p class="muted">${t("mFriendP")}</p></div>`;
    h += `<h4 class="center">${t("mAsk")}</h4><p class="muted center">${t("mAskP")}</p>`;
    const blocked = !!tm.dispute, pairs = Series.options(tm).map((o) => ({ abs: o[0] + "-" + o[1], me: mySide === "a" ? o[0] : o[1], rv: mySide === "a" ? o[1] : o[0] }));
    const btn = (p) => `<button type="button" class="vote ${mine === p.abs ? "sel" : ""}" data-vote="${p.abs}" ${blocked ? "disabled" : ""}>${p.me} – ${p.rv}</button>`;
    h += `<div class="score-block"><b>${t("mIWon")}</b><div class="vote-row sc">${pairs.filter((p) => p.me > p.rv).sort((x, y) => x.rv - y.rv).map(btn).join("")}</div></div>`;
    h += `<div class="score-block"><b>${t("mILost")}</b><div class="vote-row sc">${pairs.filter((p) => p.me < p.rv).sort((x, y) => x.me - y.me).map(btn).join("")}</div></div>`;
    const mp = mine && pairs.find((p) => p.abs === mine);
    if (blocked) h += `<p class="mwarn">${t("mDisp")}</p>`;
    else if (mp) h += `<p class="muted center">${t("mMine", { r: mp.me + " – " + mp.rv })}</p>`;
    else if (tm.vt) h += `<p class="mwarn">${t("mMism", { vt: tm.vt, last: tm.vt === 2 ? t("mLast") : "" })}</p>`;
    else h += `<p class="muted center">${t("mHint")}</p>`;
  }
  body.innerHTML = h;
}
$("match-body").addEventListener("click", (e) => {
  const v = e.target.closest("[data-vote]");
  if (v && tm && !tm.winner && !tm.dispute) Series.vote(db, TM.t, TM.mid, tm.a === TM.ps ? "a" : "b", v.dataset.vote).catch(dbErr);
  const c = e.target.closest("[data-copyw]");
  if (c) (navigator.clipboard ? navigator.clipboard.writeText(c.dataset.copyw) : Promise.reject()).then(() => { c.textContent = t("copied"); setTimeout(() => (c.textContent = t("copy")), 1500); }).catch(() => window.prompt("Copia la dirección:", c.dataset.copyw));
  if (e.target.id === "btn-back-t") location.replace("torneo.html?t=" + TM.t + "&back=1");
});
let logrosDone = false;
async function roomLogros() {
  try {
    const w = window.Perfil && Perfil.pw && Perfil.pw(); if (!w || !window.Logros || !TM || !TM.ps) return;
    const [m, s2, ts] = await Promise.all([`tlist/${TM.t}/mode`, `tourn/${TM.t}/pw2/${TM.ps}`, `tlist/${TM.t}/test`].map((p) => db.ref(p).once("value").then((x) => x.val())));
    if (ts) return; // los torneos de prueba no dan logros
    const duo = m === "duo";
    Logros.check(db, w, undefined, duo ? s2 : "");
  } catch (e) { /* sin permisos o sin red: no molesta */ }
}
function startTournamentMode() {
  updateLock();
  const base = `tourn/${TM.t}`;
  db.ref(`${base}/bracket/${TM.mid}`).on("value", (s) => {
    tm = s.val(); if (tm) tm.id = TM.mid;
    if (tm && tm.va && tm.vb) Series.apply(db, TM.t, TM.mid).catch(() => {});
    if (tm && tm.winner && !logrosDone) { logrosDone = true; setTimeout(roomLogros, 1200); } // terminó la serie: avisa al momento de los logros ganados, sin esperar al final del torneo
    const vt = tm ? (tm.vt || 0) + (tm.dispute ? 10 : 0) + (tm.winner ? 100 : 0) + (tm.wa || 0) * 1000 + (tm.wb || 0) * 10000 : 0;
    if (tm && vt !== lastVt && state.phase === "COMPLETED" && lastVt !== 0 && matchShown) $("match-modal").classList.remove("hidden"); // solo se reabre si ya estabas marcando resultados
    lastVt = vt; renderMatch(); updateLock();
  }, dbErr);
  db.ref(`${base}/players`).on("value", (s) => { tnames = {}; Object.entries(s.val() || {}).forEach(([k, p]) => (tnames[k] = p.name || "")); renderMatch(); });
  db.ref(`${base}/wallets`).on("value", (s) => { twallet = s.val() || {}; renderMatch(); });
  if (window.Fiesta) Fiesta.watch(db, TM.t, TM.ps);
  db.ref(`tlist/${TM.t}/status`).on("value", (s) => { tstatus = s.val() || "progreso"; updateLock(); });
}

// ---------- Menú: acceso de administrador ----------
async function refreshOrg() {
  try {
    const o = await Org.current(), st = $("org-state");
    $("btn-org-leave").classList.toggle("hidden", !o);
    st.textContent = o ? t("aStateOn", { n: o.name }) : t("aState");
  } catch (e) { /* sin conexión */ }
}
$("btn-org-enter").addEventListener("click", async () => {
  const r = await Org.enter($("org-code").value);
  if (!r.ok) { $("org-state").textContent = "⚠️ " + r.err; return; }
  $("org-code").value = ""; refreshOrg();
});
$("btn-org-leave").addEventListener("click", async () => { await Org.leave(); refreshOrg(); });

// ---------- Inicio ----------
(window.authReady || Promise.reject(new Error("config"))).then((user) => {
  uid = user.uid;
  db = firebase.database();
  let connTimer;
  db.ref(".info/connected").on("value", (s) => {
    clearTimeout(connTimer);
    if (s.val()) $("lobby-error").classList.add("hidden");
    else connTimer = setTimeout(() => showErr("Sin conexión con Firebase. Revisa databaseURL en firebase-config.js, que Realtime Database esté creada y que ningún bloqueador impida la conexión."), 6000);
  });
  if (TMODE) startTournamentMode();
  refreshOrg();
  const saved = new URLSearchParams(location.search).get("sala") || sessionStorage.axieRoom;
  if (saved) joinRoom(saved);
}).catch((e) => {
  const err = $("lobby-error");
  err.textContent = (window.authMsg ? authMsg(e) : "Faltan archivos en GitHub: sube site.js y las versiones nuevas de index.html y app.js.") + " El modo local sigue disponible.";
  err.classList.remove("hidden");
  $("btn-create-room").disabled = $("btn-join-room").disabled = true;
});
refresh();

document.addEventListener("langchange", () => { try { renderLobby(); refresh(); renderMatch(); refreshOrg(); } catch (e) { /* aún sin iniciar */ } });

// Móvil: el botón de confirmar baneo se coloca entre las dos cuadrículas, junto a los Axies
(() => {
  const box = $("confirm-ban-box"), home = box.parentNode, next = box.nextSibling, mq = matchMedia("(max-width:900px)");
  const place = () => {
    const right = document.querySelector(".dock-wing.right-wing"), dock = right && right.parentNode;
    if (mq.matches && dock) { box.classList.add("in-dock"); dock.insertBefore(box, right); }
    else { box.classList.remove("in-dock"); home.insertBefore(box, next && next.parentNode === home ? next : null); }
  };
  place(); (mq.addEventListener ? mq.addEventListener("change", place) : mq.addListener(place));
})();

// Menú principal: abrir el baúl de Axies (pide perfil si aún no lo tienes)
(() => { const b = document.getElementById("home-baul"); if (b) b.addEventListener("click", () => (window.Baul ? Baul.open() : window.Perfil && Perfil.open())); })();

// Foto de perfil junto al nombre de cada jugador (sala, partidas de torneo y ventana de resultados)
var AVALL = {};
function avSeat(n) { return window.Perfil && Perfil.avBubble && seats[n] && seats[n].uid ? Perfil.avBubble(AVALL[seats[n].uid], "") : ""; }
function paintAvs() {
  [1, 2].forEach((n) => {
    const nm = $(`p${n}-name-display`); if (!nm) return;
    let el = nm.parentNode.querySelector(".hud-av");
    if (!el) { el = document.createElement("span"); el.className = "hud-av"; nm.parentNode.insertBefore(el, nm); }
    const h = avSeat(n); if (el.dataset.h !== h) { el.innerHTML = h; el.dataset.h = h; }
  });
}
var loadAvs = () => { if (window.Perfil && Perfil.avatars) Perfil.avatars(true).then((m) => { AVALL = m || {}; paintAvs(); try { renderMatch(); } catch (e) { /* aún no */ } }).catch(() => {}); };
loadAvs(); setInterval(() => !document.hidden && loadAvs(), 90000); setInterval(paintAvs, 1500);
