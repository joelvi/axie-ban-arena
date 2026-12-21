const $ = (id) => document.getElementById(id);
const { ACH, RAR, icon, build, evaluate, loadAll, norm, tierOf, esc } = window.Logros;
let lastSig = "", db, tours = [], ALL = new Map(), ALLD = { team: new Map() }, filter = "all", rarF = "all", mine = "", timer, md = "solo";
let rankAll = false;
const tr = (k, d, v) => (window.t ? window.t(k, v) : d); // textos en el idioma elegido (si no carga el traductor, queda en español)
const kind = () => (md === "solo" ? "solo" : "team"); // qué se está mirando: individual, duos o jugadores en duos
const cur = () => (md === "solo" ? ALL : ALLD.team); // tabla de perfiles del modo actual
const counted = () => tours.filter((t) => (t.mode === "duo") === (md === "duo") && Object.keys(t.pw || {}).length); // torneos que sí cuentan (con Ronin personal)

const hue = (s) => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };
let AVM = {}; // Ronin -> ID del Axie de la foto de perfil
const avatar = (P, cls = "") => { const v = AVM[P.key] || (P.members || []).map((m) => AVM[m]).find(Boolean), ok = v && window.Perfil && Perfil.avHtml(v); return `<span class="av ${cls}${ok ? " pic" : ""}" style="--h:${hue(P.key)}">${ok ? Perfil.avHtml(v) : ""}${esc((P.name || "?").trim().slice(0, 1).toUpperCase())}</span>`; };
const short = (w) => (w.length > 14 ? w.slice(0, 8) + "…" + w.slice(-6) : w);
const fmtDate = (ts) => (ts ? new Date(ts).toLocaleDateString("es", { day: "2-digit", month: "short", year: "numeric" }) : "");
const PLACE = { get campeon() { return tr("hPlChamp", "🏆 Campeón"); }, get final() { return tr("hPlFinal", "🥈 Finalista"); }, get 3() { return tr("hPl3", "🥉 3.º puesto"); }, get 4() { return tr("hPl4", "4.º puesto"); } };

function profiles(f) {
  const sub2 = tours.filter((t) => { const k = tierOf(t).k; return f === "all" ? true : f === "classic" ? k !== "amistoso" : k === "gran"; });
  return build(sub2, kind());
}
const ranked = (M) => [...M.values()].filter((p) => p.points > 0 || p.tournaments > 0).sort((a, b) => b.points - a.points || b.titles - a.titles || b.seriesW - a.seriesW || a.name.localeCompare(b.name));
const doneList = (P) => evaluate(P).filter((r) => r.done);
const best = (P, n) => doneList(P).sort((x, y) => RAR[y.a.r].w - RAR[x.a.r].w).slice(0, n);

