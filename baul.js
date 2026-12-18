// Mi baúl de Axies: ventana del menú (con tu usuario iniciado). Los IDs se guardan en tu cuenta y solo tú los ves.
(() => {
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const parse = (raw) => [...new Set(String(raw).split(/[\s,;|]+/).map((x) => x.replace(/\D/g, "").slice(0, 10)).filter(Boolean))].slice(0, 200);
  const css = `.bq-ov{position:fixed;inset:0;z-index:900;display:grid;place-items:center;padding:14px;background:rgba(5,8,16,.72)}
.bq-card{width:min(820px,100%);font-size:1.05rem;max-height:94vh;overflow:auto;display:flex;flex-direction:column;gap:10px;background:var(--surface,#121a2b);color:var(--text,#e8edf7);border:1px solid var(--line,rgba(242,193,78,.3));border-radius:20px;padding:18px;position:relative}
.bq-card h3{font:800 1.2rem Montserrat,sans-serif;padding-right:90px}.bq-card .bq-x{position:absolute;top:12px;right:14px}
.bq-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.bq-row input{flex:1 1 180px}
.bq-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));grid-auto-rows:max-content;align-content:start;gap:10px;max-height:min(55vh,440px);overflow-y:auto;padding:2px}
.bq-grid .acard{cursor:default}.bq-grid .acard.mk{border-color:#ef4444;box-shadow:0 0 0 2px rgba(239,68,68,.5)}.bq-grid .acard.mk img{opacity:.45}
.bq-grid .bl-x{position:absolute;top:3px;right:3px;width:26px;height:26px;border-radius:50%;border:0;background:rgba(0,0,0,.6);color:#fff;font-size:.8rem;cursor:pointer;line-height:1}.bq-grid .bl-s{position:absolute;top:3px;left:3px;width:34px;height:34px;border-radius:50%;border:0;background:rgba(0,0,0,.6);color:#fff;font-size:1.1rem;cursor:pointer;line-height:1;display:grid;place-items:center}.bq-grid .bl-s.on{background:var(--gold,#f2c14e);color:#0b0f1a}.bq-grid .acard.fv{border-color:var(--gold,#f2c14e);box-shadow:0 0 0 2px rgba(242,193,78,.55)}.bq-grid .bl-x:hover{background:#dc2626}
.bq-card .muted{color:var(--muted,#9aa7c2);font-size:.88rem}.bq-n{background:var(--gold,#f2c14e);color:var(--on-gold,#0b0f1a);border-radius:999px;padding:1px 9px;font-size:.8rem;font-weight:800}
.avbox{position:relative;overflow:hidden;display:grid;place-items:center;width:76px;height:76px;border-radius:50%;background:rgba(127,127,127,.15);box-shadow:0 0 0 2px var(--line,rgba(242,193,78,.4));font-size:2rem;flex:none}.avbox.big{width:120px;height:120px}.avimg{position:absolute;inset:0;background-repeat:no-repeat}
.av-edit{display:flex;gap:16px;align-items:center;flex-wrap:wrap}.av-ctl{flex:1 1 240px;display:grid;gap:10px}.av-sl{display:grid;gap:8px}.av-sl label{display:grid;gap:2px;font-size:.85rem;color:var(--muted,#9aa7c2)}.av-sl input{width:100%}
.seg{flex:1;padding:12px 10px;border-radius:12px;border:2px solid var(--line,rgba(242,193,78,.3));background:transparent;color:inherit;font-weight:800;font-size:.95rem;cursor:pointer}.seg.on{background:var(--gold,#f2c14e);color:var(--on-gold,#0b0f1a);border-color:var(--gold,#f2c14e)}
.big-row .action-pill{flex:1}.hidden{display:none!important}
.bq-card .mini-btn,.bq-card .hud-btn,.bq-card .action-pill,.bq-card .seg{min-height:58px;padding:0 28px;font-size:1.15rem;font-weight:800;border-radius:14px}
.bq-card .action-pill{border-radius:999px;min-height:62px}
.bq-card .text-input{min-height:58px;font-size:1.15rem;padding:0 16px}
.bq-card .bq-x{position:static;align-self:flex-end;min-height:52px;padding:0 22px}.bq-card h3{font-size:1.45rem;padding-right:0}.bq-card .muted{font-size:1rem}
.bq-grid{grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:12px}.bq-grid .acard figcaption{font-size:.95rem}
.bq-grid .bl-x{width:34px;height:34px;font-size:1rem}
.bq-row{gap:12px}.bq-row .mini-btn{flex:1 1 180px}
@media (max-width:480px){.bq-grid{grid-template-columns:repeat(2,1fr)}.bq-card{padding:16px}}
.bq-top{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}.bq-card .bq-top h3{margin:0;padding:0}.bq-card .bq-top .bq-x{position:static;align-self:auto;min-height:44px;padding:0 18px;font-size:1rem}
.bq-sec{display:grid;gap:10px;padding:14px;border-radius:16px;border:1px solid var(--line,rgba(242,193,78,.25));background:rgba(127,127,127,.07)}
.bq-main{border-color:var(--gold,#f2c14e);background:rgba(242,193,78,.08)}.bq-main .action-pill{width:100%}.bq-main .muted{margin:0}
.bq-lb{font:800 1rem Montserrat,sans-serif}.bq-msg{margin:0;font-weight:700;color:var(--gold,#f2c14e)}.bq-msg:empty{display:none}
.bq-card .bq-row .hud-btn{min-height:50px;padding:0 18px}.bq-card .hud-btn.on{background:var(--gold,#f2c14e);color:var(--on-gold,#0b0f1a)}.bq-danger{background:#b91c1c!important;border-color:#b91c1c!important;color:#fff!important}
@media (max-width:480px){.bq-card .bq-top .bq-x{width:auto}.bq-sec{padding:12px}}`;
  function open() {
    const P = window.Perfil, uid = P && P.uid && P.uid();
    if (!uid || !P.has || !P.has()) { if (P && P.open) P.open({ why: "Para usar tu baúl de Axies necesitas tu perfil." }); return; }
    if (!document.getElementById("bq-css")) { const s = document.createElement("style"); s.id = "bq-css"; s.textContent = css; document.head.appendChild(s); }
    const db = firebase.database(), ref = db.ref("chests/" + uid);
    let data = {}, q = "", bulk = false, marks = new Set(), favOnly = false;
    const ov = document.createElement("div"); ov.className = "bq-ov";
    ov.innerHTML = `<div class="bq-card" role="dialog" aria-label="Mi baúl de Axies">
      <div class="bq-top"><h3>🧰 Mi baúl de Axies <span class="bq-n" id="bq-n">0</span></h3><button type="button" class="hud-btn bq-x" data-k="x">← Regresar</button></div>
      <p class="muted">Guarda aquí tus Axies para usarlos en cualquier torneo sin buscar sus IDs. Solo tú los ves. En la inscripción los tocas y entran a tu equipo.</p>
      <div class="bq-sec bq-main">
        <button type="button" class="action-pill gold" data-k="ron" id="bq-ron">🔗 Traer mis Axies desde mi Ronin</button>
        <p class="muted">La forma más rápida: se cargan solos los Axies de la Ronin de tu perfil.</p>
        <p id="bq-err" class="bq-msg"></p>
      </div>
      <div class="bq-sec">
        <b class="bq-lb">✍️ O añade IDs a mano</b>
        <div class="bq-row"><input id="bq-add" class="text-input" inputmode="numeric" placeholder="IDs separados por espacios" autocomplete="off"><button type="button" class="mini-btn" data-k="add">Añadir</button></div>
      </div>
      <div class="bq-sec">
        <b class="bq-lb">🎒 Tus Axies</b>
        <div class="bq-row"><input id="bq-q" class="text-input" inputmode="numeric" placeholder="🔎 Buscar por ID…" autocomplete="off"><button type="button" class="hud-btn" data-k="favf" id="bq-favf">⭐ Favoritos</button><button type="button" class="hud-btn" data-k="bulk" id="bq-bulk">🗑️ Quitar varios</button><button type="button" class="hud-btn bq-danger hidden" data-k="del" id="bq-del">Quitar marcados (0)</button></div>
        <div id="bq-grid" class="bq-grid"></div>
      </div></div>`;
    document.body.appendChild(ov);
    const $ = (id) => ov.querySelector("#" + id), isFav = (i) => (data[i] || 0) < 0, ids = () => Object.keys(data).sort((a, b) => (isFav(b) - isFav(a)) || (Math.abs(data[b] || 0) - Math.abs(data[a] || 0)));
    const paint = () => {
      const all = ids(), nf = all.filter(isFav).length, f = q.replace(/\D/g, ""), list = (f ? all.filter((i) => i.includes(f)) : all).filter((i) => !favOnly || isFav(i));
      $("bq-n").textContent = all.length; $("bq-favf").textContent = `⭐ Favoritos (${nf})`; $("bq-favf").classList.toggle("on", favOnly); $("bq-bulk").textContent = bulk ? "↩️ Cancelar" : "🗑️ Quitar varios";
      $("bq-del").classList.toggle("hidden", !bulk); $("bq-del").textContent = `Quitar marcados (${marks.size})`;
      $("bq-grid").innerHTML = list.length ? list.map((i) => `<figure class="acard${marks.has(i) ? " mk" : ""}${isFav(i) ? " fv" : ""}" data-id="${esc(i)}"><img src="https://axiecdn.axieinfinity.com/axies/${esc(i)}/axie/axie-full-transparent.png" alt="Axie ${esc(i)}" loading="lazy" onerror="this.style.opacity=.3"><figcaption>#${esc(i)}</figcaption>${bulk ? "" : `<button type="button" class="bl-s${isFav(i) ? " on" : ""}" data-fav="${esc(i)}" aria-label="${isFav(i) ? "Quitar de favoritos" : "Marcar como favorito"}" title="${isFav(i) ? "Quitar de favoritos" : "Marcar como favorito"}">${isFav(i) ? "★" : "☆"}</button><button type="button" class="bl-x" data-x="${esc(i)}" aria-label="Quitar">✕</button>`}</figure>`).join("") : `<p class="muted" style="grid-column:1/-1;text-align:center">${all.length ? (favOnly && !nf ? "Aún no tienes favoritos. Toca la ☆ de un Axie para marcarlo." : "Ningún Axie coincide con esa búsqueda.") : "Tu baúl está vacío. Añade IDs arriba, o confirma tus Axies en un torneo y se guardan solos."}</p>`;
    };
    const on = ref.on("value", (s) => { data = s.val() || {}; paint(); }, () => { $("bq-err").textContent = "No se pudo leer tu baúl (revisa tu conexión)."; });
    const close = () => { ref.off("value", on); ov.remove(); };
    const remove = async (list) => {
      if (!list.length) return;
      const ok = window.confirmBox ? await window.confirmBox({ icon: "🗑️", title: list.length === 1 ? "¿Quitar este Axie del baúl?" : `¿Quitar ${list.length} Axies del baúl?`, body: "Solo se quitan de tu baúl; no cambian tus inscripciones.", okLabel: "Sí, quitar" }) : true;
      if (!ok) return; const up = {}; list.forEach((i) => (up[i] = null)); marks.clear(); bulk = false;
      ref.update(up).catch((e) => ($("bq-err").textContent = "No se pudo quitar: " + e.message));
    };
    const add = () => {
      const l = parse($("bq-add").value); if (!l.length) return;
      const fresh = l.filter((i) => !data[i]), now = Date.now();
      if (Object.keys(data).length + fresh.length > 200) { $("bq-err").textContent = "El baúl admite hasta 200 Axies."; return; }
      const up = {}; fresh.forEach((i, k) => (up[i] = now - k)); $("bq-add").value = ""; $("bq-err").textContent = "";
      if (fresh.length) ref.update(up).catch((e) => ($("bq-err").textContent = "No se pudo guardar: " + e.message));
    };
    ov.addEventListener("click", (e) => {
      const fv = e.target.closest("[data-fav]"); if (fv) { const i = fv.dataset.fav, v = Math.abs(data[i] || Date.now()); return ref.update({ [i]: isFav(i) ? v : -v }).catch((er) => ($("bq-err").textContent = "No se pudo guardar: " + er.message)); }
      const x = e.target.closest("[data-x]"); if (x) return remove([x.dataset.x]);
      const c = e.target.closest("[data-id]"); if (c && bulk) { const i = c.dataset.id; marks.has(i) ? marks.delete(i) : marks.add(i); return paint(); }
      const k = e.target.closest("[data-k]"); if (!k) return;
      if (k.dataset.k === "x") close(); else if (k.dataset.k === "add") add();
      else if (k.dataset.k === "ron") {
        const btn = $("bq-ron"), w = P.pw && P.pw(); if (!w) { $("bq-err").textContent = "Tu perfil no tiene Ronin."; return; }
        btn.disabled = true; btn.textContent = "⏳ Buscando…"; $("bq-err").textContent = "";
        P.ownedAxies(w).then((l) => { $("bq-add").value = l.join(" "); add(); $("bq-err").textContent = l.length ? `Se encontraron ${l.length} Axies en tu Ronin.` : "Tu Ronin no tiene Axies."; }).catch((er) => ($("bq-err").textContent = er.message)).finally(() => { btn.disabled = false; btn.textContent = "🔗 Traer mis Axies desde mi Ronin"; });
      }
      else if (k.dataset.k === "favf") { favOnly = !favOnly; paint(); }
      else if (k.dataset.k === "bulk") { bulk = !bulk; marks.clear(); paint(); } else if (k.dataset.k === "del") remove([...marks]);
    });
    $("bq-add").addEventListener("keydown", (e) => { if (e.key === "Enter") add(); });
    $("bq-q").addEventListener("input", () => { q = $("bq-q").value; paint(); });
    document.addEventListener("keydown", function esc1(e) { if (e.key === "Escape" && document.body.contains(ov)) { close(); document.removeEventListener("keydown", esc1); } });
  }

  // Elegir la foto de perfil: un Axie de tu baúl o un ID; completo o primer plano de la cara, con vista previa
  async function pickAvatar() {
    const P = window.Perfil, uid = P && P.uid && P.uid();
    if (!uid || !P.has()) { if (P && P.open) P.open({ why: "Para tener foto de perfil necesitas tu perfil." }); return; }
    if (!document.getElementById("bq-css")) { const s = document.createElement("style"); s.id = "bq-css"; s.textContent = css; document.head.appendChild(s); }
    const db = firebase.database(); await P.avatars();
    let chest = {}; try { chest = (await db.ref("chests/" + uid).once("value")).val() || {}; } catch (e) { /* sin baúl */ }
    const cur = P.avParse(P.myAvatar()) || { id: "", close: false, x: 50, y: 30, z: 2.2 };
    const S = { id: cur.id, close: cur.close, x: cur.x, y: cur.y, z: cur.z };
    const ids = Object.keys(chest).sort((a, b) => ((chest[b] < 0) - (chest[a] < 0)) || (Math.abs(chest[b] || 0) - Math.abs(chest[a] || 0)));
    const ov = document.createElement("div"); ov.className = "bq-ov";
    ov.innerHTML = `<div class="bq-card" role="dialog" aria-label="Foto de perfil"><button type="button" class="hud-btn bq-x" data-k="x">← Regresar</button>
      <h3>🖼️ Foto de perfil</h3>
      <p class="muted">Tu foto es un Axie. Se verá en la Sala de la Fama y en tu perfil. Elige uno de tu baúl o escribe su ID.</p>
      <div class="av-edit"><span class="avbox big" id="av-pv"></span>
        <div class="av-ctl"><div class="bq-row"><button type="button" class="seg" data-m="f">Completo</button><button type="button" class="seg" data-m="c">Primer plano (cara)</button></div>
        <div id="av-sl" class="av-sl"><label>Zoom <input type="range" id="av-z" min="15" max="40" step="1"></label><label>← Izquierda / Derecha →<input type="range" id="av-x" min="0" max="100" step="1"></label><label>↑ Arriba / Abajo ↓<input type="range" id="av-y" min="0" max="100" step="1"></label></div></div></div>
      <div class="bq-row"><input id="av-id" class="text-input" inputmode="numeric" placeholder="ID del Axie (ej: 1234567)" value="${esc(S.id)}" autocomplete="off"></div>
      <p id="av-err" class="muted"></p>
      <div id="av-grid" class="bq-grid">${ids.length ? ids.map((i) => `<figure class="acard" data-pick="${esc(i)}" style="cursor:pointer"><img src="https://axiecdn.axieinfinity.com/axies/${esc(i)}/axie/axie-full-transparent.png" alt="Axie ${esc(i)}" loading="lazy" onerror="this.style.opacity=.3"><figcaption>#${esc(i)}</figcaption></figure>`).join("") : '<p class="muted" style="grid-column:1/-1">Tu baúl está vacío. Escribe un ID arriba.</p>'}</div>
      <div class="bq-row big-row"><button type="button" class="action-pill gold" data-k="save">💾 Guardar mi foto</button>${P.myAvatar() ? '<button type="button" class="action-pill dark" data-k="rm">Quitar foto</button>' : ""}</div></div>`;
    document.body.appendChild(ov);
    const $ = (s) => ov.querySelector(s), err = (m) => ($("#av-err").textContent = m), close = () => ov.remove();
    const value = () => (!S.id ? "" : S.close ? `${S.id}:${Math.round(S.x)}:${Math.round(S.y)}:${Math.round(S.z * 10)}` : S.id);
    const paint = () => {
      $("#av-pv").innerHTML = S.id ? P.avHtml(value()) : "🖼️";
      ov.querySelectorAll(".seg").forEach((b) => b.classList.toggle("on", (b.dataset.m === "c") === S.close));
      $("#av-sl").classList.toggle("hidden", !S.close);
      $("#av-z").value = Math.round(S.z * 10); $("#av-x").value = S.x; $("#av-y").value = S.y;
    };
    paint();
    ov.addEventListener("click", async (e) => {
      const c = e.target.closest("[data-pick]"); if (c) { S.id = c.dataset.pick; $("#av-id").value = S.id; return paint(); }
      const m = e.target.closest("[data-m]"); if (m) { S.close = m.dataset.m === "c"; return paint(); }
      const k = e.target.closest("[data-k]"); if (!k) return;
      if (k.dataset.k === "x") close();
      else if (k.dataset.k === "rm") { try { await P.setAvatar(""); close(); } catch (x) { err("No se pudo quitar: " + (x.message || x)); } }
      else if (k.dataset.k === "save") { if (!S.id) return err("Elige un Axie o escribe su ID."); try { await P.setAvatar(value()); close(); } catch (x) { err("No se pudo guardar: " + (x.message || x)); } }
    });
    $("#av-id").addEventListener("input", () => { S.id = $("#av-id").value.replace(/\D/g, "").slice(0, 10); paint(); });
    [["#av-z", (v) => (S.z = v / 10)], ["#av-x", (v) => (S.x = v)], ["#av-y", (v) => (S.y = v)]].forEach(([sel, fn]) => $(sel).addEventListener("input", () => { fn(+$(sel).value); $("#av-pv").innerHTML = S.id ? P.avHtml(value()) : "🖼️"; }));
  }
  window.Baul = { open, pickAvatar };
})();
