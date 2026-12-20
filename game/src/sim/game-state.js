// Central game state factory, derived telemetry reconciliation, and flight recorder sampling.

import { AIRCRAFT, WORLD, FT_PER_M, FPM_PER_MS, NM_PER_M, clamp, degToRad } from './constants.js';
import { createHealthyDamage, getAirframeHealthPct } from './airframe-damage.js';

export function createGameState(seed = 1) {
  return {
    seed, mode: 'title', cameraMode: 'chase', camSnap: true, elapsed: 0, sortieIndex: 8, weatherFront: 'fohn',
    pos: { x: -16, y: 65.8, z: 125 }, velY: 1.42, yaw: degToRad(-4), pitch: degToRad(2.2), roll: degToRad(14),
    speedKt: 86, throttle: 0.56, throttleTarget: 0.56, flaps: 2, gearDown: true, groundY: 0, onGround: false,
    aoaDeg: 2.4, stalling: false, slip: 0.03, turnRateDeg: 2.6, turnGrade: 'ON RAILS', turnQuality: 0.94,
    altFt: 216, aglFt: 216, vsFpm: 280, gLoad: 1.08, rpm: 1940, engTempC: 92, ridgeLiftMs: 1.42, ridgeLiftFpm: 280,
    activeLiftLabel: 'EAST RIDGE', windDirDeg: 255, windKt: 16, headwindKt: 10, crosswindKt: 12, driftDeg: 6,
    turbulence: 0.18, squallZ: 420, wallEtaSec: 222, wallDistanceNm: 2.4, wallCaughtTimer: 0,
    fuelL: 22, fuelR: 18, fuelTotal: 40, fuelPct: 29, burnRateKgMin: 6.2, bingoNeededKg: 44, isBingo: true,
    runwayDistNm: 0.65, rangeNm: 8.8, enduranceMin: 6.5, runwayInReach: true, waterTank: 88, scooping: false,
    damage: createHealthyDamage(), airframePct: 77, lastDamageNote: '', damageFlashTimer: 0, ringsCleared: 9,
    ringsTotal: 12, speedGatesHit: 9, streak: 6, multiplier: 6, score: 214850, bestScore: 214850, fireContainment: 0,
    waterDropFlash: 0, calloutText: '', calloutSub: '', calloutTimer: 0, radioWho: 'MAYA · TOWER',
    radioLine: 'East cliff lift active! Squall 2.4 NM west — straight-in RWY 36 cleared.',
    activeDecision: null, selectedRefit: 'refuel', refitsInstalled: ['twin-tank', 'lift-foil', 'bush-prop'],
    sortiesDone: 8, featsEarned: 16, touchdownFpm: 0, touchdownOffsetM: 0.8, touchdownVerdict: null,
    recorder: [], recorderTimer: 0, shakePower: 0, cameraDist: 21.2, cameraHeight: 6.1,
  };
}

export function syncDerivedTelemetry(s) {
  s.altFt = Math.round(s.pos.y * FT_PER_M);
  s.aglFt = Math.round(Math.max(0, s.pos.y - s.groundY) * FT_PER_M);
  s.vsFpm = Math.round(s.velY * FPM_PER_MS);
  s.fuelTotal = +(s.fuelL + s.fuelR).toFixed(1);
  s.fuelPct = clamp((s.fuelTotal / AIRCRAFT.maxFuelKg) * 100, 0, 100);
  s.runwayDistNm = +(Math.hypot(s.pos.x - WORLD.runwayPos.x, s.pos.z - WORLD.runwayPos.z) * NM_PER_M).toFixed(2);
  const gs = Math.max(38, s.speedKt - s.headwindKt * 0.45);
  s.enduranceMin = s.burnRateKgMin > 0.1 ? +(s.fuelTotal / s.burnRateKgMin).toFixed(1) : 0;
  s.rangeNm = +((gs / 60) * s.enduranceMin).toFixed(1);
  s.airframePct = getAirframeHealthPct(s.damage);
  s.isBingo = s.fuelTotal <= s.bingoNeededKg;
  s.runwayInReach = s.rangeNm >= s.runwayDistNm + 0.4;
}

export function applyPresetDamage(s, eng, flap, floats, tail) {
  Object.assign(s.damage, { engine: eng, leftFlap: flap, floats, tail });
  s.airframePct = getAirframeHealthPct(s.damage);
}

export function recordTelemetrySample(s, dt) {
  if ((s.recorderTimer += dt) < 0.75) return;
  s.recorderTimer = 0;
  s.recorder.push({ t: Math.round(s.elapsed), alt: s.altFt, spd: Math.round(s.speedKt), fuel: Math.round(s.fuelTotal), lift: Math.max(0, s.ridgeLiftFpm) });
  if (s.recorder.length > 90) s.recorder.shift();
}

export function buildDemoRecorder() {
  return Array.from({ length: 42 }, (_, i) => {
    const f = i / 41, ridge = f > 0.24 && f < 0.54 ? 135 * Math.sin(((f - 0.24) / 0.3) * Math.PI) : 0;
    return {
      t: i * 6, alt: Math.round(90 + Math.sin(f * Math.PI) * 380 + ridge - f * 72),
      spd: Math.round(76 + Math.sin(f * Math.PI * 1.35) * 28 - f * 16), fuel: Math.round(136 - f * 102),
      lift: f > 0.22 && f < 0.55 ? Math.round(160 + Math.sin(((f - 0.22) / 0.33) * Math.PI) * 220) : 0,
    };
  });
}

export function resetSortieFlight(s, startZ = 340) {
  Object.assign(s, {
    pos: { x: 24, y: 108, z: startZ }, velY: 0, yaw: 0, pitch: 0, roll: 0,
    speedKt: AIRCRAFT.cruiseSpeedKt, throttle: 0.68, throttleTarget: 0.68, flaps: 0, gearDown: false,
    onGround: false, squallZ: WORLD.squallStartZ, ringsCleared: 0, speedGatesHit: 0,
    touchdownFpm: 0, touchdownVerdict: null, activeDecision: null, camSnap: true, recorder: [], recorderTimer: 0,
  });
  syncDerivedTelemetry(s);
}
