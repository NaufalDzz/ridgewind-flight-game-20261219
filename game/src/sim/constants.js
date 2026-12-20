// Shared world, physics, palette, and aircraft constants for RIDGEWIND RW-4.

export const WORLD = {
  lakeRadius: 500, calderaRadius: 1280, peakHeight: 280, waterLevel: 0,
  runwayPos: { x: 0, y: 12.0, z: -315 }, runwayHeading: 0, runwayLength: 300, runwayWidth: 30,
  squallStartZ: 920, squallSpeed: 2.35, gravity: 9.81,
};

export const AIRCRAFT = {
  name: 'RW-4', callsign: 'RIDGE 04', maxSpeedKt: 148, cruiseSpeedKt: 92, stallSpeedKt: 49,
  maxFuelKg: 140, bingoReserveKg: 36, waterTankMax: 100, maxThrust: 44, wingArea: 19.5, emptyMass: 1240,
};

export const PALETTE = {
  ink: 0x161a24, cream: 0xf6ebd4, crimson: 0xc93828, amber: 0xebb038, terracotta: 0xc85838,
  brass: 0xd9a441, emerald: 0x3b8a54, meadow: 0x6ba654, pine: 0x24563d, basalt: 0x525768,
  basaltLight: 0x767a88, snow: 0xf7f4ec, waterDeep: 0x0c5f78, waterShallow: 0x1fa7b4, foam: 0xecfdfc,
  squallDark: 0x2b264a, squallMid: 0x504173, squallEdge: 0xd9846a, fireCore: 0xffc83d,
  fireHot: 0xff4c18, liftGold: 0xffd04a, runway: 0x2f3540, wood: 0x8f6239,
};

export const FT_PER_M = 3.28084;
export const KT_PER_MS = 1.94384;
export const MS_PER_KT = 0.514444;
export const FPM_PER_MS = 196.85;
export const NM_PER_M = 0.00148;

export const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const degToRad = (d) => (d * Math.PI) / 180;
export const radToDeg = (r) => (r * 180) / Math.PI;
export const wrapDeg = (d) => ((d % 360) + 360) % 360;
export const formatClock = (sec) => {
  const s = Math.max(0, Math.floor(sec)), m = Math.floor(s / 60), r = s % 60;
  return `${m}:${r < 10 ? '0' : ''}${r}`;
};
