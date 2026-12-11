// Celebración del final del torneo: trofeo, confeti, fuegos artificiales y fanfarria.
// Fiesta.watch(db, tid, () => miPuesto) escucha el torneo y, cuando se proclama al campeón EN VIVO,
// muestra la pantalla a todos: campeón (felicitación), subcampeón (ánimo) y el resto (anuncio).
window.Fiesta = (() => {
  let ctx, shown = {}, cur = null;
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const NOTE = (m) => 440 * Math.pow(2, (m - 69) / 12);

  // ---------- Sonido (sintetizado) ----------
  const audio = () => { try { if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; ctx = new AC(); } if (ctx.state === "suspended") ctx.resume(); return ctx; } catch (e) { return null; } };
  function tone(t, f, dur, vol, type = "triangle") {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + dur + 0.05);
  }
  function pop(t, vol = 0.35) { // estallido de fuego artificial: golpe grave + chisporroteo
    const n = ctx.sampleRate * 0.5, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; f.type = "lowpass"; f.frequency.setValueAtTime(1800, t); f.frequency.exponentialRampToValueAtTime(200, t + 0.45);
    g.gain.value = vol; s.connect(f); f.connect(g); g.connect(ctx.destination); s.start(t);
    const o = ctx.createOscillator(), og = ctx.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.3); og.gain.setValueAtTime(vol * 1.2, t); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.35); o.connect(og); og.connect(ctx.destination); o.start(t); o.stop(t + 0.4);
  }
  function applause(t, dur, vol) { // aplauso: ráfagas de ruido
    for (let i = 0; i < dur * 22; i++) { const at = t + Math.random() * dur, n = ctx.sampleRate * 0.04, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (let k = 0; k < n; k++) d[k] = (Math.random() * 2 - 1) * (1 - k / n);
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; f.type = "bandpass"; f.frequency.value = 1500 + Math.random() * 2500; g.gain.value = vol * (0.4 + Math.random() * 0.6); s.connect(f); f.connect(g); g.connect(ctx.destination); s.start(at); }
  }
  function fanfare() { // victoria: toque de trompetas + melodía triunfal
    if (!audio()) return; const t = ctx.currentTime + 0.05;
    [[72, 0], [72, 0.16], [72, 0.32], [76, 0.48], [72, 0.8], [76, 0.98], [79, 1.18]].forEach(([m, d], i) => { tone(t + d, NOTE(m), i === 3 || i === 6 ? 0.5 : 0.22, 0.2, "sawtooth"); tone(t + d, NOTE(m - 12), 0.3, 0.1, "square"); });
    [[60, 1.8], [64, 1.8], [67, 1.8], [72, 1.8]].forEach(([m, d]) => tone(t + d, NOTE(m), 1.6, 0.14, "sawtooth"));
    const mel = [79, 79, 81, 79, 84, 83, 79, 79, 81, 79, 86, 84]; mel.forEach((m, i) => tone(t + 3.6 + i * 0.28, NOTE(m), 0.3, 0.13, "triangle"));
    [60, 64, 67, 72, 76, 79].forEach((m) => tone(t + 7, NOTE(m), 2.4, 0.11, "triangle"));
    applause(t + 1.8, 7, 0.05);
    for (let i = 0; i < 12; i++) pop(t + 1.9 + i * 0.55 + Math.random() * 0.25, 0.28);
  }
  function ovation() { // subcampeón: melodía cálida y aplausos
    if (!audio()) return; const t = ctx.currentTime + 0.05;
    [67, 71, 74, 79].forEach((m, i) => { tone(t + i * 0.22, NOTE(m), 0.7, 0.14, "triangle"); tone(t + i * 0.22, NOTE(m - 12), 0.7, 0.07, "sine"); });
    [67, 71, 74, 79, 83].forEach((m) => tone(t + 1.2, NOTE(m), 1.8, 0.09, "triangle"));
    applause(t + 0.8, 4.5, 0.045);
  }
  function crowd() { // espectadores: aplausos y un par de fuegos
    if (!audio()) return; const t = ctx.currentTime + 0.05;
    [72, 76, 79, 84].forEach((m, i) => tone(t + i * 0.12, NOTE(m), 0.7, 0.13, "triangle"));
    applause(t + 0.4, 5, 0.05); for (let i = 0; i < 5; i++) pop(t + 0.8 + i * 0.7, 0.22);
  }

  // ---------- Animación (canvas) ----------
  function stage(cv, kind) {
    const g = cv.getContext("2d"); let W = 0, H = 0, run = true, last = performance.now(), bits = [], sparks = [], nextFw = 0, nextConf = 0;
    const fit = () => { const r = devicePixelRatio || 1; W = cv.width = innerWidth * r; H = cv.height = innerHeight * r; g.setTransform(1, 0, 0, 1, 0, 0); cv._r = r; };
    fit(); addEventListener("resize", fit);
    const pal = ["#f2c14e", "#ef4444", "#34d399", "#60a5fa", "#a78bfa", "#fb923c", "#f472b6", "#ffffff"], pick = () => pal[Math.floor(Math.random() * pal.length)];
    function confetti(n) { const r = cv._r; for (let i = 0; i < n; i++) bits.push({ x: Math.random() * W, y: -20 * r, vx: (Math.random() - 0.5) * 120 * r, vy: (80 + Math.random() * 200) * r, w: (6 + Math.random() * 8) * r, h: (4 + Math.random() * 7) * r, a: Math.random() * 6, va: (Math.random() - 0.5) * 10, c: kind === "second" ? ["#f2c14e", "#fff7d6", "#60a5fa"][i % 3] : pick() }); }
    function burst() { const r = cv._r, x = (0.12 + Math.random() * 0.76) * W, y = (0.12 + Math.random() * 0.4) * H, c = pick(), n = 70; for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + Math.random() * 0.2, v = (80 + Math.random() * 230) * r; sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, c: Math.random() < 0.3 ? "#fff" : c }); } }
    function frame(now) {
      if (!run) return; const dt = Math.min(0.05, (now - last) / 1000); last = now; const r = cv._r;
      g.globalCompositeOperation = "destination-out"; g.fillStyle = "rgba(0,0,0,.4)"; g.fillRect(0, 0, W, H); g.globalCompositeOperation = "lighter";
      if (kind === "champ" || kind === "crowd") { nextFw -= dt; if (nextFw <= 0) { burst(); nextFw = (kind === "champ" ? 0.45 : 0.9) + Math.random() * 0.5; } }
      nextConf -= dt; if (nextConf <= 0) { confetti(kind === "champ" ? 6 : 3); nextConf = 0.08; }
      sparks = sparks.filter((s) => s.life > 0); sparks.forEach((s) => { s.vy += 160 * r * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vx *= 0.985; s.life -= dt * 0.7; g.globalAlpha = Math.max(0, s.life); g.fillStyle = s.c; g.beginPath(); g.arc(s.x, s.y, 2.4 * r, 0, 6.283); g.fill(); });
      g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
      bits = bits.filter((b) => b.y < H + 30); bits.forEach((b) => { b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt; g.save(); g.translate(b.x, b.y); g.rotate(b.a); g.scale(1, Math.cos(b.a * 2)); g.fillStyle = b.c; g.fillRect(-b.w / 2, -b.h / 2, b.w, b.h); g.restore(); });
      requestAnimationFrame(frame);
    }
    if (kind === "champ") { confetti(160); for (let i = 0; i < 4; i++) setTimeout(() => run && burst(), i * 250); } else confetti(70);
    requestAnimationFrame(frame);
    return () => { run = false; removeEventListener("resize", fit); };
  }

  // ---------- Pantalla ----------
  const css = `
#fiesta{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px;background:radial-gradient(ellipse at 50% 40%,rgba(30,22,6,.9),rgba(5,8,16,.96));animation:fiIn .5s ease both;font-family:Inter,system-ui,sans-serif}
#fiesta canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
#fiesta .fi-card{position:relative;max-width:560px;width:100%;text-align:center;color:#e8edf7;padding:30px 22px 26px;border-radius:22px;border:1px solid rgba(242,193,78,.45);background:rgba(18,26,43,.82);box-shadow:0 0 70px rgba(242,193,78,.28);animation:fiPop .7s cubic-bezier(.2,1.4,.4,1) both;max-height:96vh;overflow:auto}
#fiesta .fi-trophy{font-size:clamp(84px,22vw,132px);line-height:1;display:block;animation:fiTrophy 2.4s ease-in-out infinite;filter:drop-shadow(0 0 26px rgba(242,193,78,.8))}
#fiesta .fi-kick{font-family:Montserrat,sans-serif;font-weight:800;letter-spacing:.14em;font-size:.82rem;color:#f2c14e;text-transform:uppercase;margin:6px 0 4px}
#fiesta h2{font-family:Montserrat,sans-serif;font-weight:900;font-size:clamp(1.55rem,6vw,2.4rem);line-height:1.12;margin:4px 0 8px;background:linear-gradient(90deg,#fff3c4,#f2c14e,#fff3c4);background-size:200%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:fiShine 3s linear infinite}
#fiesta .fi-name{font-family:Montserrat,sans-serif;font-weight:800;font-size:clamp(1.2rem,5vw,1.7rem);color:#fff;margin:2px 0 10px;word-break:break-word}
#fiesta p{margin:0 0 6px;color:#c6d0e4;font-size:1rem;line-height:1.5}
#fiesta .fi-sub{display:inline-block;margin:8px 0 2px;padding:6px 14px;border-radius:999px;background:rgba(242,193,78,.12);border:1px solid rgba(242,193,78,.35);color:#f2c14e;font-weight:700;font-size:.9rem}
#fiesta .fi-btn{margin-top:18px;background:#f2c14e;color:#0b0f1a;border:0;border-radius:12px;padding:12px 28px;font-weight:800;font-size:1rem;cursor:pointer;font-family:inherit}
#fiesta .fi-btn:hover{filter:brightness(1.08)}
#fiesta.second .fi-card{border-color:rgba(160,180,220,.5);box-shadow:0 0 60px rgba(120,160,255,.22)}
#fiesta.second .fi-kick{color:#9fb7ff}
#fiesta.second h2{background:linear-gradient(90deg,#e8edf7,#9fb7ff,#e8edf7);background-size:200%;-webkit-background-clip:text;background-clip:text}
@keyframes fiIn{from{opacity:0}to{opacity:1}}
@keyframes fiPop{from{opacity:0;transform:scale(.6) translateY(30px)}to{opacity:1;transform:none}}
@keyframes fiTrophy{0%,100%{transform:translateY(0) rotate(-3deg) scale(1)}50%{transform:translateY(-10px) rotate(3deg) scale(1.06)}}
@keyframes fiShine{to{background-position:200% 0}}
@media (prefers-reduced-motion:reduce){#fiesta .fi-trophy,#fiesta h2{animation:none}}`;
  function close() { if (!cur) return; cur.stop(); cur.el.remove(); cur = null; }
  // info: { champ: nombre, second: nombre, role: "champ" | "second" | "crowd", duo: bool }
  function show(info) {
    close(); if (!document.getElementById("fiesta-css")) { const s = document.createElement("style"); s.id = "fiesta-css"; s.textContent = css; document.head.appendChild(s); }
    const r = info.role, plural = info.duo, el = document.createElement("div"); el.id = "fiesta"; el.className = r === "second" ? "second" : "";
    el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true");
    let body;
    if (r === "champ") body = `<span class="fi-trophy">🏆</span><div class="fi-kick">🎉 Gran Final ganada 🎉</div><h2>${plural ? "¡FELICIDADES, SON LOS CAMPEONES!" : "¡FELICIDADES, ERES EL CAMPEÓN!"}</h2><div class="fi-name">${esc(info.champ)}</div><p>${plural ? "Ganaron el torneo. Su nombre quedará en la historia del Salón de la Fama." : "Ganaste el torneo. Tu nombre quedará en la historia del Salón de la Fama."} ¡Disfruta el momento! 👑</p>${info.second ? `<span class="fi-sub">Derrotaste a ${esc(info.second)} en la final</span>` : ""}`;
    else if (r === "second") body = `<span class="fi-trophy">🥈</span><div class="fi-kick">Subcampeón</div><h2>${plural ? "¡ENHORABUENA, LLEGARON A LA FINAL!" : "¡ENHORABUENA, LLEGASTE A LA FINAL!"}</h2><div class="fi-name">${esc(info.second)}</div><p>${plural ? "Pelearon hasta el último baneo y eso no lo logra cualquiera." : "Peleaste hasta el último baneo y eso no lo logra cualquiera."} <b>¡La próxima es la vencida!</b> 💪🔥</p>${info.champ ? `<span class="fi-sub">🏆 Campeón: ${esc(info.champ)}</span>` : ""}`;
    else body = `<span class="fi-trophy">🏆</span><div class="fi-kick">Torneo finalizado</div><h2>¡${esc(info.champ)} ${plural ? "SON LOS CAMPEONES" : "ES EL CAMPEÓN"}!</h2>${info.second ? `<p>Gran final contra <b>${esc(info.second)}</b>. ¡Un aplauso para los dos!</p>` : ""}<p>Gracias por acompañarnos en vivo 👏</p>`;
    el.innerHTML = `<canvas></canvas><div class="fi-card">${body}<br><button type="button" class="fi-btn">${r === "champ" ? "¡Gracias! Continuar" : "Continuar"}</button></div>`;
    document.body.appendChild(el);
    const stop = stage(el.querySelector("canvas"), r); cur = { el, stop };
    el.querySelector(".fi-btn").addEventListener("click", close);
    document.addEventListener("keydown", function k(e) { if (e.key === "Escape") { close(); document.removeEventListener("keydown", k); } });
    (r === "champ" ? fanfare : r === "second" ? ovation : crowd)();
  }

  // Escucha el torneo. Celebra cuando el cierre ocurre en vivo y, si llegas tarde (por ejemplo, al volver de la sala de
  // baneos), también al campeón y al subcampeón durante los 20 minutos siguientes, una sola vez.
  const seenKey = (tid, me) => "axieFiesta_" + tid + "_" + me;
  const getSeen = (k) => { try { return localStorage.getItem(k) === "1"; } catch (e) { return false; } };
  const setSeen = (k) => { try { localStorage.setItem(k, "1"); } catch (e) { /* sigue */ } };
  async function celebrate(db, tid, m, mySlot, late) {
    const [gf, pl] = await Promise.all([db.ref(`tourn/${tid}/bracket/GF`).once("value"), db.ref(`tourn/${tid}/players`).once("value")]);
    const g = gf.val() || {}, ps = pl.val() || {}, champ = m.champion, sec = g.a === champ ? g.b : g.a, nm = (k) => (ps[k] || {}).name || (k ? "Jugador " + k : "");
    const me = +(typeof mySlot === "function" ? mySlot() : mySlot) || 0, role = me && me === champ ? "champ" : me && me === sec ? "second" : "crowd";
    if (late && (role === "crowd" || !me || (g.at && Date.now() - g.at > 20 * 60 * 1000) || !g.at)) return false;
    const key = seenKey(tid, me || 0); if (late && getSeen(key)) return false;
    if (me) setSeen(key);
    show({ role, champ: m.championName || nm(champ), second: nm(sec), duo: m.mode === "duo" || / & /.test(nm(champ)) });
    return true;
  }
  function watch(db, tid, mySlot) {
    if (!db || !tid || shown["w" + tid]) return; shown["w" + tid] = 1; let prev, ready = false;
    db.ref("tlist/" + tid).on("value", async (s) => {
      const m = s.val() || {}, st = m.status;
      if (!ready) {
        prev = st; ready = true;
        if (st === "final" && m.champion) { // abierto ya terminado: ¿acabas de jugar la final? (el puesto tarda un instante en conocerse)
          const tryLate = async () => { if (shown[tid]) return; try { if (await celebrate(db, tid, m, mySlot, true)) shown[tid] = 1; } catch (e) { /* sin permiso */ } };
          [800, 2500, 6000].forEach((ms) => setTimeout(tryLate, ms));
        }
        return;
      }
      const was = prev; prev = st;
      if (st !== "final" || was === "final" || shown[tid] || !m.champion) return; shown[tid] = 1;
      try { await celebrate(db, tid, m, mySlot, false); } catch (e) { /* sin permiso o sin red: sin fiesta */ }
    });
  }
  return { watch, show, close };
})();
