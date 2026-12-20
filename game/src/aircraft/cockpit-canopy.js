// Detailed riveted cockpit glareshield, standby magnetic compass, lit sub-panel & posts.

import { radToDeg, wrapDeg } from '../sim/constants.js';

export function renderCockpitFrame(el, s) {
  const on = s.cameraMode === 'cockpit' && s.mode === 'playing';
  el.classList.toggle('hidden', !on);
  if (!on) return;

  const fire = s.fireContainment > 0 || s.waterDropFlash > 0, ash = s.damage.engine < 82;
  const hdg = String(Math.round(wrapDeg(radToDeg(-s.yaw) + 360))).padStart(3, '0');
  let rivets = '';
  for (let x = 230; x <= 1050; x += 68) {
    rivets += `<circle cx="${x}" cy="${(616 + (((x - 640) / 480) ** 2) * 32).toFixed(0)}" r="2.2" fill="#4f5666" stroke="#11141a"/>`;
  }
  const lamp = (tx, bg, fg, lbl) => `<g transform="translate(${tx},608)"><rect width="166" height="24" rx="4" fill="${bg}" stroke="#0d1016" stroke-width="2"/>`
    + `<text x="83" y="16" text-anchor="middle" fill="${fg}" font-size="10.5" font-weight="900" font-family="monospace">${lbl}</text></g>`;

  el.innerHTML = '<svg viewBox="0 0 1280 800" preserveAspectRatio="none"><defs>'
    + '<linearGradient id="glr" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffd58f" stop-opacity=".08"/>'
    + '<stop offset="50%" stop-color="#fff" stop-opacity="0"/><stop offset="100%" stop-color="#7ecfff" stop-opacity=".09"/></linearGradient>'
    + '<linearGradient id="pil" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#191e28"/><stop offset="68%" stop-color="#2c3342"/>'
    + '<stop offset="86%" stop-color="#68748a"/><stop offset="100%" stop-color="#151922"/></linearGradient>'
    + '<linearGradient id="dsh" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#3a3d46"/>'
    + '<stop offset="18%" stop-color="#242730"/><stop offset="100%" stop-color="#13151b"/></linearGradient></defs>'
    + '<rect width="1280" height="650" fill="url(#glr)"/>'
    + '<path d="M0,48H1280V68L1080,56Q640,36 200,56L0,68Z" fill="#1d222d" stroke="#0d1016" stroke-width="2.5"/>'
    + '<path d="M220,56Q640,38 1060,56" fill="none" stroke="#8592aa" stroke-width="1.5" opacity=".55"/>'
    + '<polygon points="0,48 42,48 164,650 132,650" fill="url(#pil)" stroke="#0d1016" stroke-width="2"/>'
    + '<polygon points="1280,48 1238,48 1116,650 1148,650" fill="url(#pil)" stroke="#0d1016" stroke-width="2"/>'
    + '<path d="M120,652Q640,572 1160,652L1280,658V800H0V658Z" fill="url(#dsh)" stroke="#0b0d12" stroke-width="3"/>'
    + `<path d="M168,642Q640,576 1112,642" fill="none" stroke="#cfa45c" stroke-width="2.2" opacity=".55"/>${rivets}`
    + '<rect x="635" y="566" width="10" height="36" rx="2" fill="#8f6b32" stroke="#181a22" stroke-width="1.5"/>'
    + '<circle cx="640" cy="560" r="24" fill="#1b202b" stroke="#cfa45c" stroke-width="3"/>'
    + '<circle cx="640" cy="560" r="19" fill="#0d1118" stroke="#475063"/>'
    + '<line x1="622" y1="560" x2="658" y2="560" stroke="#e0563c" stroke-width="1.4" opacity=".8"/>'
    + `<text x="640" y="565" text-anchor="middle" fill="#ffe294" font-size="11.5" font-weight="900" font-family="monospace">${hdg}°</text>`
    + lamp(226, ash ? '#c93622' : '#1f2530', ash ? '#fff6e8' : '#6c7486', `ENGINE ${s.damage.engine}% · ASH`)
    + lamp(888, fire ? '#1e9e90' : '#1f2530', fire ? '#fffdf4' : '#6c7486', `WATER DROP · ${Math.round(s.waterTank)}%`) + '</svg>';
}
