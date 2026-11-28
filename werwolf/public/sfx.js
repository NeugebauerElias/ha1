/* Werwolf – Soundeffekte, komplett im Browser erzeugt (Web Audio API, keine Dateien nötig). */
(() => {
  'use strict';

  // Dauer in ms – muss zu SFX_MS in game.js passen (die Ansage startet danach)
  const DURATION = {
    night: 3000, morning: 2600, howl: 3200, witch: 2800, bed: 2600, seer: 2400, amor: 2400,
    heart: 2000, shield: 1800, raven: 2200, child: 2000, bell: 2400, shot: 1200, gallows: 2200,
    win: 2600, wolfwin: 3200,
  };

  let noiseBuf = null;
  function noise(ctx) {
    if (!noiseBuf) {
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = true;
    return src;
  }

  /** Lautstärke-Hüllkurve: Anstieg a, Halten h, Abklingen d (Sekunden). */
  function env(ctx, t, peak, a, h, d) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.setValueAtTime(peak, t + a + h);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + h + d);
    return g;
  }

  function tone(ctx, out, { type = 'sine', freq, t, a = 0.01, h = 0, d = 0.3, peak = 0.3, glide }) {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (glide) for (const [f, dt] of glide) o.frequency.exponentialRampToValueAtTime(f, t + dt);
    const g = env(ctx, t, peak, a, h, d);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + a + h + d + 0.05);
    return o;
  }

  function noiseHit(ctx, out, { t, type = 'bandpass', freq = 1000, q = 1, a = 0.005, h = 0, d = 0.2, peak = 0.3 }) {
    const n = noise(ctx);
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = env(ctx, t, peak, a, h, d);
    n.connect(f).connect(g).connect(out);
    n.start(t);
    n.stop(t + a + h + d + 0.05);
  }

  /** Einfacher Hall über ein Feedback-Delay. */
  function echo(ctx, out, time = 0.23, fb = 0.35) {
    const input = ctx.createGain();
    const delay = ctx.createDelay(1);
    delay.delayTime.value = time;
    const feedback = ctx.createGain();
    feedback.gain.value = fb;
    input.connect(out);
    input.connect(delay);
    delay.connect(feedback).connect(delay);
    delay.connect(out);
    return input;
  }

  function howl(ctx, out, t, base, peak) {
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1400;
    const g = env(ctx, t, peak, 0.35, 1.6, 0.9);
    lp.connect(g).connect(out);
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 5.5;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = base * 0.03;
    lfo.connect(lfoGain);
    for (const [type, detune] of [['sawtooth', 0], ['sine', 7], ['triangle', -5]]) {
      const o = ctx.createOscillator();
      o.type = type;
      o.detune.value = detune;
      o.frequency.setValueAtTime(base, t);
      o.frequency.exponentialRampToValueAtTime(base * 2, t + 0.6);
      o.frequency.exponentialRampToValueAtTime(base * 2.3, t + 1.5);
      o.frequency.exponentialRampToValueAtTime(base * 1.4, t + 2.8);
      lfoGain.connect(o.frequency);
      o.connect(lp);
      o.start(t);
      o.stop(t + 3);
    }
    lfo.start(t);
    lfo.stop(t + 3);
  }

  function bell(ctx, out, t, f, peak, d = 2) {
    for (const [ratio, amp] of [[1, 1], [2.0, 0.5], [2.76, 0.35], [5.4, 0.2], [8.9, 0.1]]) {
      tone(ctx, out, { freq: f * ratio, t, a: 0.005, d: d / Math.sqrt(ratio), peak: peak * amp });
    }
  }

  const SOUNDS = {
    night(ctx, out, t) {
      // Grillen
      for (let i = 0; i < 9; i++) {
        const s = t + 0.1 + i * 0.32 + Math.random() * 0.05;
        for (let k = 0; k < 3; k++) tone(ctx, out, { freq: 4300, t: s + k * 0.045, a: 0.005, d: 0.03, peak: 0.035 });
      }
      // Eule: „Huu … hu-huu“
      const hoot = (s, f, len) => tone(ctx, out, { freq: f, t: s, a: 0.08, h: len, d: 0.25, peak: 0.25, glide: [[f * 0.9, len + 0.2]] });
      hoot(t + 0.4, 420, 0.35);
      hoot(t + 1.3, 400, 0.12);
      hoot(t + 1.65, 390, 0.45);
    },
    morning(ctx, out, t) {
      // Vogelzwitschern + warmer Akkord
      for (let i = 0; i < 10; i++) {
        const s = t + Math.random() * 2;
        const f = 2400 + Math.random() * 1600;
        tone(ctx, out, { freq: f, t: s, a: 0.01, d: 0.09, peak: 0.08, glide: [[f * 1.4, 0.08]] });
      }
      for (const f of [261.6, 329.6, 392, 523.3]) tone(ctx, out, { type: 'triangle', freq: f, t, a: 0.8, h: 0.6, d: 1.1, peak: 0.06 });
    },
    howl(ctx, out, t) {
      const e = echo(ctx, out, 0.3, 0.3);
      howl(ctx, e, t, 230, 0.22);
      howl(ctx, e, t + 0.45, 280, 0.12);
    },
    witch(ctx, out, t) {
      // Brodelnder Kessel
      noiseHit(ctx, out, { t, type: 'lowpass', freq: 220, a: 0.3, h: 1.6, d: 0.7, peak: 0.18 });
      for (let i = 0; i < 26; i++) {
        const s = t + Math.random() * 1.9;
        const f = 180 + Math.random() * 260;
        tone(ctx, out, { freq: f, t: s, a: 0.005, d: 0.07, peak: 0.12, glide: [[f * 2.2, 0.06]] });
      }
      // Hexenlachen „hi-hi-hi-hi“
      const e = echo(ctx, out, 0.18, 0.25);
      for (let i = 0; i < 6; i++) {
        const s = t + 1.35 + i * 0.16;
        const f = 980 - i * 55;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 1500;
        bp.Q.value = 2;
        bp.connect(e);
        tone(ctx, bp, { type: 'sawtooth', freq: f, t: s, a: 0.01, d: 0.1, peak: 0.35, glide: [[f * 0.8, 0.1]] });
      }
    },
    bed(ctx, out, t) {
      // Quietschendes Bett
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1400;
      bp.Q.value = 6;
      bp.connect(out);
      for (let i = 0; i < 6; i++) {
        const s = t + 0.1 + i * 0.38;
        const up = i % 2 === 0;
        const f = up ? 750 : 950;
        tone(ctx, bp, { type: 'sawtooth', freq: f, t: s, a: 0.02, h: 0.08, d: 0.12, peak: 0.5, glide: [[up ? 1200 : 700, 0.2]] });
        noiseHit(ctx, out, { t: s, type: 'lowpass', freq: 160, d: 0.12, peak: 0.12 });
      }
    },
    seer(ctx, out, t) {
      const e = echo(ctx, out, 0.21, 0.45);
      const notes = [1046.5, 1318.5, 1568, 2093, 1760, 1318.5, 2637];
      notes.forEach((f, i) => tone(ctx, e, { freq: f, t: t + i * 0.16, a: 0.005, d: 1.2, peak: 0.08 }));
      tone(ctx, out, { type: 'triangle', freq: 130.8, t, a: 0.6, h: 0.8, d: 0.9, peak: 0.08 });
    },
    amor(ctx, out, t) {
      const e = echo(ctx, out, 0.25, 0.3);
      [523.3, 659.3, 784, 1046.5, 1318.5, 1568, 2093].forEach((f, i) => tone(ctx, e, { type: 'triangle', freq: f, t: t + i * 0.12, a: 0.003, d: 0.9, peak: 0.15 }));
    },
    heart(ctx, out, t) {
      for (let i = 0; i < 2; i++) {
        const s = t + i * 0.9;
        tone(ctx, out, { freq: 70, t: s, a: 0.01, d: 0.18, peak: 0.6, glide: [[45, 0.15]] });
        tone(ctx, out, { freq: 60, t: s + 0.22, a: 0.01, d: 0.22, peak: 0.45, glide: [[40, 0.2]] });
      }
    },
    shield(ctx, out, t) {
      noiseHit(ctx, out, { t, freq: 3000, q: 0.8, d: 0.08, peak: 0.3 });
      for (const [f, a] of [[520, 1], [1247, 0.6], [1893, 0.4], [2711, 0.25]]) tone(ctx, out, { freq: f, t, a: 0.002, d: 1.3, peak: 0.12 * a });
    },
    raven(ctx, out, t) {
      const e = echo(ctx, out, 0.27, 0.25);
      for (let i = 0; i < 2; i++) {
        const s = t + 0.15 + i * 0.55;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 950;
        bp.Q.value = 3;
        bp.connect(e);
        tone(ctx, bp, { type: 'sawtooth', freq: 520, t: s, a: 0.01, h: 0.12, d: 0.15, peak: 0.7, glide: [[380, 0.25]] });
        noiseHit(ctx, e, { t: s, freq: 1200, q: 2, h: 0.1, d: 0.12, peak: 0.12 });
      }
    },
    child(ctx, out, t) {
      // Spieluhr
      [1318.5, 1568, 1760, 1568, 1318.5, 1174.7, 1318.5].forEach((f, i) => tone(ctx, out, { freq: f, t: t + i * 0.22, a: 0.003, d: 0.6, peak: 0.12 }));
    },
    bell(ctx, out, t) {
      bell(ctx, out, t, 98, 0.22, 2.2);
    },
    shot(ctx, out, t) {
      const e = echo(ctx, out, 0.12, 0.3);
      noiseHit(ctx, e, { t, type: 'highpass', freq: 800, d: 0.15, peak: 0.6 });
      tone(ctx, e, { freq: 120, t, a: 0.002, d: 0.3, peak: 0.6, glide: [[40, 0.25]] });
    },
    gallows(ctx, out, t) {
      // Trommelwirbel, dann ein dumpfer Schlag
      for (let i = 0; i < 40; i++) {
        const s = t + i * 0.04;
        noiseHit(ctx, out, { t: s, freq: 900, q: 0.7, d: 0.035, peak: 0.04 + (i / 40) * 0.14 });
      }
      tone(ctx, out, { freq: 90, t: t + 1.7, a: 0.002, d: 0.45, peak: 0.6, glide: [[40, 0.4]] });
      noiseHit(ctx, out, { t: t + 1.7, type: 'lowpass', freq: 400, d: 0.3, peak: 0.3 });
    },
    win(ctx, out, t) {
      [523.3, 659.3, 784, 1046.5].forEach((f, i) => tone(ctx, out, { type: 'square', freq: f, t: t + i * 0.15, a: 0.01, h: 0.08, d: 0.15, peak: 0.07 }));
      for (const f of [523.3, 659.3, 784, 1046.5]) tone(ctx, out, { type: 'triangle', freq: f, t: t + 0.7, a: 0.02, h: 0.7, d: 1, peak: 0.08 });
    },
    wolfwin(ctx, out, t) {
      SOUNDS.howl(ctx, out, t);
      for (const f of [110, 130.8, 164.8]) tone(ctx, out, { type: 'sawtooth', freq: f, t, a: 0.8, h: 1.2, d: 1, peak: 0.03 });
    },
  };

  window.WerwolfSFX = {
    DURATION,
    play(ctx, name) {
      const fn = SOUNDS[name];
      if (!ctx || !fn) return;
      const master = ctx.createGain();
      master.gain.value = 0.9;
      master.connect(ctx.destination);
      try { fn(ctx, master, ctx.currentTime + 0.05); } catch (e) { /* Sound ist nur Deko */ }
    },
  };
})();
