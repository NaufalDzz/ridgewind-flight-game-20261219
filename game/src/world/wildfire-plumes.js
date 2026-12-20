// Layered jagged crimson-gold wildfire plumes, rising embers & nose-anchored water cascade.

import * as THREE from '../../vendor/three.module.min.js';
import { makeCanvasTex, makeGlowSpriteTexture, addGlowSprite, placeMesh, sphG, plnG } from './cel-materials.js';

const flameTex = () => makeCanvasTex(128, 128, (x) => {
  [[38, 22, 86, '#b81404', '#f24e0a'], [66, 26, 108, '#d92208', '#ff7c12'], [90, 20, 78, '#c81c06', '#ff640c'], [62, 14, 68, '#ffa822', '#fff6a6']]
    .forEach(([cx, w, h, c0, c1]) => {
      const g = x.createLinearGradient(cx, 122, cx, 122 - h);
      g.addColorStop(0, c0);
      g.addColorStop(0.58, c1);
      g.addColorStop(1, 'rgba(255,90,10,0)');
      x.fillStyle = g;
      x.beginPath();
      x.moveTo(cx - w, 122);
      x.bezierCurveTo(cx - w * 1.15, 122 - h * 0.4, cx - w * 0.35, 122 - h * 0.7, cx + w * 0.12, 122 - h);
      x.bezierCurveTo(cx + w * 0.48, 122 - h * 0.62, cx + w * 1.1, 122 - h * 0.3, cx + w, 122);
      x.fill();
    });
});

const waterfallTex = () => makeCanvasTex(128, 256, (x) => {
  const g = x.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, 'rgba(130,238,255,0)');
  g.addColorStop(0.18, 'rgba(136,242,255,0.88)');
  g.addColorStop(0.76, 'rgba(232,254,255,0.92)');
  g.addColorStop(1, 'rgba(160,244,255,0)');
  x.fillStyle = g;
  x.beginPath();
  x.moveTo(42, 0);
  x.lineTo(86, 0);
  x.lineTo(122, 256);
  x.lineTo(6, 256);
  x.fill();
  x.strokeStyle = 'rgba(255,255,255,0.82)';
  x.lineWidth = 3.4;
  for (let i = 0; i < 12; i++) { x.beginPath(); x.moveTo(44 + i * 3.6, 10); x.lineTo(12 + i * 9.5, 246); x.stroke(); }
});

export function buildWildfirePlumes(fireSites) {
  const group = new THREE.Group(), entries = [], fT = flameTex();
  const eT = makeGlowSpriteTexture('#ff9c28'), gT = makeGlowSpriteTexture('#ff440c'), mT = makeGlowSpriteTexture('#dcfcff');
  const BM = (c, op) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: op, depthWrite: false });

  fireSites.forEach((site, sIdx) => {
    const cl = new THREE.Group(), flames = [], smokes = [], embers = [];
    cl.position.set(site.x, site.y, site.z);
    for (let g = 0; g < 6; g++) addGlowSprite(cl, gT, 22 + (g % 3) * 8, 0.36, [((g * 27) % 64) - 32, 3, ((g * 19) % 34) - 17]);
    const fMat = new THREE.SpriteMaterial({ map: fT, transparent: true, opacity: 0.94, depthWrite: false });
    for (let i = 0; i < 30; i++) {
      const sp = new THREE.Sprite(fMat), sz = 10 + (i % 5) * 4.4;
      sp.scale.set(sz * (0.85 + (i % 3) * 0.14), sz * (1.08 + (i % 4) * 0.12), 1);
      sp.position.set(((i * 23) % 86) - 43, sz * 0.38, ((i * 31) % 52) - 26);
      cl.add(sp);
      flames.push({ sp, baseY: sp.scale.y, phase: sIdx * 1.7 + i * 0.65 });
    }
    for (let e = 0; e < 26; e++) {
      const sp = addGlowSprite(cl, eT, 1.8 + (e % 3) * 0.8, 0.95, [((e * 17) % 74) - 37, 10 + (e % 7) * 6, ((e * 19) % 38) - 19]);
      embers.push({ sp, baseX: sp.position.x, baseY: sp.position.y, phase: e * 0.75 });
    }
    for (let s = 0; s < 6; s++) {
      const w = placeMesh(cl, sphG(8.5 + s * 2.1, 8, 7), BM(0x463d50, 0.18), [36 + s * 20, 26 + s * 12, -s * 12], null, [1.7, 0.62, 1]);
      smokes.push({ mesh: w, baseY: w.position.y, phase: s * 0.9 });
    }
    group.add(cl);
    entries.push({ site, cluster: cl, flames, smokes, embers });
  });

  const dropGroup = new THREE.Group();
  const wfM = new THREE.MeshBasicMaterial({ map: waterfallTex(), transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false });
  placeMesh(dropGroup, plnG(24, 34), wfM, [4, -22, -52], [0.22, -0.06, -0.06]);
  placeMesh(dropGroup, plnG(18, 32), wfM, [6, -22, -50], [0.22, 0.42, -0.06]);
  for (let d = 0; d < 14; d++) addGlowSprite(dropGroup, mT, 12 + (d % 4) * 4.5, 0.56, [4 + ((d % 5) - 2) * 8, -36 + (d % 3) * 3.5, -62 - (d % 3) * 6]);
  dropGroup.visible = false;
  group.add(dropGroup);
  return { group, entries, dropGroup };
}

export function updateWildfirePlumes(rig, s, show) {
  rig.group.visible = show || s.waterDropFlash > 0;
  rig.entries.forEach((e) => {
    const on = show && e.site.intensity > 0.1;
    e.cluster.visible = on;
    if (!on) return;
    e.flames.forEach((f) => { f.sp.scale.y = f.baseY * (0.86 + (Math.sin(s.elapsed * 8.5 + f.phase) * 0.5 + 0.5) * 0.3) * (e.site.intensity * 0.85 + 0.25); });
    e.embers.forEach((em) => {
      em.sp.position.y = em.baseY + ((s.elapsed * 14 + em.phase * 5) % 26);
      em.sp.position.x = em.baseX + Math.sin(s.elapsed * 3.5 + em.phase) * 3.5;
    });
    e.smokes.forEach((sm) => { sm.mesh.position.y = sm.baseY + Math.sin(s.elapsed * 1.3 + sm.phase) * 3; });
  });
  rig.dropGroup.visible = s.waterDropFlash > 0;
  if (rig.dropGroup.visible) { rig.dropGroup.position.set(s.pos.x, s.pos.y - 1.5, s.pos.z); rig.dropGroup.rotation.y = s.yaw; }
}
