// Layered volcanic caldera fjord terrain with shoreline surf foam, basalt strata & pines.

import * as THREE from '../../vendor/three.module.min.js';
import { WORLD, clamp } from '../sim/constants.js';
import { fbm2 } from '../sim/seeded-random.js';
import { makeStudioMaterial as M, placeMesh as P, cylG, conG } from './cel-materials.js';

const PEAKS = [
  [415, -35, 180, 450, 176], [240, -110, 88, 150, 62], [-215, -135, 108, 145, 34], [-485, -180, 178, 440, 162],
  [-122, -146, 42, 48, 18], [155, 12, 34, 42, 30], [-168, 82, 36, 42, 26], [205, -335, 48, 62, 54],
  [-430, -940, 235, 205, 158], [455, -920, 245, 215, 168], [0, -980, 310, 165, 46],
];

export function getTerrainHeight(x, z, seed = 1) {
  const dx = Math.abs(x - WORLD.runwayPos.x), dz = Math.abs(z - WORLD.runwayPos.z);
  const blend = dx < 22 && dz < 158 ? 1 : clamp(1 - Math.hypot(Math.max(0, dx - 22), Math.max(0, dz - 158)) / 44, 0, 1);
  const rise = clamp((Math.hypot(x / 355, (z - 35) / 470) - 0.88) / 0.62, 0, 1);
  const n1 = fbm2(x * 0.0038, z * 0.0038, seed, 4), n2 = fbm2(x * 0.0095, z * 0.0095, seed + 7, 3);
  let raw = -16 + (Math.pow(n1, 1.38) * 58 + (n2 - 0.5) * 16) * rise;
  for (const [cx, cz, rx, rz, h] of PEAKS) raw += Math.exp(-(((x - cx) / rx) ** 2) - (((z - cz) / rz) ** 2)) * h;
  if (raw > 14 && raw < 145) raw += Math.sin(raw * 0.36) * 2.1;
  return raw * (1 - blend) + WORLD.runwayPos.y * blend;
}

export function buildCalderaTerrain(seed = 1) {
  const geo = new THREE.PlaneGeometry(2500, 2500, 112, 112);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setY(i, getTerrainHeight(pos.getX(i), pos.getZ(i), seed));
  geo.computeVertexNormals();

  const norm = geo.attributes.normal, cols = new Float32Array(pos.count * 3), c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), sl = 1 - norm.getY(i);
    const st = Math.sin(y * 0.38 + x * 0.014) * 0.055, m = (fbm2(x * 0.012, z * 0.012, seed + 3, 2) - 0.5) * 0.1;
    if (y < -0.5) c.setHex(0x168092);
    else if (y < 1.35) c.setHex(0xebf9f6);
    else if (y < 3.6) c.setHex(0xe6cea0);
    else if (y > 116 && sl < 0.44) c.setHex(0xfbf7ee);
    else if (sl > 0.2 || y > 86) { c.setHex(st > 0 ? 0x5c535e : 0x3b3b4e); c.offsetHSL(0.01, 0.04, st * 1.05); }
    else { c.setHex(y < 25 ? 0x558e44 : 0x2d623e); c.offsetHSL(m * 0.2, 0.04, m * 0.6); }
    cols[i * 3] = c.r;
    cols[i * 3 + 1] = c.g;
    cols[i * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  const mesh = new THREE.Mesh(geo, M(0xffffff, { vertexColors: true, roughness: 0.88, metalness: 0.02 }));
  mesh.receiveShadow = true;
  return mesh;
}

export function buildCalderaTrees(seed = 1) {
  const group = new THREE.Group(), trG = cylG(0.55, 0.85, 4, 5), c1G = conG(4.3, 8.6, 6), c2G = conG(3, 7.4, 6);
  const trM = M(0x5e3f28, { roughness: 0.9 }), mats = [0x1f5239, 0x2e6a42, 0x417c46].map((h) => M(h, { roughness: 0.84 }));
  for (let i = 0; i < 210; i++) {
    const a = (i * 2.39996 + seed) % (Math.PI * 2), r = 135 + ((i * 47) % 590);
    const x = Math.cos(a) * r, z = Math.sin(a) * r - 80;
    if (Math.abs(x) < 42 && z < -115 && z > -500) continue;
    const y = getTerrainHeight(x, z, seed);
    if (y < 4.5 || y > 76) continue;
    const tree = new THREE.Group(), m = mats[i % 3];
    P(tree, trG, trM, [0, 2, 0]);
    P(tree, c1G, m, [0, 6.6, 0]);
    P(tree, c2G, m, [0, 11.2, 0]);
    tree.scale.setScalar(0.72 + ((i * 19) % 9) * 0.085);
    tree.position.set(x, y - 0.6, z);
    group.add(tree);
  }
  return group;
}
