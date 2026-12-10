// Efectos de sonido (sintetizados, sin archivos): selección, confirmación del baneo y candados.
(() => {
  let ctx, nb, bus, send;
  const ok = () => {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false; ctx = new AC();
      // Bus común: compresor (da cuerpo y evita saturar) + eco corto que da sensación de sala grande
      const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 6; comp.attack.value = 0.003; comp.release.value = 0.2;
      bus = ctx.createGain(); bus.gain.value = 1; bus.connect(comp); comp.connect(ctx.destination);
      send = ctx.createGain(); send.gain.value = 0.35; const d = ctx.createDelay(1), fb = ctx.createGain(), lp = ctx.createBiquadFilter();
      d.delayTime.value = 0.13; fb.gain.value = 0.38; lp.type = "lowpass"; lp.frequency.value = 2200;
      send.connect(d); d.connect(lp); lp.connect(fb); fb.connect(d); lp.connect(comp);
    }
    if (ctx.state === "suspended") ctx.resume(); return true;
  };
  const noise = () => { if (!nb) { nb = ctx.createBuffer(1, ctx.sampleRate * 0.8, ctx.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return nb; };
  const out = (g, wet) => { g.connect(bus); if (wet) { const s = ctx.createGain(); s.gain.value = wet; g.connect(s); s.connect(send); } };
  function tone(t, f0, f1, dur, vol, type = "sine", wet = 0) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.8);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); out(g, wet); o.start(t); o.stop(t + dur + 0.03);
  }
  function hit(t, f, q, dur, vol, type = "bandpass", wet = 0, swell = 0) { // golpe de ruido filtrado
    const n = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = noise(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
    if (swell) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + swell); g.gain.exponentialRampToValueAtTime(0.0001, t + swell + dur); } else { g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); }
    n.connect(fl); fl.connect(g); out(g, wet); n.start(t); n.stop(t + dur + swell + 0.03);
  }
  const boom = (t, vol = 1, f0 = 120, f1 = 30, dur = 1.0) => { tone(t, f0, f1, dur, vol, "sine", 0.25); tone(t, f0 * 2, f1 * 2, dur * 0.5, vol * 0.35, "triangle"); hit(t, 140, 0.7, 0.18, vol * 0.8, "lowpass"); };
  const clack = (t, vol = 1) => { hit(t, 4200, 1.2, 0.05, 0.5 * vol, "highpass", 0.3); tone(t, 2300, 2300, 0.14, 0.28 * vol, "triangle", 0.3); tone(t, 3450, 3450, 0.09, 0.14 * vol, "triangle"); hit(t + 0.09, 2600, 2, 0.08, 0.7 * vol, "bandpass", 0.3); tone(t + 0.09, 1500, 1500, 0.28, 0.35 * vol, "triangle", 0.4); tone(t + 0.09, 2250, 2250, 0.2, 0.18 * vol, "triangle", 0.3); };

  // Marcar un objetivo: golpe seco y corto con un pequeño barrido ascendente
  function select() {
    if (!ok()) return; const t = ctx.currentTime + 0.01;
    tone(t, 150, 70, 0.28, 0.7, "sine", 0.15); hit(t, 700, 1, 0.12, 0.35, "bandpass", 0.1, 0.05); tone(t + 0.05, 520, 900, 0.14, 0.12, "triangle", 0.3);
  }
  // Confirmar el baneo: empujón imponente (impacto grave, gruñido que cae, crujido metálico y cola larga)
  function confirm() {
    if (!ok()) return; const t = ctx.currentTime + 0.01;
    hit(t - 0.005, 300, 0.5, 0.35, 0.5, "bandpass", 0.2, 0.14); // inhalación que sube justo antes del golpe
    boom(t + 0.14, 1.1, 110, 28, 1.3);
    tone(t + 0.14, 190, 55, 0.7, 0.16, "sawtooth", 0.3);
    hit(t + 0.14, 1800, 0.8, 0.22, 0.5, "bandpass", 0.35); tone(t + 0.14, 880, 660, 0.4, 0.18, "square", 0.4);
  }
  // Candado que se cierra (cualquier baneo): clac metálico con peso grave
  function lock() {
    if (!ok()) return; const t = ctx.currentTime + 0.01;
    boom(t, 0.6, 100, 36, 0.7); clack(t + 0.02, 1.15);
  }
  // Tu Axie bloqueado: golpe enorme, cadenas pesadas, tono descendente amenazante y candado final
  function lockMine() {
    if (!ok()) return; const t = ctx.currentTime + 0.01;
    boom(t, 1.25, 130, 26, 1.6);
    hit(t, 900, 0.8, 0.25, 0.8, "bandpass", 0.3);
    for (let i = 0; i < 8; i++) hit(t + 0.14 + i * 0.05, 2600 + (i % 3) * 900, 3, 0.06, 0.42, "bandpass", 0.3);
    tone(t + 0.05, 330, 90, 0.9, 0.18, "sawtooth", 0.35); tone(t + 0.05, 349, 96, 0.9, 0.14, "sawtooth", 0.35); // intervalo tenso
    boom(t + 0.55, 0.9, 90, 30, 1.0); clack(t + 0.58, 1.35);
  }

  // ---- Interfaz general ----
  function click() { if (!ok()) return; const t = ctx.currentTime + 0.005; tone(t, 1500, 900, 0.07, 0.22, "triangle", 0.1); hit(t, 5000, 1, 0.025, 0.18, "highpass"); }
  function whoosh(t, dur, f0, f1, vol) { // barrido de aire
    const n = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = noise(); fl.type = "bandpass"; fl.Q.value = 1.2; fl.frequency.setValueAtTime(f0, t); fl.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + dur * 0.4); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); n.connect(fl); fl.connect(g); out(g, 0.2); n.start(t); n.stop(t + dur + 0.03);
  }
  function open() { if (!ok()) return; const t = ctx.currentTime + 0.01; whoosh(t, 0.3, 500, 2600, 0.35); tone(t + 0.22, 880, 880, 0.3, 0.12, "triangle", 0.4); }
  // Elegir cara o cruz: clic + chasquido de moneda lanzada con el pulgar
  function coinCall() { if (!ok()) return; const t = ctx.currentTime + 0.005; click(); tone(t + 0.03, 3300, 3900, 0.35, 0.2, "sine", 0.5); tone(t + 0.03, 5100, 5100, 0.2, 0.08, "sine", 0.4); }
  // Moneda girando: tintineos metálicos que van de rápidos a lentos, con un zumbido de aire
  function coinSpin(dur = 1.65) {
    if (!ok()) return; const t = ctx.currentTime + 0.02; whoosh(t, dur, 1800, 700, 0.18);
    let at = 0, gap = 0.045, k = 0;
    while (at < dur - 0.1) { const v = 0.3 * (1 - at / dur * 0.5), f = k % 2 ? 2750 : 3050; tone(t + at, f, f, 0.1, v, "sine", 0.35); tone(t + at, f * 1.51, f * 1.51, 0.06, v * 0.4, "sine"); at += gap; gap *= 1.085; k++; }
  }
  // Moneda que se asienta: rebotes cada vez más cortos y un golpecito final
  function coinLand() {
    if (!ok()) return; const t = ctx.currentTime + 0.01; let at = 0, gap = 0.16, v = 0.5;
    for (let i = 0; i < 6; i++) { tone(t + at, 2500 - i * 150, 2500 - i * 150, 0.12, v, "sine", 0.4); tone(t + at, 3800 - i * 200, 3800 - i * 200, 0.07, v * 0.4, "sine"); hit(t + at, 4000, 1.5, 0.03, v * 0.5, "highpass"); at += gap; gap *= 0.62; v *= 0.7; }
    tone(t + at + 0.02, 110, 70, 0.2, 0.35, "sine");
  }
  // Quedarme con el último ban: acorde ascendente con fuerza
  function take() { if (!ok()) return; const t = ctx.currentTime + 0.01; boom(t, 0.5, 100, 40, 0.6); [392, 494, 587, 784].forEach((f, i) => { tone(t + 0.07 * i, f, f, 0.5, 0.18, "triangle", 0.4); tone(t + 0.07 * i, f * 2, f * 2, 0.3, 0.06, "sine"); }); }
  // Ceder la ventaja: gesto de pasar, barrido descendente
  function give() { if (!ok()) return; const t = ctx.currentTime + 0.01; click(); whoosh(t, 0.35, 2400, 500, 0.3); tone(t + 0.05, 520, 330, 0.35, 0.18, "triangle", 0.4); }
  // Votar al ganador de la partida: sello firme
  function vote() { if (!ok()) return; const t = ctx.currentTime + 0.01; boom(t, 0.55, 140, 45, 0.5); hit(t, 1800, 1, 0.08, 0.5, "bandpass", 0.3); tone(t + 0.04, 660, 990, 0.3, 0.2, "triangle", 0.4); tone(t + 0.12, 990, 1320, 0.4, 0.16, "triangle", 0.5); }

  // Sonido en todos los toques: cada botón tiene el suyo o, si no, el clic general
  const MAP = [["[data-call]", coinCall], ["#btn-take-advantage", take], ["#btn-give-advantage", give], ["[data-vote]", vote], ["#btn-confirm-ban", null], [".axie-slot", null], ["#btn-start-games, #btn-summary-play, #btn-close-summary, #btn-close-match", open], ["input,textarea,select", null]];
  document.addEventListener("click", (e) => {
    if (window.SFX_NOCLICK) return;
    const el = e.target.closest("button, a[href], .menu-card, summary, label.chk, [role=button], .axie-slot"); if (!el || el.disabled || el.dataset.nosfx != null) return;
    for (const [sel, fn] of MAP) if (el.matches(sel)) { if (fn) fn(); return; }
    click();
  }, true);

  // ---- Logros y Sala de la Fama ----
  const NOTE = (m) => 440 * Math.pow(2, (m - 69) / 12);
  // Fanfarria de logro: más larga y rica cuanto más rara es la insignia
  function achievement(r = "common") {
    if (!ok()) return; const t = ctx.currentTime + 0.01, lv = { common: 1, rare: 2, epic: 3, legendary: 4, mythic: 5 }[r] || 1;
    const arp = [72, 76, 79, 84, 88, 91].slice(0, 3 + Math.min(3, lv - 1));
    arp.forEach((m, i) => { tone(t + i * 0.085, NOTE(m), NOTE(m), 0.5, 0.2, "triangle", 0.45); tone(t + i * 0.085, NOTE(m + 12), NOTE(m + 12), 0.35, 0.07, "sine", 0.4); });
    const end = t + arp.length * 0.085;
    [60, 64, 67].forEach((m) => tone(end, NOTE(m), NOTE(m), 0.9 + lv * 0.15, 0.13, "sawtooth", 0.4)); // acorde final
    [72, 76, 79, 84].forEach((m) => tone(end, NOTE(m), NOTE(m), 1.0 + lv * 0.15, 0.1, "triangle", 0.5));
    hit(t, 7000, 1, 0.5 + lv * 0.1, 0.25, "highpass", 0.5, 0.15); // destello
    if (lv >= 3) boom(end, 0.6 + lv * 0.08, 90, 34, 1.0);
    if (lv >= 4) { [86, 91, 95].forEach((m, i) => tone(end + 0.12 + i * 0.08, NOTE(m), NOTE(m), 0.9, 0.09, "sine", 0.6)); hit(end, 3000, 1.2, 0.5, 0.18, "bandpass", 0.5, 0.2); }
    if (lv >= 5) { whoosh(t, 0.9, 400, 5200, 0.35); boom(end + 0.25, 1.0, 70, 26, 1.4); [60, 67, 72, 79].forEach((m) => tone(end + 0.25, NOTE(m - 12), NOTE(m - 12), 1.8, 0.1, "sawtooth", 0.5)); }
  }
  // Pequeño destello al pasar el cursor por una insignia
  let lastHover = 0;
  function hover() { const n = performance.now(); if (n - lastHover < 90 || !ok()) return; lastHover = n; const t = ctx.currentTime + 0.005; tone(t, 1800, 2400, 0.09, 0.09, "sine", 0.3); tone(t + 0.04, 2700, 2700, 0.08, 0.05, "sine"); }
  // Entrada del podio: tres golpes ascendentes y un destello
  function podium() { if (!ok()) return; const t = ctx.currentTime + 0.05; boom(t, 0.5, 100, 40, 0.6); boom(t + 0.35, 0.65, 115, 40, 0.7); boom(t + 0.7, 0.9, 130, 34, 1.2); [72, 76, 79, 84].forEach((m, i) => tone(t + 0.7 + i * 0.06, NOTE(m), NOTE(m), 0.9, 0.12, "triangle", 0.5)); }
  document.addEventListener("pointerdown", ok, { once: true, capture: true });
  window.SFX = { select, confirm, lock, lockMine, click, open, coinCall, coinSpin, coinLand, take, give, vote, achievement, hover, podium };
})();
