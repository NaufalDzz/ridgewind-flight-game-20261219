// Edge-to-edge machined backlit 6-pack dials (exact symmetric VSI), 4 aux dials & dual quadrant.

import { clamp, radToDeg, wrapDeg } from '../sim/constants.js';

const R = (d) => (d * Math.PI) / 180;
const pt = (d, r, cy = 50) => [+(50 + Math.sin(R(d)) * r).toFixed(1), +(cy - Math.cos(R(d)) * r).toFixed(1)];
const tx = (x, y, t, sz, c, m) => `<text x="${x}" y="${y}" fill="${c}" font-size="${sz}"${m ? ' class="m"' : ''}>${t}</text>`;
const box = (x, y, w, h, v, c = '#ffe599', sz = 10.8) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="#090d12" stroke="#5a6578"/>${tx(x + w / 2, y + h - 3, v, sz, c, 1)}`;

const DEFS = '<svg width="0" height="0" style="position:absolute"><defs>'
  + '<radialGradient id="gbz" cx="35%" cy="30%" r="72%">'
  + '<stop offset="0%" stop-color="#64594a"/><stop offset="65%" stop-color="#28272e"/><stop offset="100%" stop-color="#0e1015"/></radialGradient>'
  + '<radialGradient id="gfc" cx="50%" cy="46%" r="55%">'
  + '<stop offset="0%" stop-color="#1e2736"/><stop offset="85%" stop-color="#0e131b"/><stop offset="100%" stop-color="#07090e"/></radialGradient>'
  + '<clipPath id="attC"><circle cx="50" cy="50" r="40.5"/></clipPath></defs></svg>';

const bezel = (inner) => '<svg class="gauge-svg" viewBox="0 0 100 100">'
  + '<circle cx="50" cy="50" r="48.5" fill="url(#gbz)" stroke="#c89a48" stroke-width="1.9"/>'
  + '<path d="M11,11h.1M89,11h.1M11,89h.1M89,89h.1" stroke="#4c515c" stroke-width="4" stroke-linecap="round"/>'
  + `<circle cx="50" cy="50" r="42.5" fill="url(#gfc)" stroke="#090b0f" stroke-width="2"/>${inner}`
  + '<path d="M18,32A38,38 0 0,1 80,26" fill="none" stroke="#fff4da29" stroke-width="3" stroke-linecap="round"/>'
  + '<circle cx="50" cy="50" r="42.5" fill="none" stroke="#f4c45a42" stroke-width="1.3"/></svg>';

function ticks(n, a0, sw, col = '#efe5cc') {
  let out = '';
  for (let i = 0; i <= n; i++) {
    const a = a0 + (sw * i) / n, maj = i % 2 === 0;
    const [x1, y1] = pt(a, maj ? 31.5 : 34.5), [x2, y2] = pt(a, 39.5);
    out += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${maj ? 2 : 1}"/>`;
  }
  return out;
}

function arc(r, a0, a1, s, w = 3.2) {
  const [x0, y0] = pt(a0, r), [x1, y1] = pt(a1, r);
  return `<path d="M${x0},${y0} A${r},${r} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0},1 ${x1},${y1}" fill="none" stroke="${s}" stroke-width="${w}"/>`;
}

const ndl = (d, c = '#fff5dc', l = 33) =>
  `<g transform="rotate(${d.toFixed(1)} 50 50)"><polygon points="48.2,54 50,${50 - l} 51.8,54 50,59" fill="${c}"/>`
  + '<circle cx="50" cy="50" r="4.6" fill="#d4a044" stroke="#0d0f14" stroke-width="1.5"/></g>';

function airspeedDial(kt) {
  const deg = (v) => -145 + clamp(v / 160, 0, 1) * 290;
  const nums = [40, 60, 80, 100, 120, 140].map((v) => { const [x, y] = pt(deg(v), 25.5, 52.5); return tx(x, y, v, 6.8, '#dce4f0', 1); }).join('');
  return bezel(
    arc(38, deg(45), deg(82), '#e8edf5', 2.4) + arc(35.5, deg(50), deg(118), '#3cd682', 3.5)
    + arc(35.5, deg(118), deg(144), '#f2b83a', 3.5) + arc(35.5, deg(144), deg(150), '#ff4636', 4.6)
    + ticks(16, -145, 290) + nums + tx(50, 42, 'KNOTS', 6, '#a4b6ce') + box(34, 61, 32, 14, Math.round(kt)) + ndl(deg(kt), '#fff7e0', 32)
  );
}

