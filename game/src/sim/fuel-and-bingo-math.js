// Dual-tank fuel burn, refit economy, headwind range & single self-proving bingo formula.

import { syncDerivedTelemetry } from './game-state.js';

export const RESERVE_FLOOR_KG = 32;

export function computeBingoBreakdown(s) {
  const aboard = Math.round(s.fuelTotal), burnToRwy = Math.max(6, Math.round(s.runwayDistNm * 9.5 + 6));
  const bingoKg = burnToRwy + RESERVE_FLOOR_KG, landLeft = Math.max(0, aboard - burnToRwy);
  const pressBurn = Math.max(burnToRwy + 12, aboard - 8);
  return { aboard, burnToRwy, floorKg: RESERVE_FLOOR_KG, bingoKg, landLeft, pressBurn, pressSpare: Math.max(0, aboard - pressBurn) };
}

export function updateFuelAndBingo(s, dt) {
  const thr = s.throttle, liftSave = s.ridgeLiftMs > 0.3 ? 0.58 : 1;
  const refitSave = s.refitsInstalled.includes('lean-mix') ? 0.88 : 1;
  const headPen = s.headwindKt > 8 ? 1 + (s.headwindKt - 8) * 0.012 : 1;
  const rate = (0.042 + thr * thr * 0.165) * liftSave * refitSave * headPen * (s.damage.engine < 75 ? 1.18 : 1);
  const burn = rate * dt, drawL = s.fuelL >= s.fuelR ? burn * 0.56 : burn * 0.44;
  s.fuelL = Math.max(0, s.fuelL - drawL);
  s.fuelR = Math.max(0, s.fuelR - (burn - drawL));
  s.burnRateKgMin = +(rate * 60).toFixed(1);
  syncDerivedTelemetry(s);
  const b = computeBingoBreakdown(s);
  s.bingoNeededKg = b.bingoKg;
  s.isBingo = s.fuelTotal <= b.bingoKg;
  s.runwayInReach = s.rangeNm >= s.runwayDistNm + 0.4;
}
