# Cargar los Axies de una Ronin (paso a paso)

Tu llave de Sky Mavis queda guardada **dentro de Cloudflare**, nunca en la página ni en este chat.

1. Entra a https://dash.cloudflare.com → **Workers & Pages** → **Create** → **Create Worker**.
2. Ponle de nombre `axie-ronin` → **Deploy**.
3. Pulsa **Edit code**, borra todo lo que hay, pega TODO el contenido de `worker-axies.js` → **Deploy**.
4. Ve a **Settings → Variables and Secrets** → **Add**:
   - Tipo **Secret**, nombre `SKYMAVIS_KEY`, valor: tu llave de Sky Mavis (se pega SOLO ahí).
   - Tipo **Text**, nombre `ALLOWED_ORIGIN`, valor: la dirección de tu página, por ejemplo `https://tuusuario.github.io` (sin `/` al final y sin lo que va después).
   - Pulsa **Deploy**.
5. Copia la dirección del Worker (algo como `https://axie-ronin.TU-CUENTA.workers.dev`).
6. Abre `firebase-config.js` y pega esa dirección en `AXIE_PROXY`. Sube el archivo a GitHub.
7. Prueba en el navegador: `https://axie-ronin.TU-CUENTA.workers.dev/axies?owner=0xTU_RONIN&debug=1`
   Si sale `{"ids":[...]}` funciona. Si sale un error, mándame el texto de `detalle` (no lleva tu llave).
