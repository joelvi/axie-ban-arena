// Cara a cara: porcentaje de victorias entre dos jugadores (o dos duos), series jugadas y, al desplegar cada una, el equipo con el que se ganó.
// Se usa en los brackets del torneo y en la Sala de la Fama. Los datos salen de Logros.h2hVs(); aquí solo se dibuja.
window.H2H = (() => {
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // Texto traducido si la página tiene i18n; si no, el español de siempre
  const L = (k, es, v) => { let s = es; try { if (window.t) { const r = window.t(k); if (r && r !== k) s = r; } } catch (e) { /* sin i18n */ } if (v) Object.keys(v).forEach((x) => (s = s.split("{" + x + "}").join(v[x]))); return s; };
  const fmt = (ts) => (ts ? new Date(ts).toLocaleDateString("es", { day: "2-digit", month: "short", year: "numeric" }) : "");
  const round = (x) => (x.mid === "GF" ? "🏁 " + L("h2hGF", "Gran Final") : x.br === "W" ? "Winners · R" + x.round : "Losers · R" + x.round);

  function css() {
    if (document.getElementById("h2h-css")) return;
    const s = document.createElement("style"); s.id = "h2h-css";
    s.textContent = `
.h2h-line{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:2px 8px;width:100%;padding:7px 10px;border:0;border-top:1px solid var(--line-soft,rgba(255,255,255,.1));background:rgba(242,193,78,.06);color:var(--text,#e8edf7);font:700 .76rem Inter,sans-serif;cursor:pointer;text-align:left}
.h2h-line:hover,.h2h-line:focus-visible{background:rgba(242,193,78,.16);outline:0}
.h2h-line.none{cursor:default;grid-template-columns:1fr;color:var(--muted,#9aa7c2);font-weight:600;background:transparent}.h2h-line.none:hover{background:transparent}
.h2h-line .pc{min-width:34px;font-weight:800}.h2h-line .pc.r{text-align:right}
.h2h-line .bar,.h2h-bar{position:relative;display:block;height:8px;border-radius:999px;background:#ef4444;overflow:hidden}
.h2h-line .bar u,.h2h-bar u{position:absolute;left:0;top:0;bottom:0;border-radius:999px 0 0 999px;background:var(--gold,#f2c14e);text-decoration:none}
.h2h-line .mid{display:grid;gap:3px}.h2h-line .mid small{font-size:.68rem;line-height:1.2;color:var(--muted,#9aa7c2);text-align:center;font-weight:700}
.h2h{display:grid;gap:14px;text-align:left}
.h2h-head{display:grid;grid-template-columns:1fr auto 1fr;gap:12px;align-items:center}
.h2h-side{display:grid;justify-items:center;gap:4px;text-align:center;min-width:0}.h2h-side b{font:800 1.05rem Montserrat,sans-serif;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.h2h-side .pc{font:900 1.6rem Montserrat,sans-serif;color:var(--gold,#f2c14e)}.h2h-side.b .pc{color:#f87171}.h2h-side.lead .pc{filter:drop-shadow(0 0 8px rgba(242,193,78,.5))}
.h2h-score{display:grid;justify-items:center;gap:2px}.h2h-score strong{font:900 2.4rem/1 Montserrat,sans-serif}.h2h-score strong i{font-style:normal;opacity:.5;margin:0 6px}.h2h-score small{color:var(--muted,#9aa7c2);font-weight:700;text-align:center;font-size:.82rem}
.h2h-bar{height:14px}.h2h-av .av,.h2h-av .mav{margin:0}
.h2h-nums{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.h2h-nums div{display:grid;gap:2px;justify-items:center;padding:10px;border-radius:12px;border:1px solid var(--line-soft,rgba(255,255,255,.12));background:rgba(127,127,127,.07)}
.h2h-nums b{font:800 1.2rem Montserrat,sans-serif}.h2h-nums small{color:var(--muted,#9aa7c2);font-size:.78rem;font-weight:700;text-align:center}
.h2h-h{font:800 1rem Montserrat,sans-serif;margin:4px 0 0}
.h2h-list{display:grid;gap:8px}
.h2h-ser{border:1px solid var(--line-soft,rgba(255,255,255,.14));border-radius:14px;background:rgba(127,127,127,.06);overflow:hidden}
.h2h-ser[open]{border-color:var(--gold,#f2c14e)}
.h2h-ser>summary{list-style:none;cursor:pointer;display:grid;grid-template-columns:1fr auto 22px;gap:4px 12px;align-items:center;padding:12px 14px;min-height:58px}
.h2h-ser>summary::-webkit-details-marker{display:none}
.h2h-ser .w{font-weight:800;min-width:0;overflow:hidden;text-overflow:ellipsis}.h2h-ser .sc{font:900 1.35rem Montserrat,sans-serif;text-align:right}
.h2h-ser .meta{grid-column:1/3;font-size:.8rem;color:var(--muted,#9aa7c2);font-weight:600}.h2h-ser .chev{grid-row:1/3;grid-column:3;color:var(--gold,#f2c14e);transition:transform .15s}.h2h-ser[open] .chev{transform:rotate(180deg)}
.h2h-ser .tg{display:inline-block;margin-left:6px;padding:1px 8px;border-radius:999px;background:var(--gold,#f2c14e);color:var(--on-gold,#0b0f1a);font-size:.68rem;font-weight:800;vertical-align:middle}
.h2h-teams{display:grid;grid-template-columns:1fr 1fr;gap:12px;padding:0 14px 14px}.h2h-nt{grid-column:1/-1;margin:0;color:var(--muted,#9aa7c2);font-size:.9rem}
.h2h-team{display:grid;gap:8px;align-content:start;padding:10px;border-radius:12px;border:1px solid var(--line-soft,rgba(255,255,255,.12));min-width:0}
.h2h-team.win{border-color:var(--gold,#f2c14e);background:rgba(242,193,78,.08)}.h2h-team h5{margin:0;font-size:.86rem;font-weight:700}.h2h-team h5 b{font-weight:800}
.h2h-ax{display:grid;grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:6px}.h2h-ax.dim{opacity:.5;filter:grayscale(.6)}
.h2h-t{margin:0;display:grid;justify-items:center;gap:2px;padding:4px;border-radius:10px;background:rgba(15,23,42,.55)}.h2h-t img{width:100%;aspect-ratio:1;object-fit:contain}.h2h-t figcaption{font-size:.62rem;color:#cbd5e1;font-weight:700}
.h2h-bnrow{display:grid;gap:4px}.h2h-bnrow small{font-weight:700;color:var(--muted,#9aa7c2)}
.h2h-empty{padding:18px 12px;text-align:center;color:var(--muted,#9aa7c2);border:1px dashed var(--line-soft,rgba(255,255,255,.2));border-radius:14px}
.h2h-side small{font-size:.72rem;color:var(--muted,#9aa7c2);font-weight:700;margin-top:-2px}.h2h-side .pc2{font:800 1.05rem Montserrat,sans-serif;opacity:.9}.h2h-side.b .pc2{color:#f87171}.h2h-side.a .pc2{color:var(--gold,#f2c14e)}
.h2h-bars{display:grid;gap:8px}.h2h-brow{display:grid;grid-template-columns:96px 54px 1fr;gap:10px;align-items:center;font-size:.86rem}.h2h-brow .l{font-weight:700;color:var(--muted,#9aa7c2)}.h2h-brow b{font:800 .98rem Montserrat,sans-serif}
.h2h-hint{margin:0;font-size:.8rem;color:var(--muted,#9aa7c2)}
.h2h-ser .tg.tt{background:#f97316;color:#fff}.h2h-ser .tg.sw{background:#6366f1;color:#fff}
@media (max-width:560px){.h2h-head{grid-template-columns:1fr 1fr}.h2h-score{grid-column:1/-1;order:-1}.h2h-teams{grid-template-columns:1fr}.h2h-ser>summary{grid-template-columns:1fr auto 20px;padding:12px}}
.h2h-pick{display:grid;grid-template-columns:1fr auto 1fr;gap:10px;align-items:end;margin:10px 0}
.h2h-pick label{display:grid;gap:4px;font-size:.82rem;font-weight:700;color:var(--muted,#9aa7c2)}.h2h-pick select{min-height:54px;font-size:1.05rem;font-weight:700;width:100%}
.h2h-pick .vs{display:grid;place-items:center;gap:6px}.h2h-pick .vs b{font:900 1.1rem Montserrat,sans-serif;color:var(--gold,#f2c14e)}
.h2h-swap{min-height:46px;min-width:46px;border-radius:12px;border:1px solid var(--line-soft,rgba(255,255,255,.2));background:transparent;color:inherit;font-size:1.2rem;cursor:pointer}.h2h-swap:hover{border-color:var(--gold,#f2c14e)}
.h2h-hot{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 14px}.h2h-hot>b{flex-basis:100%;font-size:.82rem;color:var(--muted,#9aa7c2)}
.h2h-hotb{display:inline-flex;align-items:center;gap:8px;min-height:48px;padding:6px 14px;border-radius:999px;border:1px solid var(--line-soft,rgba(255,255,255,.2));background:rgba(127,127,127,.08);color:inherit;font:700 .9rem Inter,sans-serif;cursor:pointer}
.h2h-hotb:hover,.h2h-hotb.on{border-color:var(--gold,#f2c14e);background:rgba(242,193,78,.14)}.h2h-hotb i{font-style:normal;font-weight:900;color:var(--gold,#f2c14e)}.h2h-hotb small{color:var(--muted,#9aa7c2)}
.h2h-box{padding:16px;border-radius:18px;border:1px solid var(--line-soft,rgba(255,255,255,.14));background:rgba(127,127,127,.06)}
.h2h-rivs{display:grid;gap:8px}
.h2h-riv{border:1px solid var(--line-soft,rgba(255,255,255,.14));border-radius:14px;background:rgba(127,127,127,.06);overflow:hidden}.h2h-riv[open]{border-color:var(--gold,#f2c14e)}
.h2h-riv>summary{list-style:none;cursor:pointer;display:grid;grid-template-columns:auto 1fr minmax(90px,30%) 22px;gap:12px;align-items:center;padding:10px 14px;min-height:62px}.h2h-riv>summary::-webkit-details-marker{display:none}
.h2h-riv .rn{display:grid;min-width:0}.h2h-riv .rn b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.h2h-riv .rn small{color:var(--muted,#9aa7c2);font-weight:700}
.h2h-riv .rp{display:grid;gap:4px;justify-items:end}.h2h-riv .rp b{font:900 1.1rem Montserrat,sans-serif;color:var(--gold,#f2c14e)}.h2h-riv .rp .h2h-bar{width:100%;height:8px}
.h2h-riv .chev{color:var(--gold,#f2c14e);transition:transform .15s;font-style:normal}.h2h-riv[open] .chev{transform:rotate(180deg)}
.h2h-rbody{display:grid;gap:12px;padding:6px 14px 14px}
@media (max-width:560px){.h2h-pick{grid-template-columns:1fr}.h2h-pick .vs{grid-auto-flow:column;justify-content:center}.h2h-riv>summary{grid-template-columns:auto 1fr 20px}.h2h-riv .rp{grid-column:1/-1;grid-row:2;justify-items:stretch}}`;
    document.head.appendChild(s);
  }

  // Línea compacta para la casilla de una serie del bracket (botón que abre el detalle)
  function line(vs, mid) {
    css();
    if (!vs.n) return `<div class="h2h-line none">⚔️ ${esc(L("h2hFirst", "Primer duelo"))}</div>`;
    const row = (p1, p2, txt) => `<span class="pc">${p1}%</span><span class="mid"><i class="bar"><u style="width:${p1}%"></u></i><small>${txt}</small></span><span class="pc r">${p2}%</span>`;
    return `<button type="button" class="h2h-line" data-h2h="${esc(mid)}" title="${esc(L("h2hOpen", "Ver el cara a cara"))}">${row(vs.pa, vs.pb, `⚔️ ${vs.aw}–${vs.bw} ${esc(L("h2hSerS", "series"))}`)}${row(vs.pga, vs.pgb, `🎮 ${vs.ag}–${vs.bg} ${esc(L("h2hParS", "partidas"))}`)}</button>`;
  }

  // Cabecera: quién va ganando, porcentaje y marcador global. o.av(key) → HTML de la foto; o.name(key) → nombre
  function head(vs, o) {
    css(); o = o || {};
    const nm = (k) => esc((o.name && o.name(k)) || vs.names[k] || "—"), av = (k) => (o.av ? o.av(k) : ""), lead = vs.aw === vs.bw ? "" : vs.aw > vs.bw ? "a" : "b";
    const brow = (ico, lbl, x, y, p) => `<div class="h2h-brow"><span class="l">${ico} ${esc(lbl)}</span><b>${x}–${y}</b><span class="h2h-bar" role="img" aria-label="${p}% – ${100 - p}%"><u style="width:${p}%"></u></span></div>`;
    const side = (k, c, ps, pg) => `<div class="h2h-side ${c}${lead === c ? " lead" : ""}"><span class="h2h-av">${av(k)}</span><b>${nm(k)}</b><span class="pc">${ps}%</span><small>⚔️ ${esc(L("h2hSerS", "series"))}</small><span class="pc2">${pg}%</span><small>🎮 ${esc(L("h2hParS", "partidas"))}</small></div>`;
    return `<div class="h2h-head">${side(vs.a, "a", vs.pa, vs.pga)}
      <div class="h2h-score"><strong>${vs.aw}<i>–</i>${vs.bw}</strong><small>${esc(L("h2hSeries", "{n} series jugadas", { n: vs.n }))}</small><small class="h2h-gp">${esc(L("h2hGames", "{n} partidas jugadas", { n: vs.ag + vs.bg }))}</small></div>
      ${side(vs.b, "b", vs.pb, vs.pgb)}</div>
    <div class="h2h-bars">${brow("⚔️", L("h2hSerC", "Series"), vs.aw, vs.bw, vs.pa)}${brow("🎮", L("h2hParC", "Partidas"), vs.ag, vs.bg, vs.pga)}</div>
    <p class="h2h-hint">${esc(L("h2hHint", "El porcentaje de partidas muestra qué tan reñidas fueron las series: ganar 3–2 no es lo mismo que 3–0."))}</p>`;
  }

  // Lista de series; cada una se despliega y muestra el equipo con el que se ganó (se carga al abrir)
  // Etiqueta según qué tan pareja fue la serie (se mide con las partidas, sin contar la ventaja de la Gran Final)
  const tag = (x) => { if (x.ga == null || x.bo < 3) return ""; const w = x.w === x.ka ? x.ga : x.gb, l = x.w === x.ka ? x.gb : x.ga; return l === 0 ? `<span class="tg sw">💥 ${esc(L("h2hSweep", "Barrida"))}</span>` : w - l === 1 ? `<span class="tg tt">🔥 ${esc(L("h2hTight", "Reñida"))}</span>` : ""; };
  function list(vs, o) {
    css(); o = o || {};
    if (!vs.n) return `<div class="h2h-empty">${esc(L("h2hNone", "Todavía no se han enfrentado."))}</div>`;
    const nm = (k) => esc((o.name && o.name(k)) || vs.names[k] || "—");
    return `<h4 class="h2h-h">📜 ${esc(L("h2hHist", "Series jugadas"))} · ${esc(L("h2hTap", "toca una para ver los equipos"))}</h4><div class="h2h-list">${vs.list.map((x) => {
      const sc = x.ff ? "FF" : x.w === x.ka ? `${x.ra}–${x.rb}` : `${x.rb}–${x.ra}`; // el marcador siempre empieza por el ganador
      return `<details class="h2h-ser" data-tid="${esc(x.tid)}" data-mid="${esc(x.mid)}" data-sa="${esc(x.sa)}" data-sb="${esc(x.sb)}" data-wside="${x.w === x.ka ? "a" : "b"}" data-na="${esc(vs.names[x.ka] || x.na)}" data-nb="${esc(vs.names[x.kb] || x.nb)}">
        <summary><span class="w">🏆 ${nm(x.w)}${x.ff ? '<span class="tg">FF</span>' : tag(x)}</span><b class="sc">${sc}</b><i class="chev">▾</i><span class="meta">${esc(x.tn)} · ${esc(x.tierName)} · ${round(x)} · ${fmt(x.at || x.created)}</span></summary>
        <div class="h2h-teams"><p class="h2h-nt">${esc(L("h2hLoad", "Cargando equipos…"))}</p></div></details>`;
    }).join("")}</div>`;
  }
  const panel = (vs, o) => `<div class="h2h">${head(vs, o)}${list(vs, o)}</div>`;

  // Equipos de una serie: Axies de cada jugador; los baneados por el rival se muestran aparte y atenuados
  const ids = (v) => (v ? (Array.isArray(v) ? v : Object.keys(v).sort((a, b) => a - b).map((k) => v[k])) : []).filter(Boolean).map(String);
  const thumb = (i) => `<figure class="h2h-t"><img src="https://axiecdn.axieinfinity.com/axies/${esc(i)}/axie/axie-full-transparent.png" alt="Axie ${esc(i)}" loading="lazy" onerror="this.style.opacity=.3"><figcaption>#${esc(i)}</figcaption></figure>`;
  async function loadTeams(d) {
    d.dataset.loaded = "1"; const box = d.querySelector(".h2h-teams");
    try {
      const db = firebase.database(), b = `tourn/${d.dataset.tid}`, get = (p) => db.ref(`${b}/${p}`).once("value").then((s) => s.val());
      const [ia, ib] = await Promise.all([get(`ids/${d.dataset.sa}/l`), get(`ids/${d.dataset.sb}/l`)]);
      let bn = null; try { bn = await get(`bans/${d.dataset.mid}`); } catch (e) { /* sin baneos guardados */ }
      const A = ids(ia), B = ids(ib);
      if (!A.length && !B.length) throw new Error("sin ids");
      const ban = (k) => (bn && bn[k] ? String(bn[k]).split(",").filter(Boolean) : []);
      const side = (all, banned, name, win) => {
        const bs = new Set(banned), ok = all.filter((i) => !bs.has(i)), bad = all.filter((i) => bs.has(i));
        return `<div class="h2h-team${win ? " win" : ""}"><h5>${win ? "🏆 " + esc(L("h2hWonWith", "Ganó con")) : "⚔️ " + esc(L("h2hRivalWith", "Rival con"))} · <b>${esc(name)}</b></h5>
          ${ok.length ? `<div class="h2h-ax">${ok.map(thumb).join("")}</div>` : `<p class="h2h-nt">${esc(L("h2hNoAx", "Sin Axies visibles."))}</p>`}
          ${bad.length ? `<div class="h2h-bnrow"><small>🚫 ${esc(L("h2hBanned", "Baneados por el rival"))} (${bad.length})</small><div class="h2h-ax dim">${bad.map(thumb).join("")}</div></div>` : ""}</div>`;
      };
      const aw = d.dataset.wside === "a";
      const parts = [side(A, ban("a"), d.dataset.na, aw), side(B, ban("b"), d.dataset.nb, !aw)];
      box.innerHTML = (aw ? parts : parts.reverse()).join("") + (bn ? "" : `<p class="h2h-nt">${esc(L("h2hNoBans", "No hay baneos guardados de esta serie: se muestra el equipo inscrito completo."))}</p>`);
    } catch (e) { d.dataset.loaded = ""; box.innerHTML = `<p class="h2h-nt">${esc(L("h2hNoTeam", "Los Axies de esta serie no están disponibles."))}</p>`; }
  }
  document.addEventListener("toggle", (e) => { const d = e.target; if (d && d.classList && d.classList.contains("h2h-ser") && d.open && !d.dataset.loaded) loadTeams(d); }, true);

  // Ventana con todo el detalle (se usa desde el bracket)
  function open(vs, o) {
    css(); o = o || {};
    const body = panel(vs, o);
    if (window.modalBox) return window.modalBox({ icon: "⚔️", title: L("h2hTitle", "Cara a cara"), body, html: true, wide: true, buttons: [{ label: L("h2hClose", "Cerrar"), kind: "gold", value: true }] });
  }
  return { line, head, list, panel, open, css };
})();
