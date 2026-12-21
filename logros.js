// Logros y Sala de la Fama: motor de estadísticas (sale de los brackets de todos los torneos), catálogo de logros con iconos vectoriales y avisos de logro desbloqueado.
(() => {
  // Traducciones del catálogo (id → [nombre en, descripción en, nombre fil, descripción fil]); el español sale de las definiciones de abajo.
  const LT = {"debut": ["Arena debut", "Take part in your first tournament.", "Debut sa arena", "Sumali sa una mong torneo."], "first": ["First victory", "Win your first series. Counts all your wins.", "Unang panalo", "Manalo ng una mong serye. Binibilang ang lahat ng panalo mo."], "r1": ["First round cleared", "Win a Round 1 series in Winners.", "Nalampasan ang unang round", "Manalo ng serye sa Round 1 ng Winners."], "sweep": ["Sweep", "Win a series without losing a single game (series of 3 or more).", "Walis", "Manalo ng serye nang walang natalong laro (serye ng 3 o higit pa)."], "rec": ["I bounce back", "Win a series in the Losers Bracket. Counts every time.", "Bumabawi ako", "Manalo ng serye sa Losers Bracket. Binibilang sa bawat pagkakataon."], "rec5": ["Phoenix", "Win 5 series in the Losers Bracket.", "Phoenix", "Manalo ng 5 serye sa Losers Bracket."], "streak3": ["Hot streak", "Chain 3 series wins in a row.", "Mainit na sunod-sunod", "Magkaroon ng 3 sunod-sunod na panalo sa serye."], "streak5": ["On fire", "Chain 5 series wins in a row.", "Nag-aapoy", "Magkaroon ng 5 sunod-sunod na panalo sa serye."], "streak10": ["Unstoppable", "Chain 10 series wins in a row.", "Hindi mapipigilan", "Magkaroon ng 10 sunod-sunod na panalo sa serye."], "vet5": ["Veteran", "Take part in 5 tournaments.", "Beterano", "Sumali sa 5 torneo."], "vet10": ["Pillar of the community", "Take part in 10 tournaments.", "Haligi ng komunidad", "Sumali sa 10 torneo."], "w10": ["Warrior", "Accumulate 10 series wins.", "Mandirigma", "Makaipon ng 10 panalo sa serye."], "w25": ["Gladiator", "Accumulate 25 series wins.", "Gladiator", "Makaipon ng 25 panalo sa serye."], "w50": ["Living legend", "Accumulate 50 series wins.", "Buhay na alamat", "Makaipon ng 50 panalo sa serye."], "semi": ["Semifinalist", "Reach the semifinals of a tournament with 6 or more players.", "Semifinalist", "Umabot sa semifinals ng torneo na may 6 o higit pang manlalaro."], "nodrop": ["Never give up", "Reach the semifinals coming from the Losers Bracket.", "Huwag sumuko", "Umabot sa semifinals galing sa Losers Bracket."], "final": ["Finalist", "Reach the Grand Final.", "Finalist", "Umabot sa Grand Final."], "champ": ["Champion", "Win a tournament, of any size.", "Kampeon", "Manalo ng torneo, anuman ang laki."], "abyss": ["From the abyss to glory", "Be champion after losing at least one series along the way.", "Mula bangin patungong tagumpay", "Maging kampeon kahit natalo ng kahit isang serye sa daan."], "dynasty": ["Dynasty", "Win 3 Classic or Grand Classic tournaments (friendly ones do not count).", "Dinastiya", "Manalo ng 3 Classic o Grand Classic na torneo (hindi binibilang ang amistoso)."], "elite16": ["Grand Classic elite", "Reach the semifinals in a Grand Classic (16 players, best of 5).", "Elite ng Grand Classic", "Umabot sa semifinals ng Grand Classic (16 manlalaro, best of 5)."], "final16": ["Grand Classic finalist", "Play the Grand Final of a Grand Classic (16 players).", "Finalist ng Grand Classic", "Maglaro sa Grand Final ng Grand Classic (16 manlalaro)."], "classic": ["Classic champion", "Win a classic tournament: 8 or 16 players, best-of-5 series.", "Kampeon ng Classic", "Manalo ng classic na torneo: 8 o 16 manlalaro, serye na best of 5."], "king16": ["King of the Grand Classic", "Win a 16-player Grand Classic. The hardest crown.", "Hari ng Grand Classic", "Manalo ng Grand Classic na 16 manlalaro. Ang pinakamahirap na korona."], "inv8": ["Unbeaten", "Win a classic tournament (8 or 16, best of 5) without losing any series.", "Walang talo", "Manalo ng classic na torneo (8 o 16, best of 5) nang walang natalong serye."], "inv16": ["Grand Classic unbeaten", "Win a 16-player Grand Classic without losing any series.", "Walang talo sa Grand Classic", "Manalo ng Grand Classic na 16 manlalaro nang walang natalong serye."], "perfect": ["Perfection", "Win a classic tournament without losing a single game. All 3-0.", "Kasakdalan", "Manalo ng classic na torneo nang walang natalong laro. Lahat 3-0."]};
  const LTD = {"debut": ["First duo", "Play your first duo tournament together.", "Unang duo", "Maglaro ng una ninyong torneo ng duo nang magkasama."], "first": ["Shared brain", "Win your first series as a duo. Counts all wins.", "Magkasamang utak", "Manalo ng una ninyong serye bilang duo. Binibilang ang lahat ng panalo."], "r1": ["Two heads, one round", "Win a Round 1 series in Winners.", "Dalawang ulo, isang round", "Manalo ng serye sa Round 1 ng Winners."], "sweep": ["Perfect sync", "Win a series without losing a single game (series of 3 or more).", "Perpektong sabay", "Manalo ng serye nang walang natalong laro (serye ng 3 o higit pa)."], "rec": ["Second wind", "Win a series in the Losers Bracket. Counts every time.", "Pangalawang hininga", "Manalo ng serye sa Losers Bracket. Binibilang sa bawat pagkakataon."], "rec5": ["Phoenix duo", "Win 5 series in the Losers Bracket.", "Phoenix duo", "Manalo ng 5 serye sa Losers Bracket."], "streak3": ["Duo on a streak", "Chain 3 series wins in a row.", "Duo na sunod-sunod", "Magkaroon ng 3 sunod-sunod na panalo sa serye."], "streak5": ["Duo on fire", "Chain 5 series wins in a row.", "Duong nag-aapoy", "Magkaroon ng 5 sunod-sunod na panalo sa serye."], "streak10": ["Unstoppable duo", "Chain 10 series wins in a row.", "Hindi mapipigilang duo", "Magkaroon ng 10 sunod-sunod na panalo sa serye."], "vet5": ["Battle companions", "Play 5 duo tournaments together.", "Magkasama sa laban", "Maglaro ng 5 torneo ng duo nang magkasama."], "vet10": ["Brotherhood", "Play 10 duo tournaments together.", "Samahan", "Maglaro ng 10 torneo ng duo nang magkasama."], "w10": ["Strategists", "Accumulate 10 series wins as a duo.", "Mga estratehista", "Makaipon ng 10 panalo sa serye bilang duo."], "w25": ["Brilliant minds", "Accumulate 25 series wins as a duo.", "Mga matatalinong isip", "Makaipon ng 25 panalo sa serye bilang duo."], "w50": ["Legendary duo", "Accumulate 50 series wins as a duo.", "Alamat na duo", "Makaipon ng 50 panalo sa serye bilang duo."], "semi": ["Semifinalist duo", "Reach the semifinals of a tournament with 6 or more duos.", "Semifinalist na duo", "Umabot sa semifinals ng torneo na may 6 o higit pang duo."], "nodrop": ["Together they never give up", "Reach the semifinals coming from the Losers Bracket.", "Magkasama, hindi sumusuko", "Umabot sa semifinals galing sa Losers Bracket."], "final": ["Finalist duo", "Reach the Grand Final.", "Finalist na duo", "Umabot sa Grand Final."], "champ": ["Champion duo", "Win a duo tournament, of any size.", "Kampeon na duo", "Manalo ng torneo ng duo, anuman ang laki."], "abyss": ["From the abyss, together", "Be champions after losing at least one series along the way.", "Mula bangin, magkasama", "Maging kampeon kahit natalo ng kahit isang serye sa daan."], "dynasty": ["Dynasty of two", "Win 3 Classic or Grand Classic duo tournaments (friendly ones do not count).", "Dinastiya ng dalawa", "Manalo ng 3 Classic o Grand Classic na torneo ng duo (hindi binibilang ang amistoso)."], "elite16": ["Duo Grand Classic elite", "Reach the semifinals in a Grand Classic (16 duos, best of 5).", "Elite ng Grand Classic ng duo", "Umabot sa semifinals ng Grand Classic (16 duo, best of 5)."], "final16": ["Duo Grand Classic finalists", "Play the Grand Final of a 16-duo Grand Classic.", "Mga finalist ng Grand Classic ng duo", "Maglaro sa Grand Final ng Grand Classic na 16 duo."], "classic": ["Classic champion duo", "Win a classic duo tournament: 8 or 16 duos, best-of-5 series.", "Kampeon na duo ng Classic", "Manalo ng classic na torneo ng duo: 8 o 16 duo, serye na best of 5."], "king16": ["Kings of the duo Grand Classic", "Win a 16-duo Grand Classic. The hardest crown.", "Mga hari ng Grand Classic ng duo", "Manalo ng Grand Classic na 16 duo. Ang pinakamahirap na korona."], "inv8": ["Unbeaten duo", "Win a classic duo tournament without losing any series.", "Duong walang talo", "Manalo ng classic na torneo ng duo nang walang natalong serye."], "inv16": ["Grand Classic unbeaten duo", "Win a Grand Classic of duos without losing any series.", "Duong walang talo sa Grand Classic", "Manalo ng Grand Classic ng mga duo nang walang natalong serye."], "perfect": ["Perfect coordination", "Win a classic duo tournament without losing a single game. All 3-0.", "Perpektong koordinasyon", "Manalo ng classic na torneo ng duo nang walang natalong laro. Lahat 3-0."]};
  const RN = { common: ["Common", "Karaniwan"], rare: ["Rare", "Bihira"], epic: ["Epic", "Epiko"], legendary: ["Legendary", "Alamat"], mythic: ["Mythic", "Mitiko"] };
  const LG = () => { const l = (window.I18N && window.I18N.lang) || (() => { try { return localStorage.axieLang; } catch (e) { return ""; } })() || "es"; return l === "en" ? 1 : l === "fil" ? 2 : 0; };
  const LX = (es, en, fil) => { const i = LG(); return i === 1 ? en : i === 2 ? fil : es; };
  const RAR = {
    common: { get n() { const i = LG(); return i ? RN.common[i - 1] : "Común"; }, c: "#9ca3af", c2: "#e5e7eb", w: 1 },
    rare: { get n() { const i = LG(); return i ? RN.rare[i - 1] : "Raro"; }, c: "#38bdf8", c2: "#0284c7", w: 2 },
    epic: { get n() { const i = LG(); return i ? RN.epic[i - 1] : "Épico"; }, c: "#c084fc", c2: "#9333ea", w: 3 },
    legendary: { get n() { const i = LG(); return i ? RN.legendary[i - 1] : "Legendario"; }, c: "#fcd34d", c2: "#d97706", w: 4 },
    mythic: { get n() { const i = LG(); return i ? RN.mythic[i - 1] : "Mítico"; }, c: "#fb7185", c2: "#22d3ee", w: 5 }
  };
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // ---------- Iconos vectoriales ----------
  const SW = '<path d="M32 10l4.5 4.5v21L32 40l-4.5-4.5v-21z"/><rect x="21" y="39" width="22" height="4.5" rx="2.2"/><rect x="29.8" y="43" width="4.4" height="9" rx="1.6"/><circle cx="32" cy="54" r="2.6"/>';
  const medal = (n) => `<path d="M22 10l7 17M42 10l-7 17" stroke="#fff" stroke-width="5.5" fill="none" stroke-linecap="round"/><circle cx="32" cy="37" r="13"/><text x="32" y="43" text-anchor="middle" font-size="17" font-weight="900" font-family="Montserrat,Arial,sans-serif" fill="#0b1020" stroke="none">${n}</text>`;
  const GL = {
    flag: '<rect x="19" y="12" width="4" height="42" rx="2"/><path d="M24 14h25l-7 10 7 10H24z"/>',
    sword: `<g transform="translate(32 32) scale(.78) translate(-32 -32)">${SW}</g>`,
    swords: `<g transform="translate(32 32) rotate(45) scale(.7) translate(-32 -32)">${SW}</g><g transform="translate(32 32) rotate(-45) scale(.7) translate(-32 -32)">${SW}</g>`,
    laurel: '<path d="M32 52C17 48 12 32 17 15M32 52c15-4 20-20 15-37" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/><path d="M18 26c-5 0-8-3-9-7 5-1 9 2 9 7zM20 36c-5 1-9-1-11-5 5-2 10 0 11 5zM46 26c5 0 8-3 9-7-5-1-9 2-9 7zM44 36c5 1 9-1 11-5-5-2-10 0-11 5z"/><path d="M32 22l3.3 7 7.6 1-5.6 5.2 1.5 7.6-6.8-3.8-6.8 3.8 1.5-7.6-5.6-5.2 7.6-1z"/>',
    phoenix: '<path d="M32 9l15 17H37v13H27V26H17z"/><path d="M14 47c6 0 10 3 18 3s12-3 18-3v5c-6 0-10 3-18 3s-12-3-18-3z"/>',
    climb: '<path d="M16 30l16-14 16 14M16 43l16-14 16 14M16 56l16-14 16 14" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
    star: '<path d="M32 9l7 14.5 16 2.3-11.6 11.2 2.8 15.9L32 45.4 17.8 52.9l2.8-15.9L9 25.8l16-2.3z"/>',
    medal2: medal(2), medal3: medal(3), medal1: medal(1),
    trophy: '<path d="M20 12h24v13c0 8-5 13-12 13s-12-5-12-13z"/><path d="M20 17h-7c0 9 3 14 9 15M44 17h7c0 9-3 14-9 15" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/><rect x="28.5" y="37" width="7" height="9"/><rect x="20" y="46" width="24" height="6" rx="2.5"/>',
    crown: '<path d="M11 44V19l12 12 9-17 9 17 12-12v25z"/><rect x="11" y="47" width="42" height="6" rx="2.5"/><circle cx="11" cy="17" r="3"/><circle cx="32" cy="11" r="3"/><circle cx="53" cy="17" r="3"/>',
    flame: '<path d="M33 8c1 9 14 14 14 29a15 15 0 0 1-30 0c0-7 4-11 8-15 0 5 2 8 5 8 0-7-2-14 3-22z"/>',
    bolt: '<path d="M38 8L16 37h14l-5 19 23-30H33z"/>',
    shield: '<path d="M32 9l18 6v15c0 12-8 20-18 25-10-5-18-13-18-25V15z"/><path d="M23 31l7 7 12-14" fill="none" stroke="#0b1020" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
    gem: '<path d="M18 17h28l9 12-23 26L9 29z"/><path d="M9 29h46M24 29l8 26 8-26M24 29l-6-12M40 29l6-12M24 29l8-12 8 12" fill="none" stroke="#0b1020" stroke-width="2.2" stroke-linejoin="round" opacity=".55"/>',
    hourglass: '<path d="M18 9h28v7c0 9-9 11-9 16s9 7 9 16v7H18v-7c0-9 9-11 9-16s-9-7-9-16z"/>',
    slashes: '<path d="M14 22l32-10M14 34l36-12M14 46l32-12" fill="none" stroke="#fff" stroke-width="5.5" stroke-linecap="round"/>',
    target: '<circle cx="32" cy="32" r="21" fill="none" stroke="#fff" stroke-width="4.5"/><circle cx="32" cy="32" r="12" fill="none" stroke="#fff" stroke-width="4.5"/><circle cx="32" cy="32" r="4.5"/>',
    heart: '<path d="M32 54C12 40 8 28 12 20c4-8 15-8 20 0 5-8 16-8 20 0 4 8 0 20-20 34z"/>'
  };
  let uid = 0;
  // Marco según la rareza: círculo, hexágono, escudo, estrella solar, anillo doble con rayos
  function icon(g, rar, locked) {
    const R = RAR[rar] || RAR.common, id = "lg" + ++uid;
    const grad = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${R.c}"/><stop offset="1" stop-color="${R.c2}"/></linearGradient></defs>`;
    let frame;
    if (rar === "rare") frame = `<polygon points="32,3 57,17.5 57,46.5 32,61 7,46.5 7,17.5" fill="url(#${id})" stroke="#0b1020" stroke-opacity=".35" stroke-width="2"/>`;
    else if (rar === "epic") frame = `<path d="M32 3l25 7v22c0 15-11 24-25 29C18 56 7 47 7 32V10z" fill="url(#${id})" stroke="#0b1020" stroke-opacity=".35" stroke-width="2"/>`;
    else if (rar === "legendary") frame = `<g fill="url(#${id})"><polygon points="32,1 38,10 48,6 49,17 59,19 54,28 62,35 53,40 56,50 46,50 43,60 34,55 27,62 22,53 12,55 12,45 3,41 9,33 3,24 13,22 14,12 24,13 28,4"/></g><circle cx="32" cy="32" r="22" fill="none" stroke="#0b1020" stroke-opacity=".3" stroke-width="2"/>`;
    else if (rar === "mythic") frame = `<circle cx="32" cy="32" r="30" fill="url(#${id})"/><circle cx="32" cy="32" r="25" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2" stroke-dasharray="4 3"/><g stroke="url(#${id})" stroke-width="3" stroke-linecap="round"><path d="M32 0v5M32 59v5M0 32h5M59 32h5M9 9l4 4M51 51l4 4M55 9l-4 4M13 51l-4 4"/></g>`;
    else frame = `<circle cx="32" cy="32" r="29" fill="url(#${id})" stroke="#0b1020" stroke-opacity=".35" stroke-width="2"/>`;
    return `<svg class="lg-ico${locked ? " locked" : ""}" viewBox="0 0 64 64" aria-hidden="true">${grad}${frame}<circle cx="32" cy="32" r="${rar === "mythic" ? 21 : 20}" fill="#0b1020" fill-opacity=".38"/><g fill="#fff" stroke="none">${GL[g] || GL.star}</g></svg>`;
  }

  // ---------- Catálogo de logros ----------
  // v: valor actual del jugador; t: meta. cnt: se muestra "×N" (cuántas veces).
  const A = (id, name, desc, g, r, v, t, cnt, hint) => {
    const k = id.replace(/^d_/, ""), T = id.startsWith("d_") ? LTD[k] : LT[k]; // nombre y descripción en el idioma elegido
    return { id, get name() { const i = LG(); return i && T ? T[(i - 1) * 2] : name; }, get desc() { const i = LG(); return i && T ? T[(i - 1) * 2 + 1] : desc; }, g, r, v, t: t || 1, cnt: !!cnt, hint };
  };
  const ACH = [
    A("debut", "Debut en la arena", "Participa en tu primer torneo.", "flag", "common", (P) => P.tournaments, 1, true),
    A("first", "Primera victoria", "Gana tu primera serie. Cuenta todas tus victorias.", "sword", "common", (P) => P.seriesW, 1, true),
    A("r1", "Primera ronda superada", "Gana una serie de la Ronda 1 de Winners.", "laurel", "common", (P) => P.r1Wins, 1, true),
    A("sweep", "Barrida", "Gana una serie sin perder ni una sola partida (series de 3 o más).", "slashes", "common", (P) => P.sweeps, 1, true),
    A("rec", "Me recupero", "Gana una serie en el Losers Bracket. Cuenta cada vez.", "phoenix", "common", (P) => P.lWins, 1, true),
    A("rec5", "Fénix", "Gana 5 series en el Losers Bracket.", "phoenix", "rare", (P) => P.lWins, 5),
    A("streak3", "Racha de fuego", "Encadena 3 victorias de serie seguidas.", "flame", "common", (P) => P.streakMax, 3),
    A("streak5", "En llamas", "Encadena 5 victorias de serie seguidas.", "flame", "rare", (P) => P.streakMax, 5),
    A("streak10", "Imparable", "Encadena 10 victorias de serie seguidas.", "bolt", "epic", (P) => P.streakMax, 10),
    A("vet5", "Veterano", "Participa en 5 torneos.", "hourglass", "rare", (P) => P.tournaments, 5),
    A("vet10", "Pilar de la comunidad", "Participa en 10 torneos.", "heart", "epic", (P) => P.tournaments, 10),
    A("w10", "Guerrero", "Acumula 10 series ganadas.", "swords", "rare", (P) => P.seriesW, 10),
    A("w25", "Gladiador", "Acumula 25 series ganadas.", "swords", "epic", (P) => P.seriesW, 25),
    A("w50", "Leyenda viva", "Acumula 50 series ganadas.", "swords", "legendary", (P) => P.seriesW, 50),
    A("semi", "Semifinalista", "Llega a las semifinales de un torneo de 6 o más jugadores.", "medal3", "rare", (P) => P.semis, 1, true),
    A("nodrop", "No te rindas", "Llega a semifinales viniendo desde el Losers Bracket.", "climb", "epic", (P) => P.noRindas, 1, true),
    A("final", "Finalista", "Llega a la Gran Final.", "medal2", "epic", (P) => P.finals, 1, true),
    A("champ", "Campeón", "Gana un torneo, del tamaño que sea.", "trophy", "epic", (P) => P.titles + P.friendlyTitles, 1, true),
    A("abyss", "Del abismo a la gloria", "Sé campeón habiendo perdido al menos una serie en el camino.", "phoenix", "epic", (P) => P.abyssTitles, 1, true),
    A("dynasty", "Dinastía", "Gana 3 torneos Clásicos o Gran Clásicos (los amistosos no cuentan).", "crown", "legendary", (P) => P.titles, 3),
    A("elite16", "Élite del Gran Clásico", "Llega a semifinales en un Gran Clásico (16 jugadores, mejor de 5).", "medal3", "epic", (P) => P.semis16, 1, true),
    A("final16", "Finalista del Gran Clásico", "Juega la Gran Final de un Gran Clásico (16 jugadores).", "medal2", "legendary", (P) => P.finals16, 1, true),
    A("classic", "Campeón clásico", "Gana un torneo clásico: 8 o 16 jugadores, series al mejor de 5.", "trophy", "legendary", (P) => P.classicTitles, 1, true),
    A("king16", "Rey del Gran Clásico", "Gana un Gran Clásico de 16 jugadores. La corona más difícil.", "crown", "mythic", (P) => P.titles16, 1, true),
    A("inv8", "Invicto", "Gana un torneo clásico (8 o 16, mejor de 5) sin perder ninguna serie.", "shield", "legendary", (P) => P.unbeaten, 1, true),
    A("inv16", "Invicto del Gran Clásico", "Gana un Gran Clásico de 16 jugadores sin perder ninguna serie.", "shield", "mythic", (P) => P.unbeaten16, 1, true),
    A("perfect", "Perfección", "Gana un torneo clásico sin perder ni una sola partida. Todo 3-0.", "gem", "mythic", (P) => P.perfect, 1, true)
  ];

  // Logros propios de los duos: ids distintos, se ganan solo en torneos de duos y solo por duo.
  // Jugar en duos nunca da logros individuales, ni al revés.
  const DN = {
    debut: ["Primer dúo", "Jueguen su primer torneo de duos juntos."],
    first: ["Cerebro compartido", "Ganen su primera serie como duo. Cuenta todas las victorias."],
    r1: ["Dos cabezas, una ronda", "Ganen una serie de la Ronda 1 de Winners."],
    sweep: ["Sincronía perfecta", "Ganen una serie sin perder ni una sola partida (series de 3 o más)."],
    rec: ["Segundo aire", "Ganen una serie en el Losers Bracket. Cuenta cada vez."],
    rec5: ["Dúo fénix", "Ganen 5 series en el Losers Bracket."],
    streak3: ["Dúo en racha", "Encadenen 3 victorias de serie seguidas."],
    streak5: ["Dúo en llamas", "Encadenen 5 victorias de serie seguidas."],
    streak10: ["Dúo imparable", "Encadenen 10 victorias de serie seguidas."],
    vet5: ["Compañeros de batalla", "Jueguen 5 torneos de duos juntos."],
    vet10: ["Hermandad", "Jueguen 10 torneos de duos juntos."],
    w10: ["Estrategas", "Acumulen 10 series ganadas como duo."],
    w25: ["Mentes brillantes", "Acumulen 25 series ganadas como duo."],
    w50: ["Dúo legendario", "Acumulen 50 series ganadas como duo."],
    semi: ["Dúo semifinalista", "Lleguen a las semifinales de un torneo de 6 o más duos."],
    nodrop: ["Juntos no se rinden", "Lleguen a semifinales viniendo desde el Losers Bracket."],
    final: ["Dúo finalista", "Lleguen a la Gran Final."],
    champ: ["Dúo campeón", "Ganen un torneo de duos, del tamaño que sea."],
    abyss: ["Del abismo, juntos", "Sean campeones habiendo perdido al menos una serie en el camino."],
    dynasty: ["Dinastía de dos", "Ganen 3 torneos de duos Clásicos o Gran Clásicos (los amistosos no cuentan)."],
    elite16: ["Élite del Gran Clásico de duos", "Lleguen a semifinales en un Gran Clásico (16 duos, mejor de 5)."],
    final16: ["Finalistas del Gran Clásico de duos", "Jueguen la Gran Final de un Gran Clásico de 16 duos."],
    classic: ["Dúo campeón clásico", "Ganen un torneo clásico de duos: 8 o 16 duos, series al mejor de 5."],
    king16: ["Reyes del Gran Clásico de duos", "Ganen un Gran Clásico de 16 duos. La corona más difícil."],
    inv8: ["Dúo invicto", "Ganen un torneo clásico de duos sin perder ninguna serie."],
    inv16: ["Dúo invicto del Gran Clásico", "Ganen un Gran Clásico de duos sin perder ninguna serie."],
    perfect: ["Coordinación perfecta", "Ganen un torneo clásico de duos sin perder ni una sola partida. Todo 3-0."]
  };
  const ACH_D = ACH.map((a) => A("d_" + a.id, DN[a.id][0], DN[a.id][1], a.g, a.r, a.v, a.t, a.cnt));

  // ---------- Motor de estadísticas ----------
  const norm = (w) => String(w || "").trim().toLowerCase().replace(/^ronin:/, "0x");
  const tierOf = (t) => (t.bo === 5 && t.size === 16 ? { k: "gran", n: "Gran Clásico", w: 1.5 } : t.bo === 5 && t.size === 8 ? { k: "clasico", n: "Clásico", w: 1 } : { k: "amistoso", n: "Amistoso", w: 1 });
  const blank = (key, name) => ({ key, name, tournaments: 0, seriesW: 0, seriesL: 0, gamesW: 0, gamesL: 0, lWins: 0, r1Wins: 0, sweeps: 0, semis: 0, semis16: 0, noRindas: 0, finals: 0, finals16: 0, titles: 0, friendlyTitles: 0, titles16: 0, classicTitles: 0, abyssTitles: 0, unbeaten: 0, unbeaten16: 0, perfect: 0, streakMax: 0, streakNow: 0, points: 0, hist: [], ev: [], lastAt: 0 });

  // kind: "solo" (por defecto: torneos individuales, una persona = su Ronin personal),
  //       "team" (torneos de duos: cada duo de Ronin personales es una entrada) o "dp" (torneos de duos: cada integrante suma por separado).
  // Solo cuentan las inscripciones con Ronin personal (pw): los torneos viejos, sin ella, no entran.
  function build(tours, kind) {
    kind = kind || "solo";
    tours = tours.filter((t) => (t.mode === "duo") === (kind !== "solo"));
    const M = new Map();
    const get = (key, name) => { let p = M.get(key); if (!p) { p = blank(key, name); M.set(key, p); } if (name) p.name = name; return p; };
    tours.forEach((t) => {
      const B = t.bracket || {}, k = Math.ceil(Math.log2(t.size)), tier = tierOf(t), list = Object.values(B), fin = t.status === "final";
      const who = (s) => { // a quién se le acredita lo que pase en este puesto (una persona, un duo o dos personas)
        const a = norm((t.pw || {})[s]); if (!a) return [];
        const nm = ((t.players || {})[s] || {}).name || (kind === "solo" ? "Jugador " : "Duo ") + s;
        if (kind === "solo") return [get(a, nm)];
        const b = norm((t.pw2 || {})[s]); if (kind === "dp" && (!b || b === a)) return [get(a, nm)]; /* juega solo en un duo: suma como persona */ if (!b || b === a) { if (kind !== "team") return []; const q = get(a, nm); q.members = [a]; return [q]; } /* en el ranking de duos cuenta como duo, con logros de duo */
        if (kind === "team") { const q = get([a, b].sort().join("+"), nm); q.members = [a, b]; return [q]; }
        const parts = nm.split(" & "), n1 = parts.length === 2 ? parts[0] : nm, n2 = (t.pn2 || {})[s] || (parts.length === 2 ? parts[1] : nm);
        return [get(a, n1), get(b, n2)];
      };
      const R = {}; // registro de este puesto en este torneo
      const rec = (s) => { if (R[s]) return R[s]; const ps = who(s); if (!ps.length) return null; return (R[s] = { ps, sW: 0, sL: 0, gW: 0, gL: 0, lW: 0, wW: 0, sp: 0, r1: 0, sweep: 0, ffW: 0, semi: false, fin: false, nod: false, lWonRound: 0, place: "", maxLR: 0 }); };
      list.forEach((m, idx) => {
        // Quien ya espera en la Gran Final (aunque su rival aún no esté definido) ya cuenta como finalista
        if (m.id === "GF" && (m.a || m.b) && !(m.a && m.b)) { const r0 = rec(m.a || m.b); if (r0) { r0.fin = true; r0.semi = true; } }
        // Puesto mínimo asegurado mientras el torneo sigue: quien ya está en la final de Winners o en la final de Losers termina al menos 3.º;
        // quien está en la ronda previa de Losers termina al menos 4.º (así no puntúa menos que alguien ya eliminado en ese puesto)
        [m.a, m.b].forEach((s0) => { if (!s0) return; const r0 = rec(s0); if (!r0) return;
          if ((m.br === "W" && m.round >= k) || (m.br === "L" && m.round === 2 * (k - 1))) r0.guar = "3";
          else if (m.br === "L" && m.round === 2 * (k - 1) - 1 && r0.guar !== "3") r0.guar = "4"; });
        if (!m.a || !m.b) return;
        let ra = rec(m.a), rb = rec(m.b); if (!ra && !rb) return;
        // Si un rival juega solo o sin Ronin personal, igual cuenta para quien sí la tiene (el rival no suma nada)
        const ghost = () => ({ ps: [], sW: 0, sL: 0, gW: 0, gL: 0, lW: 0, wW: 0, sp: 0, r1: 0, sweep: 0, ffW: 0, semi: false, fin: false, nod: false, lWonRound: 0, place: "", maxLR: 0 });
        if (!ra) ra = ghost(); if (!rb) rb = ghost();
        const semiStage = t.size >= 6 && ((m.br === "W" && m.round >= k - 1) || (m.br === "L" && m.round >= 2 * (k - 1) - 1) || m.id === "GF");
        [ra, rb].forEach((r) => {
          if (semiStage) r.semi = true;
          if (m.id === "GF") r.fin = true;
          if (m.br === "L" && m.round >= 2 * (k - 1) - 1 && t.size >= 6 && r.lWonRound && r.lWonRound < m.round) r.nod = true;
        });
        if (!m.winner) return;
        const aWon = m.winner === m.a, w = aWon ? ra : rb, l = aWon ? rb : ra;
        w.sW++; l.sL++;
        if (m.br === "L") { w.lW++; w.lWonRound = Math.max(w.lWonRound, m.round); }
        if (m.br === "W") w.wW++;
        // Cada serie ganada vale más cuanto más lejos llegas: en Winners 10 + 5 por ronda, en Losers siempre 10, la Gran Final es el escalón más alto
        w.sp += m.id === "GF" ? 10 + 5 * (k + 1) : m.br === "W" ? 10 + 5 * m.round : 7 + 3 * m.round;
        if (m.br === "W" && m.round === 1) w.r1++;
        if (m.ff) w.ffW++;
        else {
          const wa = (m.wa || 0) - (m.id === "GF" ? 1 : 0), wb = m.wb || 0, ww = aWon ? wa : wb, ll = aWon ? wb : wa;
          w.gW += ww; w.gL += ll; l.gW += ll; l.gL += ww;
          if (m.bo >= 3 && ll === 0) w.sweep++;
        }
        if (m.br === "L" && m.round === 2 * (k - 1)) l.place = "3";
        if (m.br === "L" && m.round === 2 * (k - 1) - 1) l.place = l.place || "4";
        const at = m.at || 0;
        w.ps.forEach((q) => { q.ev.push([t.created || 0, at, m.round, 1]); q.lastAt = Math.max(q.lastAt, at); });
        l.ps.forEach((q) => { q.ev.push([t.created || 0, at, m.round, 0]); q.lastAt = Math.max(q.lastAt, at); });
      });
      const gf = B.GF;
      let champ = fin ? t.champion : gf && gf.winner;
      Object.entries(R).forEach(([slot, r]) => {
        const isChamp = champ && +champ === +slot;
        const place = isChamp ? "campeon" : gf && gf.a && gf.b && (+gf.a === +slot || +gf.b === +slot) && gf.winner ? "final" : r.place === "3" ? "3" : r.place === "4" ? "4" : r.fin ? "final" : r.guar || "";
        r.ps.forEach((p) => {
        p.tournaments++; p.seriesW += r.sW; p.seriesL += r.sL; p.gamesW += r.gW; p.gamesL += r.gL; p.lWins += r.lW; p.r1Wins += r.r1; p.sweeps += r.sweep;
        if (r.semi) { p.semis++; if (tier.k === "gran") p.semis16++; }
        if (r.nod) p.noRindas++;
        if (r.fin) { p.finals++; if (tier.k === "gran") p.finals16++; }
        if (isChamp) {
          // Los trofeos de torneos amistosos van aparte (friendlyTitles): «titles» solo cuenta Clásicos y Gran Clásicos
          if (tier.k === "amistoso") p.friendlyTitles++;
          else {
            p.titles++; if (t.size === 16 && t.bo === 5) p.titles16++;
            p.classicTitles++;
            if (r.sL === 0) { p.unbeaten++; if (t.size === 16) p.unbeaten16++; }
            if (r.gL === 0 && r.ffW === 0) p.perfect++;
          }
          if (r.sL > 0 && tier.k !== "amistoso") p.abyssTitles++;
        }
        const bonus = { campeon: 100, final: 75, "3": 50, "4": 25 }[place] || 0;
        // Puntos de las series ganadas (suben con la ronda, ver arriba); sin ninguna derrota: +20; más el bonus del puesto
        // Clásico: puntos normales; Gran Clásico: ×1,5; Amistoso: escala aparte y muy baja (2 por serie ganada, 1 por partida ganada, sin bonos)
        const pts = tier.k === "amistoso" ? r.sW * 2 + r.gW : Math.round(tier.w * (r.sp + r.gW * 3 + (r.sW > 0 && r.sL === 0 ? 20 : 0) + bonus)); // cada partida ganada dentro de una serie suma 2 (también si perdiste la serie)
        p.points += pts;
        p.hist.push({ id: t.id, name: t.name, size: t.size, bo: t.bo, tier: tier.k, tierName: tier.n, place, sW: r.sW, sL: r.sL, created: t.created || 0, pts, status: t.status });
        });
      });
    });
    M.forEach((p) => {
      p.ev.sort((x, y) => x[0] - y[0] || x[1] - y[1] || x[2] - y[2]);
      let run = 0, best = 0; p.ev.forEach((e) => { run = e[3] ? run + 1 : 0; best = Math.max(best, run); });
      p.streakMax = best; p.streakNow = run; p.hist.sort((a, b) => b.created - a.created);
    });
    return M;
  }
  const evaluate = (P) => (P.members ? ACH_D : ACH).map((a) => { const v = a.v(P); return { a, v, done: v >= a.t }; });

  // ---------- Lectura de todos los torneos ----------
  const cache = {};
  async function loadAll(db, force) {
    const ls = (await db.ref("tlist").once("value")).val() || {};
    const ids = Object.keys(ls).filter((id) => (ls[id].status === "final" || ls[id].status === "progreso") && !ls[id].hidden && !ls[id].test); // los ocultos no cuentan
    const out = await Promise.all(ids.map(async (id) => {
      const m = ls[id], key = id + ":" + m.status;
      if (!force && m.status === "final" && cache[key]) return cache[key];
      try {
        const [br, pl, wa, pw, pw2, pn2] = await Promise.all(["bracket", "players", "wallets", "pw", "pw2", "pn2"].map((n) => db.ref(`tourn/${id}/${n}`).once("value").then((s) => s.val() || {})));
        const own = {}; // usuario que tomó cada puesto (sirve para ligar la foto de perfil aunque la Ronin no coincida)
        await Promise.all(Array.from({ length: Math.min(16, +m.size || 16) }, (_, i) => db.ref(`tourn/${id}/owners/${i + 1}/uid`).once("value").then((s) => { if (s.val()) own[i + 1] = s.val(); }).catch(() => {})));
        const t = { id, name: m.name, size: m.size, mode: m.mode === "duo" ? "duo" : "solo", bo: m.bo || 5, gf: m.gf || 7, status: m.status, created: m.created || 0, champion: m.champion || 0, bracket: br, players: pl, wallets: wa, pw, pw2, pn2, own };
        if (m.status === "final") cache[key] = t;
        return t;
      } catch (e) { return null; }
    }));
    const res = out.filter(Boolean); res.failed = out.length - res.length; // cuántos torneos no se pudieron leer
    return res;
  }

  // ---------- Aviso de logro desbloqueado ----------
  function css() {
    if (document.getElementById("lg-css")) return;
    const s = document.createElement("style"); s.id = "lg-css";
    s.textContent = `.lg-ico{width:100%;height:100%;display:block;filter:drop-shadow(0 3px 6px rgba(0,0,0,.45))}.lg-ico.locked{filter:grayscale(1) brightness(.55) opacity(.55)}
#lg-toasts{position:fixed;top:14px;right:14px;z-index:2000;display:flex;flex-direction:column;gap:10px;width:min(360px,calc(100vw - 28px));pointer-events:none}
.lg-toast{position:relative;overflow:hidden;pointer-events:auto;cursor:pointer;display:grid;grid-template-columns:72px 1fr;gap:12px;align-items:center;padding:12px 14px;border-radius:16px;background:#101828;color:#f1f5f9;border:2px solid var(--rc);box-shadow:0 14px 40px rgba(0,0,0,.55),0 0 30px -4px var(--rc);animation:lgIn .6s cubic-bezier(.2,1.3,.4,1) both}
.lg-toast.out{animation:lgOut .4s ease-in both}
.lg-toast::before{content:"";position:absolute;inset:0;background:linear-gradient(115deg,transparent 30%,rgba(255,255,255,.22) 50%,transparent 70%);transform:translateX(-120%);animation:lgShine 1.4s .5s ease-out both}
.lg-toast .ic{width:72px;height:72px;animation:lgPop .8s .2s cubic-bezier(.2,1.6,.4,1) both}
.lg-toast small{display:block;font:800 .68rem Montserrat,sans-serif;letter-spacing:.16em;color:var(--rc);text-transform:uppercase}
.lg-toast b{display:block;font:800 1.05rem Montserrat,sans-serif;margin:2px 0}.lg-toast span{font-size:.83rem;color:#cbd5e1;line-height:1.35}
.lg-toast .x{display:inline-block;margin-left:6px;padding:0 7px;border-radius:999px;background:var(--rc);color:#0b1020;font-size:.75rem;font-weight:900}
.lg-toast i{position:absolute;width:6px;height:6px;border-radius:50%;background:var(--rc);opacity:0;animation:lgSpark 1.2s ease-out both}
@keyframes lgIn{from{transform:translateX(120%) scale(.9);opacity:0}to{transform:none;opacity:1}}@keyframes lgOut{to{transform:translateX(120%);opacity:0}}
@keyframes lgShine{to{transform:translateX(120%)}}@keyframes lgPop{0%{transform:scale(0) rotate(-40deg)}100%{transform:none}}
@keyframes lgSpark{0%{opacity:1;transform:translate(0,0) scale(1)}100%{opacity:0;transform:translate(var(--dx),var(--dy)) scale(0)}}
.lg-bell{position:relative}.lg-bell .bd{position:absolute;top:-5px;right:-5px;min-width:18px;height:18px;padding:0 4px;border-radius:999px;background:#ef4444;color:#fff;font:800 .68rem/18px Inter,sans-serif;text-align:center;animation:lgPulse 1.6s infinite}
@keyframes lgPulse{50%{box-shadow:0 0 0 5px rgba(239,68,68,.25)}}
#lg-panel{position:fixed;top:58px;right:12px;z-index:1900;width:min(380px,calc(100vw - 24px));max-height:72vh;display:flex;flex-direction:column;border-radius:16px;background:var(--surface,#121a2b);color:var(--text,#e8edf7);border:1px solid var(--line,rgba(242,193,78,.3));box-shadow:0 20px 60px rgba(0,0,0,.5);overflow:hidden;animation:lgIn .3s both}
#lg-panel .pn-h{display:flex;justify-content:space-between;align-items:center;padding:12px 14px;border-bottom:1px solid var(--line-soft,rgba(255,255,255,.1))}
#lg-panel .pn-x{background:none;border:0;color:inherit;font-size:1rem;cursor:pointer}
#lg-panel .pn-l{overflow-y:auto;display:grid;gap:2px;padding:6px}
#lg-panel .pn-it{display:grid;grid-template-columns:46px 1fr;gap:10px;align-items:center;padding:8px;border-radius:12px;border-left:3px solid transparent}
#lg-panel .pn-it.new{background:rgba(242,193,78,.12);border-left-color:var(--rc)}
#lg-panel .pn-it .ic{width:46px;height:46px}#lg-panel .pn-it b{display:block;font-size:.92rem}#lg-panel .pn-it em{font-style:normal;padding:0 6px;border-radius:999px;background:var(--rc);color:#0b1020;font-size:.72rem}
#lg-panel .pn-it{cursor:pointer}#lg-panel .pn-it:hover,#lg-panel .pn-it:focus-visible,#lg-panel .pn-it.open{background:rgba(242,193,78,.10);outline:0}#lg-panel .pn-it .pn-d{display:none;margin:6px 0 0;font-size:.82rem;line-height:1.4;color:var(--text,#e8edf7)}#lg-panel .pn-it:hover .pn-d,#lg-panel .pn-it:focus-visible .pn-d,#lg-panel .pn-it.open .pn-d{display:block}
#lg-panel .pn-it span{font-size:.78rem;color:var(--muted,#9aa7c2)}#lg-panel .pn-e{padding:18px 12px;color:var(--muted,#9aa7c2);line-height:1.5}
#lg-panel .pn-f{display:block;text-align:center;padding:12px;font-weight:700;color:var(--gold,#f2c14e);text-decoration:none;border-top:1px solid var(--line-soft,rgba(255,255,255,.1))}
@media (prefers-reduced-motion:reduce){.lg-toast,.lg-toast .ic,.lg-toast::before{animation:none}}`;
    document.head.appendChild(s);
  }
  function toast(a, v, isCount) {
    css();
    let box = document.getElementById("lg-toasts"); if (!box) { box = document.createElement("div"); box.id = "lg-toasts"; document.body.appendChild(box); }
    const R = RAR[a.r], el = document.createElement("div"); el.className = "lg-toast"; el.style.setProperty("--rc", R.c);
    const sp = Array.from({ length: 10 }, (_, i) => { const ang = (i / 10) * Math.PI * 2, d = 40 + (i % 3) * 16; return `<i style="left:36px;top:50%;--dx:${Math.cos(ang) * d}px;--dy:${Math.sin(ang) * d}px;animation-delay:${0.25 + (i % 4) * 0.05}s"></i>`; }).join("");
    el.innerHTML = `${sp}<div class="ic">${icon(a.g, a.r)}</div><div><small>${isCount ? LX("¡Otra vez!", "Again!", "Muli!") : LX("¡Logro desbloqueado!", "Achievement unlocked!", "Na-unlock ang achievement!")} · ${R.n}</small><b>${esc(a.name)}${a.cnt && v > 1 ? `<em class="x" style="font-style:normal">×${v}</em>` : ""}</b><span>${esc(a.desc)}</span></div>`;
    box.appendChild(el);
    if (window.SFX && SFX.achievement) SFX.achievement(a.r);
    const close = () => { el.classList.add("out"); setTimeout(() => el.remove(), 450); };
    el.addEventListener("click", close); setTimeout(close, a.r === "mythic" || a.r === "legendary" ? 9000 : 6500);
  }
  // Compara con lo que el jugador ya había visto y avisa de lo nuevo (hasta 3 a la vez; el resto se resume)
  // partner: en torneos de duos, la Ronin personal del compañero (los logros son de la pareja)
  async function check(db, wallet, tours, partner) {
    try {
      const w = norm(wallet), w2 = norm(partner); if (!w) return;
      tours = tours || (await loadAll(db));
      const pk = w2 ? [w, w2].sort().join("+") : w;
      // Quién se evalúa: el duo (si hay compañero) o la persona; quien juega solo dentro de un torneo de duos tiene su propia cuenta aparte
      const cand = w2 ? [[build(tours, "team").get(pk), "axieLogrosD_" + pk]] : [[build(tours, "solo").get(w), "axieLogros_" + w], [build(tours, "team").get(w), "axieLogrosS_" + w]];
      const out = { P: null, news: [], first: false }, news = [];
      cand.forEach(([P, key]) => {
        if (!P) return;
        let seen = {}; try { seen = JSON.parse(localStorage.getItem(key) || "{}") || {}; } catch (e) {}
        const first = !Object.keys(seen).length, now = {};
        evaluate(P).forEach((r) => { if (!r.done) return; const val = r.a.cnt ? r.v : 1; now[r.a.id] = val; if (!(r.a.id in seen)) news.push([r.a, val, false]); else if (r.a.cnt && val > seen[r.a.id]) news.push([r.a, val, true]); });
        try { localStorage.setItem(key, JSON.stringify(now)); } catch (e) {}
        if (!out.P) { out.P = P; out.first = first; }
      });
      if (!out.P) return;
      news.sort((x, y) => RAR[y[0].r].w - RAR[x[0].r].w);
      if (news.length) pushHist(w, news);
      news.slice(0, 3).forEach((n, i) => setTimeout(() => toast(n[0], n[1], n[2]), i * 1800));
      if (news.length > 3) setTimeout(() => { css(); const box = document.getElementById("lg-toasts"); const el = document.createElement("div"); el.className = "lg-toast"; el.style.setProperty("--rc", "#f2c14e"); el.innerHTML = `<div class="ic">${icon("star", "legendary")}</div><div><small>Y hay más</small><b>+${news.length - 3} logros</b><span>Míralos todos en la Sala de la Fama.</span></div>`; box.appendChild(el); el.addEventListener("click", () => (location.href = "hall.html")); setTimeout(() => el.remove(), 7000); }, 3 * 1800);
      out.news = news; return out;
    } catch (e) { /* sin permisos o sin red: no molesta */ }
  }
  // Para torneo.js: comprueba como mucho una vez por minuto, o cuando cambió el número de series terminadas
  let lastRun = 0, lastSig = "";
  function maybe(db, wallet, sig, partner) {
    const t = Date.now(); if (!wallet || (sig === lastSig && t - lastRun < 60000) || t - lastRun < 8000) return;
    lastRun = t; lastSig = sig; check(db, wallet, undefined, partner);
  }

  // ---------- Campana: historial de logros ----------
  const HK = (w) => "axieLogHist_" + w, RK = (w) => "axieLogRead_" + w;
  const myWal = () => { try { return norm(localStorage.axieWallet || ""); } catch (e) { return ""; } };
  const histOf = (w) => { try { return JSON.parse(localStorage.getItem(HK(w)) || "[]") || []; } catch (e) { return []; } };
  const readAt = (w) => { try { return +(localStorage.getItem(RK(w)) || 0); } catch (e) { return 0; } };
  function pushHist(w, news) {
    const h = histOf(w), t = Date.now(); news.forEach((n, i) => h.unshift({ id: n[0].id, v: n[1], rep: n[2], t: t + (news.length - i), f: n[3] ? 1 : 0 }));
    try { localStorage.setItem(HK(w), JSON.stringify(h.slice(0, 100))); } catch (e) {} paintBell();
  }
  function paintBell() {
    const w = myWal(), n = w ? histOf(w).filter((x) => x.t > readAt(w)).length : 0;
    document.querySelectorAll("[data-bell]").forEach((b) => { let k = b.querySelector(".bd"); if (n) { if (!k) { k = document.createElement("span"); k.className = "bd"; b.appendChild(k); } k.textContent = n > 9 ? "9+" : n; } else if (k) k.remove(); });
  }
  const ago = (t) => { const s = Math.max(0, (Date.now() - t) / 1000); return s < 90 ? "hace un momento" : s < 3600 ? `hace ${Math.round(s / 60)} min` : s < 86400 ? `hace ${Math.round(s / 3600)} h` : `hace ${Math.round(s / 86400)} d`; };
  // Quita de la campana los logros que ya no se tienen (por ejemplo, porque borraron o ocultaron el torneo donde se ganaron)
  async function prune(db) {
    const w = myWal(); if (!w) return false;
    try {
      const tours = await loadAll(db), ok = new Set(), P = build(tours).get(w);
      if (P) evaluate(P).forEach((r) => r.done && ok.add(r.a.id)); else { try { localStorage.removeItem("axieLogros_" + w); } catch (e) {} }
      build(tours, "team").forEach((T) => { if ((T.members && T.members.includes(w)) || T.key === w) evaluate(T).forEach((r) => r.done && ok.add(r.a.id)); });
      const h = histOf(w), keep = h.filter((x) => ok.has(x.id) || (x.f && Date.now() - x.t < 3600000)); // los avisos de prueba duran 1 hora
      if (keep.length === h.length) return false;
      localStorage.setItem(HK(w), JSON.stringify(keep)); paintBell(); return true;
    } catch (e) { return false; }
  }
  function closePanel() { const p = document.getElementById("lg-panel"); if (p) p.remove(); }
  function openPanel(again) {
    css(); if (document.getElementById("lg-panel")) { if (again) closePanel(); else return closePanel(); }
    if (!again && window.firebase && firebase.apps.length && window.authReady) window.authReady.then(() => prune(firebase.database())).then((ch) => { if (ch && document.getElementById("lg-panel")) openPanel(true); }).catch(() => {});
    const w = myWal(), h = w ? histOf(w) : [], last = w ? readAt(w) : 0;
    const items = h.map((x) => { const a = ACH.find((q) => q.id === x.id) || ACH_D.find((q) => q.id === x.id); if (!a) return ""; const R = RAR[a.r];
      return `<div class="pn-it${x.t > last ? " new" : ""}" style="--rc:${R.c}" tabindex="0" role="button" aria-expanded="false" title="${esc(a.name)}: ${esc(a.desc)}"><div class="ic">${icon(a.g, a.r)}</div><div><b>${esc(a.name)}${a.cnt && x.v > 1 ? ` <em>×${x.v}</em>` : ""}</b><span>${x.rep ? "Otra vez · " : ""}${R.n} · ${ago(x.t)}</span><p class="pn-d">${esc(a.desc)}</p></div></div>`; }).join("");
    const p = document.createElement("div"); p.id = "lg-panel";
    p.innerHTML = `<div class="pn-h"><b>🔔 ${LX("Historial de logros", "Achievement history", "Kasaysayan ng achievements")}</b><button type="button" class="pn-x" aria-label="${LX("Cerrar", "Close", "Isara")}">✕</button></div><div class="pn-l">${items || `<p class="pn-e">${w ? LX("Todavía no has desbloqueado logros. ¡Gana tu primera serie!", "You have not unlocked any achievements yet. Win your first series!", "Wala ka pang na-unlock na achievement. Manalo ng una mong serye!") : LX("Para ver tus logros entra a un torneo con tu código o escribe tu wallet en la Sala de la Fama.", "To see your achievements, enter a tournament with your code or type your wallet in the Hall of Fame.", "Para makita ang achievements mo, pumasok sa torneo gamit ang code mo o i-type ang wallet mo sa Hall of Fame.")}</p>`}</div><a class="pn-f" href="hall.html">🏛️ Ir a la Sala de la Fama →</a>`;
    document.body.appendChild(p);
    if (w) { try { localStorage.setItem(RK(w), String(Date.now() + 1000)); } catch (e) {} paintBell(); }
    p.querySelector(".pn-x").addEventListener("click", closePanel);
    const tog = (it) => { const on = !it.classList.contains("open"); p.querySelectorAll(".pn-it.open").forEach((q) => { q.classList.remove("open"); q.setAttribute("aria-expanded", "false"); }); if (on) { it.classList.add("open"); it.setAttribute("aria-expanded", "true"); } };
    p.addEventListener("click", (e) => { const it = e.target.closest(".pn-it"); if (it) tog(it); });
    p.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { const it = e.target.closest(".pn-it"); if (it) { e.preventDefault(); tog(it); } } });
  }
  function initBell() {
    css();
    document.querySelectorAll("[data-theme-toggle]").forEach((tb) => {
      if (tb.parentNode.querySelector("[data-bell]")) return;
      const b = document.createElement("button"); b.type = "button"; b.className = tb.className + " lg-bell"; b.setAttribute("data-bell", ""); b.setAttribute("aria-label", LX("Historial de logros", "Achievement history", "Kasaysayan ng achievements")); b.title = LX("Historial de logros", "Achievement history", "Kasaysayan ng achievements"); b.textContent = "🔔";
      tb.parentNode.insertBefore(b, tb);
    });
    paintBell();
    if (window.authReady && window.firebase) window.authReady.then(() => prune(firebase.database())).catch(() => {}); // al entrar, limpia lo de torneos que ya no existen
    document.addEventListener("click", (e) => { if (e.target.closest("[data-bell]")) { e.stopPropagation(); openPanel(); } else if (!e.target.closest("#lg-panel")) closePanel(); }, true);
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") closePanel(); });
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", initBell) : initBell();
  // Aviso de prueba: solo muestra la notificación (con su sonido) y lo apunta en la campana; no guarda ningún logro
  function fake(id) {
    const a = ACH.find((q) => q.id === id) || ACH_D.find((q) => q.id === id); if (!a) return;
    toast({ ...a, name: a.name + " 🧪" }, 1, false);
    const w = myWal(); if (w) pushHist(w, [[a, 1, false, true]]);
  }

  // ---------- Cara a cara (historial entre dos jugadores o dos duos) ----------
  // Se reconoce a cada persona por su Ronin personal (y a cada duo por las dos). Solo cuentan las series terminadas con los dos puestos conocidos.
  const hKey = (t, s, kind) => { const a = norm((t.pw || {})[s]); if (!a) return ""; if (kind === "solo") return a; const b = norm((t.pw2 || {})[s]); return b && b !== a ? [a, b].sort().join("+") : a; };
  const hName = (t, s, kind) => ((t.players || {})[s] || {}).name || (kind === "solo" ? "Jugador " : "Duo ") + s;
  function h2hAdd(M, t, kind) {
    kind = kind || "solo"; const tier = tierOf(t);
    Object.values(t.bracket || {}).forEach((m) => {
      if (!m || !m.a || !m.b || !m.winner) return;
      const ka = hKey(t, m.a, kind), kb = hKey(t, m.b, kind); if (!ka || !kb || ka === kb) return;
      const aWon = +m.winner === +m.a, ra = m.wa || 0, rb = m.wb || 0, ga = ra - (m.id === "GF" ? 1 : 0); // en la Gran Final, A ya empieza con 1
      const pk = ka < kb ? ka + "|" + kb : kb + "|" + ka; let r = M.get(pk); if (!r) { r = { k: ka < kb ? [ka, kb] : [kb, ka], list: [] }; M.set(pk, r); }
      r.list.push({ tid: t.id, tn: t.name || "", tier: tier.k, tierName: tier.n, size: t.size, mid: m.id, br: m.br, round: m.round, bo: m.bo, at: m.at || 0, created: t.created || 0, ka, kb, sa: m.a, sb: m.b, na: hName(t, m.a, kind), nb: hName(t, m.b, kind), w: aWon ? ka : kb, ra, rb, ga: m.ff ? null : ga, gb: m.ff ? null : rb, ff: !!m.ff });
    });
  }
  function h2hBuild(tours, kind) { kind = kind || "solo"; const M = new Map(); (tours || []).filter((t) => (t.mode === "duo") === (kind !== "solo")).forEach((t) => h2hAdd(M, t, kind)); return M; }
  // maps: un Map o varios (se suman sin repetir series). Devuelve el balance visto desde "a".
  function h2hVs(maps, a, b) {
    const pk = a < b ? a + "|" + b : b + "|" + a, seen = new Set(), list = [], names = {};
    [].concat(maps).forEach((M) => { const r = M && M.get(pk); if (r) r.list.forEach((x) => { const id = x.tid + "/" + x.mid; if (!seen.has(id)) { seen.add(id); list.push(x); } }); });
    list.sort((x, y) => (y.created - x.created) || (y.at - x.at));
    let aw = 0, bw = 0, ag = 0, bg = 0;
    list.slice().reverse().forEach((x) => { names[x.ka] = x.na; names[x.kb] = x.nb; x.w === a ? aw++ : bw++; if (x.ga != null) { ag += x.ka === a ? x.ga : x.gb; bg += x.ka === a ? x.gb : x.ga; } });
    const n = list.length, pa = n ? Math.round((aw / n) * 100) : 0;
    const gt = ag + bg, pga = gt ? Math.round((ag / gt) * 100) : 0;
    return { a, b, aw, bw, ag, bg, n, pa, pb: n ? 100 - pa : 0, pga, pgb: gt ? 100 - pga : 0, list, names };
  }
  // Rivales de una persona/duo: [{ key, n }] del que más se ha enfrentado al que menos
  function h2hRivals(M, key) { const out = []; M.forEach((r) => { if (r.k.includes(key)) out.push({ key: r.k[0] === key ? r.k[1] : r.k[0], n: r.list.length }); }); return out.sort((x, y) => y.n - x.n); }
  function h2hTop(M, lim) { return [...M.values()].map((r) => ({ a: r.k[0], b: r.k[1], n: r.list.length })).sort((x, y) => y.n - x.n).slice(0, lim || 6); }
  window.Logros = { h2hAdd, h2hBuild, h2hVs, h2hRivals, h2hTop, h2hKey: hKey, fake, ACH, ACH_D, RAR, icon, build, evaluate, loadAll, check, maybe, norm, tierOf, toast, esc };
})();