function attitudeDial(pitchRad, rollRad) {
  const p = clamp(radToDeg(pitchRad) * 1.45, -24, 24).toFixed(1), r = radToDeg(rollRad).toFixed(1);
  return bezel(
    `<g clip-path="url(#attC)"><g transform="rotate(${r} 50 50) translate(0 ${p})">`
    + '<rect x="-15" y="-50" width="130" height="100" fill="#2978b8"/><rect x="-15" y="50" width="130" height="100" fill="#88552e"/>'
    + '<path d="M-15,50H115 M34,36H66 M40,24H60 M34,64H66 M40,76H60" stroke="#fff7df" stroke-width="1.6"/>'
    + `</g></g>${ticks(6, -60, 120, '#ffe599')}<polygon points="50,11 46.5,17 53.5,17" fill="#ffcf4a"/>`
    + '<path d="M24,50H42L46,54H54L58,50H76" fill="none" stroke="#ffcf4a" stroke-width="3.2" stroke-linecap="round"/><circle cx="50" cy="50" r="2.2" fill="#ff6638"/>'
  );
}

function altimeterDial(altFt) {
  let nums = '';
  for (let i = 0; i < 10; i++) { const [x, y] = pt(i * 36, 26, 53); nums += tx(x, y, i, 8, '#e6ecf5', 1); }
  return bezel(
    ticks(20, 0, 360) + nums + box(64, 45, 22, 9.5, '29.92', '#9bd6a8', 6.1)
    + box(32, 61, 36, 13.5, Math.round(altFt)) + tx(50, 41, 'ALT FT', 6, '#a4b6ce')
    + ndl(((altFt % 10000) / 10000) * 360, '#cbd4e0', 21) + ndl(((altFt % 1000) / 1000) * 360, '#fff', 33)
  );
}

function turnSlipDial(rollRad, slip) {
  const bank = clamp(-radToDeg(rollRad) * 0.72, -26, 26).toFixed(1), bx = (50 + clamp(slip, -1, 1) * 15).toFixed(1);
  return bezel(
    tx(21, 56, 'L', 8, '#d8e0ec') + tx(79, 56, 'R', 8, '#d8e0ec') + '<path d="M16,45H23 M77,45H84" stroke="#fff" stroke-width="1.8"/>'
    + '<rect x="25" y="64" width="50" height="11" rx="5.5" fill="#dce5e2" stroke="#181c24" stroke-width="1.5"/>'
    + `<path d="M44,64V75 M56,64V75" stroke="#181c24" stroke-width="1.6"/><circle cx="${bx}" cy="69.5" r="4.2" fill="#181d26"/>`
    + `<g transform="rotate(${bank} 50 45)"><path d="M22,45H78 M50,33V47 M41,38H59" stroke="#fff6e0" stroke-width="3.2" stroke-linecap="round"/>`
    + `<circle cx="50" cy="45" r="3.4" fill="#ffcf4a"/></g>${tx(50, 24, 'TURN COORD', 6.6, '#a4b6ce')}`
  );
}

function headingDial(hdg) {
  return bezel(
    `<g transform="rotate(${(-hdg).toFixed(1)} 50 50)">${ticks(24, 0, 360)}`
    + tx(50, 22, 'N', 9.5, '#ff6a48') + tx(80, 53, 'E', 8.5, '#f4ebd2') + tx(50, 84, 'S', 8.5, '#f4ebd2') + tx(20, 53, 'W', 8.5, '#f4ebd2')
    + '<polygon points="50,10 46,16 54,16" fill="#ff9e2c"/></g>'
    + '<path d="M50,34V62 M39,48H61 M45,58H55" stroke="#ffcf4a" stroke-width="2.4" stroke-linecap="round"/>'
    + box(34, 61, 32, 12.5, `${String(Math.round(hdg)).padStart(3, '0')}°`, '#ffe599', 9.4)
  );
}

