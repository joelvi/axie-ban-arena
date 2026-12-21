# Avisos de Discord (inicio, resultados y campeón)

Cuando empieza un torneo, se cierra una serie o hay campeón, la página manda un mensaje al canal de Discord que elijas. Es **opcional**: mientras no pongas la dirección del paso 6, no pasa nada.

🔐 La dirección secreta de Discord **no va en la página ni en el chat**: se guarda solo dentro de Cloudflare.

## 1. Crea el enlace del canal en Discord
Canal → ⚙️ Editar canal → Integraciones → Webhooks → Nuevo webhook → **Copiar URL del webhook**. No se la pases a nadie.

## 2. Crea el Worker en Cloudflare
Cloudflare → Workers y Pages → Crear → Worker → ponle el nombre `axie-avisos` → Implementar → **Editar código**.
Borra todo lo que haya, pega el contenido de `worker-discord.js` y pulsa **Implementar**.

## 3. Guarda el secreto
Worker → Configuración → Variables y secretos → Agregar:
- Tipo **Secreto**, nombre `DISCORD_WEBHOOK`, valor: la URL que copiaste en el paso 1.

## 4. Agrega estas variables (tipo Texto)
| Nombre | Valor |
|---|---|
| `ALLOWED_ORIGIN` | `https://joelvi.github.io` (sin barra al final) |
| `SITE_URL` | la dirección de tu página, por ejemplo `https://joelvi.github.io/axie-ban-arena` |
| `FIREBASE_PROJECT` | `axie-ban-arena` |
| `DB_URL` | `https://axie-ban-arena-default-rtdb.firebaseio.com` |

## 5. Implementa otra vez
Pulsa **Implementar** para que tome las variables.

## 6. Conecta la página
Copia la dirección del Worker (algo como `https://axie-avisos.TU-USUARIO.workers.dev`) y pégala en `firebase-config.js`:

```
const AVISOS_URL = "https://axie-avisos.TU-USUARIO.workers.dev";
```

Sube `firebase-config.js` a GitHub y recarga con Ctrl+F5.

## Cómo funciona
- Solo avisa la administración (admin, ayudante o supremo) cuando tiene el torneo abierto. Si nadie de la administración está conectado cuando se cierra una serie, ese aviso no sale.
- El mensaje lo arma el Worker con los datos reales del torneo; la página solo le dice «pasó esto».
- Los torneos de prueba y los ocultos nunca avisan.
- Si dos personas de la administración lo piden a la vez, el aviso se manda una sola vez (casi siempre).
- Cuesta cero: está dentro del plan gratis de Cloudflare.
