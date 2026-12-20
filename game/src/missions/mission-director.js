// Coordinates sortie objectives, dynamic mission checklists, decisions & radio calls.

import { getSortie } from './sortie-catalog.js';
import { buildSortieRings, checkRingThreading } from './gate-and-ring-scoring.js';
import { buildBingoDecision, buildFlapDecision } from './divert-or-press-decision.js';

export function initMissionRings(s) {
  const sortie = getSortie(s.sortieIndex);
  s.weatherFront = sortie.front;
  const rings = buildSortieRings(sortie, s.seed);
  s.ringsTotal = rings.length;
  s.ringsCleared = 0;
  return rings;
}

export function updateMissionDirector(s, rings, dt, onEvent) {
  if (s.calloutTimer > 0 && (s.calloutTimer -= dt) <= 0) { s.calloutText = ''; s.calloutSub = ''; }
  if (s.waterDropFlash > 0) s.waterDropFlash = Math.max(0, s.waterDropFlash - dt);
  if (s.damageFlashTimer > 0) s.damageFlashTimer = Math.max(0, s.damageFlashTimer - dt);

  checkRingThreading(s, rings, (r) => {
    s.calloutText = r.onSpeed ? `ON SPEED! +${r.pts}` : `RING ${r.ring.id}/${s.ringsTotal}`;
    s.calloutSub = r.centered ? `CENTERED · ×${s.multiplier} STREAK` : `SPEED GATE ${r.ring.minKt}–${r.ring.maxKt} KT`;
    s.calloutTimer = 2.2;
    onEvent('ring', r);
  });

  if (s.activeDecision) {
    if ((s.activeDecision.timer = Math.max(0, s.activeDecision.timer - dt)) <= 0) s.activeDecision = null;
  } else if (s.mode === 'playing' && s.elapsed > 14) {
    if (s.isBingo && !s.bingoOffered) { s.bingoOffered = true; s.activeDecision = buildBingoDecision(s); onEvent('decision', s.activeDecision); }
    else if (s.damage.leftFlap < 65 && !s.flapOffered) { s.flapOffered = true; s.activeDecision = buildFlapDecision(s); onEvent('decision', s.activeDecision); }
  }

  if (s.wallCaughtTimer > 2.4) {
    s.touchdownVerdict = { label: 'CAUGHT BY SQUALL WALL', grade: 'CRASH', bonus: 0, sinkFpm: -640 };
    onEvent('crash', s.touchdownVerdict);
  }
}

// Builds mission-accurate checklist items matched to the active sortie type (zero contradictions!).
export function buildChecklist(s) {
  const sortie = getSortie(s.sortieIndex);
  const landDone = Boolean(s.touchdownVerdict && s.touchdownVerdict.grade !== 'CRASH');
  const rwyNum = s.runwayDistNm < 1.1 ? 'FINAL' : `${s.runwayDistNm}NM`;

  if (sortie.type === 'WATER-SCOOP DROP') {
    return [
      { label: 'Scoop crater lake water', done: s.waterTank < 100 || s.fireContainment > 0, num: `${Math.round(s.waterTank)}%` },
      { label: 'Contain East Pines fire', done: s.fireContainment >= 90, num: `${s.fireContainment}%` },
      { label: 'Manage engine heat', done: s.engTempC <= 105 && s.damage.engine >= 80,
        warn: s.engTempC > 108 || s.damage.engine < 80, num: `${Math.round(s.engTempC)}°C` },
      { label: 'Land RWY 36 before wall', done: landDone, num: rwyNum },
    ];
  }
  return [
    { label: 'Ride East Ridge lift', done: s.ridgeLiftFpm > 80 || s.sortieIndex >= 1, num: s.ridgeLiftFpm > 0 ? `+${s.ridgeLiftFpm}` : 'RIDE' },
    { label: `Thread ${s.ringsTotal} rings`, done: s.ringsCleared >= s.ringsTotal, num: `${s.ringsCleared}/${s.ringsTotal}` },
    { label: 'Hold speed gates', done: s.speedGatesHit >= 8, num: `${s.speedGatesHit}/${s.ringsTotal}` },
    { label: 'Land RWY 36 before wall', done: landDone, num: rwyNum },
  ];
}
