const FIREBASE_CONFIG = {
  apiKey: "AIzaSyBRXR8qT2o1WalefjCPVKi9qh25Tv4yKDw",
  authDomain: "axie-ban-arena.firebaseapp.com",
  databaseURL: "https://axie-ban-arena-default-rtdb.firebaseio.com",
  projectId: "axie-ban-arena",
  storageBucket: "axie-ban-arena.firebasestorage.app",
  messagingSenderId: "1070931615082",
  appId: "1:1070931615082:web:d05f3ee608179070e11913"
};

// App Check (reCAPTCHA v3). Pega aquí la CLAVE DEL SITIO (la pública, NO la secreta). Vacío = desactivado.
const APPCHECK_SITE_KEY = "6LfkykYuAAAAAFIWK_t1EW9KLJyMy-9a4p1zJqZ-";

// Dirección de tu Worker de Cloudflare que trae los Axies de una Ronin (ver «Cloudflare - Cargar Axies por Ronin.md»). Vacío = función apagada.
const AXIE_PROXY = "https://axie-ronin.joelvimartinez59.workers.dev";

// Dirección de tu Worker de Cloudflare que manda avisos a Discord (ver «Cloudflare - Avisos de Discord.md»). Vacío = sin avisos.
const AVISOS_URL = "";
