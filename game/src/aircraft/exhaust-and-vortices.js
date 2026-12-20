// Tapered wingtip vortex ribbons, water scoop spray wake, and crisp ground shadow.

import * as THREE from '../../vendor/three.module.min.js';

function makeVortexTrail() {
  const pts = Array.from({ length: 11 }, (_, i) => { const f = i / 10; return new THREE.Vector3(Math.sin(f * Math.PI) * 0.35, -f * 0.35, f * 20); });
  return new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.11, 5, false),
    new THREE.MeshBasicMaterial({ color: 0xfff8e6, transparent: true, opacity: 0.44, depthWrite: false })
  );
}

export function buildExhaustAndVortices(scene) {
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(6.8, 18), new THREE.MeshBasicMaterial({ color: 0x0b1620, transparent: true, opacity: 0.32, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2;
  const trailL = makeVortexTrail(), trailR = makeVortexTrail(), pGeo = new THREE.SphereGeometry(0.85, 6, 6);
  scene.add(shadow, trailL, trailR);
  const puffs = Array.from({ length: 10 }, (_, i) => {
    const mesh = new THREE.Mesh(pGeo, new THREE.MeshBasicMaterial({ color: 0xeaf8fc, transparent: true, opacity: 0.38, depthWrite: false }));
    mesh.visible = false;
    scene.add(mesh);
    return { mesh, age: i * 0.14 };
  });
  return { shadow, trailL, trailR, puffs };
}

export function updateExhaustAndVortices(fx, s, dt) {
  const agl = Math.max(0, s.pos.y - s.groundY), showV = (Math.abs(s.roll) > 0.1 || s.speedKt > 80) && s.cameraMode === 'chase';
  fx.shadow.position.set(s.pos.x, s.groundY + 0.55, s.pos.z);
  fx.shadow.scale.setScalar(Math.max(0.45, 1.32 - agl * 0.008));
  fx.shadow.material.opacity = Math.max(0.08, 0.35 - agl * 0.0022);
  fx.trailL.visible = fx.trailR.visible = showV;

  const cY = Math.cos(s.yaw), sY = Math.sin(s.yaw), sp = 7.75, bL = Math.sin(s.roll) * sp * 0.92;
  fx.trailL.position.set(s.pos.x - cY * sp, s.pos.y + 2.45 - bL, s.pos.z + sY * sp);
  fx.trailR.position.set(s.pos.x + cY * sp, s.pos.y + 2.45 + bL, s.pos.z - sY * sp);
  fx.trailL.rotation.set(s.pitch * 0.6, s.yaw, 0);
  fx.trailR.rotation.set(s.pitch * 0.6, s.yaw, 0);

  const spray = s.scooping || s.damage.engine < 72;
  fx.puffs.forEach((p, idx) => {
    p.age += dt;
    p.mesh.visible = spray;
    if (!spray) return;
    const c = (p.age * 1.4 + idx * 0.15) % 1;
    p.mesh.position.set(s.pos.x + sY * (4 + c * 22), s.pos.y - (s.scooping ? 1.4 : 0.2) + c * 2.1, s.pos.z + cY * (4 + c * 22));
    p.mesh.scale.setScalar(0.55 + c * 2);
    p.mesh.material.color.setHex(s.scooping ? 0xdcf7ff : 0x625a58);
    p.mesh.material.opacity = (1 - c) * 0.48;
  });
}
