// Idiomas: español (es), inglés (en) y filipino (fil). Cada clave: [es, en, fil]
(function () {
  const D = {
    // Bienvenida
    wTitle: ["🏆 Comunidad de torneos de Axie Classic", "🏆 Axie Classic Tournament Community", "🏆 Komunidad ng mga Torneo ng Axie Classic"],
    wP1: ["¡Bienvenido! 🎮 Aquí nos reunimos para revivir la emoción de las batallas clásicas con la mejor vibra.", "Welcome! 🎮 We gather here to relive the thrill of classic battles with the best vibes.", "Maligayang pagdating! 🎮 Dito tayo nagtitipon para balikan ang saya ng mga klasikong laban sa magandang samahan."],
    wP2: ["Prepara tu equipo, disfruta cada jugada y recuerda que lo más importante es pasarla bien y compartir el juego en buena compañía.", "Get your team ready, enjoy every play, and remember that the most important thing is to have fun and share the game in good company.", "Ihanda ang iyong koponan, i-enjoy ang bawat laro, at tandaan na ang pinakamahalaga ay magsaya at ibahagi ang laro sa magandang samahan."],
    wP3: ["¡Nos vemos en la arena! ⚔️😄", "See you in the arena! ⚔️😄", "Magkita-kita tayo sa arena! ⚔️😄"],
    wNick: ["Para empezar, ¿cuál es tu nick?", "To start, what's your nick?", "Para magsimula, ano ang iyong nick?"],
    wNickPh: ["Tu nick (máx. 20 caracteres)", "Your nick (max. 20 characters)", "Ang iyong nick (hanggang 20 titik)"],
    wGo: ["Entrar a la arena", "Enter the arena", "Pumasok sa arena"],
    wHint: ["Tu usuario es tu nombre en el sitio. En cada torneo podrás usar otro apodo si quieres.", "Your username is your name on the site. In each tournament you can use a different nickname if you like.", "Ang username mo ang iyong pangalan sa site. Sa bawat torneo, puwede kang gumamit ng ibang palayaw kung gusto mo."],
    wReg: ["Crear mi perfil", "Create my profile", "Gumawa ng profile ko"],
    wIn: ["Ya tengo perfil · Entrar", "I already have a profile · Sign in", "May profile na ako · Pumasok"],
    wSkip: ["Solo quiero mirar por ahora", "I just want to watch for now", "Manood lang muna ako"],
    helloLbl: ["Hola,", "Hi,", "Kumusta,"],
    helloOpen: ["Ver mi perfil", "View my profile", "Tingnan ang profile ko"],
    helloPhoto: ["Toca aquí para poner tu foto", "Tap here to add your photo", "I-tap dito para maglagay ng larawan"],
    // Menú
    brandSub: ["Arena de baneos y torneos", "Ban arena and tournaments", "Arena ng ban at mga torneo"],
    heroH: ["Elige cómo jugar", "Choose how to play", "Piliin kung paano maglaro"],
    heroP: ["Baneos en vivo con espectadores, torneos de doble eliminación y modo local en una sola pantalla.", "Live bans with spectators, double-elimination tournaments and local mode on a single screen.", "Live na ban na may mga manonood, double-elimination na mga torneo at local mode sa iisang screen."],
    nameLbl: ["Tu nick (opcional)", "Your nick (optional)", "Iyong nick (opsyonal)"],
    namePh: ["Así te verán los demás", "This is how others will see you", "Ganito ka makikita ng iba"],
    hallT: ["Sala de la Fama", "Hall of Fame", "Hall of Fame"],
    hallD: ["El salón de los gladiadores: ranking, campeones y más de 25 logros con insignias que se desbloquean en cada torneo.", "The gladiators' hall: ranking, champions and 25+ achievements with badges unlocked in every tournament.", "Ang bulwagan ng mga gladiator: ranking, mga kampeon at mahigit 25 achievement na may badge sa bawat torneo."],
    bqT: ["Mi baúl de Axies", "My Axie chest", "Aking kaban ng Axie"],
    bqD: ["Guarda tus Axies una sola vez y úsalos en todos los torneos, sin buscar sus IDs de nuevo. Solo tú puedes verlos.", "Save your Axies once and use them in every tournament, no more hunting for IDs. Only you can see them.", "I-save ang iyong mga Axie nang isang beses at gamitin sa lahat ng torneo. Ikaw lang ang makakakita."],
    bqGo: ["Abrir mi baúl", "Open my chest", "Buksan ang kaban"],
    hallGo: ["Entrar a la sala", "Enter the hall", "Pumasok sa bulwagan"],
    tTitle: ["Torneo", "Tournament", "Torneo"],
    tDesc: ["Brackets de 4, 8 o 16 jugadores, sorteo con carrera de Axies y una sala de baneos para cada partida.", "Brackets for 4, 8 or 16 players, a draw using an Axie race, and a ban room for every match.", "Mga bracket para sa 4, 8 o 16 manlalaro, draw gamit ang karera ng mga Axie, at ban room para sa bawat laban."],
    tCodePh: ["¿Eres participante? Pega tu código", "Are you a participant? Paste your code", "Kalahok ka ba? I-paste ang iyong code"],
    enter: ["Entrar", "Enter", "Pumasok"],
    tSee: ["Ver torneos", "View tournaments", "Tingnan ang mga torneo"],
    sTitle: ["PVP con baneos en vivo", "PVP with live bans", "PVP na may live na ban"],
    sDesc: ["Reta a un rival 1 contra 1, cada uno desde su propio dispositivo. Los dos banean por turnos. El primer baneo es oculto y secreto de verdad: solo tú puedes verlo. Cualquiera puede ver el duelo de baneos en directo.", "Challenge a rival 1 vs 1, each one from their own device. You ban in turns. The first ban is hidden and truly secret: only you can see it. Anyone can watch the ban duel live.", "Hamunin ang kalaban 1 vs 1, bawat isa mula sa sarili niyang device. Salitan kayong magba-ban. Ang unang ban ay nakatago at tunay na lihim: ikaw lang ang makakakita. Puwedeng panoorin ng sinuman ang duelo ng ban nang live."],
    sPh: ["¿Tienes un código? Ej: K7M2P", "Have a code? E.g. K7M2P", "May code ka ba? Hal: K7M2P"],
    sCreate: ["Crear sala", "Create room", "Gumawa ng silid"],
    lTitle: ["Modo local", "Local mode", "Local mode"],
    lDesc: ["Una sola pantalla y una persona maneja todo. Una cortina de privacidad tapa el baneo secreto.", "One screen and one person runs everything. A privacy curtain hides the secret ban.", "Isang screen at isang tao ang nagpapatakbo ng lahat. Tinatakpan ng privacy curtain ang lihim na ban."],
    lPlay: ["Jugar local", "Play local", "Maglaro nang local"],
    aTitle: ["Acceder como administrador", "Sign in as administrator", "Mag-sign in bilang administrator"],
    aState: ["Con un código de administrador puedes crear y dirigir torneos.", "With an administrator code you can create and run tournaments.", "Gamit ang administrator code, maaari kang gumawa at magpatakbo ng mga torneo."],
    aStateOn: ["✅ Acceso activo: {n}. Ya puedes crear y administrar torneos.", "✅ Access active: {n}. You can now create and manage tournaments.", "✅ Aktibo ang access: {n}. Maaari ka nang gumawa at mamahala ng mga torneo."],
    aPh: ["Código de administrador", "Administrator code", "Administrator code"],
    aAct: ["Activar", "Activate", "I-activate"],
    aCreate: ["Crear un torneo →", "Create a tournament →", "Gumawa ng torneo →"],
    aOwner: ["Soy el dueño (panel supremo)", "I'm the owner (supreme panel)", "Ako ang may-ari (supreme panel)"],
    aLeave: ["Quitar mi acceso", "Remove my access", "Alisin ang aking access"],
    foot: ["Hecho para la comunidad de Axie Infinity Classic", "Made for the Axie Infinity Classic community", "Ginawa para sa komunidad ng Axie Infinity Classic"],
    // Página de torneos
    tLoan: ["Voy a jugar con una", "I'm going to play with a", "Maglalaro ako gamit ang"],
    tMe: ["Mi inscripción", "My registration", "Aking pagpaparehistro"],
    tMePriv: ["🔐 tus Axies son privados", "🔐 your Axies are private", "🔐 pribado ang iyong mga Axie"],
    tMeShow: ["Mostrar", "Show", "Ipakita"],
    tMeHide: ["Ocultar", "Hide", "Itago"],
    tLoanB: ["cuenta secundaria", "secondary account", "pangalawang account"],
    pArena: ["🏠 Menú principal", "🏠 Main menu", "🏠 Pangunahing menu"],
    pTitle: ["Torneos Axie Classic", "Axie Classic Tournaments", "Mga Torneo ng Axie Classic"],
    pAll: ["← Todos los torneos", "← All tournaments", "← Lahat ng torneo"],
    pH2: ["Torneos", "Tournaments", "Mga Torneo"],
    pSub: ["Entra con tu código si participas, mira un torneo en vivo o crea uno nuevo.", "Enter with your code if you take part, watch a tournament live or create a new one.", "Pumasok gamit ang iyong code kung kalahok ka, manood ng torneo nang live o gumawa ng bago."],
    pCodeH: ["Entrar con mi código", "Enter with my code", "Pumasok gamit ang aking code"],
    pCodeP: ["Participantes, ayudantes y administradores: pega tu código de acceso o abre el enlace que te enviaron.", "Participants, helpers and administrators: paste your access code or open the link you were sent.", "Mga kalahok, katulong at administrator: i-paste ang iyong access code o buksan ang link na ipinadala sa iyo."],
    pListH: ["🏆 Torneos", "🏆 Tournaments", "🏆 Mga Torneo"],
    pListP: ["Cualquiera puede abrir un torneo para ver el progreso, los equipos y los brackets.", "Anyone can open a tournament to see the progress, the teams and the brackets.", "Kahit sino ay maaaring magbukas ng torneo para makita ang progreso, mga koponan at mga bracket."],
    pLoading: ["Cargando…", "Loading…", "Naglo-load…"],
    pCreateH: ["➕ Crear un torneo", "➕ Create a tournament", "➕ Gumawa ng torneo"],
    pLock: ["Solo los administradores autorizados pueden crear torneos. Si el administrador supremo te dio un código de administrador, escríbelo aquí.", "Only authorized administrators can create tournaments. If the supreme administrator gave you an administrator code, enter it here.", "Mga awtorisadong administrator lamang ang maaaring gumawa ng torneo. Kung binigyan ka ng supreme administrator ng administrator code, ilagay ito rito."],
    pAdminName: ["Nombre del administrador del torneo (viene con tu usuario; puedes cambiarlo)", "Tournament administrator name (defaults to your username; you can change it)", "Pangalan ng administrator ng torneo (default ang username mo; puwede mong palitan)"],
    pTName: ["Nombre del torneo", "Tournament name", "Pangalan ng torneo"],
    pPlayers: ["Participantes", "Players", "Mga manlalaro"],
    pFormat: ["Formato de las series", "Series format", "Format ng mga serye"],
    pF5: ["Series mejor de 5 (ganar 3) · Gran Final mejor de 7", "Best-of-5 series (win 3) · Grand Final best of 7", "Best of 5 na serye (manalo ng 3) · Grand Final best of 7"],
    pF3: ["Series mejor de 3 (ganar 2) · Gran Final mejor de 5", "Best-of-3 series (win 2) · Grand Final best of 5", "Best of 3 na serye (manalo ng 2) · Grand Final best of 5"],
    pF1: ["Series de 1 partida · Gran Final mejor de 3", "Single-game series · Grand Final best of 3", "Isang laro bawat serye · Grand Final best of 3"],
    p4: ["4 jugadores", "4 players", "4 manlalaro"],
    p8: ["8 jugadores", "8 players", "8 manlalaro"],
    p6: ["6 jugadores", "6 players", "6 manlalaro"],
    p16: ["16 jugadores", "16 players", "16 manlalaro"],
    pCreate: ["Crear torneo", "Create tournament", "Gumawa ng torneo"],
    tabPlayers: ["👥 Participantes", "👥 Players", "👥 Mga Kalahok"],
    tabDraw: ["🎲 Sorteo", "🎲 Draw", "🎲 Draw"],
    // Arena
    hReset: ["🔄 Reiniciar", "🔄 Restart", "🔄 I-restart"],
    hHome: ["🏠 Inicio", "🏠 Home", "🏠 Home"],
    hStart: ["📝 Marcar resultados", "📝 Mark results", "📝 Itala ang resulta"],
    hUndo: ["↩ Deshacer", "↩ Undo", "↩ I-undo"],
    sumTitle: ["⚔️ Draft restante de cada jugador", "⚔️ Remaining draft of each player", "⚔️ Natitirang draft ng bawat manlalaro"],
    phLobby: ["Elige cómo quieres jugar para empezar", "Choose how you want to play to start", "Piliin kung paano mo gustong maglaro para magsimula"],
    phCall: ["{n} elige un lado de la moneda: Cara o Cruz", "{n} picks a side of the coin: Heads or Tails", "Pipili si {n} ng panig ng barya: Ulo o Buntot"],
    phFlip: ["Lanzando la moneda…", "Flipping the coin…", "Inihahagis ang barya…"],
    phDecide: ["¡{n} ganó la moneda! Decide quién tiene el último baneo", "{n} won the coin! Decide who gets the last ban", "Nanalo si {n} sa barya! Magpasya kung sino ang may huling ban"],
    phBlindP: ["Baneo oculto: {n} elige 1 Axie de {o}", "Hidden ban: {n} picks 1 Axie from {o}", "Nakatagong ban: pipili si {n} ng 1 Axie ni {o}"],
    phBlindWatch: ["Baneo oculto en curso", "Hidden ban in progress", "Nagaganap ang nakatagong ban"],
    phBlindSent: ["Tu baneo está enviado. Esperando al rival", "Your ban is sent. Waiting for your rival", "Naipadala na ang iyong ban. Hinihintay ang kalaban"],
    phBlindPick: ["Elige 1 Axie del rival; nadie lo verá hasta que ambos confirmen", "Pick 1 rival Axie; nobody will see it until both confirm", "Pumili ng 1 Axie ng kalaban; walang makakakita hanggang makumpirma ng dalawa"],
    phReady: ["{c}/2 listos", "{c}/2 ready", "{c}/2 handa"],
    phSeq: ["Baneo secuencial ({k}/{t}){l}: turno de {n}", "Sequential ban ({k}/{t}){l}: {n}'s turn", "Sunud-sunod na ban ({k}/{t}){l}: turn ni {n}"],
    phLast: [" [ÚLTIMO BAN]", " [LAST BAN]", " [HULING BAN]"],
    phDone: ["¡Baneos completados! Pulsa VER DRAFT para ver los Axies que le quedan a cada jugador", "Bans complete! Press VIEW DRAFT to see each player's remaining Axies", "Tapos na ang mga ban! Pindutin ang TINGNAN ANG DRAFT para makita ang natitirang Axie ng bawat manlalaro"],
    phDoneT: ["¡Baneos completados! Pulsa VER DRAFT para ver los Axies que le quedan a cada uno. Cuando terminen de jugar, pulsa MARCAR RESULTADOS", "Bans complete! Press VIEW DRAFT to see each player's remaining Axies. When you finish playing, press MARK RESULTS", "Tapos na ang mga ban! Pindutin ang TINGNAN ANG DRAFT para makita ang natitirang Axie. Kapag tapos na kayong maglaro, pindutin ang ITALA ANG RESULTA"],
    phDoneBtn: ["VER DRAFT", "VIEW DRAFT", "TINGNAN ANG DRAFT"],
    phDoneSub: ["Draft restante", "Remaining draft", "Natitirang draft"],
    lbStart: ["INICIO", "START", "SIMULA"], lbCoin: ["MONEDA", "COIN", "BARYA"], lbOrder: ["ORDEN", "ORDER", "ORDER"], lbHidden: ["OCULTO", "HIDDEN", "LIHIM"],
    sbMode: ["Elige un modo", "Choose a mode", "Pumili ng mode"], sbDraw: ["Sorteo inicial", "Opening draw", "Unang draw"], sbSpin: ["Girando", "Spinning", "Umiikot"], sbAdv: ["Elige ventaja", "Pick advantage", "Pumili ng bentahe"],
    // Partidas del torneo
    mTitle: ["▶ Iniciar partidas", "▶ Start matches", "▶ Simulan ang mga laban"],
    mP1: ["Jugador 1", "Player 1", "Manlalaro 1"],
    mP2: ["Jugador 2", "Player 2", "Manlalaro 2"],
    mBo: ["Mejor de {bo} · gana quien llegue a {need}", "Best of {bo} · first to {need} wins", "Best of {bo} · mananalo ang unang aabot sa {need}"],
    mGfNote: [" · el invicto parte con 1 punto", " · the undefeated player starts with 1 point", " · nagsisimula sa 1 puntos ang walang talo"],
    mDoneH: ["🏆 Serie terminada", "🏆 Series finished", "🏆 Tapos na ang serye"],
    mDoneP: ["<b>{w}</b> ganó la serie {a} – {b}.", "<b>{w}</b> won the series {a} – {b}.", "Nanalo si <b>{w}</b> sa serye, {a} – {b}."],
    mBack: ["Volver al torneo", "Back to the tournament", "Bumalik sa torneo"],
    mFriendH: ["🤝 Agrega a tu rival en el juego", "🤝 Add your rival in the game", "🤝 I-add ang iyong kalaban sa laro"],
    mRonin: ["Ronin de <b>{n}</b>:", "Ronin of <b>{n}</b>:", "Ronin ni <b>{n}</b>:"],
    mNoWallet: ["Aún no está disponible.", "Not available yet.", "Hindi pa available."],
    copy: ["Copiar", "Copy", "Kopyahin"],
    copied: ["✅ Copiado", "✅ Copied", "✅ Nakopya"],
    mFriendP: ["Agréguense como amigos y jueguen con los 7 Axies que les quedaron en el draft.", "Add each other as friends and play with the 7 Axies you have left from the draft.", "I-add ang isa't isa bilang kaibigan at maglaro gamit ang 7 Axie na natira sa draft."],
    mAsk: ["¿Terminó la serie? ¿Cómo quedó?", "Is the series over? What was the final score?", "Tapos na ba ang serye? Ano ang huling score?"],
    mAskP: ["Avisen una sola vez, al final. Elige el resultado final (tu puntaje primero). Si los dos eligen lo mismo, el ganador avanza solo.", "Report once, at the end. Pick the final score (yours first). If you both pick the same, the winner advances automatically.", "Isang beses lang, sa dulo. Piliin ang huling score (una ang iyo). Kung pareho ang pinili ninyo, kusang uusad ang nanalo."],
    mIWon: ["🏆 Gané", "🏆 I won", "🏆 Nanalo ako"],
    mILost: ["Perdí", "I lost", "Natalo ako"],
    hBackT: ["← Volver al torneo", "← Back to tournament", "← Bumalik sa torneo"],
    mWon: ["Ganó {n}", "{n} won", "Nanalo si {n}"],
    mDisp: ["⏳ Los resultados no coincidieron 3 veces. La administración revisará cómo quedó la serie y lo confirmará.", "⏳ The scores did not match 3 times. The administration will review the series and confirm it.", "⏳ Hindi nagtugma ang mga score nang 3 beses. Susuriin ng administrasyon ang serye at kukumpirmahin ito."],
    mMine: ["Tu respuesta: <b>{r}</b>. Esperando la respuesta de tu rival… (puedes cambiarla)", "Your answer: <b>{r}</b>. Waiting for your rival's answer… (you can change it)", "Ang sagot mo: <b>{r}</b>. Hinihintay ang sagot ng kalaban… (maaari mo itong baguhin)"],
    mMism: ["⚠️ Los resultados no coincidieron ({vt}/3). Vuelvan a elegir cómo quedó la serie{last}.", "⚠️ The scores did not match ({vt}/3). Pick the final score again{last}.", "⚠️ Hindi nagtugma ang mga score ({vt}/3). Piliin muli ang huling score{last}."],
    mLast: [". Si vuelve a fallar, decidirá la administración", ". If it fails again, the administration will decide", ". Kung pumalya ulit, ang administrasyon ang magpapasya"],
    mHint: ["Cuando ambos elijan el mismo resultado, la serie se cierra sola y el ganador pasa de ronda.", "When both pick the same score, the series closes by itself and the winner moves on.", "Kapag pareho ang score na pinili ng dalawa, kusang magsasara ang serye at uusad ang nanalo."],
    // Sala de espera
    rRoom: ["Sala", "Room", "Silid"],
    rCopyLink: ["Copiar enlace", "Copy link", "Kopyahin ang link"],
    rLinkPrompt: ["Enlace de la sala:", "Room link:", "Link ng silid:"],
    rPlayer: ["Jugador {n}", "Player {n}", "Manlalaro {n}"],
    rFree: ["libre", "free", "bakante"],
    rPrep: ["(preparando…)", "(getting ready…)", "(naghahanda…)"],
    cTitle: ["💬 Chat del torneo", "💬 Tournament chat", "💬 Chat ng torneo"],
    cSend: ["Enviar", "Send", "Ipadala"],
    cReply: ["↩ Responder", "↩ Reply", "↩ Sumagot"],
    cReplying: ["Respondiendo a {n}", "Replying to {n}", "Sumasagot kay {n}"],
    mnT: ["💬 Mensaje mencionado", "💬 You were mentioned", "💬 Binanggit ka"],
    mnBy: ["{n} te mencionó: «{x}»", "{n} mentioned you: “{x}”", "Binanggit ka ni {n}: «{x}»"],
    mnMiss1: ["Te mencionaron en el chat mientras no estabas.", "You were mentioned in the chat while you were away.", "Binanggit ka sa chat habang wala ka."],
    mnMissN: ["Te mencionaron {c} veces en el chat mientras no estabas.", "You were mentioned {c} times in the chat while you were away.", "Binanggit ka nang {c} beses sa chat habang wala ka."],
    mnSee: ["Ver mensaje", "See message", "Tingnan"],
    mnClose: ["Cerrar", "Close", "Isara"],
    mnYou: ["🔔 Te mencionó", "🔔 Mentioned you", "🔔 Binanggit ka niya"],
    mnTo: ["📣 Mencionaste a {n}", "📣 You mentioned {n}", "📣 Binanggit mo si {n}"],
    mnHint: ["📣 Mencionarás a {n}: le llegará un aviso.", "📣 You will mention {n}: they will get an alert.", "📣 Babanggitin mo si {n}: aabisuhan siya."],
    cReact: ["Reaccionar", "React", "Mag-react"],
    cPh: ["Escribe un mensaje…", "Write a message…", "Magsulat ng mensahe…"],
    cNew1: ["1 mensaje nuevo ↓", "1 new message ↓", "1 bagong mensahe ↓"],
    cNewN: ["{n} mensajes nuevos ↓", "{n} new messages ↓", "{n} bagong mensahe ↓"],
    cMin: ["Minimizar", "Minimize", "I-minimize"],
    bkWin: ["Gan.", "Win", "Panalo"],
    bkLose: ["Perd.", "Loser", "Talo"],
    bkTap: ["Toca para ver de dónde viene", "Tap to see where it comes from", "I-tap para makita kung saan galing"],
    bkTbd: ["Por definir", "To be decided", "Hindi pa tiyak"],
    bkYou: ["tú", "you", "ikaw"],
    bkNone: ["Todavía no se sabe", "Not known yet", "Hindi pa alam"],
    bkInfoWin: ["Aquí llegará el GANADOR de la partida #{n}", "The WINNER of match #{n} will land here", "Dito mapupunta ang NANALO sa laban #{n}"],
    bkInfoLose: ["Aquí llegará el PERDEDOR de la partida #{n}", "The LOSER of match #{n} will land here", "Dito mapupunta ang TALO sa laban #{n}"],
    bkPossible: ["Pueden llegar:", "Could be:", "Maaaring dumating:"],
    bkThenVs: ["Jugará contra:", "Will play against:", "Makakalaban si:"],
    bkLgLive: ["En juego", "Playing now", "Naglalaro"],
    bkLgDone: ["Terminada", "Finished", "Tapos na"],
    bkLgMine: ["Tu partida", "Your match", "Laban mo"],
    bkLgTap: ["Toca un «Por definir» para ver de dónde viene", "Tap a “To be decided” to see where it comes from", "I-tap ang “Hindi pa tiyak” para makita ang pinanggalingan"],
    bkHelp: ["Desliza hacia los lados para ver todas las rondas. El número gris es el sembrado (su posición en el sorteo); J1 y J2 indican quién es Jugador 1 o 2 en los baneos.", "Swipe sideways to see every round. The grey number is the seed (draw position); J1 and J2 show who is Player 1 or 2 in the bans.", "I-swipe pakaliwa o pakanan para makita ang lahat ng round. Ang kulay-abong numero ay ang seed; ipinapakita ng J1 at J2 kung sino ang Manlalaro 1 o 2 sa mga ban."],
    vtLeft: ["⏳ Visitante · te quedan {m} · Crear perfil", "⏳ Visitor · {m} left · Create profile", "⏳ Bisita · {m} na lang · Gumawa ng profile"],
    vtTitle: ["⏳ Terminó tu tiempo como visitante", "⏳ Your visitor time is over", "⏳ Tapos na ang oras mo bilang bisita"],
    vtP: ["Como visitante puedes mirar 10 minutos en total. Para seguir en la comunidad crea tu perfil (es gratis y rápido) o entra si ya tienes uno. No perderás nada.", "As a visitor you can look around for 10 minutes in total. To keep going, create your profile (free and quick) or sign in if you already have one. You won't lose anything.", "Bilang bisita, 10 minuto lang ang maaari mong tingnan sa kabuuan. Para magpatuloy, gumawa ng profile (libre at mabilis) o mag-sign in kung mayroon ka na. Walang mawawala sa iyo."],
    vtUp: ["Crear mi perfil", "Create my profile", "Gumawa ng profile ko"],
    vtIn: ["Ya tengo perfil · Entrar", "I already have a profile · Sign in", "Mayroon na akong profile · Mag-sign in"],
    vtWhy: ["Crea tu perfil o entra para seguir en la comunidad.", "Create your profile or sign in to keep going in the community.", "Gumawa ng profile o mag-sign in para magpatuloy sa komunidad."],
    cWho: ["Conectados ahora", "Online now", "Online ngayon"],
    cTabChat: ["💬 Chat", "💬 Chat", "💬 Chat"],
    cTabHist: ["📜 Historial", "📜 History", "📜 Kasaysayan"],
    rOffline: ["⚪ sin conexión", "⚪ offline", "⚪ walang koneksyon"],
    rBans: ["⚔️ Baneos", "⚔️ Bans", "⚔️ Mga ban"],
    rReadyTag: ["✅ listo", "✅ ready", "✅ handa na"],
    rTake: ["Ser Jugador {n}", "Be Player {n}", "Maging Manlalaro {n}"],
    rSpecBtn: ["👀 Ser espectador", "👀 Be a spectator", "👀 Maging manonood"],
    rPlayBtn: ["🎮 Quiero jugar", "🎮 I want to play", "🎮 Gusto kong maglaro"],
    rNoteSeat: ["Los puestos son solo para quienes se enfrentan. Los demás entran como espectadores y ven todo el proceso.", "Seats are only for the players who face each other. Everyone else joins as a spectator and sees the whole process.", "Ang mga puwesto ay para lamang sa mga maglalaban. Ang iba ay papasok bilang manonood at makikita ang buong proseso."],
    rNotePick: ["Elige un puesto si vas a jugar. Si no te enfrentas, entra como espectador y ve todo el proceso.", "Pick a seat if you are going to play. If you are not facing anyone, join as a spectator and see the whole process.", "Pumili ng puwesto kung maglalaro ka. Kung hindi ka lalaban, pumasok bilang manonood at makita ang buong proseso."],
    rNoteSpec: ["👀 Estás como espectador: ves todo el proceso. Los puestos son solo para quienes se enfrentan.", "👀 You are a spectator: you see the whole process. Seats are only for the players who face each other.", "👀 Manonood ka: makikita mo ang buong proseso. Ang mga puwesto ay para lamang sa mga maglalaban."],
    rIdsLabel: ["Tus 10 Axies (pega los IDs separados por espacios, comas o saltos de línea)", "Your 10 Axies (paste the IDs separated by spaces, commas or new lines)", "Ang iyong 10 Axie (i-paste ang mga ID na pinaghihiwalay ng espasyo, kuwit o bagong linya)"],
    rIdsLock: ["🔒 Tus 10 Axies ya están guardados desde tu inscripción en el torneo y no se pueden cambiar aquí. Solo pulsa «Listo».", "🔒 Your 10 Axies are already saved from your tournament registration and cannot be changed here. Just press “Ready”.", "🔒 Naka-save na ang iyong 10 Axie mula sa pagpaparehistro sa torneo at hindi na mababago rito. Pindutin lang ang “Handa na”."],
    rReady: ["Listo", "Ready", "Handa na"],
    rUnready: ["Cancelar listo", "Cancel ready", "Kanselahin ang handa"],
    rLeave: ["Salir de la sala", "Leave the room", "Umalis sa silid"],
    rNeed10: ["Ingresa 10 IDs distintos.", "Enter 10 different IDs.", "Maglagay ng 10 magkakaibang ID."],
    mLoading: ["Cargando la partida del torneo…", "Loading the tournament match…", "Nilo-load ang laban ng torneo…"]
  };
  const LANGS = { es: "Español", en: "English", fil: "Tagalog" };
  const norm = (l) => { l = String(l || "").toLowerCase(); return l.startsWith("es") ? "es" : l.startsWith("fil") || l.startsWith("tl") ? "fil" : l.startsWith("en") ? "en" : "es"; };
  let lang = "es";
  try { lang = LANGS[localStorage.axieLang] ? localStorage.axieLang : norm(navigator.language); } catch (e) { lang = norm(navigator.language); }
  const idx = () => ({ es: 0, en: 1, fil: 2 }[lang]);
  const t = (k, v) => {
    const row = D[k]; let s = row ? row[idx()] || row[0] : k;
    if (v) Object.keys(v).forEach((x) => (s = s.split("{" + x + "}").join(v[x])));
    return s;
  };
  function apply() {
    document.documentElement.lang = lang === "fil" ? "fil" : lang;
    document.querySelectorAll("[data-i18n]").forEach((e) => (e.textContent = t(e.dataset.i18n)));
    document.querySelectorAll("[data-i18n-ph]").forEach((e) => (e.placeholder = t(e.dataset.i18nPh)));
    document.querySelectorAll("[data-lang-select]").forEach((s) => (s.value = lang));
    document.dispatchEvent(new CustomEvent("langchange", { detail: lang }));
  }
  function makeSelect() {
    const s = document.createElement("select");
    s.className = "lang-sel"; s.setAttribute("data-lang-select", ""); s.setAttribute("aria-label", "Idioma / Language / Wika");
    s.innerHTML = Object.entries(LANGS).map(([k, v]) => `<option value="${k}">${v}</option>`).join("");
    s.value = lang;
    return s;
  }
  document.addEventListener("change", (e) => {
    if (!e.target.matches("[data-lang-select]")) return;
    lang = e.target.value;
    try { localStorage.axieLang = lang; } catch (err) { /* sin almacenamiento */ }
    apply();
  });
  window.I18N = { t, apply, makeSelect, get lang() { return lang; } };
  window.t = t;
  // Un selector junto a cada botón de tema
  const init = () => { document.querySelectorAll("[data-theme-toggle]").forEach((b) => { if (!b.previousElementSibling || !b.previousElementSibling.matches("[data-lang-select]")) b.parentNode.insertBefore(makeSelect(), b); }); apply(); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
