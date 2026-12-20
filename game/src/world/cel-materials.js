// Shared procedural textures, studio materials, and compact Three.js mesh helpers.

import * as THREE from '../../vendor/three.module.min.js';

export const boxG = (w, h, d) => new THREE.BoxGeometry(w, h, d);
export const cylG = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n);
export const sphG = (r, w = 10, h = 8) => new THREE.SphereGeometry(r, w, h);
export const conG = (r, h, n = 8) => new THREE.ConeGeometry(r, h, n);
export const plnG = (w, h) => new THREE.PlaneGeometry(w, h);

export function makeStudioMaterial(color, o = {}) {
  return new THREE.MeshStandardMaterial({
    color, roughness: o.roughness ?? 0.62, metalness: o.metalness ?? 0.08, vertexColors: Boolean(o.vertexColors),
    transparent: Boolean(o.transparent), opacity: o.opacity ?? 1, emissive: o.emissive ?? 0,
    emissiveIntensity: o.emissiveIntensity ?? 0, side: o.side || THREE.FrontSide, map: o.map || null,
  });
}

export function placeMesh(parent, geo, mat, pos, rot, scale) {
  const m = new THREE.Mesh(geo, mat);
  if (pos) m.position.set(...pos);
  if (rot) m.rotation.set(...rot);
  if (scale) m.scale.set(...scale);
  parent.add(m);
  return m;
}

export function makeCanvasTex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  return new THREE.CanvasTexture(c);
}

const fillStops = (g, s) => { s.forEach(([p, c]) => g.addColorStop(p, c)); return g; };

export function makeRunwayStripeTexture() {
  const tex = makeCanvasTex(256, 1024, (x) => {
    x.fillStyle = '#2d333d';
    x.fillRect(0, 0, 256, 1024);
    x.fillStyle = '#383f4b';
    for (let i = 0; i < 320; i++) x.fillRect((i * 73) % 256, (i * 191) % 1024, 3, 5);
    x.fillStyle = 'rgba(20,22,26,0.38)';
    x.fillRect(88, 690, 24, 180);
    x.fillRect(144, 690, 24, 180);
    x.fillStyle = '#f8f2de';
    x.fillRect(8, 0, 8, 1024);
    x.fillRect(240, 0, 8, 1024);
    for (let k = 0; k < 6; k++) { x.fillRect(34 + k * 32, 20, 18, 58); x.fillRect(34 + k * 32, 944, 18, 58); }
    x.fillRect(42, 735, 36, 72);
    x.fillRect(178, 735, 36, 72);
    for (let y = 128; y < 860; y += 60) x.fillRect(123, y, 10, 34);
    x.font = 'bold 58px sans-serif';
    x.textAlign = 'center';
    x.fillText('36', 128, 916);
    x.save();
    x.translate(128, 138);
    x.rotate(Math.PI);
    x.fillText('18', 0, 0);
    x.restore();
  });
  tex.anisotropy = 4;
  return tex;
}

export function makeWaterTexture() {
  const tex = makeCanvasTex(256, 256, (x) => {
    x.fillStyle = fillStops(x.createLinearGradient(0, 0, 0, 256), [[0, '#0f7a8e'], [0.45, '#1caab5'], [0.75, '#158fa2'], [1, '#0f7a8e']]);
    x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 120; i++) {
      x.fillStyle = i % 4 === 0 ? 'rgba(242,254,252,0.34)' : i % 2 ? 'rgba(10,66,86,0.28)' : 'rgba(104,228,232,0.24)';
      x.fillRect((i * 71) % 256, (i * 47) % 256, 22 + (i % 34), i % 4 === 0 ? 2 : 3.2);
    }
  });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(22, 22);
  return tex;
}

export function makePropBlurTexture() {
  return makeCanvasTex(128, 128, (x) => {
    x.fillStyle = fillStops(x.createRadialGradient(64, 64, 6, 64, 64, 62),
      [[0, 'rgba(30,34,42,0.55)'], [0.55, 'rgba(230,224,208,0.22)'], [0.86, 'rgba(255,212,92,0.42)'], [1, 'rgba(0,0,0,0)']]);
    x.fillRect(0, 0, 128, 128);
    x.fillStyle = 'rgba(24,28,36,0.28)';
    for (let b = 0; b < 3; b++) {
      x.save();
      x.translate(64, 64);
      x.rotate((b * Math.PI * 2) / 3);
      x.beginPath();
      x.moveTo(0, 0);
      x.arc(0, 0, 58, -0.22, 0.22);
      x.fill();
      x.restore();
    }
  });
}

export function makeGlowSpriteTexture(hex = '#ffe39a') {
  return makeCanvasTex(64, 64, (x) => {
    x.fillStyle = fillStops(x.createRadialGradient(32, 32, 2, 32, 32, 30), [[0, '#fff'], [0.3, hex], [1, 'rgba(0,0,0,0)']]);
    x.fillRect(0, 0, 64, 64);
  });
}

export function addGlowSprite(parent, map, scale, opacity = 0.85, pos) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false }));
  sp.scale.set(scale, scale, 1);
  if (pos) sp.position.set(...pos);
  parent.add(sp);
  return sp;
}
