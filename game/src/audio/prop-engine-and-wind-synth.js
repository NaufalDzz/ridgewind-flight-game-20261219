// Web Audio procedural prop engine hum, airflow wind rush, and stall warning horn.

export function createPropAndWindSynth() {
  let ctx = null, propOsc = null, propGain = null, windGain = null, stallGain = null, muted = false, ready = false;

  function init() {
    if (ready) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      const mkGain = () => { const g = ctx.createGain(); g.gain.value = 0; g.connect(ctx.destination); return g; };
      const mkOsc = (type, freq, dst) => { const o = ctx.createOscillator(); o.type = type; if (freq) o.frequency.value = freq; o.connect(dst); o.start(); return o; };
      propGain = mkGain();
      const pf = ctx.createBiquadFilter();
      pf.type = 'lowpass';
      pf.frequency.value = 180;
      pf.connect(propGain);
      propOsc = mkOsc('sawtooth', 60, pf);

      const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const noise = ctx.createBufferSource(), wf = ctx.createBiquadFilter();
      noise.buffer = buf;
      noise.loop = true;
      wf.type = 'bandpass';
      wf.frequency.value = 620;
      windGain = mkGain();
      noise.connect(wf).connect(windGain);
      noise.start();

      stallGain = mkGain();
      mkOsc('square', 780, stallGain);
      ready = true;
    } catch { ready = false; }
  }

  function update(s) {
    if (!ready || !ctx) return;
    const on = s.mode === 'playing' && !muted, t = ctx.currentTime;
    propOsc.frequency.setTargetAtTime(48 + s.throttle * 76, t, 0.08);
    propGain.gain.setTargetAtTime(on ? 0.035 + s.throttle * 0.04 : 0, t, 0.1);
    windGain.gain.setTargetAtTime(on ? Math.min(0.06, s.speedKt * 0.00045) : 0, t, 0.1);
    stallGain.gain.setTargetAtTime(on && s.stalling ? 0.05 : 0, t, 0.05);
  }

  return { init, update, toggleMute: () => { muted = !muted; return muted; }, getCtx: () => ctx, isMuted: () => muted };
}
