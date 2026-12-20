// Per-system airframe damage model: Engine, Left Flap, Floats, and Tail.

import { clamp } from './constants.js';

export const createHealthyDamage = () => ({ engine: 100, leftFlap: 100, floats: 100, tail: 100 });

export const getAirframeHealthPct = (d) =>
  Math.round(d.engine * 0.36 + d.leftFlap * 0.24 + d.floats * 0.2 + d.tail * 0.2);

export function applySystemHit(s, sys, amt, note) {
  if (!(sys in s.damage)) return;
  s.damage[sys] = Math.round(clamp(s.damage[sys] - amt, 0, 100));
  s.airframePct = getAirframeHealthPct(s.damage);
  s.lastDamageNote = note;
  s.damageFlashTimer = 1.6;
  if (s.damage.engine < 65) s.engTempC = Math.min(126, s.engTempC + 14);
}

export function computeDamageEffects(d, flaps) {
  return {
    maxThrustFactor: 0.5 + (d.engine / 100) * 0.5,
    rollPull: d.leftFlap < 70 ? (0.045 + flaps * 0.055) * (1 - d.leftFlap / 100) : 0,
    dragPenalty: d.floats < 75 ? (1 - d.floats / 100) * 0.14 : 0,
    pitchLag: d.tail < 75 ? 0.65 + (d.tail / 100) * 0.35 : 1,
    waterLandingSafe: d.floats >= 45,
  };
}
