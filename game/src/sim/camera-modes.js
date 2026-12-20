// Camera rig controller: whole-airframe chase cam, cockpit view & heroic 3/4 dock showcase.

import { lerp } from './constants.js';
import { computeCameraShake } from '../feel/camera-shake-and-turbulence.js';

export function updateCameraRig(cam, plane, s, mode, dt) {
  const sh = computeCameraShake(s, dt), setFov = (f) => { cam.fov = f; cam.updateProjectionMatrix(); };
  if (mode === 'hangar') {
    const t = s.elapsed * 0.08;
    cam.position.set(-108 + Math.sin(t) * 1.4, 9.8, -32 + Math.cos(t) * 1.4);
    cam.lookAt(-83, 4.4, -58);
    setFov(38);
    plane.visible = true;
    return;
  }
  if (mode === 'debrief') {
    const t = s.elapsed * 0.14;
    cam.position.set(Math.sin(t) * 55, 38, -220 + Math.cos(t) * 45);
    cam.lookAt(0, 14, -315);
    setFov(46);
    plane.visible = true;
    return;
  }
  const sY = Math.sin(s.yaw), cY = Math.cos(s.yaw);
  if (s.cameraMode === 'cockpit') {
    const ex = s.pos.x - sY * 2.1 + sh.x * 0.15, ey = s.pos.y + 1.55 + sh.y * 0.15, ez = s.pos.z - cY * 2.1;
    cam.position.set(ex, ey, ez);
    cam.lookAt(ex - sY * 185, ey + Math.sin(s.pitch) * 165 - 12, ez - cY * 185);
    cam.rotation.z += -s.roll * 0.35 + sh.rollJitter;
    setFov(58);
    plane.visible = false;
    return;
  }
  plane.visible = true;
  const dist = s.cameraDist || 23.6, liftY = s.cameraHeight || 6.8, side = Math.sin(s.roll) * 1.8 - 5.2;
  const dx = s.pos.x + sY * dist + cY * side, dy = s.pos.y + liftY - Math.sin(s.pitch) * 1.8, dz = s.pos.z + cY * dist - sY * side;
  if (s.camSnap) { cam.position.set(dx, dy, dz); s.camSnap = false; }
  else { const k = Math.min(1, dt * 6); cam.position.set(lerp(cam.position.x, dx, k), lerp(cam.position.y, dy, k), lerp(cam.position.z, dz, k)); }
  cam.position.x += sh.x;
  cam.position.y += sh.y;
  cam.lookAt(s.pos.x - sY * 160 + 8, s.pos.y - 16, s.pos.z - cY * 160);
  setFov(52 + Math.max(0, (s.speedKt - 85) * 0.06));
}
