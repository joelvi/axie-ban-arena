// Tema «Bosque de otoño»: dibuja el paisaje y deja caer hojas y pétalos mientras la página tenga data-skin="autumn".
// No toca nada más: si el tema se quita, borra sus capas y listo.
(function () {
  const root = document.documentElement;
  let bg = null, fx = null;

  const LEAVES = ["#d9622b", "#e8863a", "#c0492b", "#f0a65a", "#d9a93a", "#a8a53a"];
  const PETALS = ["#fff1e0", "#fbd9c9", "#fde7b8"];
  const LEAF_SVG = (c) => '<svg viewBox="0 0 24 24"><path d="M12 1.5C5.5 6 4 13 8 18.5c1.3 1.8 2.6 3 4 4 1.4-1 2.7-2.200 4-4 4-5.500 2.500-12.500-4-17z" fill="' + c + '"/><path d="M12 5v17M12 11l-3.200-2.600M12 14.500l3.200-2.600" stroke="rgba(74,32,43,.35)" stroke-width="1" fill="none" stroke-linecap="round"/></svg>';
  const MAPLE_SVG = (c) => '<svg viewBox="0 0 24 24"><path d="M12 1.500l2.200 4.300 3.300-1-1.200 5.300 5.200-1.500-3.300 4.400 3.100 1.800-6.500 1.700 1 4.800-3.800-2.200-3.800 2.200 1-4.800-6.500-1.700 3.100-1.800L2.500 8.100l5.200 1.500L6.500 4.300l3.300 1z" fill="' + c + '"/><path d="M12 9v13" stroke="rgba(74,32,43,.35)" stroke-width="1" stroke-linecap="round"/></svg>';
  const PETAL_SVG = (c) => '<svg viewBox="0 0 24 24"><path d="M12 2C5 7 5 17 12 22c7-5 7-15 0-20z" fill="' + c + '"/></svg>';

  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  function build() {
    bg = document.createElement("div");
    bg.id = "otono-bg"; bg.setAttribute("aria-hidden", "true");
    bg.innerHTML = '<div class="sc"></div><div class="rays"></div><div class="cn"></div>';
    document.body.insertBefore(bg, document.body.firstChild);

    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return; // sin movimiento: solo el paisaje quieto
    fx = document.createElement("div");
    fx.id = "otono-fx"; fx.setAttribute("aria-hidden", "true");
    const small = Math.min(innerWidth, innerHeight) < 600;
    const lite = matchMedia("(hover: none) and (pointer: coarse)").matches; // teléfono/tableta: pocas hojas para no calentar
    const nLeaf = lite ? 4 : small ? 7 : 13, nPetal = lite ? 3 : small ? 5 : 9;
    let h = "";
    const add = (svg, size, t, op) => {
      h += '<i style="--x:' + rnd(-2, 98).toFixed(1) + 'vw;--s:' + size.toFixed(0) + 'px;--t:' + t.toFixed(1) + 's;--d:-' + rnd(0, t).toFixed(1) +
        's;--dx:' + rnd(-90, 90).toFixed(0) + 'px;--sp:' + rnd(2.500, 5).toFixed(1) + 's;--o:' + op + '">' + svg + '</i>';
    };
    for (let i = 0; i < nLeaf; i++) add((Math.random() < .45 ? MAPLE_SVG : LEAF_SVG)(pick(LEAVES)), rnd(16, 30), rnd(13, 22), rnd(.65, .9).toFixed(2));
    for (let i = 0; i < nPetal; i++) add(PETAL_SVG(pick(PETALS)), rnd(8, 14), rnd(16, 28), rnd(.6, .85).toFixed(2));
    fx.innerHTML = h;
    document.body.appendChild(fx);
  }
  function clear() {
    if (bg) { bg.remove(); bg = null; }
    if (fx) { fx.remove(); fx = null; }
  }
  function sync() {
    const on = root.dataset.skin === "autumn";
    if (on && !bg) build(); else if (!on && bg) clear();
  }
  new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ["data-skin"] });
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", sync) : sync();
})();