// Symmetric aviation VSI: 0 at -90°, ±.5 at ±45°, ±1 at 0°/180°, ±1.5 at ±135°, ±2 at +90°.
function vsiDial(vs) {
  const ang = -90 + clamp(vs / 2000, -1, 1) * 180, col = vs >= 80 ? '#5be694' : vs <= -420 ? '#ff5d47' : '#fff5db';
  const lbls = [[-90, '0'], [-45, '.5'], [0, '1'], [45, '1.5'], [90, '2'], [-135, '.5'], [180, '1'], [135, '1.5']]
    .map(([d, t]) => { const [x, y] = pt(d, 25.5, 52.5); return tx(x, y, t, 6.8, '#dce4f0', 1); }).join('');
  return bezel(
    ticks(16, -270, 360) + lbls + tx(37, 43, 'UP', 5.8, '#8be4b0') + tx(37, 61, 'DN', 5.8, '#ffb08e')
    + box(47, 43, 30, 13, `${vs >= 0 ? '+' : ''}${Math.round(vs)}`, col, 8.8) + ndl(ang, col, 31)
  );
}

function auxDial(lbl, val, frac, col) {
  const ang = (-125 + clamp(frac, 0, 1) * 250).toFixed(1);
  return '<svg class="aux-svg" viewBox="0 0 60 60"><circle cx="30" cy="30" r="28" fill="#1b2029" stroke="#c89a48" stroke-width="2"/>'
    + '<circle cx="30" cy="30" r="24" fill="#0d1118"/><path d="M12,41 A21,21 0 0,1 16,15" fill="none" stroke="#e04832" stroke-width="2.6"/>'
    + tx(30, 19, lbl, 6.6, '#a4b6ce') + tx(30, 49, val, 9.2, col, 1)
    + `<line x1="30" y1="30" x2="30" y2="11" stroke="${col}" stroke-width="2.3" stroke-linecap="round" transform="rotate(${ang} 30 30)"/>`
    + '<circle cx="30" cy="30" r="3" fill="#d4a044"/></svg>';
}

export function renderAnalogInstruments(container, s) {
  const hdg = wrapDeg(radToDeg(-s.yaw) + 360);
  const aux = [
    ['FUEL L', Math.round(s.fuelL), s.fuelL / 70, s.fuelL <= 24 ? '#ff644a' : '#f4c45a'],
    ['FUEL R', Math.round(s.fuelR), s.fuelR / 70, s.fuelR <= 24 ? '#ff644a' : '#f4c45a'],
    ['ENG %', `${s.damage.engine}%`, s.damage.engine / 100, s.damage.engine < 80 ? '#ff9d42' : '#5be08e'],
    ['WATER', `${Math.round(s.waterTank)}%`, s.waterTank / 100, s.waterTank < 30 ? '#ff644a' : '#64e4f2'],
  ].map((a) => auxDial(...a)).join('');
  const dials = [
    [airspeedDial(s.speedKt), 'AIRSPEED'], [attitudeDial(s.pitch, s.roll), 'ATTITUDE'], [altimeterDial(s.altFt), 'ALTIMETER'],
    [turnSlipDial(s.roll, s.slip), 'TURN COORD'], [headingDial(hdg), 'HEADING'], [vsiDial(s.vsFpm), 'VERT SPEED'],
  ].map(([svg, l]) => `<div class="gauge-wrap">${svg}<span class="gauge-lbl">${l}</span></div>`).join('');
  container.innerHTML = DEFS
    + '<div class="deck-side"><div class="panel-led"><span class="led-dot"></span>PANEL LIGHTS ON</div>'
    + '<div class="deck-plate">No. 04</div><div class="deck-badge">RW-4 · RIDGE 04</div>'
    + `<div class="deck-sub">${Math.round(s.speedKt)} KT · ${s.altFt} FT</div><div class="deck-sub">RPM ${s.rpm} · ${s.gLoad}G</div></div>`
    + `${dials}<div class="aux-gauges">${aux}</div><div class="quadrant-box"><div class="quad-col"><span class="gauge-lbl">THROTTLE</span>`
    + `<div class="thr-track"><div class="thr-knob" style="bottom:${Math.round(clamp(s.throttle, 0, 1) * 52)}px"></div></div>`
    + `<span class="thr-val">${Math.round(s.throttle * 100)}%</span></div><div class="quad-col"><span class="gauge-lbl">FLAPS</span>`
    + `<div class="thr-track"><div class="thr-knob flap" style="bottom:${52 - s.flaps * 24}px"></div></div>`
    + `<span class="thr-val">F${s.flaps}</span></div></div>`;
}
