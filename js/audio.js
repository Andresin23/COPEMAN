/* ==========================================================================
   js/audio.js
   Audio arcade procedural ligero (Web Audio API, sin archivos externos)
   ========================================================================== */

window.COPETRAN_MAN = window.COPETRAN_MAN || {};

window.COPETRAN_MAN.Audio = (() => {
  "use strict";

  let ctx = null;
  let enabled = true;

  function setEnabled(v) { enabled = Boolean(v); }
  function isEnabled() { return enabled; }

  function tone(freqA, freqB, duration = 0.1, type = "triangle", vol = 0.06, delay = 0) {
    if (!enabled) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!ctx) ctx = new Ctx();
      if (ctx.state === "suspended") ctx.resume();

      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqA, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqB), now + duration);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(vol, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // Silencioso si el navegador bloquea audio
    }
  }

  return {
    setEnabled,
    isEnabled,
    ticket() { tone(620, 880, 0.08, "triangle", 0.045); },
    coin() { tone(920, 1340, 0.11, "sine", 0.055); },
    fuel() { tone(360, 660, 0.15, "triangle", 0.06); },
    superTicket() {
      [523, 659, 784, 1046].forEach((f, i) => tone(f, f * 1.05, 0.09, "triangle", 0.06, i * 0.06));
    },
    ability() { tone(440, 960, 0.18, "triangle", 0.06); },
    capture() { tone(480, 1200, 0.16, "triangle", 0.07); },
    hit() { tone(260, 90, 0.28, "sawtooth", 0.06); },
    terminalOpen() {
      [587, 740, 880, 1175].forEach((f, i) => tone(f, f, 0.11, "triangle", 0.065, i * 0.08));
    },
    victory() {
      [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, f, 0.14, "triangle", 0.07, i * 0.09));
    },
    defeat() {
      [440, 392, 330, 246].forEach((f, i) => tone(f, f * 0.92, 0.15, "sawtooth", 0.05, i * 0.11));
    }
  };
})();
