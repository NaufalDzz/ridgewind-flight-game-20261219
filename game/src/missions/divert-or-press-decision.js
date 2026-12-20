// Mid-flight decision cards using the exact shared bingo reserve & airframe formulas.

import { computeBingoBreakdown } from '../sim/fuel-and-bingo-math.js';

export function buildBingoDecision(s) {
  const b = computeBingoBreakdown(s);
  s.bingoNeededKg = b.bingoKg;
  return {
    id: 'bingo', title: 'BINGO FUEL', timer: 9,
    note: `${b.aboard} KG aboard · ${b.burnToRwy} KG to RWY 36 + ${b.floorKg} KG floor = ${b.bingoKg} KG bingo`,
    opt1: { key: '1', label: 'LAND RWY 36', sub: `+${b.landLeft} KG left at strip` },
    opt2: { key: '2', label: 'PRESS ON', sub: `+${b.pressSpare} KG spare (burns ${b.pressBurn} KG)` },
  };
}

export function buildFlapDecision(s) {
  return {
    id: 'flap', title: 'L FLAP STUCK 10°', timer: 8.5, note: `split flaps · rolls right · airframe ${s.airframePct}%`,
    opt1: { key: '1', label: 'RTB NOW', sub: 'land flaps up · repair at dock' },
    opt2: { key: '2', label: 'PRESS ON', sub: 'hold left stick · +4,500 bonus' },
  };
}

export function buildFireDecision(s, pct) {
  return {
    id: 'fire', title: `ENGINE ${s.damage.engine}% · ASH`, timer: 7.5, note: `fire ${pct}% contained · power −14% · storm 1.8 NM`,
    opt1: { key: '1', label: 'RTB LAKE', sub: 'flush intake · keep +2,400' },
    opt2: { key: '2', label: 'PRESS ON', sub: 'second drop · +8,000 bonus' },
  };
}

export function resolveDecisionChoice(s, choice) {
  const d = s.activeDecision;
  if (!d) return null;
  s.activeDecision = null;
  if (choice === 1) {
    s.score += 1800;
    s.calloutText = `COMMITTED: ${d.opt1.label}`;
    s.calloutSub = 'SAFE RESERVE · RWY 36 CLEARED';
    s.radioLine = 'Copy, Ridge 04. Approach lights high on Runway 36. Bring her home.';
  } else {
    s.score += 4800;
    s.multiplier = Math.min(8, s.multiplier + 1);
    s.calloutText = `PRESSING ON · ×${s.multiplier}`;
    s.calloutSub = 'RIDE RIDGE LIFT TO SAVE FUEL';
    s.radioLine = 'Bold call, Ridge 04. Watch your bingo line and keep the ball centered.';
  }
  s.calloutTimer = 2.6;
  return d.id;
}
