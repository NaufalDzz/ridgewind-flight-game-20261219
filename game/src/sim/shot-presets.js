// Deterministic showcase presets for cover chase, cockpit wildfire drop, turnaround & debrief.

import { degToRad } from './constants.js';
import { applyPresetDamage, buildDemoRecorder, syncDerivedTelemetry } from './game-state.js';
import { buildBingoDecision, buildFireDecision } from '../missions/divert-or-press-decision.js';

export function applyShotPreset(shot, s, rings, scene) {
  if (shot === 'cover') {
    Object.assign(s, {
      mode: 'playing', cameraMode: 'chase', weatherFront: 'fohn', sortieIndex: 8,
      pos: { x: -16, y: 65.8, z: 125 }, velY: 1.422, yaw: degToRad(-4), pitch: degToRad(2.4), roll: degToRad(14),
      speedKt: 86, throttle: 0.54, flaps: 2, gearDown: true, squallZ: 340, wallEtaSec: 222,
      fuelL: 22, fuelR: 18, burnRateKgMin: 6.2, bingoNeededKg: 44, ridgeLiftMs: 1.422, ridgeLiftFpm: 280,
      activeLiftLabel: 'EAST RIDGE LIFT', ringsCleared: 9, speedGatesHit: 9, score: 214850, multiplier: 6,
      turnGrade: 'ON RAILS', gLoad: 1.06, rpm: 1920, engTempC: 93, waterTank: 88, cameraDist: 23.6, cameraHeight: 6.8,
      radioWho: 'MAYA · TOWER', radioLine: 'East cliff lift live! Squall 2.4 NM west — straight-in RWY 36 cleared.', camSnap: true,
    });
    applyPresetDamage(s, 78, 48, 92, 96);
    rings.forEach((r, idx) => { r.cleared = idx < 9; });
    syncDerivedTelemetry(s);
    s.activeDecision = buildBingoDecision(s);
    s.activeDecision.timer = 7.2;
    return 'golden';
  }

  if (shot === 'fire') {
    Object.assign(s, {
      mode: 'playing', cameraMode: 'cockpit', weatherFront: 'squall', sortieIndex: 6, forceLightning: true,
      pos: { x: 140, y: 66, z: 68 }, velY: -0.66, yaw: degToRad(12), pitch: degToRad(-3.0), roll: degToRad(5),
      speedKt: 82, throttle: 0.72, flaps: 1, gearDown: false, squallZ: 220, wallEtaSec: 104,
      fuelL: 28, fuelR: 24, burnRateKgMin: 7.4, bingoNeededKg: 44, waterTank: 46, waterDropFlash: 1.6,
      fireContainment: 78, ringsCleared: 5, ringsTotal: 8, speedGatesHit: 5, ridgeLiftMs: 0, ridgeLiftFpm: 0,
      score: 186400, multiplier: 4, gLoad: 1.12, rpm: 2160, engTempC: 114,
      calloutText: 'DIRECT HIT · 78% CONTAINED · +2,400', calloutSub: 'EAST PINES FIRELINE BROKEN · WATER DROP',
      calloutTimer: 9, radioWho: 'FIRE BASE · RIDGE',
      radioLine: 'Direct hit on East Pines! Engine at 74% — RTB lake or press one more pass?', camSnap: true,
    });
    applyPresetDamage(s, 74, 86, 94, 96);
    syncDerivedTelemetry(s);
    s.activeDecision = buildFireDecision(s, 78);
    s.activeDecision.timer = 6.4;
    scene.fog.color.setHex(0x3a2d4c);
    scene.fog.density = 0.00042;
    return 'storm';
  }

  if (shot === 'hangar') {
    Object.assign(s, {
      mode: 'hangar', weatherFront: 'fohn', sortieIndex: 8,
      pos: { x: -86, y: 4.5, z: -56 }, velY: 0, yaw: degToRad(-146), pitch: 0, roll: 0,
      fuelL: 22, fuelR: 18, burnRateKgMin: 6.2, bingoNeededKg: 44,
    });
    applyPresetDamage(s, 78, 48, 92, 96);
    syncDerivedTelemetry(s);
    scene.fog.color.setHex(0xd4e8e6);
    scene.fog.density = 0.00018;
    return 'hangar';
  }

  if (shot === 'debrief') {
    Object.assign(s, {
      mode: 'debrief', sortieIndex: 8, score: 254180, ringsCleared: 12, speedGatesHit: 10,
      touchdownFpm: -92, touchdownOffsetM: 0.8, featsEarned: 16, recorder: buildDemoRecorder(),
      touchdownVerdict: { grade: 'GREASED', label: 'GREASED IT · -92 FPM', bonus: 15000, sinkFpm: -92, offsetM: 0.8 },
    });
    applyPresetDamage(s, 84, 78, 94, 96);
    syncDerivedTelemetry(s);
    return 'golden';
  }
  return null;
}