function count(el, to, ms = 1200) {
  const t0 = performance.now(), reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) { el.textContent = to.toLocaleString("es"); return; }
  const step = (t) => { const p = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(to * e).toLocaleString("es"); if (p < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

function renderStats() {
  const P = [...cur().values()], solo = md === "solo";
  const items = solo ? [
    ["👥", tr("hStGlad", "Gladiadores"), P.length],
    ["🏟️", tr("hStTour", "Torneos"), counted().length],
    ["⚔️", tr("hStSer", "Series jugadas"), Math.round(P.reduce((s, p) => s + p.seriesW, 0))],
    ["🎖️", tr("hStAch", "Logros ganados"), P.reduce((s, p) => s + doneList(p).length, 0)]
  ] : [
    ["👥", tr("hStDuos", "Duos"), P.length],
    ["🏟️", tr("hStTourD", "Torneos de duos"), counted().length],
    ["⚔️", tr("hStSer", "Series jugadas"), Math.round(P.reduce((s, p) => s + p.seriesW, 0))],
    ["🎖️", tr("hStAch", "Logros ganados"), P.reduce((s, p) => s + doneList(p).length, 0)]
  ];
  $("h-stats").innerHTML = items.map((i) => `<div class="hs"><span>${i[0]}</span><b data-n="${i[2]}">0</b><small>${i[1]}</small></div>`).join("");
  $("h-stats").querySelectorAll("b").forEach((b) => count(b, +b.dataset.n));
}

function renderBoard() {
  const L = ranked(profiles(filter)), top = L.slice(0, 3), rest = L.slice(3), solo = md === "solo";
  if (!L.length) {
    $("h-podium").innerHTML = `<div class="empty"><div class="empty-ico">🏛️</div><h3>${solo ? tr("hEmpty1", "La sala espera a sus primeros héroes") : tr("hEmpty1d", "La sala de duos espera a sus primeros duos")}</h3><p>${solo ? tr("hEmpty2", "Cuando se juegue la primera serie de un torneo con perfiles, aparecerán aquí los puntos, los títulos y los logros.") : tr("hEmpty2d", "Cuando se juegue la primera serie de un torneo de duos con perfiles, aparecerán aquí los duos y sus puntos.")}</p></div>`;
    $("h-rank").innerHTML = ""; return;
  }
  const order = top.length === 3 ? [1, 0, 2] : top.length === 2 ? [1, 0] : [0];
  const medals = ["🥇", "🥈", "🥉"], cls = ["gold", "silver", "bronze"];
  $("h-podium").innerHTML = order.map((i) => {
    const P = top[i];
    return `<button type="button" class="pod ${cls[i]} p${i + 1}" data-k="${esc(P.key)}" style="--d:${[0.5, 0.15, 0.85][i]}s">
      <span class="pod-medal">${medals[i]}</span>${i === 0 ? '<span class="pod-crown">👑</span>' : ""}${avatar(P, "big")}
      <b class="pod-name">${esc(P.name)}</b><span class="pod-pts"><i data-n="${P.points}">0</i> ${tr("hPts", "pts")}</span>
      <span class="pod-meta">🏆 ${P.titles} · ${P.seriesW}-${P.seriesL}</span>
      <span class="pod-ach">${best(P, 4).map((r) => `<span class="mini" title="${esc(r.a.name)}">${icon(r.a.g, r.a.r)}</span>`).join("")}</span>
      <span class="pod-base">${i + 1}</span></button>`;
  }).join("");
  $("h-podium").querySelectorAll("i[data-n]").forEach((e) => count(e, +e.dataset.n, 1600));
  $("h-rank").innerHTML = rest.length ? `<div class="rk-head"><span>#</span><span>${tr("hRkPlayer", "Jugador")}</span><span class="hide-s">${tr("hRkAch", "Logros")}</span><span>${tr("hRkPts", "Puntos")}</span><span class="hide-s">🏆</span><span class="hide-s">${tr("hRkSer", "Series")}</span></div>` + rest.map((P, i) =>
    `<button type="button" class="rk${i >= 7 ? " more" : ""}" data-k="${esc(P.key)}" style="--i:${i}"><span class="rk-n">${i + 4}</span><span class="rk-who">${avatar(P)}<span><b>${esc(P.name)}</b><small>${tr(P.tournaments === 1 ? "hTour1" : "hTourN", P.tournaments + " torneo" + (P.tournaments === 1 ? "" : "s"), { n: P.tournaments })}</small></span></span>
      <span class="rk-ach hide-s">${best(P, 5).map((r) => `<span class="mini" title="${esc(r.a.name)}">${icon(r.a.g, r.a.r)}</span>`).join("")}</span>
      <span class="rk-pts">${P.points}</span><span class="hide-s">${P.titles}</span><span class="hide-s">${P.seriesW}-${P.seriesL}</span></button>`).join("") : "";
  if (rest.length > 7) { // más de 10 en total: se muestran 10 y el resto se despliega
    const box = $("h-rank"); box.classList.toggle("collapsed", !rankAll);
    const b = document.createElement("button"); b.type = "button"; b.className = "rk-toggle";
    const paint = () => { b.textContent = rankAll ? tr("hLess", "▴ Ver menos") : tr("hMore", `▾ Ver todos (${rest.length + 3})`, { n: rest.length + 3 }); box.classList.toggle("collapsed", !rankAll); };
    b.onclick = () => { rankAll = !rankAll; paint(); }; paint(); box.appendChild(b);
  }
}

// Récords: el mejor de cada cosa entre todos los perfiles del modo actual (toca uno para ver su perfil)
function renderRecords() {
  const L = ranked(profiles(filter)), box = $("h-recs"), sec = $("h-rec");
  const top = (val, ok, fmt, label, ico) => { let b = null; L.forEach((P) => { const v = val(P); if (ok(P, v) && (!b || v > b.v)) b = { P, v }; }); return b ? { label, ico, P: b.P, txt: fmt(b.v, b.P) } : null; };
  const sr = (P) => P.seriesW + P.seriesL;
  const R = [
    top((P) => P.titles, (P, v) => v > 0, (v) => tr(v === 1 ? "hR1v1" : "hR1vN", v + (v === 1 ? " título" : " títulos"), { n: v }), tr("hR1", "Más títulos"), "🏆"),
    top((P) => P.seriesW, (P, v) => v > 0, (v) => tr("hR2v", v + " series ganadas", { n: v }), tr("hR2", "Más series ganadas"), "⚔️"),
    top((P) => P.streakMax, (P, v) => v >= 2, (v) => tr("hR3v", v + " seguidas", { n: v }), tr("hR3", "Mejor racha"), "🔥"),
    top((P) => (sr(P) ? P.seriesW / sr(P) : 0), (P, v) => sr(P) >= 5 && v > 0, (v, P) => Math.round(v * 100) + "% (" + P.seriesW + "-" + P.seriesL + ")", tr("hR4", "Mejor % de victorias (mín. 5 series)"), "📈"),
    top((P) => Math.max(0, ...P.hist.map((h) => h.pts)), (P, v) => v > 0, (v) => v + " " + tr("hPts", "pts"), tr("hR5", "Más puntos en un torneo"), "💎")
  ].filter(Boolean);
  sec.classList.toggle("hidden", !R.length);
  box.innerHTML = R.map((r) => `<button type="button" class="rec" data-k="${esc(r.P.key)}"><span class="rec-ico">${r.ico}</span><small>${esc(r.label)}</small><b>${esc(r.P.name)}</b><span class="rec-v">${esc(r.txt)}</span></button>`).join("");
}
function renderChamps() {
  const all = counted().filter((t) => t.status === "final" && t.champion).sort((a, b) => b.created - a.created);
  const fin = all.filter((t) => tierOf(t).k !== "amistoso"), fr = all.filter((t) => tierOf(t).k === "amistoso"); // los amistosos van en su propia sección
  $("h-frwrap").classList.toggle("hidden", !fr.length);
  const card = (t) => {
    const tr = tierOf(t), nm = (t.players[t.champion] || {}).name || "Jugador " + t.champion, a1 = norm((t.pw || {})[t.champion]), a2 = norm((t.pw2 || {})[t.champion]), w = t.mode === "duo" ? (a1 && a2 ? [a1, a2].sort().join("+") : "") : a1;
    const r = tr.k === "gran" ? "mythic" : tr.k === "clasico" ? "legendary" : "epic";
    return `<button type="button" class="champ ${tr.k}" ${w ? `data-k="${esc(w)}"` : ""}><span class="champ-ico">${icon("trophy", r)}</span><span class="champ-tag">${tr.n} · ${t.size} ${t.mode === "duo" ? "duos" : "jugadores"}</span><b>${esc(nm)}</b><small>${esc(t.name)}</small><small>${fmtDate(t.created)}</small></button>`;
  };
  $("h-champsf").innerHTML = fr.map(card).join("");
  $("h-champs").innerHTML = fin.length ? fin.map(card).join("") : `<p class="muted">${tr("hNoChamps", "Todavía no hay torneos terminados.")}</p>`;
}

function renderAchievements() {
  const solo = md === "solo", C = cur();
  const total = C.size || 1, MP = solo && mine ? ALL.get(mine) : null, ev = MP ? Object.fromEntries(evaluate(MP).map((r) => [r.a.id, r])) : {};
  $("h-rarf").innerHTML = ['all', ...Object.keys(RAR)].map((k) => `<button type="button" class="rf${rarF === k ? " on" : ""}" data-r="${k}"${k !== "all" ? ` style="--rc:${RAR[k].c}"` : ""}>${k === "all" ? tr("hAchAll", "Todos") : RAR[k].n}</button>`).join("");
  $("h-mine").innerHTML = !solo ? tr("hAchDuoNote", "Aquí se cuentan los logros de los duos. Toca un duo del ranking para ver los suyos.") : MP ? `${tr("hAchShowing", "Mostrando tu progreso como", {})} <b>${esc(MP.name)}</b> · ${tr("hAchOf", "{a} de {b} logros.", { a: doneList(MP).length, b: ACH.length })} ${window.Perfil && Perfil.has() ? "" : `<button type="button" class="linkbtn" id="h-unw">${tr("hAchChange", "Cambiar wallet")}</button>`}`
    : `<span>${tr("hAchLogin", "Para ver tu progreso, entra con tu perfil (el botón 👤 de arriba) o escribe tu Ronin personal:")}</span> <span class="wl"><input id="h-wal" class="text-input" placeholder="ronin:… o 0x…" /><button type="button" class="mini-btn" id="h-setw">${tr("hAchSee", "Ver")}</button></span>`;
  const list = ACH.filter((a) => rarF === "all" || a.r === rarF).sort((a, b) => RAR[a.r].w - RAR[b.r].w);
  $("h-ach").innerHTML = list.map((a) => {
    const holders = [...C.values()].filter((P) => a.v(P) >= a.t).length, pct = Math.round((holders / total) * 100), r = ev[a.id], R = RAR[a.r];
    const prog = r && !r.done && a.t > 1 ? `<div class="bar"><i style="width:${Math.min(100, (r.v / a.t) * 100)}%"></i></div><small>${r.v}/${a.t}</small>` : "";
    return `<article class="ach ${a.r}${r && r.done ? " got" : MP ? " lock" : ""}" style="--rc:${R.c}"><div class="ach-ic">${icon(a.g, a.r, MP && !(r && r.done))}</div><div><span class="ach-r">${R.n}</span><b>${esc(a.name)}${r && r.done && a.cnt && r.v > 1 ? `<em>×${r.v}</em>` : ""}</b><p>${esc(a.desc)}</p>${prog}<small class="ach-h">${holders ? `🧑 ${tr(holders === 1 ? "hAchHold1" : "hAchHoldN", holders === 1 ? "{n} jugador ({p}%)" : "{n} jugadores ({p}%)", { n: holders, p: pct })}` : tr("hAchNone", "Nadie lo ha conseguido todavía")}</small></div></article>`;
  }).join("");
}


// ---------- Cara a cara ----------
let H2M = new Map(), h2a = "", h2b = "";
const h2o = () => ({ av: (k) => avatar(cur().get(k) || { key: k, name: "?" }), name: (k) => (cur().get(k) || {}).name });
const nmOf = (k) => (cur().get(k) || {}).name || "";
function h2hOut() {
  $("h2h-out").innerHTML = h2a && h2b && h2a !== h2b ? H2H.panel(Logros.h2hVs(H2M, h2a, h2b), h2o()) : '<div class="h2h-empty">Elige dos jugadores distintos para compararlos.</div>';
  document.querySelectorAll(".h2h-hotb").forEach((b) => b.classList.toggle("on", b.dataset.h2hp === [h2a, h2b].sort().join("|")));
}
function renderH2H() {
  if (!window.H2H || !$("h2h-a")) return;
  H2M = Logros.h2hBuild(tours, kind());
  const L = ranked(cur()), top = Logros.h2hTop(H2M, 6), has = (k) => L.some((p) => p.key === k);
  if (!has(h2a)) h2a = (mine && has(mine) ? mine : top[0] ? top[0].a : L[0] ? L[0].key : "");
  if (!has(h2b) || h2b === h2a) { const r = Logros.h2hRivals(H2M, h2a).find((x) => has(x.key)); h2b = r ? r.key : (L.find((p) => p.key !== h2a) || {}).key || ""; }
  const opts = L.map((p) => `<option value="${esc(p.key)}">${esc(p.name)} · ${p.points} pts</option>`).join("");
  $("h2h-a").innerHTML = opts; $("h2h-b").innerHTML = opts; $("h2h-a").value = h2a; $("h2h-b").value = h2b;
  $("h2h-hot").innerHTML = top.length ? `<b>🔥 Rivalidades más repetidas</b>` + top.map((r) => { const vs = Logros.h2hVs(H2M, r.a, r.b); return `<button type="button" class="h2h-hotb" data-h2hp="${esc([r.a, r.b].sort().join("|"))}" data-a="${esc(r.a)}" data-b="${esc(r.b)}">${esc(nmOf(r.a) || vs.names[r.a])} <i>${vs.aw}–${vs.bw}</i> ${esc(nmOf(r.b) || vs.names[r.b])} <small>${vs.n} series</small></button>`; }).join("") : "";
  h2hOut();
}
document.addEventListener("change", (e) => { if (e.target.id === "h2h-a") { h2a = e.target.value; h2hOut(); } else if (e.target.id === "h2h-b") { h2b = e.target.value; h2hOut(); } });
document.addEventListener("click", (e) => {
  const hb = e.target.closest(".h2h-hotb"); if (hb) { h2a = hb.dataset.a; h2b = hb.dataset.b; $("h2h-a").value = h2a; $("h2h-b").value = h2b; h2hOut(); if (window.SFX) SFX.hover(); return; }
  if (e.target.closest("#h2h-swap")) { [h2a, h2b] = [h2b, h2a]; $("h2h-a").value = h2a; $("h2h-b").value = h2b; h2hOut(); }
});
function rivalsHTML(key) {
  if (!window.H2H) return "";
  const riv = Logros.h2hRivals(H2M, key), o = h2o();
  return `<h3 class="h-h3">⚔️ Cara a cara contra otros</h3><div class="h2h-rivs">${riv.length ? riv.map((r) => {
    const vs = Logros.h2hVs(H2M, key, r.key), RP = cur().get(r.key) || { key: r.key, name: vs.names[r.key] || "?" };
    return `<details class="h2h-riv"><summary>${avatar(RP)}<span class="rn"><b>${esc(RP.name)}</b><small>${vs.aw}–${vs.bw} · ${vs.n} serie${vs.n === 1 ? "" : "s"}</small></span><span class="rp"><b>${vs.pa}%</b><i class="h2h-bar"><u style="width:${vs.pa}%"></u></i></span><i class="chev">▾</i></summary><div class="h2h-rbody">${H2H.head(vs, o)}${H2H.list(vs, o)}</div></details>`;
  }).join("") : '<p class="muted">Todavía no ha jugado series contra otros jugadores con perfil.</p>'}</div>`;
}

function profile(key) {
  const P = cur().get(key) || ALL.get(key); if (!P) return;
  const duoView = false;
  const ev = evaluate(P), done = ev.filter((r) => r.done), wr = P.seriesW + P.seriesL ? Math.round((P.seriesW / (P.seriesW + P.seriesL)) * 100) : 0;
  const stat = (i, v, l) => `<div class="st"><span>${i}</span><b>${v}</b><small>${l}</small></div>`;
  const grid = ev.slice().sort((a, b) => (b.done - a.done) || RAR[b.a.r].w - RAR[a.a.r].w).map((r) => {
    const a = r.a, R = RAR[a.r], p = !r.done && a.t > 1 ? `<div class="bar"><i style="width:${Math.min(100, (r.v / a.t) * 100)}%"></i></div>` : "";
    return `<div class="pa ${r.done ? "got" : "lock"}" style="--rc:${R.c}" title="${esc(a.name)} — ${esc(a.desc)}"><div class="pa-ic">${icon(a.g, a.r, !r.done)}${r.done && a.cnt && r.v > 1 ? `<em>×${r.v}</em>` : ""}</div><b>${esc(a.name)}</b><small>${r.done ? R.n : r.v + "/" + a.t}</small>${p}</div>`;
  }).join("");
  const hist = P.hist.map((h) => `<div class="hi ${h.tier}"><span class="hi-t"><b>${esc(h.name)}</b><small>${h.tierName} · ${tr("hPlayers", h.size + " jugadores", { n: h.size })} · ${fmtDate(h.created)}</small></span><span class="hi-p">${PLACE[h.place] || (h.status === "final" ? tr("hPlPart", "Participó") : tr("hPlLive", "En curso"))}</span><span class="hi-s">${h.sW}-${h.sL}</span><span class="hi-pts">+${h.pts}</span></div>`).join("");
  $("h-pf").innerHTML = `<button type="button" class="pf-x close-x" id="pf-x" aria-label="Cerrar">✕</button>
    <header class="pf-head">${avatar(P, "huge")}<div><h2>${esc(P.name)}</h2>${P.members ? `<code title="${esc(P.members.join(" + "))}">${P.members.map(short).join(" + ")}</code>` : `<code title="${esc(P.key)}">${esc(short(P.key))}</code>`}<div class="pf-pts"><b>${P.points}</b> ${tr("hPfPts", "puntos")}${duoView ? "" : ` · ${tr("hPfAch", done.length + "/" + ACH.length + " logros", { a: done.length, b: ACH.length })}`}</div></div></header>
    <div class="pf-stats">${stat("🏆", P.titles, tr("hPfTit", "Títulos"))}${P.friendlyTitles ? stat("🤝", P.friendlyTitles, tr("hPfFr", "Amistosos")) : ""}${stat("🥈", P.finals, tr("hPfFin", "Finales"))}${stat("🎖️", P.semis, tr("hPfSemi", "Semifinales"))}${stat("⚔️", `${P.seriesW}-${P.seriesL}`, tr("hPfSer", "Series"))}${stat("🎮", `${P.gamesW}-${P.gamesL}`, tr("hPfGam", "Partidas"))}${stat("📈", wr + "%", tr("hPfWin", "Victorias"))}${stat("🔥", P.streakMax, tr("hPfStreak", "Mejor racha"))}${stat("🔄", P.lWins, tr("hPfComeb", "Remontadas"))}</div>
    ${rivalsHTML(key)}
    ${duoView ? "" : `<h3 class="h-h3">${tr("hPfAchT", "🎖️ Logros")}</h3><div class="pa-grid">${grid}</div>`}
    <h3 class="h-h3">${tr("hPfHist", "📜 Historial")}</h3><div class="hist">${hist || `<p class="muted">${tr("hPfNone", "Sin torneos todavía.")}</p>`}</div>`;
  $("h-modal").classList.remove("hidden"); document.body.classList.add("noscroll");
  if (window.SFX) SFX.open();
}
const closeP = () => { $("h-modal").classList.add("hidden"); document.body.classList.remove("noscroll"); };

document.addEventListener("click", (e) => {
  const k = e.target.closest("[data-k]"); if (k && k.dataset.k) return profile(k.dataset.k);
  if (e.target.closest("#pf-x") || e.target.id === "h-modal") return closeP();
  const mdb = e.target.closest("#h-mode [data-md]"); if (mdb) { md = mdb.dataset.md; if (window.SFX) SFX.podium(); document.querySelectorAll("#h-mode button").forEach((b) => b.classList.toggle("on", b === mdb)); renderAll(); return; }
  const f = e.target.closest("#h-tabs [data-f]"); if (f) { filter = f.dataset.f; if (window.SFX) SFX.podium(); document.querySelectorAll("#h-tabs button").forEach((b) => b.classList.toggle("on", b === f)); renderBoard(); renderStats(); }
  const r = e.target.closest("[data-r]"); if (r) { rarF = r.dataset.r; renderAchievements(); }
  if (e.target.id === "h-setw") { const v = norm($("h-wal").value); if (v) { try { localStorage.axieWallet = v; } catch (x) {} mine = v; renderAchievements(); window.Logros.check(db, v, tours); } }
  if (e.target.id === "h-unw") { try { localStorage.removeItem("axieWallet"); } catch (x) {} mine = ""; renderAchievements(); }
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeP(); });
document.addEventListener("pointerenter", (e) => { if (e.target.closest && e.target.closest(".ach, .pa, .mini, .pod, .champ") && window.SFX) SFX.hover(); }, true);

function sparks() {
  $("sparks").innerHTML = Array.from({ length: 26 }, (_, i) => `<i style="left:${(i * 37) % 100}%;--s:${4 + (i % 5)}px;--t:${6 + (i % 7)}s;--d:${(i % 9) * 0.7}s"></i>`).join("");
}

let AVR = {}; // Ronin -> foto, según los perfiles
function applyAv() { // une las dos formas de encontrar la foto: por la Ronin del perfil y por el usuario que tomó el puesto
  const P = window.Perfil; if (!P) { renderAll(); return; }
  AVM = { ...AVR };
  tours.forEach((t) => Object.entries(t.own || {}).forEach(([s, u]) => { const w = norm((t.pw || {})[s]), v = P.avByUid && P.avByUid(u); if (w && v) AVM[w] = v; }));
  renderAll(); diag();
}
const loadAvatars = () => { const P = window.Perfil; if (!P || !P.avatars) return; P.avatars(true).then(() => (P.avatarMap ? P.avatarMap().catch(() => ({})) : {})).then((m) => { AVR = m || {}; applyAv(); }).catch(() => {}); };
async function diag() { // hall.html?diag=1 · muestra por qué una foto sí o no sale
  if (!/[?&]diag/.test(location.search) || !window.Perfil) return;
  let el = $("h-diag"); if (!el) { el = document.createElement("pre"); el.id = "h-diag"; el.style.cssText = "white-space:pre-wrap;font:12px monospace;padding:12px;margin:16px;border:1px dashed #f2c14e;border-radius:12px;color:#e8edf7;position:relative;z-index:5"; document.body.appendChild(el); }
  const P = window.Perfil, l = await P.list().catch(() => []), av = await P.avatars(), w4 = (w) => "…" + String(w).slice(-4);
  const out = [`Fotos guardadas: ${Object.keys(av).length} · Perfiles: ${l.length} · Error al leer fotos: ${P.avErr() || "ninguno"}`];
  l.filter((x) => av[x.uid]).forEach((x) => out.push(`Perfil con foto: ${x.u} · Ronin ${w4(x.pw)}`));
  [...cur().values()].forEach((q) => out.push(`Hall: ${q.name} · Ronin ${w4(q.key)} · ${AVM[q.key] ? "foto OK" : "sin foto"}`));
  tours.forEach((t) => out.push(`Torneo ${t.name}: puestos con usuario ${Object.keys(t.own || {}).length}/${t.size}`));
  el.textContent = out.join("\n");
}
document.addEventListener("langchange", () => { try { renderAll(); } catch (e) { /* aún cargando */ } });
function renderAll() { renderStats(); renderBoard(); renderRecords(); renderChamps(); renderH2H(); renderAchievements(); }
async function load(first) {
  try {
    const nt = await loadAll(db, !first), sig = nt.map((t) => t.id + t.status + Object.values(t.bracket || {}).filter((m) => m.winner).length + (t.champion || 0)).join("|");
    if (!first && sig === lastSig) return; // sin cambios: no se repiten las animaciones
    lastSig = sig; tours = nt;
    ALL = build(tours); ALLD = { team: build(tours, "team") };
    applyAv();
    if (first && mine) window.Logros.check(db, mine, tours);
  } catch (e) { $("h-error").textContent = "No se pudo cargar la Sala de la Fama: " + (e && e.message ? e.message : e); $("h-error").classList.remove("hidden"); }
}

sparks();
Promise.all([window.authReady, window.Perfil ? Perfil.ready : null]).then(() => { try { mine = norm(localStorage.axieWallet || ""); } catch (e) {} db = firebase.database(); load(true); loadAvatars(); timer = setInterval(() => !document.hidden && load(false), 60000); })
  .catch((e) => { $("h-error").textContent = "Falta conectar con Firebase: " + (e && e.message ? e.message : ""); $("h-error").classList.remove("hidden"); });
