// Vivid golden-amber ridge-lift streamlines + upward chevrons along East Cliff & target rings.

import * as THREE from '../../vendor/three.module.min.js';
import { placeMesh, conG } from './cel-materials.js';

export function buildLiftRibbons(bands) {
  const group = new THREE.Group(), ribbons = [];
  const BM = (c, op) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: op, depthWrite: false });
  const chevG = conG(2.4, 6.2, 4);

  bands.forEach((b, idx) => {
    const pri = idx === 0, n = pri ? 4 : 2;
    for (let k = 0; k < n; k++) {
      const sp = (k - (n - 1) * 0.5) * 28;
      // Primary East Cliff lift sweeps vividly inward over dark basalt/pines toward RWY 36 corridor!
      const pts = Array.from({ length: 14 }, (_, s) => {
        const f = s / 13;
        return pri
          ? new THREE.Vector3(106 - Math.sin(f * Math.PI * 0.68) * 52 + k * 6 + Math.sin(f * Math.PI * 2 + k) * 3.5,
            16 + Math.pow(f, 0.85) * 62, -52 + sp * 0.72 - f * 116)
          : new THREE.Vector3(b.x - 26 - Math.sin(f * Math.PI * 0.8) * 28,
            b.yBase + Math.pow(f, 0.85) * (b.yTop - b.yBase), b.z + sp - f * 84);
      });
      const crv = new THREE.CatmullRomCurve3(pts);
      const outer = placeMesh(group, new THREE.TubeGeometry(crv, 24, pri ? 1.35 : 0.85, 6, false), BM(pri ? 0xffae14 : 0xf7c948, pri ? 0.66 : 0.24));
      const core = placeMesh(group, new THREE.TubeGeometry(crv, 24, pri ? 0.58 : 0.35, 5, false), BM(0xfff9c4, pri ? 0.92 : 0.4));
      const chevrons = pri ? [0.24, 0.52, 0.78].map((u) => {
        const p = crv.getPoint(u), tan = crv.getTangent(u);
        const ch = placeMesh(group, chevG, BM(0xffe96a, 0.94), [p.x, p.y, p.z]);
        ch.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tan.normalize());
        return ch;
      }) : [];
      ribbons.push({ outer, core, chevrons, phase: idx * 0.9 + k * 0.65, pri });
    }
  });
  return { group, ribbons };
}

export function updateLiftRibbons(rig, t, vis = true) {
  if (!(rig.group.visible = vis)) return;
  rig.ribbons.forEach((r) => {
    const p = 0.84 + (Math.sin(t * 2.6 + r.phase) * 0.5 + 0.5) * 0.16;
    r.outer.material.opacity = (r.pri ? 0.66 : 0.24) * p;
    r.core.material.opacity = (r.pri ? 0.92 : 0.4) * p;
    r.outer.position.y = r.core.position.y = ((t * 4.5 + r.phase * 3) % 7) - 3.5;
    r.chevrons.forEach((ch, ci) => { ch.position.y += Math.sin(t * 3 + ci) * 0.035; });
  });
}

export function buildRingMeshes(rings) {
  const group = new THREE.Group(), BM = (c, op, dw = true) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: op, depthWrite: dw });
  const meshes = rings.map((r) => {
    const h = new THREE.Group();
    const glow = placeMesh(h, new THREE.TorusGeometry(r.radius * 1.12, 2.3, 8, 30), BM(0xffc642, 0.24, false));
    const outer = placeMesh(h, new THREE.TorusGeometry(r.radius, 1.4, 12, 34), BM(0xffd148, 0.96));
    const inner = placeMesh(h, new THREE.TorusGeometry(r.radius * 0.82, 0.48, 8, 30), BM(0x5be8a6, 0.88));
    h.position.set(r.x, r.y, r.z);
    h.rotation.y = r.yaw;
    group.add(h);
    return { holder: h, outer, inner, glow };
  });
  return { group, meshes };
}

export function updateRingMeshes(rig, rings, t, vis = true) {
  if (!(rig.group.visible = vis)) return;
  let next = false;
  rig.meshes.forEach((m, i) => {
    const r = rings[i];
    if (!r || r.cleared) { m.holder.visible = false; return; }
    const isN = !next;
    if (isN) next = true;
    m.holder.visible = true;
    m.outer.scale.setScalar(isN ? 1 + Math.sin(t * 4.5 + i) * 0.035 : 0.88);
    m.outer.material.color.setHex(isN ? 0xffe05a : 0xe0963a);
    m.outer.material.opacity = isN ? 0.96 : 0.5;
    m.glow.visible = isN;
  });
}
