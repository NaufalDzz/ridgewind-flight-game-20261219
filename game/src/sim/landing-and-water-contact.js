// Runway and lake surface contact, touchdown grading, water scoop, and crash checks.

import { WORLD, FPM_PER_MS, clamp } from './constants.js';
import { getTerrainHeight } from '../world/caldera-terrain.js';
import { evaluateTouchdown } from '../feel/touchdown-and-crash-readout.js';
import { applySystemHit } from './airframe-damage.js';

export function isOnRunway(x, z) {
  return Math.abs(x - WORLD.runwayPos.x) < WORLD.runwayWidth * 0.62 && Math.abs(z - WORLD.runwayPos.z) < WORLD.runwayLength * 0.56;
}

export function checkSurfaceContact(s, inp, dt, onEvent) {
  const terrY = getTerrainHeight(s.pos.x, s.pos.z, s.seed), onRwy = isOnRunway(s.pos.x, s.pos.z);
  const overW = terrY <= WORLD.waterLevel + 0.5 && !onRwy;
  s.groundY = onRwy ? WORLD.runwayPos.y : Math.max(WORLD.waterLevel, terrY);
  s.scooping = overW && s.pos.y < 15 && s.speedKt > 46 && s.waterTank < 100;
  if (s.scooping) s.waterTank = clamp(s.waterTank + dt * 42, 0, 100);

  const clr = s.pos.y - s.groundY;
  if (clr > 2.35 || s.elapsed <= 1.2) { s.onGround = false; return; }
  const sink = Math.min(-40, Math.round(s.velY * FPM_PER_MS));

  if (onRwy) {
    if (!s.onGround && s.touchdownFpm === 0) {
      const off = Math.abs(s.pos.x - WORLD.runwayPos.x);
      const v = evaluateTouchdown(sink, off, Math.abs(s.roll), s.gearDown);
      s.touchdownFpm = sink;
      s.touchdownOffsetM = +off.toFixed(1);
      s.touchdownVerdict = v;
      s.onGround = true;
      if (v.grade === 'CRASH') { applySystemHit(s, 'floats', 55, 'Hard runway impact.'); onEvent('crash', v); }
      else { if (v.grade === 'HARD') applySystemHit(s, 'floats', 18, 'Hard landing bent float.'); s.score += v.bonus; onEvent('landed', v); }
    }
    s.velY = Math.max(0, s.velY);
    s.pos.y = s.groundY + 2.2;
    if (inp.brakes) s.speedKt = Math.max(0, s.speedKt - dt * 28);
    if (s.speedKt < 24 && s.touchdownVerdict) onEvent('complete', s.touchdownVerdict);
  } else if (overW && s.damage.floats >= 45 && sink > -680) {
    s.pos.y = WORLD.waterLevel + 2.2;
    s.velY = Math.max(0, s.velY * 0.25);
    s.speedKt = Math.max(22, s.speedKt - dt * 8);
    s.scooping = true;
  } else if (clr <= 1.85) {
    applySystemHit(s, 'engine', 45, 'Terrain impact damaged engine.');
    s.touchdownFpm = sink;
    s.touchdownVerdict = { label: 'TERRAIN IMPACT', grade: 'CRASH', bonus: 0, sinkFpm: sink };
    onEvent('crash', s.touchdownVerdict);
  }
}
