// Cliffside Runway RWY 36 headland strip, glowing PAPI lights, approach strobes & tower.

import * as THREE from '../../vendor/three.module.min.js';
import { WORLD, PALETTE } from '../sim/constants.js';
import { makeRunwayStripeTexture, makeStudioMaterial as M, makeGlowSpriteTexture, placeMesh as P, addGlowSprite, boxG, sphG, cylG, conG, plnG } from './cel-materials.js';

export function buildRunwayAndPapi() {
  const group = new THREE.Group(), { x, y, z } = WORLD.runwayPos, B = (c) => new THREE.MeshBasicMaterial({ color: c });

  P(group, plnG(WORLD.runwayWidth, WORLD.runwayLength), new THREE.MeshBasicMaterial({ map: makeRunwayStripeTexture() }), [x, y + 0.35, z], [-Math.PI / 2, 0, 0]);
  P(group, boxG(36, 1.4, 52), M(0xd7cfb9, { roughness: 0.85 }), [x - 32, y - 0.1, z - 36]);
  P(group, boxG(9.5, 20, 9.5), M(PALETTE.cream, { roughness: 0.7 }), [x - 38, y + 10, z - 34]);
  P(group, boxG(10, 3.2, 10), M(PALETTE.crimson, { roughness: 0.6 }), [x - 38, y + 14.5, z - 34]);
  P(group, boxG(14.5, 6.5, 14.5), M(0x3ad1d8, { roughness: 0.2, metalness: 0.4, emissive: 0x1e8f9a, emissiveIntensity: 0.75 }), [x - 38, y + 22.8, z - 34]);
  P(group, boxG(17.5, 2, 17.5), M(PALETTE.crimson, { roughness: 0.55 }), [x - 38, y + 27, z - 34]);
  const beacon = P(group, sphG(1.4, 8, 8), B(0xffd65c), [x - 38, y + 29.5, z - 34]);

  const redG = makeGlowSpriteTexture('#ff4b38'), whtG = makeGlowSpriteTexture('#fff4c2'), gldG = makeGlowSpriteTexture('#ffcf5e');
  const papiLights = Array.from({ length: 4 }, (_, i) => {
    const isW = i < 2, bulb = P(group, sphG(1.75, 10, 10), B(isW ? 0xfff8dc : 0xff3b2f), [x + 19 + i * 4.6, y + 2.2, z + WORLD.runwayLength * 0.43]);
    return { bulb, halo: addGlowSprite(bulb, isW ? whtG : redG, 8.5, 0.85), redG, whtG };
  });
  const leadLights = Array.from({ length: 7 }, (_, j) => {
    const dot = P(group, sphG(1.3, 8, 8), B(0xffe484), [x, y + 1.2 - j * 1.15, z + WORLD.runwayLength * 0.5 + 14 + j * 15]);
    addGlowSprite(dot, gldG, 7.2, 0.72);
    return dot;
  });

  const edgeM = B(0xfff1c4), edgeG = sphG(0.9, 6, 6);
  for (let e = -6; e <= 6; e++) {
    P(group, edgeG, edgeM, [x - WORLD.runwayWidth * 0.55, y + 1.1, z + e * 22]);
    P(group, edgeG, edgeM, [x + WORLD.runwayWidth * 0.55, y + 1.1, z + e * 22]);
  }
  P(group, cylG(0.32, 0.45, 15, 6), M(0xe0dcd0), [x + 22, y + 7.5, z + 18]);
  const sock = P(group, conG(1.9, 9.2, 8), M(PALETTE.crimson), [x + 26.5, y + 14.2, z + 18], [0, 0, Math.PI / 2]);
  return { group, papiLights, leadLights, sock, beacon };
}

export function updateRunwayPapi(rig, s) {
  const dz = Math.max(12, s.pos.z - (WORLD.runwayPos.z + WORLD.runwayLength * 0.43));
  const ang = (Math.atan2(s.pos.y - WORLD.runwayPos.y, dz) * 180) / Math.PI;
  const wCnt = ang < 2.2 ? 0 : ang < 3 ? 1 : ang < 4.5 ? 2 : ang < 5.8 ? 3 : 4;
  rig.papiLights.forEach((p, i) => {
    const w = i < wCnt;
    p.bulb.material.color.setHex(w ? 0xfff8dc : 0xff3b2f);
    p.halo.material.map = w ? p.whtG : p.redG;
  });
  rig.leadLights.forEach((d, idx) => d.scale.setScalar(0.85 + ((s.elapsed * 4 - idx * 0.45) % 1 > 0.72 ? 0.75 : 0)));
  rig.sock.rotation.y = (s.windDirDeg * Math.PI) / 180 + Math.sin(s.elapsed * 6.5) * 0.14;
  rig.beacon.scale.setScalar(0.9 + Math.sin(s.elapsed * 5) * 0.35);
}
