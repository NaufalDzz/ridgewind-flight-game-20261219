// Wildfire hotspots on the caldera East Ridge, water-drop hits, and containment tracking.

import { clamp } from '../sim/constants.js';

export function buildFireSites() {
  return [
    { id: 'east-pine', label: 'EAST PINES', x: 122, y: 24, z: -48, radius: 44, intensity: 1, contained: 0.78 },
    { id: 'ridge-saddle', label: 'RIDGE SADDLE', x: 185, y: 40, z: -112, radius: 38, intensity: 0.88, contained: 0.62 },
    { id: 'west-crag', label: 'WEST CRAG', x: -198, y: 44, z: -145, radius: 38, intensity: 0.9, contained: 0.28 },
  ];
}

export function triggerWaterDrop(s, sites, onHit) {
  if (s.waterTank < 12) {
    s.calloutText = 'WATER TANK EMPTY';
    s.calloutSub = 'SKIM THE CRATER LAKE LOW TO SCOOP';
    s.calloutTimer = 2;
    return false;
  }
  s.waterTank = Math.max(0, s.waterTank - 34);
  s.waterDropFlash = 1.8;
  const wide = s.refitsInstalled.includes('foam-nozzle') ? 1.22 : 1;
  let hits = 0, sum = 0;
  for (const f of sites) {
    if (Math.hypot(s.pos.x - f.x, s.pos.z - f.z) <= (f.radius + 60) * wide) {
      hits += 1;
      f.contained = clamp(f.contained + 0.34 * wide, 0, 1);
      f.intensity = Math.max(0.15, 1 - f.contained * 0.85);
    }
    sum += f.contained;
  }
  s.fireContainment = Math.round((sum / sites.length) * 100);
  if (hits > 0) {
    const bonus = hits * 2400 * Math.max(1, s.multiplier);
    s.score += bonus;
    s.calloutText = `DIRECT HIT · ${s.fireContainment}% CONTAINED · +${bonus.toLocaleString()}`;
    s.calloutSub = 'EAST PINES FIRELINE BROKEN · WATER DROP';
    s.calloutTimer = 2.8;
    onHit(hits, s.fireContainment);
  } else {
    s.calloutText = 'WATER RELEASED';
    s.calloutSub = 'HOLD OVER FLAME PLUMES FOR DIRECT HIT';
    s.calloutTimer = 2;
  }
  return true;
}
