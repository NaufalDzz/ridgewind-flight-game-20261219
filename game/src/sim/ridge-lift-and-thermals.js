// Caldera ridge-lift updraft bands and warm thermal columns that grant free climb.

import { clamp, FPM_PER_MS } from './constants.js';

export function buildRidgeLiftBands() {
  return [
    ['east-wall', 'EAST RIDGE LIFT', 245, 30, 14, 145, 165, 2.25, -0.35],
    ['west-spur', 'WEST SPUR LIFT', -310, 120, 18, 142, 130, 2, 0.4],
    ['north-rim', 'NORTH RIM LIFT', 180, -480, 28, 168, 145, 2.45, 1.45],
    ['south-gap', 'SOUTH PASS', -85, 460, 14, 130, 120, 1.85, -0.9],
    ['fire-plume', 'FIRE THERMAL', 165, -95, 20, 175, 115, 2.85, 0.1],
  ].map(([id, label, x, z, yBase, yTop, radius, strengthMs, heading]) => ({
    id, label, x, z, yBase, yTop, radius, strengthMs, heading,
  }));
}

export function sampleRidgeLift(s, bands, windKt) {
  let best = 0, active = null;
  const boost = clamp(0.72 + windKt / 28, 0.72, 1.65);
  for (const b of bands) {
    const d = Math.hypot(s.pos.x - b.x, s.pos.z - b.z);
    if (d > b.radius || s.pos.y < b.yBase - 12 || s.pos.y > b.yTop + 26) continue;
    const rad = 1 - d / b.radius, af = clamp((s.pos.y - b.yBase) / (b.yTop - b.yBase), 0, 1);
    const lift = b.strengthMs * boost * rad * rad * (Math.sin(af * Math.PI) * 0.75 + 0.35);
    if (lift > best) { best = lift; active = b; }
  }
  s.ridgeLiftMs = best;
  s.ridgeLiftFpm = Math.round(best * FPM_PER_MS);
  s.activeLiftLabel = active ? active.label : '';
  return best;
}
