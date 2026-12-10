// Efectos de sonido (sintetizados, sin archivos): candado al bloquear un Axie y golpe pesado cuando bloquean uno tuyo
(() => {
  let ctx, nb;
  const ok = () => { if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false; ctx = new AC(); } if (ctx.state === "suspended") ctx.resume(); return true; };
  const noise = () => { if (!nb) { nb = ctx.createBuffer(1, ctx.sampleRate * 0.6, ctx.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return nb; };
  function ping(t, f, dur, vol, type = "triangle") { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + dur + 0.02); }
  function burst(t, f, q, dur, vol, type = "bandpass") { const n = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = noise(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); n.connect(fl); fl.connect(g); g.connect(ctx.destination); n.start(t); n.stop(t + dur + 0.02); }
  // Candado que se cierra: "clic-clac" metálico corto
  function lock() {
    if (!ok()) return; const t = ctx.currentTime + 0.01;
    burst(t, 4200, 1.2, 0.05, 0.5, "highpass"); ping(t, 2300, 0.12, 0.25); ping(t, 3450, 0.08, 0.12);
    burst(t + 0.09, 2600, 2, 0.07, 0.6); ping(t + 0.09, 1500, 0.2, 0.3); ping(t + 0.09, 2250, 0.14, 0.15);
  }
  // Tu Axie bloqueado: golpe grave, cadena y tono descendente, más el clic del candado al final
  function lockMine() {
    if (!ok()) return; const t = ctx.currentTime + 0.01;
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = "sine"; o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(34, t + 0.5); g.gain.setValueAtTime(0.9, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.8); o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + 0.85);
    burst(t, 900, 0.8, 0.18, 0.7);
    for (let i = 0; i < 5; i++) burst(t + 0.12 + i * 0.055, 3000 + (i % 2) * 1200, 3, 0.05, 0.35); // cadena
    const s = ctx.createOscillator(), sg = ctx.createGain(); s.type = "sawtooth"; s.frequency.setValueAtTime(330, t + 0.05); s.frequency.exponentialRampToValueAtTime(110, t + 0.6); sg.gain.setValueAtTime(0.0001, t); sg.gain.linearRampToValueAtTime(0.12, t + 0.08); sg.gain.exponentialRampToValueAtTime(0.0001, t + 0.65);
    const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 900; s.connect(lp); lp.connect(sg); sg.connect(ctx.destination); s.start(t); s.stop(t + 0.7);
    burst(t + 0.5, 2600, 2, 0.08, 0.7); ping(t + 0.5, 1200, 0.35, 0.4); ping(t + 0.5, 1800, 0.25, 0.2);
  }
  document.addEventListener("pointerdown", ok, { once: true, capture: true });
  window.SFX = { lock, lockMine };
})();
