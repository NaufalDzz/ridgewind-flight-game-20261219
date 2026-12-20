// Sculpted RW-4 twin-boom flying-boat seaplane: sleek bow, sapphire greenhouse & twin props.

import * as THREE from '../../vendor/three.module.min.js';
import { PALETTE } from '../sim/constants.js';
import {
  makeStudioMaterial as M, makePropBlurTexture, makeGlowSpriteTexture,
  placeMesh as P, addGlowSprite, boxG as B, cylG as C, sphG as S,
} from '../world/cel-materials.js';

const loft = (pts, n = 16) => { const g = new THREE.LatheGeometry(pts.map(([r, z]) => new THREE.Vector2(r, z)), n); g.rotateX(Math.PI / 2); return g; };

function wingG(shalf, rC, tC, sw, th) {
  const sh = new THREE.Shape([
    [-shalf, -tC * 0.5 + sw], [0, -rC * 0.5], [shalf, -tC * 0.5 + sw], [shalf, tC * 0.5 + sw], [0, rC * 0.5], [-shalf, tC * 0.5 + sw],
  ].map(([x, y]) => new THREE.Vector2(x, y)));
  const g = new THREE.ExtrudeGeometry(sh, { depth: th, bevelEnabled: true, bevelThickness: th * 0.35, bevelSize: 0.08, bevelSegments: 2 });
  g.rotateX(Math.PI / 2);
  g.translate(0, th * 0.5, 0);
  return g;
}

function finG(h, rC, tC, sw) {
  const sh = new THREE.Shape([[0, 0], [rC, 0], [sw + tC, h], [sw, h]].map(([x, y]) => new THREE.Vector2(x, y)));
  const g = new THREE.ExtrudeGeometry(sh, { depth: 0.14, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2 });
  g.rotateY(Math.PI / 2);
  g.translate(-0.07, 0, 0);
  return g;
}

