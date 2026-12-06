/*
 * Grano de película permanente + ráfagas de estática con tracking roto.
 * Todo generado en <canvas>; se pausa con la pestaña oculta y respeta
 * prefers-reduced-motion (sin estática: un fundido suave).
 */
(function () {
  "use strict";
  const VHS = (window.VHS = window.VHS || {});
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  function noiseCanvas(canvas, w, h) {
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    const img = ctx.createImageData(w, h);
    const px = new Uint32Array(img.data.buffer);
    return {
      draw(tracking) {
        for (let i = 0; i < px.length; i++) {
          const v = (Math.random() * 255) | 0;
          px[i] = 0xff000000 | (v << 16) | (v << 8) | v;
        }
        ctx.putImageData(img, 0, 0);
        if (tracking) {
          // Bandas de "tracking" del VHS
          const y = Math.random() * h;
          ctx.fillStyle = "rgba(255,255,255,.35)";
          ctx.fillRect(0, y, w, 2 + Math.random() * h * 0.08);
          ctx.fillStyle = "rgba(0,0,0,.45)";
          ctx.fillRect(0, (y + h * 0.35) % h, w, h * 0.12);
        }
      },
    };
  }

  VHS.createEffects = function ({ screen, grain, stat }) {
    const g = noiseCanvas(grain, 256, 192);
    const s = noiseCanvas(stat, 320, 240);
    let grainOn = false;
    let staticOn = false;
    let raf = 0;
    let last = 0;

    function loop(t) {
      raf = requestAnimationFrame(loop);
      if (t - last < 42) return; // ~24 fps, como el cine
      last = t;
      if (grainOn && !reduce.matches) g.draw(false);
      if (staticOn) s.draw(true);
    }
    function start() {
      if (!raf && !document.hidden) raf = requestAnimationFrame(loop);
    }
    function stopIfIdle() {
      if (!grainOn && !staticOn && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    }
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else if (grainOn || staticOn) {
        start();
      }
    });

    return {
      startGrain() {
        grainOn = true;
        g.draw(false);
        start();
      },
      stopGrain() {
        grainOn = false;
        stopIfIdle();
      },
      /** Ráfaga de estática; devuelve una promesa que se resuelve al terminar. */
      burst(ms) {
        if (reduce.matches || ms <= 0) {
          screen.classList.add("is-fade");
          return wait(260).then(() => screen.classList.remove("is-fade"));
        }
        staticOn = true;
        s.draw(true);
        screen.classList.add("is-static");
        start();
        return wait(ms).then(() => {
          screen.classList.remove("is-static");
          staticOn = false;
          stopIfIdle();
        });
      },
    };
  };
})();
