/*
 * Orquestador: encendido de la tele, carrusel, meter/sacar cinta y ficha.
 * Estados: off → booting → carousel ⇄ (opening → playing → ejecting) → shutting → off
 */
(function () {
  "use strict";
  const VHS = window.VHS;
  const series = window.VHS_SERIES;
  const DEDICATORIA = window.VHS_DEDICATORIA;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const $ = (sel) => document.querySelector(sel);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const pad = (n) => String(n).padStart(2, "0");
  const LAST = series.length - 1;

  const el = {
    screen: $("#screen"),
    power: $("#powerBtn"),
    sound: $("#soundBtn"),
    led: $("#led"),
    carousel: $("#carousel"),
    ring: $("#ring"),
    prev: $("#prev"),
    next: $("#next"),
    osdChannel: $("#osdChannel"),
    osdClock: $("#osdClock"),
    osdTitle: $("#osdTitle"),
    osdDedication: $("#osdDedication"),
    viewCarousel: $("#viewCarousel"),
    viewFicha: $("#viewFicha"),
    fichaCover: $("#fichaCover"),
    fichaChannel: $("#fichaChannel"),
    fichaTitle: $("#fichaTitle"),
    fichaMeta: $("#fichaMeta"),
    fichaSynopsis: $("#fichaSynopsis"),
    fichaPlay: $("#fichaPlay"),
    eject: $("#ejectBtn"),
    vcrSlot: $("#vcrSlot"),
    vcrDisplay: $("#vcrDisplay"),
    tapeLayer: $("#tapeLayer"),
  };

  let state = "off";
  let playing = null;
  let counter = null;

  const sfx = VHS.sound;
  const fx = VHS.createEffects({ screen: el.screen, grain: $("#grain"), stat: $("#static") });
  const carousel = VHS.createCarousel(el.carousel, el.ring, series, {
    dedicatoria: DEDICATORIA,
    enabled: () => state === "carousel",
    onChange: (i) => {
      sfx.tick();
      showTitle(i);
    },
    onOpen: (i, caseEl) => openTape(i, caseEl),
  });

  /* ---------- OSD y vídeo ---------- */
  function showTitle(i) {
    el.osdTitle.textContent = `CH ${pad(i + 1)} · ${series[i].titulo}`;
    // Dedicatoria escrita a mano cuando la última cinta está al frente
    const isLast = i === LAST;
    el.osdDedication.textContent = isLast ? DEDICATORIA : "";
    el.osdDedication.classList.toggle("is-visible", isLast);
  }
  function setVcr(text, blink = false) {
    el.vcrDisplay.textContent = text;
    el.vcrDisplay.classList.toggle("is-blink", blink);
  }
  function tickClock() {
    const d = new Date();
    el.osdClock.textContent = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }
  function startCounter() {
    let t = 0;
    const render = () => {
      const h = Math.floor(t / 3600);
      const m = Math.floor(t / 60) % 60;
      setVcr(`▶ ${h}:${pad(m)}:${pad(t % 60)}`);
    };
    render();
    counter = setInterval(() => {
      t++;
      render();
    }, 1000);
  }
  function stopCounter() {
    clearInterval(counter);
    counter = null;
  }
  function showView(name) {
    el.viewCarousel.hidden = name !== "carousel";
    el.viewFicha.hidden = name !== "ficha";
  }

  /* ---------- Encender / apagar ---------- */
  async function powerOn() {
    if (state !== "off") return;
    state = "booting";
    el.power.setAttribute("aria-pressed", "true");
    el.led.classList.add("is-on");
    tickClock();
    showTitle(carousel.current());
    el.osdChannel.textContent = "AV-1";
    el.screen.dataset.state = "booting";
    sfx.power();
    fx.startGrain();
    await wait(reduce.matches ? 250 : 950);
    sfx.static(320);
    await fx.burst(320);
    el.screen.dataset.state = "on";
    setVcr("12:00", true);
    state = "carousel";
    carousel.focus();
  }

  async function powerOff() {
    if (state !== "carousel" && state !== "playing") return;
    state = "shutting";
    stopCounter();
    el.screen.dataset.state = "shutting";
    sfx.off();
    await wait(reduce.matches ? 200 : 560);
    el.screen.dataset.state = "off";
    fx.stopGrain();
    showView("carousel");
    playing = null;
    el.led.classList.remove("is-on");
    el.power.setAttribute("aria-pressed", "false");
    setVcr("");
    state = "off";
    // El foco estaba dentro de la pantalla, que ahora es invisible
    if (!el.power.contains(document.activeElement)) el.power.focus({ preventScroll: true });
  }

  /* ---------- La cinta (horizontal) que sale de la caja ---------- */
  function buildTape(serie, i) {
    const tape = document.createElement("div");
    tape.className = "tape";
    tape.style.setProperty("--accent", serie.color);
    tape.innerHTML =
      '<div class="tape__label"><span class="tape__title"></span>' +
      '<div class="tape__window"><span class="tape__reel"></span><span class="tape__reel"></span></div></div>';
    tape.querySelector(".tape__title").textContent = serie.titulo;
    if (i === LAST) {
      const ded = document.createElement("span");
      ded.className = "tape__ded";
      ded.textContent = DEDICATORIA;
      tape.querySelector(".tape__window").before(ded);
    }
    return tape;
  }

  function geometry(tape, fromRect) {
    const tw = tape.offsetWidth;
    const th = tape.offsetHeight;
    const slot = el.vcrSlot.getBoundingClientRect();
    return {
      sx: fromRect.left + fromRect.width / 2 - tw / 2,
      sy: fromRect.top + fromRect.height / 2 - th / 2,
      ex: slot.left + slot.width / 2 - tw / 2,
      ey: slot.top - th,
      th,
    };
  }

  async function flyIn(serie, i, fromEl) {
    if (reduce.matches) {
      sfx.clac();
      return;
    }
    const tape = buildTape(serie, i);
    el.tapeLayer.append(tape);
    const { sx, sy, ex, ey, th } = geometry(tape, fromEl.getBoundingClientRect());
    const anim = tape.animate(
      [
        { transform: `translate(${sx}px,${sy}px) scale(.35) rotate(-90deg)`, opacity: 0 },
        { transform: `translate(${sx}px,${sy - 24}px) scale(.75) rotate(-90deg)`, opacity: 1, offset: 0.18 },
        { transform: `translate(${sx}px,${sy}px) scale(.95) rotate(0deg)`, opacity: 1, offset: 0.4 },
        { transform: `translate(${ex}px,${ey - 30}px) scale(1) rotate(0deg)`, opacity: 1, offset: 0.78 },
        { transform: `translate(${ex}px,${ey + th * 0.2}px) scale(1,.2)`, opacity: 0, offset: 1 },
      ],
      { duration: 1400, easing: "cubic-bezier(.45,.05,.3,1)", fill: "forwards" }
    );
    setTimeout(() => sfx.clac(), 1150);
    await anim.finished;
    tape.remove();
  }

  async function flyOut(serie, i) {
    if (reduce.matches) return;
    const tape = buildTape(serie, i);
    el.tapeLayer.append(tape);
    const { ex, ey, th } = geometry(tape, el.vcrSlot.getBoundingClientRect());
    const scr = el.screen.getBoundingClientRect();
    const cx = scr.left + scr.width / 2 - tape.offsetWidth / 2;
    const cy = scr.top + scr.height / 2 - th / 2;
    const anim = tape.animate(
      [
        { transform: `translate(${ex}px,${ey + th * 0.2}px) scale(1,.2)`, opacity: 0 },
        { transform: `translate(${ex}px,${ey - 30}px) scale(1)`, opacity: 1, offset: 0.35 },
        { transform: `translate(${cx}px,${cy}px) scale(.5) rotate(-90deg)`, opacity: 0, offset: 1 },
      ],
      { duration: 900, easing: "cubic-bezier(.3,.6,.3,1)", fill: "forwards" }
    );
    await anim.finished;
    tape.remove();
  }

  /* ---------- Ficha ---------- */
  function fillFicha(i) {
    const s = series[i];
    el.viewFicha.style.setProperty("--accent", s.color);
    el.fichaCover.src = s.portada;
    el.fichaCover.alt = s.alt;
    el.fichaChannel.textContent = `CH ${pad(i + 1)} · ${s.genero}`;
    el.fichaTitle.textContent = s.titulo;
    el.fichaSynopsis.textContent = s.sinopsis;
    el.fichaPlay.href =
      s.playlistUrl ||
      `https://www.youtube.com/@vegetta777/search?query=${encodeURIComponent(s.busqueda)}`;

    const rows = [
      ["CON", s.con],
      ["AÑO", s.anos],
      ["EPISODIOS", s.episodios],
    ];
    el.fichaMeta.replaceChildren();
    for (const [label, value] of rows) {
      const dt = document.createElement("dt");
      dt.textContent = label;
      const dd = document.createElement("dd");
      dd.textContent = value ?? "por confirmar";
      if (value == null) dd.className = "is-tbd";
      el.fichaMeta.append(dt, dd);
    }
  }

  /* ---------- Meter / sacar la cinta ---------- */
  async function openTape(i, caseEl) {
    if (state !== "carousel") return;
    state = "opening";
    playing = i;
    setVcr("LOAD");
    await flyIn(series[i], i, caseEl.querySelector(".case__front"));
    fillFicha(i);
    sfx.static(700);
    const burst = fx.burst(700);
    await wait(reduce.matches ? 130 : 350);
    showView("ficha");
    el.osdChannel.textContent = "▶ PLAY";
    await burst;
    state = "playing";
    startCounter();
    el.fichaPlay.focus({ preventScroll: true });
  }

  async function eject() {
    if (state !== "playing") return;
    state = "ejecting";
    stopCounter();
    setVcr("EJECT");
    sfx.eject();
    sfx.static(420);
    const burst = fx.burst(420);
    await wait(reduce.matches ? 130 : 200);
    showView("carousel");
    el.osdChannel.textContent = "AV-1";
    await burst;
    await flyOut(series[playing], playing);
    playing = null;
    setVcr("12:00", true);
    state = "carousel";
    carousel.focus();
  }

  /* ---------- Controles ---------- */
  el.power.addEventListener("click", () => (state === "off" ? powerOn() : powerOff()));
  el.screen.addEventListener("click", () => {
    if (state === "off") powerOn();
  });
  el.prev.addEventListener("click", () => state === "carousel" && carousel.prev());
  el.next.addEventListener("click", () => state === "carousel" && carousel.next());
  el.eject.addEventListener("click", eject);

  el.sound.addEventListener("click", () => {
    const on = !sfx.enabled;
    sfx.setEnabled(on);
    el.sound.textContent = on ? "🔊" : "🔇";
    el.sound.setAttribute("aria-pressed", String(on));
    el.sound.setAttribute("aria-label", on ? "Silenciar sonido" : "Activar sonido");
    sfx.tick();
  });

  document.addEventListener("keydown", (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (state === "carousel") {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        carousel.next();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        carousel.prev();
      } else if (e.key === "Enter" && !(document.activeElement instanceof HTMLButtonElement)) {
        e.preventDefault();
        openTape(carousel.current(), carousel.caseEl(carousel.current()));
      }
    } else if (state === "playing" && (e.key === "Escape" || e.key === "Backspace")) {
      e.preventDefault();
      eject();
    }
  });

  setInterval(tickClock, 15000);
})();
