// Circular chart radar minimap showing caldera lake, ridge lift bands, RWY 36 & Squall Wall.

import { WORLD } from '../sim/constants.js';

export function renderRadarMinimap(canvas, s, rings, bands) {
  if (!canvas) return;
  const c = canvas.getContext('2d'), w = canvas.width, h = canvas.height, cx = w * 0.5, cy = h * 0.5, sc = 0.088;
  const tx = (wx) => cx + (wx - s.pos.x) * sc, ty = (wz) => cy + (wz - s.pos.z) * sc;
  const circ = (x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); };

  c.clearRect(0, 0, w, h);
  c.save();
  circ(cx, cy, cx - 4);
  c.clip();
  c.fillStyle = '#2d533e';
  c.fillRect(0, 0, w, h);
  c.fillStyle = '#188898';
  c.beginPath();
  c.ellipse(tx(0), ty(25), 340 * sc, 430 * sc, 0, 0, Math.PI * 2);
  c.fill();

  c.fillStyle = 'rgba(255,208,74,0.36)';
  bands.forEach((b) => { circ(tx(b.x), ty(b.z), b.radius * sc * 0.62); c.fill(); });

  const wx = tx(-340);
  c.fillStyle = 'rgba(84,52,128,0.56)';
  c.fillRect(0, 0, Math.max(0, wx), h);
  c.strokeStyle = '#ff6b52';
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(wx, 0);
  c.lineTo(wx, h);
  c.stroke();

  const rx = tx(WORLD.runwayPos.x), ry = ty(WORLD.runwayPos.z);
  c.fillStyle = '#f8f0da';
  c.fillRect(rx - 2.5, ry - 12, 5, 24);
  c.fillStyle = '#ffd55a';
  c.font = 'bold 8.5px monospace';
  c.fillText('36', rx + 5, ry + 3);

  c.fillStyle = '#ffcf48';
  rings.forEach((r) => { if (!r.cleared) { circ(tx(r.x), ty(r.z), 3); c.fill(); } });
  c.strokeStyle = 'rgba(255,255,255,0.22)';
  c.lineWidth = 1;
  circ(cx, cy, (cx - 4) * 0.55);
  c.stroke();

  c.translate(cx, cy);
  c.rotate(-s.yaw);
  c.fillStyle = '#fff';
  c.strokeStyle = '#141820';
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(0, -8);
  c.lineTo(7, 6);
  c.lineTo(0, 3);
  c.lineTo(-7, 6);
  c.closePath();
  c.fill();
  c.stroke();
  c.restore();

  c.fillStyle = '#f4c45a';
  c.font = 'bold 9px monospace';
  c.textAlign = 'center';
  c.fillText('N', cx, 12);
}
