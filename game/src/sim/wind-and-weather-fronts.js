// Weather fronts, crosswind drift math, turbulence gusts, and the advancing Squall Wall.

import { WORLD, clamp, degToRad, wrapDeg } from './constants.js';

export const WEATHER_FRONTS = [
  ['fohn', 'FOHN GALE', 255, 12, 19, 1.9, 'golden'],
  ['ash', 'CALDERA ASH', 215, 15, 24, 2.35, 'amber'],
  ['squall', 'SQUALL WALL', 285, 19, 31, 2.85, 'storm'],
  ['night', 'NIGHT XWIND', 312, 21, 34, 2.55, 'twilight'],
].map(([id, name, windDirDeg, baseKt, gustKt, wallSpeed, mood]) => ({ id, name, windDirDeg, baseKt, gustKt, wallSpeed, mood }));

export const getWeatherFront = (id) => WEATHER_FRONTS.find((f) => f.id === id) || WEATHER_FRONTS[0];

export function updateWindAndWall(s, dt) {
  const f = getWeatherFront(s.weatherFront), t = s.elapsed;
  const gust = (Math.sin(t * 0.73) * 0.5 + 0.5) * 0.65 + (Math.sin(t * 1.91 + 1.3) * 0.5 + 0.5) * 0.35;
  const prox = clamp(1 - Math.abs(s.pos.z - s.squallZ) / 900, 0, 1);

  s.windDirDeg = wrapDeg(f.windDirDeg + Math.sin(t * 0.22) * 11);
  s.windKt = f.baseKt + (f.gustKt - f.baseKt) * gust + prox * 7;
  s.squallZ -= f.wallSpeed * dt;
  s.wallEtaSec = Math.max(0, s.squallZ - WORLD.runwayPos.z) / Math.max(0.5, f.wallSpeed);
  s.wallDistanceNm = Math.max(0, (s.squallZ - s.pos.z) * 0.00148);

  const rel = degToRad(s.windDirDeg) - s.yaw;
  s.headwindKt = Math.round(Math.cos(rel) * s.windKt);
  s.crosswindKt = Math.round(Math.sin(rel) * s.windKt);
  s.driftDeg = Math.round(clamp((s.crosswindKt / Math.max(45, s.speedKt)) * 57, -22, 22));
  s.turbulence = clamp(0.14 + prox * 0.62 + gust * 0.18, 0.08, 1);
  s.wallCaughtTimer = s.pos.z > s.squallZ + 60 ? s.wallCaughtTimer + dt : Math.max(0, s.wallCaughtTimer - dt * 0.5);
}
