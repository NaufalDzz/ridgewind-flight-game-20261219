// Ring course layout leading across the turquoise lake onto Cliffside Runway RWY 36.

import { WORLD } from '../sim/constants.js';

const PTS = [
  [185, 112, 320], [265, 126, 210], [280, 132, 88], [235, 122, -28], [165, 108, -118], [96, 96, -55],
  [105, 88, 165], [64, 82, 118], [34, 74, 68], [8, 50, -18], [3, 34, -102], [0, 22, -172],
];

export function buildSortieRings(sortie, seed = 1) {
  const n = sortie.rings || 12;
  return Array.from({ length: n }, (_, i) => {
    const [x, y, z] = PTS[i % PTS.length], [nx, , nz] = i < n - 1 ? PTS[(i + 1) % PTS.length] : [WORLD.runwayPos.x, 14, WORLD.runwayPos.z];
    return {
      id: i + 1, x: x + (i >= 9 ? 0 : (((i * 7 + seed) % 3) - 1) * 2), y, z, radius: i === 9 ? 16 : i === n - 1 ? 18 : 17,
      yaw: Math.atan2(x - nx, z - nz), minKt: sortie.targetKt[0], maxKt: sortie.targetKt[1], cleared: false, isFinal: i === n - 1,
    };
  });
}

export function checkRingThreading(s, rings, onCleared) {
  for (const r of rings) {
    if (r.cleared) continue;
    const d = Math.hypot(s.pos.x - r.x, s.pos.y - r.y, s.pos.z - r.z);
    if (d > r.radius + 5) continue;
    r.cleared = true;
    s.ringsCleared += 1;
    const onSpeed = s.speedKt >= r.minKt && s.speedKt <= r.maxKt, centered = d <= r.radius * 0.45;
    if (onSpeed) s.speedGatesHit += 1;
    s.streak = onSpeed ? s.streak + 1 : Math.max(1, s.streak - 1);
    s.multiplier = Math.min(8, Math.max(1, Math.floor(s.streak / 1.5) + 1));
    const pts = (centered ? 1800 : 1200) * s.multiplier + (onSpeed ? 600 : 0);
    s.score += pts;
    onCleared({ ring: r, pts, onSpeed, centered });
    break;
  }
}
