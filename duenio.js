// Herramientas del administrador supremo: 💾 respaldo de todos los datos y 🩺 revisión de los datos reales (solo lectura).
(function () {
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const TK = ["creator", "codes", "roles", "owners", "players", "ids", "wallets", "pw", "pw2", "pn2", "tcodes", "fake", "released", "grants", "edits", "editsec", "draw", "uids", "bracket", "chat", "bans", "assign"];
  const TOP = ["profiles", "usernames", "walletOwners", "config", "orgs", "orgcodes", "gchat", "mascots"];
  const read = async (db, path) => { try { return { v: (await db.ref(path).once("value")).val() }; } catch (e) { return { err: e.code || e.message || "error" }; } };
  const box = (o) => { const p = window.modalBox(o); const b = [...document.querySelectorAll(".mbox")].pop().querySelector(".mbox-body"); return { p, set: (h) => (b.innerHTML = h) }; };

  async function backup(db) {
    const m = box({ icon: "💾", title: "Respaldo de datos", html: true, body: "Leyendo los datos…", buttons: [{ label: "Cerrar", kind: "dark", value: false }] });
    try {
      const lst = (await read(db, "tlist")).v || {}, ids = Object.keys(lst), out = { _info: { fecha: new Date().toISOString(), version: 1, torneos: ids.length }, tlist: lst, tourn: {}, _sinAcceso: {} };
      let done = 0;
      for (let i = 0; i < ids.length; i += 3) {
        await Promise.all(ids.slice(i, i + 3).map(async (tid) => {
          const o = {}, miss = [];
          await Promise.all(TK.map(async (k) => { const r = await read(db, `tourn/${tid}/${k}`); if (r.err) miss.push(k); else if (r.v != null) o[k] = r.v; }));
          out.tourn[tid] = o; if (miss.length) out._sinAcceso[tid] = miss; done++;
        }));
        m.set(`Torneos leídos: ${done} de ${ids.length}…`);
      }
      for (const k of TOP) { const r = await read(db, k); if (r.err) out._sinAcceso[k] = r.err; else if (r.v != null) out[k] = r.v; }
      const d = new Date(), z = (n) => String(n).padStart(2, "0"), name = `respaldo-torneos-${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}-${z(d.getHours())}${z(d.getMinutes())}.json`;
      const blob = new Blob([JSON.stringify(out)], { type: "application/json" }), a = document.createElement("a");
      a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 20000);
      const kb = Math.round(blob.size / 1024);
      m.set(`✅ Listo: se descargó <b>${esc(name)}</b> (${kb} KB) con ${ids.length} torneo(s), perfiles, usuarios y chat general.<br><br>🔐 <b>Guárdalo en un lugar privado</b>: incluye los códigos de acceso de los torneos.${Object.keys(out._sinAcceso).length ? "<br><br><small>Algunas partes no estaban disponibles (por ejemplo, los Axies de un torneo antes de liberarlos). Eso es normal y queda anotado dentro del archivo.</small>" : ""}`);
    } catch (e) { m.set("❌ No se pudo hacer el respaldo: " + esc(e.message || e)); }
  }

  async function check(db) {
    const m = box({ icon: "🩺", title: "Revisión de datos", html: true, body: "Revisando los torneos…", buttons: [{ label: "Cerrar", kind: "dark", value: false }] });
    try {
      const lst = (await read(db, "tlist")).v || {}, ids = Object.keys(lst), rep = [];
      let nreal = 0, noPw = 0, dup = 0;
      for (let i = 0; i < ids.length; i += 3) {
        await Promise.all(ids.slice(i, i + 3).map(async (tid) => {
          const t = lst[tid] || {}, bad = [], warn = [], R = {};
          await Promise.all(["players", "pw", "pw2", "wallets", "bracket"].map(async (k) => { R[k] = (await read(db, `tourn/${tid}/${k}`)).v || {}; }));
          const slots = Object.keys(R.players).filter((s) => (R.players[s] || {}).joined), duo = t.mode === "duo";
          if (!t.test) {
            nreal++;
            const sinPw = slots.filter((s) => !R.pw[s]), sinPw2 = duo ? slots.filter((s) => !R.pw2[s]) : [], sinW = slots.filter((s) => !R.wallets[s]), sinN = slots.filter((s) => !(R.players[s] || {}).name);
            if (sinPw.length) { noPw += sinPw.length; warn.push(`${sinPw.length} jugador(es) sin Ronin personal (no salen en el winrate): ${sinPw.map((s) => "#" + s).join(", ")}`); }
            if (sinPw2.length) warn.push(`Duos sin la Ronin del compañero: ${sinPw2.map((s) => "#" + s).join(", ")}`);
            if (sinW.length) warn.push(`Sin wallet: ${sinW.map((s) => "#" + s).join(", ")}`);
            if (sinN.length) warn.push(`Sin nombre: ${sinN.map((s) => "#" + s).join(", ")}`);
            const seen = {}; slots.forEach((s) => { const k = String(R.pw[s] || "").toLowerCase(); if (k) (seen[k] = seen[k] || []).push(s); });
            Object.values(seen).filter((a) => a.length > 1).forEach((a) => { dup++; bad.push(`La misma Ronin personal está en varios puestos: ${a.map((s) => "#" + s).join(", ")}`); });
          }
          const B = Object.values(R.bracket);
          if (["progreso", "final"].includes(t.status) && !B.length) warn.push("Está «" + t.status + "» pero no tiene bracket");
          if (t.status === "final" && !t.championName) warn.push("Terminó, pero no tiene campeón anotado");
          B.forEach((x) => {
            if (x.a && x.a === x.b) bad.push(`${x.id}: el mismo jugador en los dos lados`);
            if (x.winner && x.winner !== x.a && x.winner !== x.b) bad.push(`${x.id}: el ganador no es ninguno de los dos jugadores`);
            else if (x.winner && Math.max(x.wa || 0, x.wb || 0) < (x.bo + 1) / 2 && !x.ff) warn.push(`${x.id}: tiene ganador pero el marcador no llega a ${(x.bo + 1) / 2}`);
            if (x.dispute && !x.winner) warn.push(`${x.id}: disputa sin resolver`);
          });
          rep.push({ tid, name: t.name || tid, test: !!t.test, status: t.status || "—", n: slots.length, bad, warn });
        }));
        m.set(`Revisados: ${Math.min(i + 3, ids.length)} de ${ids.length}…`);
      }
      rep.sort((a, b) => (b.bad.length - a.bad.length) || (b.warn.length - a.warn.length));
      const problems = rep.filter((r) => r.bad.length || r.warn.length), nb = rep.reduce((s, r) => s + r.bad.length, 0);
      let h = `<p>Torneos revisados: <b>${ids.length}</b> (${nreal} reales, ${ids.length - nreal} de prueba).<br>${nb ? "🔴" : "🟢"} Errores: <b>${nb}</b> · 🟡 Avisos: <b>${rep.reduce((s, r) => s + r.warn.length, 0)}</b></p>`;
      if (noPw) h += `<p>💡 <b>${noPw}</b> jugador(es) no tienen Ronin personal guardada. Por eso no aparecen en el winrate de torneos anteriores.</p>`;
      h += problems.length ? problems.map((r) => `<div style="margin:10px 0;padding:10px;border:1px solid var(--line-soft);border-radius:12px"><b>${esc(r.name)}</b> <small>· ${esc(r.status)}${r.test ? " · prueba" : ""} · ${r.n} jugador(es)</small><ul style="margin:6px 0 0 18px;padding:0">${r.bad.map((x) => `<li>🔴 ${esc(x)}</li>`).join("")}${r.warn.map((x) => `<li>🟡 ${esc(x)}</li>`).join("")}</ul></div>`).join("") : "<p>✅ No encontré nada raro.</p>";
      h += "<p><small>Solo leí los datos; no cambié nada.</small></p>";
      m.set(h);
    } catch (e) { m.set("❌ No se pudo revisar: " + esc(e.message || e)); }
  }
  window.Duenio = { backup, check };
})();
