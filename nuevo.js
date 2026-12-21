// Avisos de novedades: una cajita cuadrada de esquinas suaves que señala lo nuevo y explica para qué sirve. Se muestra una sola vez por aviso.
// Para agregar un aviso nuevo: añade una línea a LISTA (id único, página, elemento que señala, título y texto).
(() => {
  const LISTA = [
    { id: "baul-home", pag: /index|\/$/, sel: "#home-baul", t: "🧰 Nuevo: Mi baúl de Axies", x: "Guarda tus Axies aquí una sola vez y úsalos en todos los torneos, sin buscar sus IDs de nuevo. Solo tú puedes verlos." },
    { id: "baul-menu", pag: /(torneo|hall)/, sel: "[data-perfil]", si: () => window.Perfil && Perfil.has && Perfil.has(), t: "🧰 Nuevo: tu baúl de Axies", x: "Entra a tu perfil y pulsa «Mi baúl de Axies». Guarda tus IDs una sola vez y úsalos en todos los torneos, sin buscarlos de nuevo." },
    { id: "foto-perfil2", pag: /(index|torneo|hall)|\/$/, sel: "[data-perfil]", si: () => window.Perfil && Perfil.has && Perfil.has(), t: "🖼️ Nuevo: foto de perfil", x: "Entra a tu perfil y pulsa «Poner foto de perfil». Elige un Axie y decide si se ve completo o en primer plano de la cara. Se verá en la Sala de la Fama." },
    { id: "baul-insc", pag: /torneo/, sel: "#baul:not(.hidden) summary", t: "🧰 Tu baúl está aquí", x: "Abre el baúl y toca un Axie para ponerlo en tu equipo. Puedes buscar por ID y quitar los que ya no uses." },
    { id: "asignar", pag: /torneo/, sel: "[data-assign-all]", t: "👥 Nuevo: asignar jugadores", x: "Elige jugadores ya registrados y se asignan solos a los puestos libres, sin pasar códigos. También puedes asignar uno por uno en cada puesto." },
    { id: "baneos-bracket", pag: /torneo/, sel: "[data-bans]", t: "🚫 Nuevo: baneos de cada serie", x: "Mira qué Axies se banearon en cada serie, la que está en juego o ya terminó." },
    { id: "mencion-chat", pag: /torneo/, sel: "#chat-in", t: "💬 Nuevo: menciones con @", x: "Escribe @ y el nombre de un jugador. Se resalta en el chat y a esa persona le llega un aviso de «mensaje mencionado»." },
    { id: "axie-supremo", pag: /torneo/, sel: ".grlock, [data-grant]", t: "🔒 Cambio de Axies con el bracket armado", x: "Una vez armado el bracket, solo el administrador supremo puede autorizar que un jugador cambie sus Axies. Antes del bracket, sigue como siempre." },
    { id: "cambio-axie", pag: /torneo/, sel: "#chg-hint:not(.hidden)", t: "🔓 Cambiar un Axie con permiso", x: "Con permiso puedes cambiar los Axies que necesites, en cualquier orden: quita y pon desde tu baúl y pulsa «Guardar cambio del Axie». Solo se guarda una vez." },
    { id: "supremo-axies", pag: /torneo/, sel: "[data-aedit]", t: "🛠️ Cambiar Axies como supremo", x: "Puedes cambiar tú mismo los Axies de un jugador (con el torneo ya liberado). Se anuncia a todos con tu motivo." },
    { id: "temporada-oscuro", pag: /./, sel: "[data-theme-toggle]", t: "🌙 Otoño y Navidad, claro u oscuro", x: "Con el tema de temporada puedes elegir la versión clara o la oscura (de noche) con este botón." },
    { id: "dueno-herr", pag: /torneo/, sel: "#owner-tools:not(.hidden) h3", t: "🛠️ Respaldo y revisión", x: "Descarga una copia de todos los datos y revisa que los torneos reales estén en orden. No cambian nada." },
    { id: "ver-combates", pag: /torneo/, sel: ".ac-link", t: "🎬 Ver combates", x: "Abre el perfil público del jugador en Axie Classic, donde salen sus últimas repeticiones. Se abre en otra pestaña." },
    { id: "records-hall", pag: /hall/, sel: "#h-rec:not(.hidden) .h-h3", t: "📌 Nuevo: récords", x: "Quién tiene más títulos, la mejor racha, el mejor porcentaje de victorias y más. Toca uno para ver su perfil." },
    { id: "amistosos-aparte", pag: /hall/, sel: "#h-frwrap:not(.hidden) .h-h4", t: "🤝 Amistosos aparte", x: "Los trofeos de los torneos amistosos ahora van en su propia sección y no suman a los títulos. El cara a cara también muestra cuántas partidas se jugaron." },
    { id: "torneo-idiomas", pag: /torneo/, sel: "[data-lang-select]", t: "🌍 Torneo en tu idioma", x: "Ahora la vista del torneo (rondas, semifinales, anuncios, botones) también se traduce al inglés y al tagalog. Los nombres y mensajes de las personas no se traducen." },
    { id: "mute-perfil", pag: /./, sel: ".pf-mu", t: "🔇 Silenciar al instante", x: "Ahora puedes silenciar o activar la música desde la ventana de entrar o crear perfil." },
    { id: "logros-idiomas", pag: /hall/, sel: "#h-ach", t: "🏅 Logros traducidos", x: "El catálogo de logros (nombres, descripciones y rarezas) ahora también está en inglés y tagalog." },
    { id: "chat-general", pag: /(index|torneo|hall)|\/$/, sel: "#gc-fab", t: "🌍 Chat general", x: "Aquí puedes hablar con toda la comunidad, en cualquier página. Leer es libre; para escribir necesitas tu perfil." },
    { id: "cara-cara", pag: /torneo/, sel: "[data-h2hx]", t: "⚔️ Nuevo: ver winrate", x: "En cada serie toca «Ver winrate» para ver el porcentaje de victorias histórico entre esos dos jugadores (series y partidas). Tócalo otra vez para ocultarlo, o toca la franja para ver sus series y con qué equipo ganó cada uno." },
    { id: "cara-cara-hall", pag: /hall/, sel: "#h-h2h", t: "⚔️ Nuevo: cara a cara", x: "Elige a dos jugadores y mira su historial: porcentaje, series ganadas y, al tocar una serie, el equipo con el que se ganó." },
    { id: "favoritos-baul", pag: /torneo/, sel: ".bl-s", t: "⭐ Nuevo: favoritos en el baúl", x: "Toca la estrella de un Axie para marcarlo como favorito. Los favoritos salen primero y puedes filtrar solo los favoritos." },
    { id: "expulsar", pag: /torneo/, sel: "[data-resetcode]", t: "🚪 Expulsar jugadores", x: "Este botón saca al jugador del torneo (en inscripciones), borra sus datos y deja el puesto libre con un código nuevo." },
    { id: "fotos-lista", pag: /torneo/, sel: ".pnav .mav, .pcard header .mav", t: "🖼️ Fotos de perfil", x: "Los jugadores con foto ahora se ven con ella en la lista, los brackets, las partidas y el chat." },
    { id: "marcar-res", pag: /index/, sel: "#btn-start-games:not(.hidden)", t: "📝 Nuevo: Marcar resultados", x: "Al terminar los baneos se quedan aquí. Cuando acaben de jugar, pulsa este botón y marca quién ganó." }
  ];
  const KEY = "axieNuevo";
  const vistos = () => { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) { return []; } };
  const marcar = (id) => { try { const v = vistos(); if (!v.includes(id)) { v.push(id); localStorage.setItem(KEY, JSON.stringify(v)); } } catch (e) { /* sin almacenamiento */ } };
  const css = `.nv-box{position:fixed;z-index:1100;width:min(300px,calc(100vw - 24px));padding:14px 14px 12px;border-radius:18px;background:var(--surface,#121a2b);color:var(--text,#e8edf7);border:2px solid var(--gold,#f2c14e);box-shadow:0 10px 30px rgba(0,0,0,.35),0 0 0 4px rgba(242,193,78,.18);animation:nvIn .25s ease}
.nv-box b{display:block;font:800 .98rem Montserrat,sans-serif;margin-bottom:4px}.nv-box p{font-size:.88rem;line-height:1.45;margin:0 0 10px;color:var(--muted,#9aa7c2)}
.nv-box button{border:0;border-radius:12px;padding:8px 14px;font-weight:800;background:var(--gold,#f2c14e);color:var(--on-gold,#0b0f1a);cursor:pointer}
.nv-arrow{position:absolute;width:16px;height:16px;background:var(--surface,#121a2b);border:2px solid var(--gold,#f2c14e);border-radius:5px;transform:rotate(45deg)}
.nv-ring{position:fixed;z-index:1090;pointer-events:none;border-radius:16px;border:3px solid var(--gold,#f2c14e);animation:nvPulse 1.4s ease-in-out infinite}
@keyframes nvIn{from{opacity:0;transform:translateY(8px)}}@keyframes nvPulse{50%{box-shadow:0 0 0 8px rgba(242,193,78,.25)}}`;
  let activo = null;
  const visible = (e) => {
    const r = e.getBoundingClientRect(); if (!(r.width > 0 && r.height > 0) || getComputedStyle(e).visibility === "hidden") return false;
    const x = r.left + r.width / 2, y = r.top + r.height / 2; if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) return true; // fuera de pantalla: se desplazará hasta él
    const top = document.elementFromPoint(x, y); return !top || e.contains(top) || top.contains(e); // si otra pantalla lo tapa, no cuenta
  };
  const bloqueado = () => document.querySelector("#lg-toasts > *, #vt-gate, .overlay-modal:not(.hidden):not(#lobby), .mbox-ov, .bq-ov, .pf-ov, [role=dialog]");
  function mostrar(item, el) {
    let cerrado = false;
    if (!document.getElementById("nv-css")) { const s = document.createElement("style"); s.id = "nv-css"; s.textContent = css; document.head.appendChild(s); }
    { const r0 = el.getBoundingClientRect(); if (r0.top < 0 || r0.bottom > innerHeight) el.scrollIntoView({ block: "center", behavior: "smooth" }); } // solo se desplaza si el botón no se ve
    const box = document.createElement("div"); box.className = "nv-box"; box.setAttribute("role", "note");
    box.innerHTML = `<i class="nv-arrow"></i><b></b><p></p><button type="button">Entendido</button>`;
    box.querySelector("b").textContent = item.t; box.querySelector("p").textContent = item.x;
    const ring = document.createElement("div"); ring.className = "nv-ring";
    document.body.append(ring, box);
    const pos = () => {
      if (cerrado) return;
      if (!el.isConnected || !visible(el)) { // el botón se recreó o se ocultó: se busca de nuevo; si no existe, el aviso se retira sin marcarse como visto
        const nuevo = [...document.querySelectorAll(item.sel)].find(visible);
        if (nuevo) el = nuevo; else { cerrar(false); return; }
      }
      const r = el.getBoundingClientRect(), w = box.offsetWidth, h = box.offsetHeight, vw = document.documentElement.clientWidth, vh = innerHeight;
      ring.style.cssText = `left:${r.left - 4}px;top:${r.top - 4}px;width:${r.width + 8}px;height:${r.height + 8}px`;
      const abajo = r.bottom + h + 22 < vh, top = abajo ? r.bottom + 16 : Math.max(8, r.top - h - 16);
      const left = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), vw - w - 8);
      box.style.top = top + "px"; box.style.left = left + "px";
      const ar = box.querySelector(".nv-arrow"); ar.style.left = Math.min(Math.max(14, r.left + r.width / 2 - left - 8), w - 30) + "px";
      ar.style.top = abajo ? "-10px" : ""; ar.style.bottom = abajo ? "" : "-10px";
      ar.style.borderWidth = abajo ? "2px 0 0 2px" : "0 2px 2px 0";
    };
    pos(); setTimeout(pos, 400);
    const f = () => pos(), iv = setInterval(f, 600); addEventListener("scroll", f, true); addEventListener("resize", f);
    function cerrar(visto = true) { cerrado = true; clearInterval(iv); removeEventListener("scroll", f, true); removeEventListener("resize", f); box.remove(); ring.remove(); activo = null; if (visto) marcar(item.id); }
    box.querySelector("button").addEventListener("click", () => cerrar(true));
    activo = { cerrar };
  }
  function revisar() {
    if (activo || bloqueado()) return;
    const v = vistos(), path = location.pathname;
    for (const it of LISTA) {
      if (v.includes(it.id) || !it.pag.test(path)) continue;
      if (it.si && !it.si()) continue;
      const el = [...document.querySelectorAll(it.sel)].find(visible); if (el) { mostrar(it, el); return; }
    }
  }
  window.Nuevo = { revisar, lista: LISTA, reset: () => { try { localStorage.removeItem(KEY); } catch (e) { /* nada */ } } };
  setTimeout(() => { revisar(); setInterval(revisar, 2500); }, 2500);
})();
