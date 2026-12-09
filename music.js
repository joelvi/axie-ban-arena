// Música ambiental original (sintetizada con Web Audio, sin archivos): ambiente épico de sala de espera / selección de campeón.
(() => {
  let ctx, master, on = false, timer, step = 0, nextT = 0;
  const KEY = "axieMusic", get = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  const set = (v) => { try { localStorage.setItem(KEY, v); } catch (e) {} };
  const TRACKS = [
    { id: "war", name: "Tambores de guerra (sintetizada, grave y lenta)", bpm: 54, lpf: 600, low: true, war: true },
    { id: "mp3", name: "Tema de campeones (musica.mp3)", src: "musica.mp3" },
    { id: "slow", name: "Grave y lenta, tambor simple (sintetizada)", bpm: 54, lpf: 600, low: true },
    { id: "deep", name: "Grave, tambor simple (sintetizada)", bpm: 72, lpf: 900, low: true },
    { id: "bright", name: "Versión original, más aguda (sintetizada)", bpm: 72, lpf: 2400 }
  ];
  let cur = TRACKS[0], remote = null, audio, fade;
  var local = null;
  const find = (id) => TRACKS.find((x) => x.id === id);
  let custom = null; // { name, src } elegida por el visitante (archivo de su equipo o enlace)
  const PK = "axieTrack";
  try { const sv = localStorage.getItem(PK); if (sv && sv.startsWith("url:")) { custom = { id: "custom", name: "Mi enlace", src: sv.slice(4) }; local = "custom"; } else if (sv && TRACKS.some((x) => x.id === sv)) local = sv; } catch (e) {}
  const pick = () => (local === "custom" && custom) || find(local) || find(remote) || TRACKS[0];
  let B = 60 / 54;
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
  function bar(i, t) { // un compás = 4 tiempos
    const P = cur, lo = P.low ? 0 : 12, c = Math.floor(i / 2) % 4, ch = CH[c];
    if (i % 2 === 0) { // pad largo (acorde) + bajo
      ch.forEach((n) => { tone(t, hz(n - 12 + lo), B * 8.5, "sawtooth", 0.02, B * 2.2); tone(t, hz(n - 24 + lo), B * 8.5, "triangle", P.low ? 0.05 : 0.03, B * 2.0); });
      tone(t, hz(BASS[c] - 12 + lo), B * 8, "sine", P.low ? 0.22 : 0.09, 0.6);
      if (P.low) { tone(t, hz(BASS[c] - 24), B * 8, "sine", 0.16, 0.8); tone(t, hz(BASS[c]), B * 8, "triangle", 0.07, 0.6); }
    }
    const pat = [0, 1, 2, 1, 2, 1, 0, 1];
    for (let s = 0; s < 8; s++) tone(t + s * B / 2, hz(ch[pat[s]] + (P.low ? 0 : 24)), B * 1.4, "sine", P.war ? 0.02 : P.low ? 0.045 : 0.03, 0.01);
    if (i % 2 === 0) { const m = P.low ? [ch[2] - 12, ch[1] - 12, ch[2] - 5, ch[0]][Math.floor(i / 2) % 4] : [ch[2] + 12, ch[1] + 12, ch[2] + 19, ch[0] + 24][Math.floor(i / 2) % 4]; const d = 2 * (c % 2 ? -1 : 2); tone(t + B, hz(m), B * 3.5, "triangle", P.low ? 0.07 : 0.045, 0.15); tone(t + B * 4, hz(m + d), B * 3, "triangle", P.low ? 0.05 : 0.035, 0.15); }
    if (P.war) {
      drum(t, 0.8); drum(t + B * 2, 0.55);
      tom(t + B * 1.5, 0.3); tom(t + B * 3, 0.35); tom(t + B * 3.5, 0.4);
      if (i % 4 === 3) { for (let k = 0; k < 6; k++) tom(t + B * (2.5 + k * 0.25), 0.2 + k * 0.06); drum(t + B * 4 - 0.01, 0.9, 80, 32, 1.4); }
    } else { const v = P.low ? 1.7 : 1; drum(t, 0.35 * v, 110, 42, 0.7); drum(t + B * 2, 0.2 * v, 110, 42, 0.7); if (i % 4 === 3) { drum(t + B * 3, 0.25 * v, 110, 42, 0.7); drum(t + B * 3.5, 0.25 * v, 110, 42, 0.7); } }
  }
  function sched() { while (nextT < ctx.currentTime + 2) { bar(step, nextT); step++; nextT += B * 4; } }

  function ensureCtx() {
    if (ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
    ctx = new AC(); master = ctx.createGain(); master.gain.value = 0;
    lp = ctx.createBiquadFilter(); lp.type = "lowpass";
    dl = ctx.createDelay(1); const fb = ctx.createGain(); fb.gain.value = 0.35;
    master.connect(lp); lp.connect(ctx.destination); lp.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(ctx.destination);
    return true;
  }
  let lp, dl;
  function play() { // arranca la pista elegida
    cur = pick();
    if (cur.src) {
      if (!audio) { audio = new Audio(); audio.loop = true; }
      if (audio.dataset.s !== cur.src) { audio.src = cur.src; audio.dataset.s = cur.src; }
      audio.volume = 0; audio.play().catch(() => {}); clearInterval(fade);
      fade = setInterval(() => { audio.volume = Math.min(0.8, audio.volume + 0.04); if (audio.volume >= 0.8) clearInterval(fade); }, 100);
      return;
    }
    if (!ensureCtx()) return;
    B = 60 / cur.bpm; lp.frequency.value = cur.lpf; dl.delayTime.value = B * 0.75;
    ctx.resume(); master.gain.cancelScheduledValues(ctx.currentTime); master.gain.linearRampToValueAtTime(0.7, ctx.currentTime + 2.5);
    step = 0; nextT = ctx.currentTime + 0.1; sched(); timer = setInterval(sched, 500);
  }
  function halt(quick) { // detiene lo que esté sonando
    clearInterval(timer); clearInterval(fade);
    if (audio && !audio.paused) { const a = audio; fade = setInterval(() => { a.volume = Math.max(0, a.volume - 0.1); if (a.volume <= 0) { clearInterval(fade); a.pause(); } }, 60); }
    if (ctx && master) { master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setValueAtTime(master.gain.value, ctx.currentTime); master.gain.linearRampToValueAtTime(0, ctx.currentTime + (quick ? 0.3 : 0.6)); setTimeout(() => { if (!on) ctx.suspend(); }, 800); }
  }
  function start() { if (on) return; on = true; set("on"); play(); paint(); }
  function stop() { if (!on) return; on = false; set("off"); halt(); paint(); }
  // Cambia de pista sin cortar de golpe (si está sonando)
  function change() { if (!on) return; halt(true); setTimeout(() => { if (on) play(); }, 700); }
  function setRemote(id) { if (find(id) && id !== remote) { const before = pick().id; remote = id; if (!local && pick().id !== before) change(); } }
  function mine(id, c) { // elección personal del visitante (se recuerda en este navegador)
    local = id || null; custom = c || null;
    try { id === "custom" && c && !c.blob ? localStorage.setItem(PK, "url:" + c.src) : id && id !== "custom" ? localStorage.setItem(PK, id) : localStorage.removeItem(PK); } catch (e) {}
    if (!on) { on = true; set("on"); paint(); play(); } else change();
  }
  // La música solo suena dentro de la sala de baneos (la llama la arena); en el resto de la página queda en silencio
  let inRoom = false, armed = false;
  function room(flag) {
    if (flag === inRoom) return; inRoom = flag;
    if (flag) {
      if (get() === "off" || on) return;
      on = true; paint(); play();
      // si el navegador bloquea el audio hasta que haya un toque, lo reintenta con el primero
      if (!armed) { armed = true; document.addEventListener("pointerdown", function f() { document.removeEventListener("pointerdown", f, true); armed = false; if (on && ctx && ctx.state === "suspended") ctx.resume(); if (on && audio && audio.paused && cur.src) audio.play().catch(() => {}); }, true); }
    } else if (on) { on = false; halt(); paint(); }
  }
  function preview(id) { local = id || null; if (id && !on) { on = true; set("on"); paint(); play(); } else change(); }
  function paint() { document.querySelectorAll("[data-music]").forEach((b) => { b.textContent = on ? "🔊" : "🔇"; b.title = on ? "Silenciar música" : "Activar música"; b.setAttribute("aria-pressed", on); }); }
  let watched = false;
  function watch() { // pista oficial elegida por el administrador supremo
    if (watched || !window.authReady || typeof firebase === "undefined") return;
    watched = true;
    window.authReady.then(() => firebase.database().ref("config/music").on("value", (s) => setRemote(s.val()), () => {})).catch(() => {});
  }
  function picker() {
    const esc = (x) => String(x).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
    const sel = (local === "custom" && custom) ? "custom" : (local || "");
    const rows = '<label class="chk"><input type="radio" name="mtk" value=""' + (sel ? "" : " checked") + '> Predeterminada del torneo</label>' + TRACKS.map((t) => '<label class="chk"><input type="radio" name="mtk" value="' + t.id + '"' + (sel === t.id ? " checked" : "") + '> ' + esc(t.name) + '</label>').join("");
    const body = '<div class="mbox-form" id="mtk-box"><label>Elige la música que quieres oír (solo para ti)</label>' + rows + '<label>O usa tu propia música</label><input type="file" id="mtk-file" accept="audio/*" class="text-input"><input type="url" id="mtk-url" class="text-input" placeholder="…o pega el enlace directo a un .mp3" value="' + esc(custom && custom.src && !custom.blob ? custom.src : "") + '"><span class="hint">Tu archivo no se sube a ningún lado: solo suena en tu dispositivo. Si lo pones, se queda mientras no cierres la página.</span><div class="err" id="mtk-err"></div></div>';
    window.modalBox({ icon: "🎼", title: "Música", html: true, body, buttons: [
      { label: "Cerrar", kind: "dark", value: false },
      { label: "Aplicar", kind: "gold", keep: true, onClick: (el, done) => {
        const f = document.getElementById("mtk-file").files[0], u = document.getElementById("mtk-url").value.trim(), r = document.querySelector('input[name="mtk"]:checked');
        if (f) mine("custom", { id: "custom", name: f.name, src: URL.createObjectURL(f), blob: true });
        else if (u && /^https?:\/\//i.test(u)) mine("custom", { id: "custom", name: "Mi enlace", src: u });
        else if (u) { document.getElementById("mtk-err").textContent = "El enlace debe empezar por https://"; return; }
        else mine(r && r.value ? r.value : null, null);
        done(true);
      } }
    ] });
  }
  function init() {
    document.querySelectorAll("[data-theme-toggle]").forEach((tb) => {
      const b = document.createElement("button"); b.type = "button"; b.className = tb.className; b.setAttribute("data-music", ""); b.setAttribute("aria-label", "Música");
      const pk = document.createElement("button"); pk.type = "button"; pk.className = tb.className; pk.setAttribute("data-musicpick", ""); pk.setAttribute("aria-label", "Elegir música"); pk.title = "Elegir música"; pk.textContent = "🎼";
      tb.parentNode.insertBefore(b, tb); tb.parentNode.insertBefore(pk, tb);
    });
    paint(); watch(); setTimeout(watch, 1500);
    document.addEventListener("click", (e) => { if (e.target.closest("[data-musicpick]")) { picker(); return; } const b = e.target.closest("[data-music]"); if (b) { on ? stop() : start(); } });
    document.addEventListener("visibilitychange", () => { if (!on) return; if (cur.src) { document.hidden ? audio.pause() : audio.play().catch(() => {}); } else if (ctx) { document.hidden ? ctx.suspend() : ctx.resume(); } });
  }
  window.Music = { start, stop, room, preview, mine, picker, tracks: TRACKS, isOn: () => on, current: () => pick().id };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", init) : init();
})();
