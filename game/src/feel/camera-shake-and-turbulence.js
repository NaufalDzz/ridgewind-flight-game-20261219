// Camera buffet, stall rattle, squall turbulence gusts, and touchdown thump impulse.

export function triggerCameraImpact(state, power = 0.6) {
  const clamped = Math.min(1.4, Math.max(0.05, power));
  state.shakePower = Math.max(state.shakePower || 0, clamped);
}

export function computeCameraShake(state, dt) {
  state.shakePower = Math.max(0, (state.shakePower || 0) - dt * 1.9);
  if (state.mode !== 'playing') {
    return { x: 0, y: 0, rollJitter: 0 };
  }
  const stallRattle = state.stalling ? 0.28 : 0;
  const speedBuzz = state.speedKt > 125 ? (state.speedKt - 125) * 0.004 : 0;
  const gust = (state.turbulence || 0) * 0.075;
  const impact = state.shakePower * 0.34;
  const amp = stallRattle + speedBuzz + gust + impact;
  const t = state.elapsed || 0;

  return {
    x: Math.sin(t * 37.3) * amp + Math.sin(t * 14.2) * gust * 0.4,
    y: Math.cos(t * 43.1) * amp * 0.85 + Math.cos(t * 11.7) * gust * 0.3,
    rollJitter: Math.sin(t * 23.5) * (stallRattle * 0.02 + impact * 0.03),
  };
}