export function buildRw4Airframe() {
  const root = new THREE.Group();
  const crmM = M(PALETTE.cream, { roughness: 0.42, metalness: 0.1 }), redM = M(PALETTE.crimson, { roughness: 0.38, metalness: 0.16 });
  const ambM = M(PALETTE.amber, { roughness: 0.42, metalness: 0.18 }), tlM = M(0x14586a, { roughness: 0.36, metalness: 0.18 });
  const metM = M(0x363d4a, { roughness: 0.32, metalness: 0.7 }), chrM = M(0xeef4fa, { roughness: 0.15, metalness: 0.9 });
  const glsM = M(0x1e5c78, { roughness: 0.08, metalness: 0.48, transparent: true, opacity: 0.86 });
  const propM = new THREE.MeshBasicMaterial({ map: makePropBlurTexture(), transparent: true, opacity: 0.78, side: THREE.DoubleSide, depthWrite: false });
  const bMat = M(0x1d212a, { roughness: 0.4, metalness: 0.5 });

  P(root, loft([[0.01, -4.85], [0.34, -4.55], [0.68, -3.9], [1, -2.6], [1.14, -1.1], [1.14, 0.5], [0.95, 1.85], [0.58, 3], [0.22, 3.8], [0.01, 4.1]], 20),
    crmM, [0, 0.32, 0], null, [0.9, 0.84, 1]);
  P(root, B(0.86, 0.16, 1.95), redM, [0, 0.94, -3.15], [0.18, 0, 0]);
  P(root, B(2.12, 0.28, 6.2), redM, [0, 0.42, -0.35]);
  P(root, B(2.16, 0.1, 6), ambM, [0, 0.19, -0.35]);
  P(root, B(0.88, 0.34, 5.8), tlM, [0, -0.54, -0.55]);
  P(root, B(0.46, 0.36, 3.3), redM, [0, 1.38, 0.75]);
  P(root, C(0.28, 0.36, 0.68), M(0x283244), [0, 1.16, -1.55]);
  P(root, S(0.28), crmM, [0, 1.6, -1.6]);
  P(root, new THREE.TorusGeometry(0.22, 0.06, 6, 10), ambM, [0, 1.42, -1.58], [Math.PI / 2, 0, 0]);
  P(root, S(1.06, 18, 12), glsM, [0, 1.34, -1.65], null, [0.86, 0.74, 1.82]);
  P(root, new THREE.TorusGeometry(0.94, 0.055, 6, 16, Math.PI), metM, [0, 1.28, -1.72]);
  P(root, new THREE.TorusGeometry(0.88, 0.05, 6, 16, Math.PI), metM, [0, 1.26, -2.48]);
  P(root, wingG(7.5, 2.55, 1.45, 0.38, 0.26), crmM, [0, 1.76, -0.35]);
  P(root, B(10.8, 0.05, 0.36), ambM, [0, 2.04, -0.68]);

  const propGroups = [], rudders = [];
  const nacG = loft([[0.02, -2.55], [0.46, -2.1], [0.54, -1], [0.44, 0.5], [0.28, 1.35]], 14);
  const fltG = loft([[0.01, -3.7], [0.34, -3], [0.48, -1.6], [0.5, 0.05], [0.38, 0.18], [0.35, 1.85], [0.16, 3], [0.01, 3.4]], 14);
  const vFin = finG(2.45, 1.75, 0.85, 0.88), wlt = finG(1.05, 1.25, 0.45, 0.65), tip = wingG(0.95, 1.65, 1.35, 0.16, 0.28);
  const bldG = B(0.14, 2.35, 0.04), dscG = new THREE.CircleGeometry(1.36, 24), legG = C(0.05, 0.05, 1.85, 6);

  for (const s of [-1, 1]) {
    P(root, tip, redM, [s * 6.8, 1.77, -0.05]);
    P(root, wlt, redM, [s * 7.62, 1.82, 0.56], [0, 0, s * -0.24]);
    P(root, C(0.05, 0.05, 3.65, 6), metM, [s * 2.48, 0.72, -0.45], [0, 0, s * -1.04]);
    P(root, nacG, crmM, [s * 2.55, 1.68, -0.58]);
    P(root, new THREE.TorusGeometry(0.45, 0.075, 8, 14), redM, [s * 2.55, 1.68, -2.66]);
    P(root, new THREE.ConeGeometry(0.3, 0.82, 12), chrM, [s * 2.55, 1.68, -3.14], [-Math.PI / 2, 0, 0]);
    const prop = new THREE.Group();
    prop.position.set(s * 2.55, 1.68, -2.98);
    P(prop, dscG, propM);
    for (let b = 0; b < 3; b++) P(prop, bldG, bMat, null, [0, 0, (b * Math.PI * 2) / 3]);
    root.add(prop);
    propGroups.push(prop);
    P(root, C(0.16, 0.33, 6.2, 12), crmM, [s * 2.55, 1.68, 3.6], [Math.PI / 2, 0, 0]);
    P(root, C(0.22, 0.27, 2.5, 12), redM, [s * 2.55, 1.68, 4.35], [Math.PI / 2, 0, 0]);
    P(root, vFin, redM, [s * 2.55, 1.62, 6.75]);
    rudders.push(P(root, B(0.11, 1.95, 0.46), crmM, [s * 2.55, 2.75, 7.12]));
    P(root, fltG, tlM, [s * 2.15, -1.62, -0.35], null, [0.92, 0.82, 1]);
    P(root, B(0.42, 0.09, 4.2), ambM, [s * 2.15, -1.26, -0.45]);
    P(root, B(0.08, 0.62, 0.38), redM, [s * 2.15, -1.72, 3.05]);
    P(root, C(0.26, 0.26, 0.18, 10), metM, [s * 2.15, -1.96, -0.35], [0, 0, Math.PI / 2]);
    P(root, legG, metM, [s * 1.62, -0.78, -1.25], [0, 0, s * 0.42]);
    P(root, legG, metM, [s * 1.62, -0.78, 0.95], [0, 0, s * 0.42]);
  }
  P(root, C(0.048, 0.048, 4.2, 6), metM, [0, -1.18, -0.65], [0, 0, Math.PI / 2]);
  P(root, wingG(2.85, 1.18, 0.82, 0.14, 0.14), crmM, [0, 3.46, 6.2]);
  const elevator = P(root, B(4.7, 0.11, 0.42), redM, [0, 3.46, 6.86]);
  const aileronL = P(root, B(2.2, 0.11, 0.44), redM, [-5.2, 1.82, 0.68]), aileronR = P(root, B(2.2, 0.11, 0.44), redM, [5.2, 1.82, 0.68]);
  const flapL = P(root, B(2, 0.11, 0.5), ambM, [-3.05, 1.78, 0.72]), flapR = P(root, B(2, 0.11, 0.5), ambM, [3.05, 1.78, 0.72]);
  const BM = (c) => new THREE.MeshBasicMaterial({ color: c });
  const navPort = P(root, S(0.2, 8, 8), BM(0xff3b2f), [-7.7, 1.94, -0.45]);
  addGlowSprite(navPort, makeGlowSpriteTexture('#ff4232'), 1.5, 0.82);
  const navStbd = P(root, S(0.2, 8, 8), BM(0x3ef086), [7.7, 1.94, -0.45]);
  addGlowSprite(navStbd, makeGlowSpriteTexture('#48ff94'), 1.5, 0.82);
  const beacon = P(root, S(0.2, 8, 8), BM(0xffc83e), [0, 3.66, 6.2]);
  return { root, propGroups, aileronL, aileronR, flapL, flapR, elevator, rudderL: rudders[0], rudderR: rudders[1], navPort, navStbd, beacon };
}
