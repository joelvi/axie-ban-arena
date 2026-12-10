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
  const find = (id) => TRACKS.find((x) => x.id === id);
  try { localStorage.removeItem("axieTrack"); } catch (e) {}
  let menuR = null, inRoom = false, local = null; // remote = pista de la sala de baneos; menuR = pista general (menú y torneos)
  const pick = () => (local ? find(local) : inRoom ? find(remote) || TRACKS[0] : find(menuR)) || null;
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
    ctx = new AC();
    lp = ctx.createBiquadFilter(); lp.type = "lowpass";
    dl = ctx.createDelay(1); const fb = ctx.createGain(); fb.gain.value = 0.35;
    lp.connect(ctx.destination); lp.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(ctx.destination);
    return true;
  }
  let lp, dl, swapT;
  function newMaster() { master = ctx.createGain(); master.gain.value = 0; master.connect(lp); } // cada reproducción usa su propio volumen: lo viejo se apaga sin mezclarse con lo nuevo
  // Recuerda en qué punto iba la canción para retomarla al volver a entrar o cambiar de página
  const SK = "axiePos";
  function save() { try { if (on && cur) localStorage.setItem(SK, JSON.stringify({ id: cur.id, pos: cur.src ? (audio ? audio.currentTime : 0) : step, ts: Date.now() })); } catch (e) {} }
  function saved(id) { try { const s = JSON.parse(localStorage.getItem(SK) || "null"); return s && s.id === id && Date.now() - s.ts < 600000 ? s.pos : 0; } catch (e) { return 0; } }
  function play() { // arranca la pista elegida
    haltTok++;
    cur = pick() || TRACKS[0];
    const resume = saved(cur.id);
    if (cur.src) {
      if (!audio) { audio = new Audio(); audio.loop = true; }
      if (audio.dataset.s !== cur.src) { audio.src = cur.src; audio.dataset.s = cur.src; }
      if (resume > 1) { const seek = () => { try { audio.currentTime = resume; } catch (e) {} }; audio.readyState > 0 ? seek() : audio.addEventListener("loadedmetadata", seek, { once: true }); }
      audio.volume = 0; audio.play().catch(() => {}); clearInterval(fade);
      fade = setInterval(() => { audio.volume = Math.min(0.8, audio.volume + 0.04); if (audio.volume >= 0.8) clearInterval(fade); }, 100);
      return;
    }
    if (!ensureCtx()) return;
    clearInterval(timer); newMaster();
    B = 60 / cur.bpm; lp.frequency.value = cur.lpf; dl.delayTime.value = B * 0.75;
    ctx.resume(); master.gain.cancelScheduledValues(ctx.currentTime); master.gain.linearRampToValueAtTime(0.7, ctx.currentTime + 2.5);
    step = Math.floor(resume) || 0; nextT = ctx.currentTime + 0.1; sched(); timer = setInterval(sched, 500);
  }
  let haltTok = 0;
  function halt(quick) { // detiene lo que esté sonando
    save();
    clearInterval(timer); clearInterval(fade);
    if (audio && !audio.paused) { // en iOS/móvil el volumen del <audio> no se puede cambiar: se pausa por tiempo, no por volumen
      const a = audio, tok = ++haltTok; fade = setInterval(() => { a.volume = Math.max(0, a.volume - 0.1); }, 60);
      setTimeout(() => { clearInterval(fade); if (tok === haltTok) a.pause(); }, quick ? 350 : 650);
    }
    if (ctx && master) { const mm = master; mm.gain.cancelScheduledValues(ctx.currentTime); mm.gain.setValueAtTime(mm.gain.value, ctx.currentTime); mm.gain.linearRampToValueAtTime(0, ctx.currentTime + (quick ? 0.3 : 0.6)); setTimeout(() => { try { mm.disconnect(); } catch (e) {} if (!on && ctx) ctx.suspend(); }, 2500); }
  }
  // Decide qué debe sonar según dónde esté el visitante (sala de baneos o resto del sitio)
  function sync(force) {
    clearTimeout(swapT);
    const t = pick(), should = !!t && (force || get() !== "off");
    if (should && !on) { on = true; play(); }
    else if (!should && on) { on = false; halt(); }
    else if (should && on && t.id !== cur.id) { halt(true); swapT = setTimeout(() => { if (on) play(); }, 700); }
    paint();
  }
  function start() { set("on"); sync(); }
  function stop() { set("off"); sync(); }
  function room(flag) { if (flag !== inRoom) { inRoom = flag; sync(); } }
  function preview(id) { local = id || null; sync(true); }
  function paint() { document.querySelectorAll("[data-music]").forEach((b) => { b.textContent = on ? "🔊" : "🔇"; b.title = on ? "Silenciar música" : "Activar música"; b.setAttribute("aria-pressed", on); }); }
  let watched = false, ownerSet = false;
  function watch() { // pistas elegidas por el administrador supremo
    if (watched || !window.authReady || typeof firebase === "undefined") return;
    watched = true;
    window.authReady.then(() => {
      const r = firebase.database().ref("config");
      r.child("music").on("value", (s) => { remote = find(s.val()) ? s.val() : null; sync(); }, () => {});
      r.child("musicMenu").on("value", (s) => { menuR = find(s.val()) ? s.val() : null; sync(); }, () => {});
    }).catch(() => {});
  }
  // Solo el administrador supremo: botón 🎼 para elegir las pistas oficiales desde cualquier página
  const OWNER = "qzZ5O79UU5eiNfvikWCs6HW0JFm2";
  function ownerPicker() {
    const radios = (name, cur0, none) => (none ? '<label class="chk"><input type="radio" name="' + name + '" value="none"' + (!cur0 ? " checked" : "") + '> Ninguna (silencio)</label>' : "") + TRACKS.map((t) => '<label class="chk"><input type="radio" name="' + name + '" value="' + t.id + '"' + (cur0 === t.id ? " checked" : "") + '> ' + t.name + '</label>').join("");
    const val = (n) => { const r = document.querySelector('input[name="' + n + '"]:checked'); return r ? r.value : null; };
    const pr = window.modalBox({ icon: "🎼", title: "Música del sitio", html: true,
      body: '<div class="mbox-form"><label>🎮 Sala de baneos (suena al entrar a baneos)</label>' + radios("mtb", remote || "war", false) + '<label>🏠 Música general (menú y torneos, desde el primer toque)</label>' + radios("mtm", menuR, true) + '<span class="hint">«Probar sala» y «Probar general» solo las oyes tú.</span><div class="err" id="mtk-err"></div></div>',
      buttons: [
        { label: "Cerrar", kind: "dark", value: false },
        { label: "▶ Probar sala", kind: "dark", keep: true, onClick: () => preview(val("mtb")) },
        { label: "▶ Probar general", kind: "dark", keep: true, onClick: () => { const v = val("mtm"); preview(v === "none" ? null : v); } },
        { label: "Guardar para todos", kind: "gold", keep: true, onClick: (el, done) => {
          const m = val("mtm"); preview(null);
          firebase.database().ref("config").update({ music: val("mtb"), musicMenu: m === "none" ? null : m }).then(() => done(true)).catch((er) => { document.getElementById("mtk-err").textContent = er.message; }); } }
      ] });
    pr.then(() => preview(null)); // al cerrar, termina la prueba: cada pista suena solo donde corresponde
  }
  function ownerBtn() {
    if (ownerSet || typeof firebase === "undefined" || !firebase.apps.length) return;
    ownerSet = true;
    firebase.auth().onAuthStateChanged((u) => {
      document.querySelectorAll("[data-musicpick]").forEach((x) => x.remove());
      if (!u || u.isAnonymous || u.uid !== OWNER) return;
      document.querySelectorAll("[data-music]").forEach((mb) => { const pk = document.createElement("button"); pk.type = "button"; pk.className = mb.className; pk.setAttribute("data-musicpick", ""); pk.title = "Elegir la música oficial"; pk.textContent = "🎼"; mb.parentNode.insertBefore(pk, mb); });
    });
  }
  function init() {
    document.querySelectorAll("[data-theme-toggle]").forEach((tb) => {
      const b = document.createElement("button"); b.type = "button"; b.className = tb.className; b.setAttribute("data-music", ""); b.setAttribute("aria-label", "Música");
      tb.parentNode.insertBefore(b, tb);
    });
    setInterval(save, 1000); addEventListener("pagehide", save);
    paint(); watch(); setTimeout(watch, 1500); ownerBtn(); setTimeout(ownerBtn, 1500);
    document.addEventListener("click", (e) => { if (e.target.closest("[data-musicpick]")) { ownerPicker(); return; } const b = e.target.closest("[data-music]"); if (b) { on ? stop() : start(); } });
    // Los navegadores exigen un toque antes de dejar sonar: con el primero se reintenta
    document.addEventListener("pointerdown", () => { if (!on) return; if (ctx && ctx.state === "suspended") ctx.resume(); if (audio && audio.paused && cur.src) audio.play().catch(() => {}); }, true);
    document.addEventListener("visibilitychange", () => { if (!on) return; if (cur.src) { document.hidden ? audio.pause() : audio.play().catch(() => {}); } else if (ctx) { document.hidden ? ctx.suspend() : ctx.resume(); } });
  }
  window.Music = { start, stop, room, preview, tracks: TRACKS, isOn: () => on, current: () => (pick() || {}).id };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", init) : init();
})();
