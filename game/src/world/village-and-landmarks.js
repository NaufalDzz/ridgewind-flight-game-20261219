// Coastal cliffside village, striped headland lighthouse, alpine windmills & rope bridge.

import * as THREE from '../../vendor/three.module.min.js';
import { PALETTE } from '../sim/constants.js';
import { getTerrainHeight } from './caldera-terrain.js';
import { makeStudioMaterial as M, makeGlowSpriteTexture, placeMesh as P, addGlowSprite, boxG, cylG, conG, plnG } from './cel-materials.js';

export function buildVillageAndLandmarks(seed = 1) {
  const group = new THREE.Group(), wallM = M(0xf7ecd4, { roughness: 0.78 }), winM = new THREE.MeshBasicMaterial({ color: 0xffdf82 });
  const roofs = [PALETTE.terracotta, 0xb4442e, 0x3a526a].map((h) => M(h, { roughness: 0.72 }));

  [[-162, -132], [-182, -118], [-204, -138], [-174, -162], [-198, -172], [-222, -152], [-154, -98], [-184, -84], [-212, -104],
    [-234, -126], [-166, -188], [-194, -206], [-224, -192], [-244, -168], [-148, -116], [-178, -144], [-196, -114], [-162, -172]]
    .forEach(([hx, hz], i) => {
      const g = new THREE.Group(), w = 9.5 + (i % 3) * 2.8, h = 7.2 + (i % 2) * 3.2, d = 9.5 + ((i + 1) % 3) * 2.4;
      P(g, boxG(w, h, d), wallM, [0, h * 0.5, 0]);
      P(g, conG(Math.max(w, d) * 0.78, 5.2, 4), roofs[i % 3], [0, h + 2.5, 0], [0, Math.PI / 4, 0]);
      P(g, plnG(w * 0.38, 2.2), winM, [0, h * 0.58, d * 0.51]);
      g.position.set(hx, Math.max(4.5, getTerrainHeight(hx, hz, seed)) - 2.6, hz);
      g.rotation.y = ((i * 0.9) % 1.2) - 0.5;
      group.add(g);
    });

  const lh = new THREE.Group(), lhW = M(0xfbf5e8, { roughness: 0.65 }), lhR = M(PALETTE.crimson, { roughness: 0.62 });
  for (let b = 0; b < 4; b++) P(lh, cylG(3.2 - b * 0.32, 3.6 - b * 0.32, 6.2, 12), b % 2 ? lhR : lhW, [0, 3.1 + b * 6, 0]);
  P(lh, cylG(2.3, 2.3, 4.2, 12), new THREE.MeshBasicMaterial({ color: 0xffe99a }), [0, 26.8, 0]);
  P(lh, conG(3.1, 3.6, 12), lhR, [0, 30.6, 0]);
  const lhGlow = addGlowSprite(lh, makeGlowSpriteTexture('#ffe696'), 20, 0.88, [0, 27, 0]);
  lh.position.set(-114, Math.max(10, getTerrainHeight(-114, -142, seed)) - 1.5, -142);
  group.add(lh);

  const rotors = [], bGeo = boxG(1.9, 14.5, 0.4), bMat = M(PALETTE.cream, { roughness: 0.7 });
  [[-174, -52], [-228, -112], [225, -162]].forEach(([wx, wz]) => {
    const mill = new THREE.Group(), rot = new THREE.Group();
    P(mill, cylG(2.6, 4.5, 22, 8), M(0xf5ead2, { roughness: 0.78 }), [0, 11, 0]);
    P(mill, conG(3.5, 4.8, 8), lhR, [0, 24.2, 0]);
    rot.position.set(0, 19.5, 3.8);
    for (let b = 0; b < 4; b++) { const a = (b * Math.PI) / 2; P(rot, bGeo, bMat, [Math.sin(a) * 7.2, Math.cos(a) * 7.2, 0], [0, 0, -a]); }
    mill.position.set(wx, Math.max(8.5, getTerrainHeight(wx, wz, seed)) - 1.2, wz);
    mill.add(rot);
    group.add(mill);
    rotors.push(rot);
  });

  const pMat = M(PALETTE.wood, { roughness: 0.85 }), pGeo = boxG(6.2, 1, 7.8);
  for (let s = 0; s < 14; s++) { const f = s / 13 - 0.5; P(group, pGeo, pMat, [172 + f * 86, 38 - (1 - f * f * 4) * 7, 138 + f * 18]); }
  return { group, rotors, lhGlow };
}

export function updateVillageWindmills(rig, t) {
  rig.rotors.forEach((r, i) => { r.rotation.z = t * (1.5 + i * 0.25); });
  if (rig.lhGlow) { const s = 17 + (Math.sin(t * 3.2) * 0.5 + 0.5) * 8; rig.lhGlow.scale.set(s, s, 1); }
}
