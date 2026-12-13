// Tema «Invierno navideño»: dibuja el paisaje, deja caer nieve y destellos mientras la página tenga data-skin="winter".
// No toca nada más: si el tema se quita, borra sus capas y listo.
(function () {
  const root = document.documentElement;
  let bg = null, fx = null;

  const FLAKE = (c) => '<svg viewBox="0 0 24 24" fill="none" stroke="' + c + '" stroke-width="2" stroke-linecap="round"><path d="M12 2v20M3.300 7l17.400 10M3.300 17L20.700 7M9 3.500L12 6.500l3-3M9 20.500l3-3 3 3"/></svg>';
  const DOT = (c) => '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="' + c + '"/></svg>';
  const STAR = (c) => '<svg viewBox="0 0 24 24"><path d="M12 1l2.200 8.800L23 12l-8.800 2.200L12 23l-2.200-8.800L1 12l8.800-2.200z" fill="' + c + '"/></svg>';
  const COLORS = ["#ffffff", "#ffffff", "#eaf1ff", "#cfe0ff"];
  const SPARK = ["#ffffff", "#ffe9a6", "#ffd1e0"];

  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  function build() {
    bg = document.createElement("div");
    bg.id = "inv-bg"; bg.setAttribute("aria-hidden", "true");
    bg.innerHTML = '<div class="sc"></div><div class="cn"></div>';
    document.body.insertBefore(bg, document.body.firstChild);

    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return; // sin movimiento: solo el paisaje quieto
    fx = document.createElement("div");
    fx.id = "inv-fx"; fx.setAttribute("aria-hidden", "true");
    const small = Math.min(innerWidth, innerHeight) < 600;
    const lite = matchMedia("(hover: none) and (pointer: coarse)").matches; // teléfono/tableta: pocos copos para no calentar
    const nFlake = lite ? 6 : small ? 12 : 22, nDot = lite ? 4 : small ? 8 : 14, nSpark = lite ? 3 : small ? 5 : 9;
    let h = "";
    const flake = (svg, size, t, op) => {
      h += '<i style="--x:' + rnd(-2, 98).toFixed(1) + 'vw;--s:' + size.toFixed(0) + 'px;--t:' + t.toFixed(1) + 's;--d:-' + rnd(0, t).toFixed(1) +
        's;--dx:' + rnd(-70, 70).toFixed(0) + 'px;--sp:' + rnd(8, 18).toFixed(1) + 's;--o:' + op + '">' + svg + '</i>';
    };
    for (let i = 0; i < nFlake; i++) flake(FLAKE(pick(COLORS)), rnd(12, 24), rnd(14, 24), rnd(.7, .95).toFixed(2));
    for (let i = 0; i < nDot; i++) flake(DOT(pick(COLORS)), rnd(4, 9), rnd(10, 18), rnd(.7, .95).toFixed(2));
    for (let i = 0; i < nSpark; i++) {
      const t = rnd(2.500, 5);
      h += '<b style="--x:' + rnd(2, 96).toFixed(1) + 'vw;--y:' + rnd(4, 92).toFixed(1) + 'vh;--s:' + rnd(10, 18).toFixed(0) + 'px;--t:' + t.toFixed(1) + 's;--d:-' + rnd(0, t).toFixed(1) + 's">' + STAR(pick(SPARK)) + '</b>';
    }
    fx.innerHTML = h;
    document.body.appendChild(fx);
  }
  function clear() {
    if (bg) { bg.remove(); bg = null; }
    if (fx) { fx.remove(); fx = null; }
  }
  function sync() {
    const on = root.dataset.skin === "winter";
    if (on && !bg) build(); else if (!on && bg) clear();
  }
  new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ["data-skin"] });
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", sync) : sync();
})();
