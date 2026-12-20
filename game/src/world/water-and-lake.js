// Sparkling turquoise crater lake, layered wave shimmer, shoreline foam & seaplane pier.

import * as THREE from '../../vendor/three.module.min.js';
import { WORLD, PALETTE } from '../sim/constants.js';
import { makeStudioMaterial as M, makeWaterTexture, placeMesh as P, boxG, cylG, sphG, conG, plnG } from './cel-materials.js';

export function buildCraterLake() {
  const group = new THREE.Group(), waterTex = makeWaterTexture();
  const wGeo = new THREE.CircleGeometry(1220, 64);
  wGeo.rotateX(-Math.PI / 2);
  const lake = P(group, wGeo, M(0x169cb0, {
    map: waterTex, roughness: 0.18, metalness: 0.22, emissive: 0x094e62, emissiveIntensity: 0.36,
  }), [0, WORLD.waterLevel, 0]);
  lake.receiveShadow = true;

  const glintGroup = new THREE.Group();
  const BM = (c, op) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: op, depthWrite: false });
  const sM = BM(0xffd97e, 0.56), aM = BM(0xb8fbf5, 0.38), wM = BM(PALETTE.foam, 0.44);
  for (let i = 0; i < 82; i++) {
    const isS = i < 28, isA = !isS && i < 64;
    const sx = isS ? 28 + (i % 14) * 14 + Math.sin(i * 1.9) * 22 : ((i * 167) % 680) - 340;
    const sz = isS ? 140 - i * 16 : ((i * 211) % 660) - 260;
    P(glintGroup, plnG((isS ? 18 : 14) + (i % 5) * (isS ? 10 : 8), isS ? 2.4 : 1.6), isS ? sM : isA ? aM : wM, [sx, 0.24, sz], [-Math.PI / 2, 0, 0]);
  }
  [[-122, -108, 34, 0.4], [-96, -158, 28, -0.3], [-138, -56, 36, 0.7], [38, -162, 32, -0.2], [92, -88, 36, 0.5]]
    .forEach(([fx, fz, fl, rot]) => P(glintGroup, plnG(fl, 2.8), wM, [fx, 0.26, fz], [-Math.PI / 2, 0, rot]));
  group.add(glintGroup);

  const dock = new THREE.Group();
  dock.position.set(-88, 0, -56);
  const dW = M(0x5a3c22, { roughness: 0.9 }), wM2 = M(0xa67444, { roughness: 0.84 });
  P(dock, boxG(22, 1.4, 24), wM2, [-4, 0.7, 0]);
  P(dock, boxG(22, 1.1, 6.8), wM2, [-23, 0.8, 3]);
  for (let p = 0; p < 8; p++) P(dock, cylG(0.45, 0.55, 3.8, 6), dW, [-30 + Math.floor(p / 2) * 7.2, 1, p % 2 ? 6.2 : 0]);
  P(dock, boxG(13, 7.6, 15), M(0xf5e8cb, { roughness: 0.78 }), [-34, 4.6, -15]);
  P(dock, conG(12, 5.5, 4), M(PALETTE.terracotta, { roughness: 0.72 }), [-34, 10.9, -15], [0, Math.PI / 4, 0]);
  const lM = new THREE.MeshBasicMaterial({ color: 0xffe484 });
  P(dock, sphG(0.6, 8, 8), lM, [6, 3.4, -10]);
  P(dock, sphG(0.6, 8, 8), lM, [6, 3.4, 10]);
  P(dock, boxG(3, 1.1, 7.2), M(0xc93828), [15, 0.55, 11], [0, 0.35, 0]);
  group.add(dock);
  return { group, glintGroup, waterTex };
}

export function updateCraterLake(rig, t) {
  rig.waterTex.offset.y = (t * 0.015) % 1;
  rig.glintGroup.children.forEach((s, i) => { s.position.x += Math.sin(t * 0.9 + i) * 0.03; });
}
