// Resultado final de cada serie (compartido por la arena y la página del torneo).
// Al terminar la serie, cada jugador dice cómo quedó (ej. 3-2). Si coinciden, la serie se cierra sola y el ganador avanza.
// Si no coinciden se repite la pregunta, y a la 3.ª vez sin acuerdo la administración decide.
window.Series = (() => {
  const need = (m) => ((m.bo || 5) + 1) / 2;
  const gameNo = (m) => (m.id === "GF" ? (m.wa || 0) + (m.wb || 0) : (m.wa || 0) + (m.wb || 0) + 1);
  // Resultado final de la serie: "x-y" (puntos de A - puntos de B). En la Gran Final, A ya empieza con 1 (invicto)
  const OK = /^[0-7]-[0-7]$/;
  const valid = (m, v) => {
    if (!OK.test(String(v))) return false;
    const [x, y] = v.split("-").map(Number), n = need(m), a1 = m.id === "GF" ? 1 : 0;
    return (x === n && y < n) || (y === n && x < n && x >= a1);
  };
  // Todos los resultados posibles, como [puntos de A, puntos de B]
  const options = (m) => {
    const n = need(m), a1 = m.id === "GF" ? 1 : 0, out = [];
    for (let k = 0; k < n; k++) out.push([n, k]);
    for (let k = a1; k < n; k++) out.push([k, n]);
    return out;
  };
  // Aplica los resultados si ya respondieron los dos: si coinciden cierra la serie; si no, se repite (3 fallos = disputa)
  async function apply(db, tid, mid) {
    const ref = db.ref(`tourn/${tid}/bracket/${mid}`);
    let out = null;
    const res = await ref.transaction((m) => {
      out = null;
      if (!m || m.winner || !m.a || !m.b || !m.va || !m.vb) return m;
      m.id = m.id || mid;
      if (!valid(m, m.va) || !valid(m, m.vb)) { m.va = null; m.vb = null; return m; } // respuestas de otra versión: se piden de nuevo
      if (m.va === m.vb) {
        const [x, y] = m.va.split("-").map(Number);
        m.wa = x; m.wb = y; m.winner = x > y ? m.a : m.b; m.at = firebase.database.ServerValue.TIMESTAMP;
        m.va = null; m.vb = null; m.vt = 0; m.dispute = null;
        out = { won: true };
        return m;
      }
      m.vt = (m.vt || 0) + 1; m.va = null; m.vb = null;
      if (m.vt >= 3) m.dispute = true;
      out = { mismatch: m.vt };
      return m;
    }, undefined, false);
    if (!res.committed || !out) return null;
    const m = res.snapshot.val();
    if (out.won) { m.id = mid; await advance(db, tid, m); }
    return out;
  }
  // El ganador pasa de ronda, el perdedor va a su destino y, si era la Gran Final, el torneo se cierra
  async function advance(db, tid, m) {
    const loser = m.winner === m.a ? m.b : m.a, up = {};
    if (m.winTo) up[`${m.winTo[0]}/${m.winTo[1]}`] = m.winner;
    if (m.loseTo) up[`${m.loseTo[0]}/${m.loseTo[1]}`] = loser;
    if (Object.keys(up).length) await db.ref(`tourn/${tid}/bracket`).update(up);
    if (m.id === "GF") {
      const nm = (await db.ref(`tourn/${tid}/players/${m.winner}/name`).once("value")).val() || "";
      await db.ref("tlist/" + tid).update({ status: "final", champion: m.winner, championName: nm });
    }
  }
  // Mi respuesta: score = "x-y" (resultado final de la serie, puntos de A - puntos de B)
  const vote = (db, tid, mid, mySide, score) => db.ref(`tourn/${tid}/bracket/${mid}/${mySide === "a" ? "va" : "vb"}`).set(score);
  return { need, gameNo, apply, advance, vote, options, valid };
})();
