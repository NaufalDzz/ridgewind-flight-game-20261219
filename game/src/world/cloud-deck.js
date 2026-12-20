// Luminous sunlit cream-and-peach cumulus clouds drifting across the caldera sky.

import * as THREE from '../../vendor/three.module.min.js';
import { placeMesh, sphG } from './cel-materials.js';

export function buildCloudDeck() {
  const group = new THREE.Group();
  const BM = (c, op) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: op, fog: false });
  const topM = BM(0xfff5e2, 0.92), lowM = BM(0xf7cfa4, 0.88);
  const puffs = [[0, 3, 0, 22], [-20, -2, 3, 15], [22, -1, -2, 16], [8, 10, 0, 14], [-8, -5, 5, 13]];
  const clouds = [[-40, 220, -640, 1.3], [190, 238, -700, 1.45], [390, 214, -520, 1.25], [480, 228, -240, 1.2],
    [-420, 235, -360, 1.15], [290, 240, 90, 1.15], [-210, 230, 260, 1.1], [70, 258, -900, 1.55]].map(([x, y, z, sc], i) => {
    const c = new THREE.Group();
    puffs.forEach(([ox, oy, oz, r], j) => placeMesh(c, sphG(r, 10, 8), j >= 4 ? lowM : topM, [ox, oy, oz], null, [1.4, 0.58, 0.9]));
    c.position.set(x, y, z);
    c.scale.setScalar(sc);
    group.add(c);
    return { mesh: c, baseX: x, speed: 1.5 + (i % 4) * 0.5 };
  });
  return { group, clouds };
}

export function updateCloudDeck(rig, t) {
  rig.clouds.forEach((c) => { c.mesh.position.x = c.baseX + Math.sin(t * 0.035 * c.speed) * 30; });
}
