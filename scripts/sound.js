/*
 * Efectos de sonido generados con Web Audio (0 archivos, 0 créditos).
 * Silenciado por defecto: solo suena tras activar el botón 🔊.
 */
(function () {
  "use strict";
  const VHS = (window.VHS = window.VHS || {});

  let ctx = null;
  let master = null;
  let noiseBuf = null;
  let enabled = false;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.45;
      master.connect(ctx.destination);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  function envelope(g, t, attack, dur, peak) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  }

  function noise(dur, { freq = 3000, q = 0.7, gain = 0.2, attack = 0.005, delay = 0 } = {}) {
    const c = ensure();
    if (!c) return;
    const t = c.currentTime + delay;
    const src = c.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = true;
    const filter = c.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = freq;
    filter.Q.value = q;
    const g = c.createGain();
    envelope(g, t, attack, dur, gain);
    src.connect(filter).connect(g).connect(master);
    src.start(t, Math.random());
    src.stop(t + dur + 0.05);
  }

  function tone(freq, dur, { type = "square", gain = 0.15, slideTo = null, delay = 0, attack = 0.005 } = {}) {
    const c = ensure();
    if (!c) return;
    const t = c.currentTime + delay;
    const osc = c.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    const g = c.createGain();
    envelope(g, t, attack, dur, gain);
    osc.connect(g).connect(master);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  const play = (fn) => (...args) => {
    if (enabled) fn(...args);
  };

  VHS.sound = {
    get enabled() {
      return enabled;
    },
    setEnabled(value) {
      enabled = !!value;
      if (enabled) ensure();
    },
    /** Encendido CRT: "thump" grave + chispazo + pitido de 15 kHz muy suave */
    power: play(() => {
      tone(55, 0.35, { type: "sawtooth", gain: 0.18, slideTo: 38 });
      noise(0.25, { freq: 5000, q: 0.3, gain: 0.12, delay: 0.05 });
      tone(15700, 0.9, { type: "sine", gain: 0.012, delay: 0.1 });
    }),
    /** Apagado: el "piu" descendente de las teles viejas */
    off: play(() => {
      tone(900, 0.35, { type: "sine", gain: 0.08, slideTo: 40 });
      noise(0.12, { freq: 1200, gain: 0.08 });
    }),
    /** Clic al girar el carrusel */
    tick: play(() => {
      tone(2200, 0.025, { type: "square", gain: 0.04 });
      noise(0.03, { freq: 4000, gain: 0.05 });
    }),
    /** Estática de cambio de canal */
    static: play((ms = 600) => {
      noise(ms / 1000, { freq: 3200, q: 0.35, gain: 0.2, attack: 0.01 });
    }),
    /** "Clac" de la cinta entrando + motor del vídeo */
    clac: play(() => {
      noise(0.05, { freq: 500, q: 1.2, gain: 0.5 });
      noise(0.06, { freq: 1400, q: 1, gain: 0.35, delay: 0.13 });
      tone(110, 0.45, { type: "triangle", gain: 0.05, delay: 0.18 });
    }),
    /** Expulsar cinta */
    eject: play(() => {
      tone(260, 0.15, { type: "square", gain: 0.05, slideTo: 120 });
      noise(0.07, { freq: 800, q: 1, gain: 0.45, delay: 0.12 });
    }),
  };
})();
