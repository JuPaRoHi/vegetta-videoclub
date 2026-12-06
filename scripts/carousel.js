/*
 * Carrusel 3D de cajas VHS (CSS transforms, sin librerías).
 * Navegación: botones, teclado (desde main.js), swipe y rueda del ratón.
 */
(function () {
  "use strict";
  const VHS = (window.VHS = window.VHS || {});
  const pad = (n) => String(n).padStart(2, "0");

  function buildCase(serie, i, total, dedicatoria) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "case";
    btn.style.setProperty("--accent", serie.color);
    btn.setAttribute("aria-label", `${serie.titulo}. Cinta ${i + 1} de ${total}`);

    const inner = document.createElement("span");
    inner.className = "case__inner";

    const front = document.createElement("span");
    front.className = "case__face case__front";
    const img = document.createElement("img");
    img.src = serie.portada;
    img.alt = "";
    img.draggable = false;
    img.decoding = "async";
    front.append(img);

    const spine = document.createElement("span");
    spine.className = "case__face case__spine";
    spine.innerHTML = '<span class="spine__band"></span><span class="spine__title"></span>';
    spine.querySelector(".spine__title").textContent = serie.lomo;
    if (dedicatoria) {
      const ded = document.createElement("span");
      ded.className = "spine__ded";
      ded.textContent = dedicatoria;
      spine.append(ded);
    } else {
      const num = document.createElement("span");
      num.className = "spine__num";
      num.textContent = pad(i + 1);
      spine.append(num);
    }

    const side = document.createElement("span");
    side.className = "case__face case__side";
    side.innerHTML = '<span class="spine__band"></span><span class="spine__title"></span>';
    side.querySelector(".spine__title").textContent = serie.lomo;

    // Contraportada: la misma ilustración apagada + "texto" de sinopsis
    const back = document.createElement("span");
    back.className = "case__face case__back";
    back.style.backgroundImage = `url("${serie.portada}")`;
    back.innerHTML = '<span class="back__title"></span><span class="back__text"></span>';
    back.querySelector(".back__title").textContent = serie.titulo;

    inner.append(front, spine, side, back);
    btn.append(inner);
    return btn;
  }

  VHS.createCarousel = function (root, ring, series, opts) {
    const n = series.length;
    const step = 360 / n;
    let pos = 0; // puede crecer sin límite: así el giro siempre va por el camino corto
    let suppressClick = false;

    const cases = series.map((serie, i) => {
      const ded = i === n - 1 ? opts.dedicatoria : null;
      const el = buildCase(serie, i, n, ded);
      el.style.setProperty("--angle", `${i * step}deg`);
      el.addEventListener("click", () => {
        if (suppressClick || !opts.enabled()) return;
        if (i === current()) opts.onOpen(i, el);
        else goTo(i);
      });
      ring.append(el);
      return el;
    });

    function current() {
      return ((pos % n) + n) % n;
    }
    function update() {
      ring.style.setProperty("--ring-rot", `${-pos * step}deg`);
      const c = current();
      cases.forEach((el, i) => {
        // Las cintas vecinas se giran un poco hacia el espectador para que se
        // vea su portada. Se usa un seno para que el giro sea continuo al pasar
        // por detrás (±180°) y la cinta trasera no "salte".
        const rel = (i - pos) * step * (Math.PI / 180);
        el.style.setProperty("--face", `${(-48 * Math.sin(rel)).toFixed(2)}deg`);
        const isFront = i === c;
        el.classList.toggle("is-front", isFront);
        el.tabIndex = isFront ? 0 : -1;
        if (isFront) el.setAttribute("aria-current", "true");
        else el.removeAttribute("aria-current");
      });
    }
    function move(delta) {
      if (!delta) return;
      const hadFocus = cases.includes(document.activeElement);
      pos += delta;
      update();
      if (hadFocus) cases[current()].focus({ preventScroll: true });
      opts.onChange(current(), delta);
    }
    function goTo(i) {
      let d = i - current();
      if (d > n / 2) d -= n;
      if (d < -n / 2) d += n;
      move(d);
    }

    // Swipe (táctil y ratón)
    let startX = null;
    let startY = null;
    root.addEventListener("pointerdown", (e) => {
      startX = e.clientX;
      startY = e.clientY;
    });
    root.addEventListener("pointerup", (e) => {
      if (startX === null || !opts.enabled()) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      startX = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
        suppressClick = true;
        setTimeout(() => (suppressClick = false), 0);
        move(dx < 0 ? 1 : -1);
      }
    });
    root.addEventListener("pointercancel", () => (startX = null));

    // Rueda del ratón (con freno para que no gire como una peonza)
    let lastWheel = 0;
    root.addEventListener(
      "wheel",
      (e) => {
        if (!opts.enabled()) return;
        e.preventDefault();
        const now = performance.now();
        const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        if (now - lastWheel < 450 || Math.abs(d) < 4) return;
        lastWheel = now;
        move(d > 0 ? 1 : -1);
      },
      { passive: false }
    );

    update();

    return {
      next: () => move(1),
      prev: () => move(-1),
      current,
      caseEl: (i) => cases[i],
      focus: () => cases[current()].focus({ preventScroll: true }),
    };
  };
})();
