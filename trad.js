// Traductor de la vista del torneo: cambia al idioma elegido los textos fijos que se pintan en español
// (estados, rondas, botones, avisos…) sin tocar lo que escriben las personas (nombres, mensajes, motivos).
// Funciona sobre lo ya dibujado y se vuelve a aplicar solo cuando la pantalla cambia o cambia el idioma.
(function () {
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const R = []; // [RegExp, en, fil]
  const x = (es, en, fil) => R.push([new RegExp("^(\\s*)" + esc(es) + "(\\s*)$"), "$1" + en + "$2", "$1" + fil + "$2"]); // frase completa
  const p = (re, en, fil) => R.push([new RegExp(re, "g"), en, fil]); // trozo dentro de un texto (con grupos $1, $2…)

  // ---- Estados y cabecera del torneo ----
  x("🟢 TORNEO EN PROGRESO", "🟢 TOURNAMENT IN PROGRESS", "🟢 NAGAGANAP ANG TORNEO");
  x("🟡 Inscripciones abiertas", "🟡 Registration open", "🟡 Bukas ang rehistrasyon");
  x("🏁 Finalizado", "🏁 Finished", "🏁 Tapos na"); x("⛔ Cancelado", "⛔ Cancelled", "⛔ Kanselado");
  p("\\bEn progreso\\b", "In progress", "Isinasagawa"); p("\\bInscripciones abiertas\\b", "Registration open", "Bukas ang rehistrasyon");
  x("Administrador:", "Administrator:", "Administrator:"); p("^(\\s*)Vacantes: (\\d+)", "$1Vacancies: $2", "$1Bakante: $2");
  p("^(\\s*)(\\d+) jugadores\\s*$", "$1$2 players", "$1$2 manlalaro");
  x("✍️ Sorteo manual", "✍️ Manual draw", "✍️ Manu-manong draw");
  x("✍️ Este sorteo fue hecho manualmente por el administrador.", "✍️ This draw was done manually by the administrator.", "✍️ Manu-mano itong ginawa ng administrator.");
  x("Estás como:", "You are signed in as:", "Naka-sign in ka bilang:");
  x("Administrador supremo", "Supreme administrator", "Supremong administrator"); x("Administrador", "Administrator", "Administrator"); x("Ayudante", "Helper", "Katulong"); x("Salir", "Leave", "Umalis");
  x("👑 Administrador supremo", "👑 Supreme administrator", "👑 Supremong administrator");
  x("Espectador · si participas, entra con tu código aquí abajo", "Spectator · if you take part, enter with your code below", "Manonood · kung kasali ka, pumasok gamit ang code mo sa ibaba");
  p("^(\\s*)Jugador #(\\d+)", "$1Player #$2", "$1Manlalaro #$2");
  x("¿Tienes un código? Entra con él para participar o administrar", "Got a code? Enter with it to take part or to administer", "May code ka ba? Gamitin ito para sumali o mangasiwa");
  x("Añadir", "Add", "Idagdag"); x("Tú", "You", "Ikaw"); x("Tú juegas aquí", "You play here", "Dito ka maglalaro");
  x("Acceso completo al torneo", "Full tournament access", "Buong access sa torneo");
  x("Ayuda al administrador", "Helps the administrator", "Tumutulong sa administrator");
  x("🛡️ Equipo de administración", "🛡️ Administration team", "🛡️ Pangkat ng administrasyon");
  x("Puedes cancelar cualquier torneo, reiniciar cualquier código y gestionar a todos los participantes.", "You can cancel any tournament, reset any code and manage all participants.", "Maaari mong kanselahin ang anumang torneo, i-reset ang anumang code at pamahalaan ang lahat ng kalahok.");
  // ---- Anuncios ----
  x("📢 Anuncios", "📢 Announcements", "📢 Mga anunsyo"); p("^(\\s*)Ver (\\d+) anterior\\(es\\)", "$1See $2 earlier", "$1Tingnan ang $2 nauna");
  p("^Motivo: ", "Reason: ", "Dahilan: "); p("\\bmodificó el Axie n\\.º (\\d+) de su lista\\. Cambió", "changed Axie no. $1 of their list. Changed", "binago ang Axie blg. $1 ng listahan niya. Pinalitan");
  p("^(\\s*)permitió a(\\s*)$", "$1allowed$2", "$1pinayagan si$2"); p("^(\\s*)modificar un Axie\\.", "$1to change an Axie.", "$1na magpalit ng isang Axie."); p("^(\\s*)modificó los Axies", "$1changed the Axies", "$1binago ang mga Axie");
  p("\\bpor (#\\d+)", "for $1", "ng $1"); p("^(\\s*)hace un momento", "$1just now", "$1ngayon lang");
  p("canceló el permiso de edición de", "canceled the edit permission of", "kinansela ang pahintulot sa pag-edit ni");
  x("Permiso cancelado por la administración", "Permission canceled by the administration", "Kinansela ng administrasyon ang pahintulot");
  p("te dio permiso para cambiar UN Axie\\. Motivo:", "gave you permission to change ONE Axie. Reason:", "ay nagbigay sa iyo ng pahintulot na magpalit ng ISANG Axie. Dahilan:");
  // ---- Rondas y brackets ----
  p("\\bRonda (\\d+)", "Round $1", "Round $1"); x("Semifinales", "Semifinals", "Semifinals"); x("Final de Winners", "Winners Final", "Winners Final"); x("Final de Losers", "Losers Final", "Losers Final"); x("Gran Final", "Grand Final", "Grand Final");
  p("\\b[Mm]ejor de (\\d+)", "best of $1", "best of $1"); p("^(\\s*)best of", "$1Best of", "$1Best of");
  p("invicto \\+1", "unbeaten +1", "walang talo +1"); x("Por definir", "To be decided", "Hindi pa tiyak");
  p("^(\\s*)caen de Winners R(\\d+)", "$1drop from Winners R$2", "$1bumabagsak mula sa Winners R$2"); p("\\+ caen de Winners R(\\d+)", "+ drop from Winners R$1", "+ bumabagsak mula sa Winners R$1");
  x("el ganador pasa a la Gran Final", "the winner goes to the Grand Final", "ang mananalo ay sa Grand Final"); x("solo ganadores de Losers", "Losers winners only", "mga panalo lang sa Losers");
  p("^(\\s*)pasan directo a la Ronda (\\d+)", "$1go straight to Round $2", "$1diretso sa Round $2");
  x("En Losers:", "In Losers:", "Nasa Losers:"); x("Eliminados:", "Eliminated:", "Natanggal:"); p("💀 Eliminados \\((\\d+)\\)", "💀 Eliminated ($1)", "💀 Natanggal ($1)");
  x("🚫 Baneos", "🚫 Bans", "🚫 Mga ban"); x("↩️ Revertir", "↩️ Undo result", "↩️ Ibalik ang resulta"); x("🏳️ Forfeit", "🏳️ Forfeit", "🏳️ Forfeit"); x("🔄 Reiniciar", "🔄 Restart", "🔄 I-restart");
  x("Aún no entran a la sala de baneos", "They have not entered the ban room yet", "Hindi pa sila nakapasok sa ban room"); x("Entrando a la sala…", "Entering the room…", "Papasok sa silid…"); x("Sorteo de moneda", "Coin toss", "Toss ng barya"); x("Eligiendo ventaja", "Choosing advantage", "Pumipili ng bentahe"); x("Baneo oculto en curso", "Hidden ban in progress", "Isinasagawa ang lihim na ban"); x("Baneando…", "Banning…", "Nagba-ban…"); x("Baneos completos; la serie está en juego.", "Bans complete; the series is on.", "Tapos na ang mga ban; nagaganap ang serye.");
  p("\\bBaneos listos · partidas en curso", "Bans done · games in progress", "Tapos ang mga ban · may laro na"); p("^(\\s*)Baneos en curso…", "$1Bans in progress…", "$1Isinasagawa ang mga ban…");
  x("DERROTA", "DEFEAT", "TALO"); x("VICTORIA", "VICTORY", "PANALO");
  x("Aún no hay brackets: se crean al hacer el sorteo.", "No brackets yet: they are created when the draw is made.", "Wala pang brackets: nagagawa ito kapag may draw.");
  x("Aún no hay enfrentamientos terminados. Aquí aparecerá cada resultado.", "No finished matches yet. Each result will show here.", "Wala pang tapos na laban. Dito lalabas ang bawat resulta.");
  x("Todavía no hay baneos guardados de esta serie.", "No bans saved for this series yet.", "Wala pang na-save na ban sa seryeng ito.");
  x("🔍 Ampliar vista", "🔍 Enlarge view", "🔍 Palakihin ang tanaw"); x("Vacante", "Vacant", "Bakante"); x("Preparando…", "Getting ready…", "Naghahanda…"); x("Listo", "Ready", "Handa");
  x("Listo · cargado por la administración", "Ready · loaded by the administration", "Handa · inilagay ng administrasyon"); x("Listo · 🔐 Axies privados", "Ready · 🔐 private Axies", "Handa · 🔐 pribadong Axie");
  x("🙋 Juega solo", "🙋 Plays alone", "🙋 Mag-isang maglalaro"); x("👥 Duo", "👥 Duo", "👥 Duo");
  p("🙈 Ocultos — solo los ves tú", "🙈 Hidden — only you see them", "🙈 Nakatago — ikaw lang ang makakakita");
  p("^(\\s*)· esperando que entre", "$1· waiting for them to enter", "$1· naghihintay na pumasok");
  x("🔐 ocupado por otra persona", "🔐 taken by someone else", "🔐 may ibang kumuha"); x("Mejor de 5", "Best of 5", "Best of 5");
  p("^(\\s*)Viene del ganador de la partida #(\\d+)", "$1Comes from the winner of match #$2", "$1Galing sa nanalo ng laban #$2"); p("^(\\s*)Viene del perdedor de la partida #(\\d+)", "$1Comes from the loser of match #$2", "$1Galing sa natalo ng laban #$2");
  x("Ver los baneos de esta serie", "See the bans of this series", "Tingnan ang mga ban ng seryeng ito"); x("Reiniciar baneos y marcador", "Restart bans and score", "I-restart ang mga ban at iskor"); x("Revertir resultado (primeras 24 h)", "Undo result (first 24 h)", "Ibalik ang resulta (unang 24 oras)");
  // ---- Inscripción, sorteo, liberación ----
  x("Tu Ronin personal · Sala de la Fama", "Your personal Ronin · Hall of Fame", "Ang personal na Ronin mo · Hall of Fame");
  x("Aquí se guarda tu progreso. Viene de tu perfil y no cambia.", "Your progress is saved here. It comes from your profile and does not change.", "Dito naka-save ang progreso mo. Galing ito sa profile mo at hindi nagbabago.");
  x("Tu perfil guarda tu progreso en la Sala de la Fama con tu Ronin personal, aunque juegues con una cuenta secundaria.", "Your profile keeps your progress in the Hall of Fame with your personal Ronin, even if you play with a secondary account.", "Ang profile mo ang nag-iingat ng progreso mo sa Hall of Fame gamit ang personal na Ronin mo, kahit gumamit ka ng pangalawang account.");
  x("Tu nombre en este torneo (tu usuario, porque juegas solo)", "Your name in this tournament (your username, because you play alone)", "Ang pangalan mo sa torneong ito (ang username mo, dahil mag-isa kang maglalaro)");
  x("Ronin de la cuenta con la que jugarás", "Ronin of the account you will play with", "Ronin ng account na gagamitin mo"); x("(tus rivales te agregarán con esta)", "(your opponents will add you with this)", "(idadagdag ka ng mga kalaban mo gamit ito)");
  x("Usuario de tu compañero", "Your partner's username", "Username ng kasama mo"); x("(debe tener su perfil creado)", "(must have their profile created)", "(dapat may profile na siya)"); x("Elegir", "Choose", "Piliin");
  x("🙋 Voy a jugar", "🙋 I'll play", "🙋 Maglalaro ako"); x("🙋 Jugarás solo, con tu usuario y tu Ronin. Si luego encuentras compañero, quita la marca de «jugar solo» y elígelo.", "🙋 You will play alone, with your username and your Ronin. If you find a partner later, remove the “play alone” mark and choose them.", "🙋 Mag-isa kang maglalaro, gamit ang username at Ronin mo. Kung makahanap ka ng kasama, alisin ang marka ng «mag-isa» at piliin siya.");
  x("Tus 10 Axies (IDs separados por espacios, comas o líneas)", "Your 10 Axies (IDs separated by spaces, commas or lines)", "Ang 10 Axie mo (mga ID na pinaghihiwalay ng espasyo, kuwit o linya)");
  x("✅ Listo: confirmar mis Axies", "✅ Ready: confirm my Axies", "✅ Handa: kumpirmahin ang mga Axie ko");
  x("Tus Axies están confirmados 🔒 y solo tú puedes verlos hasta que la administración libere los Axies. Para corregir uno, avisa: te darán un permiso y se anunciará el cambio.", "Your Axies are confirmed 🔒 and only you can see them until the administration releases the Axies. To fix one, let them know: they will give you a permission and the change will be announced.", "Kumpirmado na ang mga Axie mo 🔒 at ikaw lang ang makakakita hanggang ilabas ng administrasyon ang mga Axie. Para magtama ng isa, magsabi: bibigyan ka ng pahintulot at iaanunsyo ang pagbabago.");
  x("⚠️ Avisar que hay un error en mis Axies", "⚠️ Report a mistake in my Axies", "⚠️ Iulat na may mali sa mga Axie ko"); x("⚠️ Avisar al administrador de un error", "⚠️ Tell the administrator about a mistake", "⚠️ Sabihin sa administrator na may mali");
  x("✅ Está todo bien", "✅ Everything is fine", "✅ Maayos ang lahat"); x("💾 Guardar cambio del Axie", "💾 Save the Axie change", "💾 I-save ang pagbabago ng Axie");
  x("⬇️ Pasar mi equipo al baúl", "⬇️ Move my team to the chest", "⬇️ Ilipat ang team ko sa kaban"); x("🔗 Traer mis Axies desde mi Ronin", "🔗 Bring my Axies from my Ronin", "🔗 Kunin ang mga Axie ko mula sa Ronin ko"); x("⭐ Favoritos", "⭐ Favorites", "⭐ Mga paborito"); x("🗑️ Quitar varios", "🗑️ Remove several", "🗑️ Magtanggal ng ilan"); x("Quitar", "Remove", "Alisin"); p("^(\\s*)Quitar marcados \\((\\d+)\\)", "$1Remove marked ($2)", "$1Alisin ang minarkahan ($2)");
  x("Mi baúl de Axies", "My Axie chest", "Aking kaban ng Axie");
  x("Tus Axies se guardan aquí para usarlos en cualquier torneo sin buscar sus IDs otra vez. Solo tú puedes verlos. Toca un Axie para ponerlo o quitarlo de tu equipo.", "Your Axies are saved here to use in any tournament without looking up their IDs again. Only you can see them. Tap an Axie to put it in or take it out of your team.", "Naka-save dito ang mga Axie mo para magamit sa anumang torneo nang hindi na hinahanap ang mga ID. Ikaw lang ang makakakita. I-tap ang Axie para ilagay o alisin sa team mo.");
  p("🔓 Axies liberados", "🔓 Axies released", "🔓 Inilabas na ang mga Axie"); p("Los Axies de todos son visibles desde (.+?)\\. Liberó: (.+?)\\.", "Everyone's Axies have been visible since $1. Released by: $2.", "Nakikita na ng lahat ang mga Axie mula $1. Naglabas: $2.");
  x("🎲 Sorteo con carrera", "🎲 Draw with a race", "🎲 Draw na may karera"); x("🎲 Repetir con carrera", "🎲 Repeat with a race", "🎲 Ulitin gamit ang karera"); x("🔁 Ver repetición del sorteo", "🔁 Watch the draw replay", "🔁 Panoorin ang replay ng draw");
  x("🎲 Sorteo en curso… los brackets aparecerán al terminar la carrera.", "🎲 Draw in progress… the brackets will appear when the race ends.", "🎲 Isinasagawa ang draw… lalabas ang mga bracket pagkatapos ng karera.");
  x("🔒 El sorteo ya no se puede modificar ni repetir: el torneo ya empezó y hay partidas con resultado o puntos.", "🔒 The draw can no longer be changed or repeated: the tournament has started and there are games with results or points.", "🔒 Hindi na mababago o mauulit ang draw: nagsimula na ang torneo at may mga laro nang may resulta o puntos.");
  x("Modificar el sorteo", "Modify the draw", "Baguhin ang draw"); x("Duración de la carrera", "Race length", "Haba ng karera"); x("Orden de llegada", "Order of arrival", "Pagkakasunod-sunod ng dating");
  x("Todos están listos. Esperando a que el administrador haga el sorteo…", "Everyone is ready. Waiting for the administrator to make the draw…", "Handa na ang lahat. Hinihintay ang administrator na gawin ang draw…");
  x("Esperando a que alguien entre con su código.", "Waiting for someone to enter with their code.", "Naghihintay na may pumasok gamit ang code niya.");
  x("Esperando a que la administración inicie la liberación de los Axies.", "Waiting for the administration to start releasing the Axies.", "Naghihintay na simulan ng administrasyon ang paglalabas ng mga Axie.");
  // ---- Administración (panel) ----
  x("👥 Participantes y códigos", "👥 Participants and codes", "👥 Mga kalahok at code"); x("🔑 Código nuevo", "🔑 New code", "🔑 Bagong code"); x("Código nuevo:", "New code:", "Bagong code:"); x("Enlace de acceso:", "Access link:", "Link ng access:"); x("Expulsar / Reiniciar código:", "Kick / Reset code:", "Paalisin / I-reset ang code:"); x("Registrar datos:", "Fill in details:", "Maglagay ng datos:");
  x("Este código no está guardado en este dispositivo. Genera uno nuevo con «🔑 Código nuevo».", "This code is not saved on this device. Generate a new one with “🔑 New code”.", "Hindi naka-save sa device na ito ang code. Gumawa ng bago gamit ang «🔑 Bagong code».");
  x("el participante lo abre y entra directo, sin escribir nada.", "the participant opens it and goes straight in, without typing anything.", "bubuksan ito ng kalahok at direktang papasok, nang walang tina-type."); x("entrega otro código conservando sus datos.", "hands out another code keeping their data.", "magbibigay ng ibang code at iingatan ang datos niya.");
  x("saca al participante, borra sus datos y deja el puesto libre con un código nuevo (solo en inscripciones). Después del sorteo, usa el forfeit.", "removes the participant, deletes their data and frees the spot with a new code (registration only). After the draw, use forfeit.", "inaalis ang kalahok, binubura ang datos at pinapalaya ang puwesto na may bagong code (sa rehistrasyon lang). Pagkatapos ng draw, gamitin ang forfeit.");
  x("llenas su inscripción.", "fill in their registration.", "pupunan ang rehistrasyon niya."); x("🛠️ Cambiar sus Axies (supremo)", "🛠️ Change their Axies (supreme)", "🛠️ Palitan ang mga Axie niya (supremo)"); x("✏️ Permitir cambiar Axies", "✏️ Allow changing Axies", "✏️ Payagang magpalit ng Axie");
  x("⛔ Zona de peligro", "⛔ Danger zone", "⛔ Mapanganib na bahagi"); x("⛔ Cancelar", "⛔ Cancel", "⛔ Kanselahin"); x("Cancelar torneo", "Cancel tournament", "Kanselahin ang torneo"); x("Cancelar cierra el torneo para todos. Quedará en el historial y no se puede reabrir.", "Cancelling closes the tournament for everyone. It stays in the history and cannot be reopened.", "Isinasara ng pagkansela ang torneo para sa lahat. Mananatili ito sa kasaysayan at hindi na mabubuksan muli.");
  x("🙈 Ocultar", "🙈 Hide", "🙈 Itago"); x("🙈 Ocultar torneo", "🙈 Hide tournament", "🙈 Itago ang torneo"); x("Solo tú lo verás; sus logros dejan de contar", "Only you will see it; its achievements stop counting", "Ikaw lang ang makakakita; hihinto ang bilang ng achievements nito");
  x("Útil para pruebas: nadie más lo verá y sus logros dejarán de contar. Si lo restauras, vuelven a sumar. Para borrarlo del todo, primero ocúltalo.", "Useful for tests: nobody else will see it and its achievements will stop counting. If you restore it, they count again. To delete it completely, hide it first.", "Kapaki-pakinabang sa pagsubok: walang ibang makakakita at hihinto ang bilang ng achievements. Kung ibabalik mo, magbibilang ulit. Para burahin nang tuluyan, itago muna.");
  x("Solo tú ves esto. Ninguna de las dos cambia datos.", "Only you see this. Neither of the two changes data.", "Ikaw lang ang nakakakita nito. Walang binabago sa datos ang dalawa."); x("🛠️ Herramientas del administrador supremo", "🛠️ Supreme administrator tools", "🛠️ Mga kasangkapan ng supremong administrator"); x("💾 Descargar respaldo", "💾 Download backup", "💾 I-download ang backup"); x("🩺 Revisar los datos", "🩺 Check the data", "🩺 Suriin ang datos");
  x("🧪 Crear torneo de PRUEBA (datos automáticos)", "🧪 Create a TEST tournament (automatic data)", "🧪 Gumawa ng PANSUBOK na torneo (awtomatikong datos)");
  p("🟢 (\\d+) conectados", "🟢 $1 online", "🟢 $1 online"); p("🟢 Conectados \\((\\d+)\\):", "🟢 Online ($1):", "🟢 Online ($1):");
  x("👤 Primero crea tu perfil", "👤 Create your profile first", "👤 Gumawa muna ng profile"); x("Datos del torneo", "Tournament details", "Datos ng torneo"); x("Modalidad", "Mode", "Uri"); x("Individual (cada jugador con su cuenta)", "Solo (each player with their own account)", "Indibidwal (bawat manlalaro may sariling account)"); x("cada jugador con su cuenta", "each player with their own account", "bawat manlalaro may sariling account");
  x("Duos (2 jugadores comparten una cuenta y 10 Axies)", "Duos (2 players share one account and 10 Axies)", "Mga duo (2 manlalaro ang may iisang account at 10 Axie)"); x("2 jugadores comparten una cuenta y 10 Axies", "2 players share one account and 10 Axies", "2 manlalaro ang may iisang account at 10 Axie");
  x("Nombre (máx. 20 caracteres)", "Name (max. 20 characters)", "Pangalan (hanggang 20 titik)"); p("^(\\s*)· Recibirás un código de acceso para cada jugador y otro para un ayudante\\.", "$1· You will get an access code for each player and another for a helper.", "$1· Makakatanggap ka ng access code para sa bawat manlalaro at isa para sa katulong.");
  p(", sin compañero", ", no partner", ", walang kasama");
  // ---- Atributos (placeholders, títulos, etiquetas) ----
  x("Añadir otro código (SALA-CODIGO)", "Add another code (ROOM-CODE)", "Magdagdag ng isa pang code (SALA-CODIGO)"); x("Añadir IDs al baúl (separados por espacios)", "Add IDs to the chest (separated by spaces)", "Magdagdag ng mga ID sa kaban (hiwalay ng espasyo)"); x("Ej: Copa de invierno", "E.g. Winter Cup", "Hal. Winter Cup"); x("Ej: K7M2P-A9F3KX", "E.g. K7M2P-A9F3KX", "Hal. K7M2P-A9F3KX");
  x("Escribe un mensaje…", "Write a message…", "Magsulat ng mensahe…"); x("🔎 Buscar jugador registrado…", "🔎 Search for a registered player…", "🔎 Maghanap ng nakarehistrong manlalaro…"); x("🔎 Buscar un Axie por su ID…", "🔎 Search an Axie by its ID…", "🔎 Maghanap ng Axie gamit ang ID…");
  x("Activar música", "Turn music on", "I-on ang musika"); x("Borrar mensaje", "Delete message", "Burahin ang mensahe"); x("Dejar de usar este acceso en este navegador", "Stop using this access in this browser", "Itigil ang paggamit ng access na ito sa browser na ito"); x("Cambiar a modo oscuro", "Switch to dark mode", "Lumipat sa dark mode"); x("Cambiar a modo claro", "Switch to light mode", "Lumipat sa light mode");
  x("Abrir chat", "Open chat", "Buksan ang chat"); x("Cancelar respuesta", "Cancel reply", "Kanselahin ang sagot"); x("Cerrar", "Close", "Isara"); x("Chat del torneo", "Tournament chat", "Chat ng torneo"); x("Crear perfil / Entrar", "Create profile / Sign in", "Gumawa ng profile / Pumasok"); x("Historial", "History", "Kasaysayan"); x("Historial de enfrentamientos", "Match history", "Kasaysayan ng mga laban"); x("Historial de logros", "Achievement history", "Kasaysayan ng achievements"); x("Ir a un jugador", "Go to a player", "Pumunta sa manlalaro"); x("Jugadores registrados", "Registered players", "Mga nakarehistrong manlalaro"); x("Mensaje", "Message", "Mensahe"); x("Mi tema", "My theme", "Aking tema"); p("^Mi perfil · (.+)$", "My profile · $1", "Aking profile · $1"); x("Quitar mi acceso en este navegador", "Remove my access in this browser", "Alisin ang access ko sa browser na ito"); x("💬 Nuevo: menciones con @", "💬 New: @ mentions", "💬 Bago: mga @ mention"); x("Escribe @ y el nombre de un jugador. Se resalta en el chat y a esa persona le llega un aviso de «mensaje mencionado».", "Type @ and a player's name. It is highlighted in the chat and that person gets a “mentioned message” alert.", "I-type ang @ at pangalan ng manlalaro. Naka-highlight ito sa chat at makakatanggap ng abiso ang taong iyon."); x("🧰 Nuevo: tu baúl de Axies", "🧰 New: your Axie chest", "🧰 Bago: ang kaban ng Axie mo"); x("Entra a tu perfil y pulsa «Mi baúl de Axies». Guarda tus IDs una sola vez y úsalos en todos los torneos, sin buscarlos de nuevo.", "Open your profile and tap “My Axie chest”. Save your IDs once and use them in every tournament, without looking them up again.", "Buksan ang profile mo at pindutin ang «Aking kaban ng Axie». I-save nang isang beses ang mga ID at gamitin sa lahat ng torneo."); x("Solo", "Solo", "Solo"); x("solo", "solo", "solo"); x("Minimizar", "Minimize", "I-minimize"); x("Música", "Music", "Musika"); x("Sugerencias de jugadores", "Player suggestions", "Mga mungkahi ng manlalaro");
  x("Solo el administrador supremo: crea el torneo con jugadores de prueba ya listos", "Supreme administrator only: creates the tournament with ready test players", "Para sa supremong administrator lang: gumagawa ng torneo na may handang pansubok na manlalaro");
  // ---- Mensajes del torneo ----
  x("Aún no hay mensajes. ¡Rompe el hielo! 👋", "No messages yet. Break the ice! 👋", "Wala pang mensahe. Magsimula na! 👋"); x("Aún no hay mensajes.", "No messages yet.", "Wala pang mensahe.");

  const SKIP = ".ctext, .cname, textarea, input, script, style, [data-notr]", SKIPA = ".ctext, .cname, [data-notr]"; // el texto de un campo no se toca, pero su placeholder sí
  const lang = () => ((window.I18N && window.I18N.lang) || "es");
  const idx = () => ({ en: 1, fil: 2 }[lang()] || 0);
  const apply = (s) => { const i = idx(); if (!i) return s; let o = s; for (let k = 0; k < R.length; k++) { const r = R[k]; r[0].lastIndex = 0; o = o.replace(r[0], r[i]); } return o; };
  const T = new WeakMap(), A = new WeakMap(); // texto/atributo original (en español) y su versión traducida
  function text(n) {
    const rec = T.get(n), base = rec && n.data === rec.out ? rec.es : n.data;
    if (!/[A-Za-záéíóúñ¿¡]/.test(base)) return;
    const out = apply(base);
    if (out !== n.data) { T.set(n, { es: base, out }); n.data = out; } else if (rec && n.data !== rec.out) T.delete(n);
  }
  function attrs(el) {
    ["placeholder", "title", "aria-label"].forEach((a) => {
      const v = el.getAttribute(a); if (!v) return;
      const m = A.get(el) || {}, rec = m[a], base = rec && v === rec.out ? rec.es : v, out = apply(base);
      if (out !== v) { m[a] = { es: base, out }; A.set(el, m); el.setAttribute(a, out); }
    });
  }
  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { if (!(root.parentElement && root.parentElement.closest(SKIP))) text(root); return; }
    if (root.nodeType !== 1) return;
    if (root.matches("[placeholder],[title],[aria-label]") && !root.closest(SKIPA)) attrs(root);
    root.querySelectorAll("[placeholder],[title],[aria-label]").forEach((e) => { if (!e.closest(SKIPA)) attrs(e); });
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.parentElement && n.parentElement.closest(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
    let n; while ((n = w.nextNode())) text(n);
  }
  let pend = new Set(), tmr = 0;
  const flush = () => { tmr = 0; const l = [...pend]; pend = new Set(); obs.disconnect(); try { l.forEach(walk); } finally { obs.observe(document.body, CFG); } };
  const CFG = { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["placeholder", "title", "aria-label"] };
  const obs = new MutationObserver((ms) => {
    ms.forEach((m) => { if (m.type === "childList") m.addedNodes.forEach((n) => pend.add(n)); else pend.add(m.type === "characterData" ? m.target : m.target); });
    if (!tmr) tmr = setTimeout(flush, 30);
  });
  const all = () => { pend.add(document.body); flush(); };
  const init = () => { all(); };
  document.addEventListener("langchange", () => setTimeout(all, 0));
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
  window.Trad = { all, apply };
})();
