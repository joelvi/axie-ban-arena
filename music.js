// Música ambiental original (sintetizada con Web Audio, sin archivos): ambiente épico de sala de espera / selección de campeón.
(() => {
  let ctx, master, on = false, timer, step = 0, nextT = 0;
  const KEY = "axieMusic", get = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  const set = (v) => { try { localStorage.setItem(KEY, v); } catch (e) {} };
  const BPM = 54, B = 60 / BPM;
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  // Am - F - C - G (2 compases cada uno = 8 tiempos)
  const CH = [[57, 60, 64], [53, 57, 60], [48, 55, 64], [55, 59, 62]], BASS = [45, 41, 48, 43];

  function tone(t, f, dur, type, vol, atk, dest) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + atk);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest || master); o.start(t); o.stop(t + dur + 0.05);
  }
  let nb; const noise = () => { if (!nb) { nb = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return nb; };
  // Tambor de guerra: cuerpo grave que cae + golpe de parche (ruido filtrado) + cola con eco
  function drum(t, vol, f0 = 95, f1 = 38, len = 0.9) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + 0.4);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + len + 0.05);
    const n = ctx.createBufferSource(), ng = ctx.createGain(), nf = ctx.createBiquadFilter();
    n.buffer = noise(); nf.type = "bandpass"; nf.frequency.value = f0 * 2.2; nf.Q.value = 0.9;
    ng.gain.setValueAtTime(vol * 0.9, t); ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    n.connect(nf); nf.connect(ng); ng.connect(master); n.start(t); n.stop(t + 0.2);
  }
  const tom = (t, v) => drum(t, v, 150, 70, 0.5); // tom medio para los redobles
  function bar(i, t) { // un compás = 4 tiempos (i = índice de compás)
    const c = Math.floor(i / 2) % 4, ch = CH[c];
    if (i % 2 === 0) { // pad largo (acorde)
      ch.forEach((n, k) => { tone(t, hz(n - 12), B * 8.5, "sawtooth", 0.02, B * 2.2); tone(t, hz(n - 24), B * 8.5, "triangle", 0.05, B * 2.0); });
      tone(t, hz(BASS[c] - 12), B * 8, "sine", 0.22, 0.6); tone(t, hz(BASS[c] - 24), B * 8, "sine", 0.16, 0.8); tone(t, hz(BASS[c]), B * 8, "triangle", 0.07, 0.6);
    }
    // arpegio suave
    const pat = [0, 1, 2, 1, 2, 1, 0, 1];
    for (let s = 0; s < 8; s++) tone(t + s * B / 2, hz(ch[pat[s]] + 0), B * 1.4, "sine", 0.02, 0.01);
    // melodía lenta en cada cambio de acorde
    if (i % 2 === 0) { const m = [ch[2] - 12, ch[1] - 12, ch[2] - 5, ch[0]][Math.floor(i / 2) % 4]; tone(t + B, hz(m), B * 3.5, "triangle", 0.07, 0.15); tone(t + B * 4, hz(m + 2 * (c % 2 ? -1 : 2)), B * 3, "triangle", 0.05, 0.15); }
    // percusión épica estilo selección de campeones: golpe, respuesta, redoble
    drum(t, 0.8); drum(t + B * 2, 0.55);
    tom(t + B * 1.5, 0.3); tom(t + B * 3, 0.35); tom(t + B * 3.5, 0.4);
    if (i % 4 === 3) { for (let k = 0; k < 6; k++) tom(t + B * (2.5 + k * 0.25), 0.2 + k * 0.06); drum(t + B * 4 - 0.01, 0.9, 80, 32, 1.4); }
  }
  function sched() {
    while (nextT < ctx.currentTime + 2) { bar(step, nextT); step++; nextT += B * 4; }
  }
  function start() {
    if (on) return;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ctx = new AC(); master = ctx.createGain(); master.gain.value = 0;
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 600;
      const dl = ctx.createDelay(1); dl.delayTime.value = B * 0.75; const fb = ctx.createGain(); fb.gain.value = 0.35;
      master.connect(lp); lp.connect(ctx.destination); lp.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(ctx.destination);
    }
    ctx.resume(); on = true; set("on");
    master.gain.cancelScheduledValues(ctx.currentTime); master.gain.linearRampToValueAtTime(0.7, ctx.currentTime + 2.5);
    nextT = ctx.currentTime + 0.1; sched(); timer = setInterval(sched, 500); paint();
  }
  function stop() {
    if (!on) return; on = false; set("off"); clearInterval(timer);
    master.gain.cancelScheduledValues(ctx.currentTime); master.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.6);
    setTimeout(() => { if (!on) ctx.suspend(); }, 800); paint();
  }
  function paint() { document.querySelectorAll("[data-music]").forEach((b) => { b.textContent = on ? "🔊" : "🔇"; b.title = on ? "Silenciar música" : "Activar música"; b.setAttribute("aria-pressed", on); }); }
  function init() {
    document.querySelectorAll("[data-theme-toggle]").forEach((tb) => {
      const b = document.createElement("button"); b.type = "button"; b.className = tb.className; b.setAttribute("data-music", ""); b.setAttribute("aria-label", "Música");
      tb.parentNode.insertBefore(b, tb);
    });
    paint();
    document.addEventListener("click", (e) => { const b = e.target.closest("[data-music]"); if (b) { on ? stop() : start(); } });
    // Los navegadores exigen un toque del usuario: si no la silenció antes, arranca con la primera interacción
    if (get() !== "off") {
      const first = () => { document.removeEventListener("pointerdown", first, true); if (get() !== "off" && !on) start(); };
      document.addEventListener("pointerdown", first, true);
    }
    document.addEventListener("visibilitychange", () => { if (!ctx || !on) return; document.hidden ? ctx.suspend() : ctx.resume(); });
  }
  window.Music = { start, stop };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", init) : init();
})();
