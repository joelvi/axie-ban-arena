// Mi baúl de Axies: ventana del menú (con tu usuario iniciado). Los IDs se guardan en tu cuenta y solo tú los ves.
(() => {
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const parse = (raw) => [...new Set(String(raw).split(/[\s,;|]+/).map((x) => x.replace(/\D/g, "").slice(0, 10)).filter(Boolean))].slice(0, 200);
  const css = `.bq-ov{position:fixed;inset:0;z-index:1200;display:grid;place-items:center;padding:14px;background:rgba(5,8,16,.72)}
.bq-card{width:min(720px,100%);max-height:94vh;overflow:auto;display:flex;flex-direction:column;gap:10px;background:var(--surface,#121a2b);color:var(--text,#e8edf7);border:1px solid var(--line,rgba(242,193,78,.3));border-radius:20px;padding:18px;position:relative}
.bq-card h3{font:800 1.2rem Montserrat,sans-serif;padding-right:90px}.bq-card .bq-x{position:absolute;top:12px;right:14px}
.bq-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.bq-row input{flex:1 1 180px}
.bq-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));grid-auto-rows:max-content;align-content:start;gap:10px;max-height:min(55vh,440px);overflow-y:auto;padding:2px}
.bq-grid .acard{cursor:default}.bq-grid .acard.mk{border-color:#ef4444;box-shadow:0 0 0 2px rgba(239,68,68,.5)}.bq-grid .acard.mk img{opacity:.45}
.bq-grid .bl-x{position:absolute;top:3px;right:3px;width:26px;height:26px;border-radius:50%;border:0;background:rgba(0,0,0,.6);color:#fff;font-size:.8rem;cursor:pointer;line-height:1}.bq-grid .bl-x:hover{background:#dc2626}
.bq-card .muted{color:var(--muted,#9aa7c2);font-size:.88rem}.bq-n{background:var(--gold,#f2c14e);color:var(--on-gold,#0b0f1a);border-radius:999px;padding:1px 9px;font-size:.8rem;font-weight:800}
@media (max-width:480px){.bq-grid{grid-template-columns:repeat(3,1fr)}}`;
  function open() {
    const P = window.Perfil, uid = P && P.uid && P.uid();
    if (!uid || !P.has || !P.has()) { if (P && P.open) P.open({ why: "Para usar tu baúl de Axies necesitas tu perfil." }); return; }
    if (!document.getElementById("bq-css")) { const s = document.createElement("style"); s.id = "bq-css"; s.textContent = css; document.head.appendChild(s); }
    const db = firebase.database(), ref = db.ref("chests/" + uid);
    let data = {}, q = "", bulk = false, marks = new Set();
    const ov = document.createElement("div"); ov.className = "bq-ov";
    ov.innerHTML = `<div class="bq-card" role="dialog" aria-label="Mi baúl de Axies"><button type="button" class="hud-btn bq-x" data-k="x">← Regresar</button>
      <h3>🧰 Mi baúl de Axies <span class="bq-n" id="bq-n">0</span></h3>
      <p class="muted">Guarda aquí tus Axies para usarlos en cualquier torneo sin buscar sus IDs otra vez. Solo tú puedes verlos. En la inscripción de un torneo los tocas y entran a tu equipo.</p>
      <div class="bq-row"><input id="bq-add" class="text-input" inputmode="numeric" placeholder="Añadir IDs (separados por espacios)" autocomplete="off"><button type="button" class="mini-btn" data-k="add">Añadir</button></div>
      <div class="bq-row"><input id="bq-q" class="text-input" inputmode="numeric" placeholder="🔎 Buscar un Axie por su ID…" autocomplete="off"><button type="button" class="mini-btn" data-k="bulk" id="bq-bulk">🗑️ Quitar varios</button><button type="button" class="mini-btn hidden" data-k="del" id="bq-del">Quitar marcados (0)</button></div>
      <div id="bq-grid" class="bq-grid"></div><p id="bq-err" class="muted"></p></div>`;
    document.body.appendChild(ov);
    const $ = (id) => ov.querySelector("#" + id), ids = () => Object.keys(data).sort((a, b) => (data[b] || 0) - (data[a] || 0));
    const paint = () => {
      const all = ids(), f = q.replace(/\D/g, ""), list = f ? all.filter((i) => i.includes(f)) : all;
      $("bq-n").textContent = all.length; $("bq-bulk").textContent = bulk ? "↩️ Cancelar" : "🗑️ Quitar varios";
      $("bq-del").classList.toggle("hidden", !bulk); $("bq-del").textContent = `Quitar marcados (${marks.size})`;
      $("bq-grid").innerHTML = list.length ? list.map((i) => `<figure class="acard${marks.has(i) ? " mk" : ""}" data-id="${esc(i)}"><img src="https://axiecdn.axieinfinity.com/axies/${esc(i)}/axie/axie-full-transparent.png" alt="Axie ${esc(i)}" loading="lazy" onerror="this.style.opacity=.3"><figcaption>#${esc(i)}</figcaption>${bulk ? "" : `<button type="button" class="bl-x" data-x="${esc(i)}" aria-label="Quitar">✕</button>`}</figure>`).join("") : `<p class="muted" style="grid-column:1/-1;text-align:center">${all.length ? "Ningún Axie coincide con esa búsqueda." : "Tu baúl está vacío. Añade IDs arriba, o confirma tus Axies en un torneo y se guardan solos."}</p>`;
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
      if (e.target === ov) return close();
      const x = e.target.closest("[data-x]"); if (x) return remove([x.dataset.x]);
      const c = e.target.closest("[data-id]"); if (c && bulk) { const i = c.dataset.id; marks.has(i) ? marks.delete(i) : marks.add(i); return paint(); }
      const k = e.target.closest("[data-k]"); if (!k) return;
      if (k.dataset.k === "x") close(); else if (k.dataset.k === "add") add();
      else if (k.dataset.k === "bulk") { bulk = !bulk; marks.clear(); paint(); } else if (k.dataset.k === "del") remove([...marks]);
    });
    $("bq-add").addEventListener("keydown", (e) => { if (e.key === "Enter") add(); });
    $("bq-q").addEventListener("input", () => { q = $("bq-q").value; paint(); });
    document.addEventListener("keydown", function esc1(e) { if (e.key === "Escape" && document.body.contains(ov)) { close(); document.removeEventListener("keydown", esc1); } });
  }

  // Elegir la foto de perfil: un Axie de tu baúl o un ID escrito a mano
  async function pickAvatar() {
    const P = window.Perfil, uid = P && P.uid && P.uid();
    if (!uid || !P.has()) { if (P && P.open) P.open({ why: "Para tener foto de perfil necesitas tu perfil." }); return; }
    if (!document.getElementById("bq-css")) { const s = document.createElement("style"); s.id = "bq-css"; s.textContent = css; document.head.appendChild(s); }
    const db = firebase.database(); await P.avatars();
    let chest = {}; try { chest = (await db.ref("chests/" + uid).once("value")).val() || {}; } catch (e) { /* sin baúl */ }
    const ov = document.createElement("div"); ov.className = "bq-ov";
    const cur = P.myAvatar();
    const ids = Object.keys(chest).sort((a, b) => (chest[b] || 0) - (chest[a] || 0));
    ov.innerHTML = `<div class="bq-card" role="dialog" aria-label="Foto de perfil"><button type="button" class="hud-btn bq-x" data-k="x">← Regresar</button>
      <h3>🖼️ Foto de perfil</h3>
      <p class="muted">Tu foto es un Axie. Se verá en la Sala de la Fama y en tu perfil. Elige uno de tu baúl o escribe su ID.</p>
      <div class="bq-row"><input id="av-id" class="text-input" inputmode="numeric" placeholder="ID del Axie (ej: 1234567)" value="${esc(cur)}" autocomplete="off"><button type="button" class="mini-btn" data-k="use">Usar este ID</button>${cur ? '<button type="button" class="mini-btn" data-k="rm">Quitar foto</button>' : ""}</div>
      <p id="av-err" class="muted"></p>
      <div id="av-grid" class="bq-grid">${ids.length ? ids.map((i) => `<figure class="acard${i === cur ? " ok" : ""}" data-pick="${esc(i)}" style="cursor:pointer"><img src="https://axiecdn.axieinfinity.com/axies/${esc(i)}/axie/axie-full-transparent.png" alt="Axie ${esc(i)}" loading="lazy" onerror="this.style.opacity=.3"><figcaption>#${esc(i)}</figcaption></figure>`).join("") : '<p class="muted" style="grid-column:1/-1">Tu baúl está vacío. Escribe un ID arriba.</p>'}</div></div>`;
    document.body.appendChild(ov);
    const close = () => ov.remove(), err = (m) => (ov.querySelector("#av-err").textContent = m);
    const save = async (id) => { try { await P.setAvatar(id); close(); } catch (e) { err("No se pudo guardar: " + (e.message || e)); } };
    ov.addEventListener("click", (e) => {
      if (e.target === ov) return close();
      const c = e.target.closest("[data-pick]"); if (c) return save(c.dataset.pick);
      const k = e.target.closest("[data-k]"); if (!k) return;
      if (k.dataset.k === "x") close(); else if (k.dataset.k === "rm") save("");
      else if (k.dataset.k === "use") { const id = ov.querySelector("#av-id").value.replace(/\D/g, ""); if (!id) return err("Escribe el ID de un Axie."); save(id); }
    });
  }
  window.Baul = { open, pickAvatar };
})();
