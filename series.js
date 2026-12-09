// Votación de resultados de cada partida de una serie (compartido por la arena y la página del torneo).
// Cada jugador responde quién ganó; si coinciden se suma el punto solo. Si no coinciden se repite
// la pregunta, y a la 3.ª vez sin acuerdo la administración decide.
window.Series = (() => {
  const need = (m) => ((m.bo || 5) + 1) / 2;
  const gameNo = (m) => (m.id === "GF" ? (m.wa || 0) + (m.wb || 0) : (m.wa || 0) + (m.wb || 0) + 1);
  // Aplica los votos si ya están los dos. Devuelve { won, mismatch, dispute }
  async function apply(db, tid, mid) {
    const ref = db.ref(`tourn/${tid}/bracket/${mid}`);
    let out = null;
    const res = await ref.transaction((m) => {
      out = null;
      if (!m || m.winner || !m.a || !m.b || !m.va || !m.vb) return m;
      if (m.va === m.vb) {
        const side = m.va, k = side === "a" ? "wa" : "wb";
        m[k] = (m[k] || 0) + 1; m.va = null; m.vb = null; m.vt = 0; m.dispute = null;
        out = { point: side };
        if (m[k] >= need(m)) { m.winner = m[side]; m.at = firebase.database.ServerValue.TIMESTAMP; out = { won: true }; }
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
  // Mi respuesta: side = "a" | "b" (quién ganó la partida)
  const vote = (db, tid, mid, mySide, winnerSide) => db.ref(`tourn/${tid}/bracket/${mid}/${mySide === "a" ? "va" : "vb"}`).set(winnerSide);
  return { need, gameNo, apply, advance, vote };
})();
