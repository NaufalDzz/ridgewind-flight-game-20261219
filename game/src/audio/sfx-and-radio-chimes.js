// One-shot procedural chimes for ring gates, water drops, radio beeps, and touchdowns.

export function createSfxChimes(synth) {
  function tone(freq, dur, type = 'sine', val = 0.08) {
    const ctx = synth.isMuted() ? null : synth.getCtx();
    if (!ctx) return;
    try {
      const o = ctx.createOscillator(), g = ctx.createGain(), now = ctx.currentTime;
      o.type = type;
      o.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(val, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      o.connect(g);
      g.connect(ctx.destination);
      o.start();
      o.stop(now + dur);
    } catch { /* ignore blocked autoplay */ }
  }
  return {
    ring: () => { tone(587.3, 0.14, 'triangle', 0.09); setTimeout(() => tone(880, 0.18, 'triangle', 0.07), 70); },
    drop: () => tone(210, 0.28, 'sawtooth', 0.06),
    radio: () => tone(1120, 0.08, 'sine', 0.05),
    landed: () => tone(440, 0.26, 'triangle', 0.08),
    crash: () => tone(110, 0.36, 'sawtooth', 0.12),
  };
}
