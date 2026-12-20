// 12 handcrafted sorties across 36 stages, 6 mission types, and 4 weather fronts.

export const MISSION_TYPES = [
  'RIDGE-GATE RUN', 'WATER-SCOOP DROP', 'HIGH-PASS MEDEVAC',
  'ROPE-BRIDGE DROP', 'FLARE SURVEY', 'XWIND NIGHT LAND',
];

export const SORTIES = [
  [1, 'S01', 'FIRST LIFT', 0, 'fohn', 8, 185, [72, 98], 12000],
  [2, 'S02', 'MAIL TO RIDGE', 3, 'fohn', 10, 205, [70, 96], 14500],
  [3, 'S03', 'EMBER SPUR', 1, 'ash', 8, 220, [68, 94], 16500],
  [4, 'S04', 'WINDMILL GAP', 0, 'fohn', 12, 210, [76, 104], 18000],
  [5, 'S05', 'NORTH PASS', 2, 'ash', 10, 235, [72, 96], 21000],
  [6, 'S06', 'ASH SURVEY', 4, 'ash', 10, 240, [74, 100], 22500],
  [7, 'S07', 'CALDERA FIRE', 1, 'squall', 8, 215, [68, 92], 25000],
  [8, 'S08', 'ROPE EXPRESS', 3, 'squall', 12, 230, [74, 98], 27500],
  [9, 'S09', 'CALDERA CROSSING', 0, 'fohn', 12, 225, [74, 98], 32000],
  [10, 'S10', 'STORM MEDEVAC', 2, 'squall', 12, 250, [70, 95], 35000],
  [11, 'S11', 'CROWN FLARES', 4, 'night', 10, 245, [72, 96], 38000],
  [12, 'S12', 'LAST LIGHT 36', 5, 'night', 12, 260, [66, 92], 46000],
].map(([id, code, title, tIdx, front, rings, parSec, targetKt, reward]) => ({
  id, code, title, type: MISSION_TYPES[tIdx], front, stages: 3, rings, parSec, targetKt, reward,
}));

export const TOTAL_STAGES = SORTIES.reduce((sum, s) => sum + s.stages, 0);
export const getSortie = (i) => SORTIES[Math.max(0, Math.min(SORTIES.length - 1, i))];
