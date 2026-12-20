// Luminous peach-coral sunset sky, billowing indigo Squall Wall w/ forked lightning.

import * as THREE from '../../vendor/three.module.min.js';
import { makeCanvasTex, makeGlowSpriteTexture, addGlowSprite, placeMesh, sphG, plnG, cylG } from './cel-materials.js';

const grad = (x, x0, y0, x1, y1, stops) => {
  const g = x.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(([p, c]) => g.addColorStop(p, c));
  return g;
};

const skyTex = (stops) => makeCanvasTex(16, 256, (x) => { x.fillStyle = grad(x, 0, 0, 0, 256, stops); x.fillRect(0, 0, 16, 256); });

const squallTex = () => makeCanvasTex(256, 256, (x) => {
  for (let i = 0; i < 22; i++) {
    const sx = 12 + i * 9.5;
    x.strokeStyle = grad(x, sx, 74, sx - 38, 250, [[0, 'rgba(60,46,98,0)'], [0.22, 'rgba(72,56,118,0.44)'], [0.7, 'rgba(98,84,148,0.22)'], [1, 'rgba(98,84,148,0)']]);
    x.lineWidth = i % 3 ? 3 : 6;
    x.beginPath();
    x.moveTo(sx, 74);
    x.lineTo(sx - 38, 250);
    x.stroke();
  }
  [[42, 66, 74, '#241b42'], [110, 56, 72, '#2c224e'], [168, 72, 60, '#3a2b5e'], [76, 108, 76, '#36295c'],
    [148, 114, 66, '#48356b'], [196, 128, 48, '#5d4276'], [52, 152, 68, '#46386c'], [122, 160, 62, '#584478']].forEach(([cx, cy, r, col]) => {
    const g = x.createRadialGradient(cx + r * 0.25, cy - r * 0.15, r * 0.12, cx, cy, r);
    g.addColorStop(0, col);
    g.addColorStop(0.68, col + 'cc');
    g.addColorStop(1, 'rgba(42,32,74,0)');
    x.fillStyle = g;
    x.beginPath();
    x.arc(cx, cy, r, 0, Math.PI * 2);
    x.fill();
  });
  [[192, 86, 46], [208, 128, 40]].forEach(([cx, cy, r]) => {
    const g = x.createRadialGradient(cx, cy, 4, cx, cy, r);
    g.addColorStop(0, 'rgba(255,134,82,0.48)');
    g.addColorStop(1, 'rgba(255,134,82,0)');
    x.fillStyle = g;
    x.beginPath();
    x.arc(cx, cy, r, 0, Math.PI * 2);
    x.fill();
  });
});

function addBoltSeg(parent, p0, p1, rGlow, rCore, glowM, coreM) {
  const a = new THREE.Vector3(...p0), b = new THREE.Vector3(...p1);
  const dir = b.clone().sub(a).normalize(), mid = a.clone().add(b).multiplyScalar(0.5), len = a.distanceTo(b);
  for (const [r, mat] of [[rGlow, glowM], [rCore, coreM]]) {
    const seg = new THREE.Mesh(cylG(r * 0.78, r, len, 6), mat);
    seg.position.copy(mid);
    seg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    parent.add(seg);
  }
}

export function buildSkyAndSquallWall() {
  const group = new THREE.Group();
  const goldenTex = skyTex([
    [0, '#132048'], [0.22, '#3d3068'], [0.36, '#9e4466'], [0.46, '#ea6c3c'],
    [0.53, '#ffad44'], [0.60, '#ffd478'], [0.72, '#357b8e'], [1, '#103c4e'],
  ]);
  const stormTex = skyTex([[0, '#131029'], [0.26, '#2a214c'], [0.44, '#5a3b6a'], [0.54, '#dd7642'], [0.68, '#342b47'], [1, '#131120']]);
  const hangarTex = skyTex([[0, '#1b649c'], [0.32, '#5bb0d4'], [0.49, '#f9c87a'], [0.58, '#ffe7ad'], [1, '#c8e4e6']]);
  const skyMat = new THREE.MeshBasicMaterial({ map: goldenTex, side: THREE.BackSide, fog: false });
  placeMesh(group, sphG(1950, 26, 16), skyMat);

  const B = (c, op = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: op < 1, opacity: op, fog: false, depthWrite: op === 1 });
  const sun = placeMesh(group, new THREE.CircleGeometry(68, 30), B(0xfff4c4), [158, 136, -1240]);
  const haloInner = placeMesh(group, new THREE.CircleGeometry(148, 30), B(0xff9c3e, 0.42), [158, 136, -1252]);
  const haloOuter = placeMesh(group, new THREE.CircleGeometry(285, 30), B(0xe85832, 0.26), [158, 136, -1264]);

  const squall = new THREE.Group();
  const wM = new THREE.MeshBasicMaterial({ map: squallTex(), transparent: true, opacity: 0.94, side: THREE.DoubleSide, fog: false, depthWrite: false });
  for (let i = 0; i < 3; i++) placeMesh(squall, plnG(490, 380), wM, [-540 + i * 110, 162 + i * 6, -720 - i * 44], [0, 0.34, 0]);
  group.add(squall);

  const bolt = new THREE.Group(), glowM = B(0x88e6ff, 0.44), coreM = B(0xf8ffff);
  addGlowSprite(bolt, makeGlowSpriteTexture('#a4ecff'), 95, 0.62, [-94, 212, -292]);
  const main = [[-92, 224, -290], [-104, 186, -290], [-88, 152, -290], [-106, 114, -290], [-92, 74, -290], [-100, 40, -290]];
  for (let i = 0; i < main.length - 1; i++) addBoltSeg(bolt, main[i], main[i + 1], 2.1, 0.8, glowM, coreM);
  [[[-104, 186, -290], [-128, 150, -290], 1.3, 0.45], [[-128, 150, -290], [-138, 122, -290], 0.9, 0.32],
    [[-88, 152, -290], [-66, 118, -290], 1.2, 0.42]].forEach(([a, b, rg, rc]) => addBoltSeg(bolt, a, b, rg, rc, glowM, coreM));
  bolt.visible = false;
  group.add(bolt);
  return { group, skyMat, sun, haloInner, haloOuter, squall, bolt, textures: { goldenTex, stormTex, hangarTex } };
}

export function updateSkyAndWall(rig, s, moodOverride) {
  const mood = moodOverride || (s.mode === 'hangar' ? 'hangar' : s.weatherFront === 'squall' || s.weatherFront === 'night' ? 'storm' : 'golden');
  rig.skyMat.map = mood === 'storm' ? rig.textures.stormTex : mood === 'hangar' ? rig.textures.hangarTex : rig.textures.goldenTex;
  rig.skyMat.needsUpdate = true;
  rig.sun.visible = rig.haloInner.visible = rig.haloOuter.visible = mood === 'golden';
  rig.squall.visible = mood !== 'hangar';
  rig.bolt.visible = mood === 'storm' && (s.elapsed % 3.2 < 0.28 || s.forceLightning);
}
