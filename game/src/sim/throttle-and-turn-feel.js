// Control response curves, coordinated turn slip ball, and turn discipline ratings.

import { clamp, radToDeg } from './constants.js';

export function shapeStickInput(raw, dead = 0.04, expo = 0.35) {
  const abs = Math.abs(raw);
  if (abs < dead) return 0;
  const n = (abs - dead) / (1 - dead);
  return Math.sign(raw) * clamp(n * (1 - expo) + n * n * n * expo, 0, 1);
}

export function computeControlAuthority(spd, stall, flaps, dmg) {
  const r = clamp((spd - stall * 0.55) / (stall * 1.45), 0.25, 1.35), tail = 0.55 + (dmg.tail / 100) * 0.45;
  return { pitchAuth: r * tail * (1 + flaps * 0.09), rollAuth: r * (0.6 + (dmg.leftFlap / 100) * 0.4), yawAuth: r * tail * 0.92, effectiveRatio: r };
}

export function updateSlipBall(s, dt, yawIn) {
  const bank = radToDeg(s.roll), asym = s.damage.leftFlap < 70 && s.flaps > 0 ? 0.19 : 0;
  const tgt = clamp((Math.sin(s.roll) * 0.48 - yawIn * 0.27) * 0.32 + asym - Math.sin(s.roll) * 0.12, -1, 1);
  s.slip += (tgt - s.slip) * Math.min(1, dt * 6.5);
  s.turnRateDeg = clamp(bank * 0.18 + yawIn * 6.5, -18, 18);
  const aS = Math.abs(s.slip), aB = Math.abs(bank);
  if (aB >= 8 && aB <= 38 && aS < 0.22) { s.turnGrade = 'CLEAN TURN'; s.turnQuality = clamp(s.turnQuality + dt * 0.4, 0, 1); }
  else if (aB < 8 && aS < 0.18) { s.turnGrade = 'ON RAILS'; s.turnQuality = clamp(s.turnQuality + dt * 0.3, 0, 1); }
  else { s.turnGrade = aS >= 0.45 ? 'SLIPPING' : 'WIDE BANK'; s.turnQuality = clamp(s.turnQuality - dt * 0.22, 0, 1); }
}

export function smoothThrottleResponse(cur, tgt, engPct, dt) {
  const maxCmd = 0.55 + (engPct / 100) * 0.45, cTgt = clamp(tgt, 0, maxCmd), rate = cTgt > cur ? 0.72 : 0.95;
  return { value: clamp(cur + clamp(cTgt - cur, -rate * dt, rate * dt), 0, 1), cappedMax: maxCmd };
}
