// Dynamic FLIGHT RECORDER debrief reflecting real landings & crashes with bold KPIs.

import { computeSortieLetterGrade } from '../feel/touchdown-and-crash-readout.js';
import { getSortie } from '../missions/sortie-catalog.js';
import { buildDemoRecorder } from '../sim/game-state.js';

const tx = (x, y, t, sz, c, cls = '') => `<text x="${x}" y="${y}" fill="${c}" font-size="${sz}"${cls ? ` class="${cls}"` : ''}>${t}</text>`;

function chartSvg(samples, isCrash, sink) {
  const pts = samples.length >= 4 ? samples : buildDemoRecorder();
  const w = 680, h = 226, pL = 44, pR = 16, pT = 32, pB = 30, iw = w - pL - pR, ih = h - pT - pB;
  const poly = (fn, m) => pts.map((p, i) => {
    const x = (pL + (i / (pts.length - 1)) * iw).toFixed(1);
    return `${x},${(pT + ih - Math.min(1, Math.max(0, fn(p) / m)) * ih).toFixed(1)}`;
  }).join(' ');
  const grid = [0, 0.25, 0.5, 0.75, 1].map((f) => {
    const y = pT + f * ih;
    return `<line x1="${pL}" y1="${y}" x2="${w - pR}" y2="${y}" stroke="#d8ccb0"/>${tx(pL - 6, y + 4, Math.round((1 - f) * 560), 10.5, '#524a3d', 'e')}`;
  }).join('');
  const pins = [[0.28, 'RIDGE +280', '#d98412'], [0.54, 'BINGO CALL', '#cc3524'], [0.74, 'WATER DROP', '#147e94'],
    [0.93, isCrash ? `IMPACT ${sink}` : `GREASED ${sink}`, isCrash ? '#c92e1e' : '#1d8a4e']].map(([fr, lb, c]) => {
    const mx = pL + fr * iw;
    return `<line x1="${mx}" y1="${pT}" x2="${mx}" y2="${pT + ih}" stroke="${c}" stroke-dasharray="5 3" stroke-width="2.2"/>`
      + `<rect x="${mx - 48}" y="4" width="96" height="22" rx="4" fill="${c}"/>${tx(mx, 19, lb, 10.5, '#fff', 'c')}`;
  }).join('');
  const pl = (fn, m, c, sw, da = '') => `<polyline points="${poly(fn, m)}" fill="none" stroke="${c}" stroke-width="${sw}"${da ? ` stroke-dasharray="${da}"` : ''}/>`;
  return `<svg viewBox="0 0 ${w} ${h}" class="deb-chart-svg">${grid}`
    + `<polygon points="${pL},${pT + ih} ${poly((p) => p.lift, 560)} ${w - pR},${pT + ih}" fill="rgba(240,176,42,0.3)"/>${pins}`
    + pl((p) => p.lift, 560, '#e09218', 3.8) + pl((p) => p.alt, 560, '#135d78', 5.4) + pl((p) => p.spd, 150, '#d43826', 4.4)
    + pl((p) => p.fuel, 150, '#1d8f52', 4, '8 5') + tx(pL, h - 8, '━ ALT FT', 12, '#135d78') + tx(pL + 104, h - 8, '━ IAS KT', 12, '#d43826')
    + tx(pL + 210, h - 8, '┅ FUEL KG', 12, '#1d8f52') + tx(pL + 324, h - 8, '■ RIDGE LIFT', 12, '#c97d10') + '</svg>';
}

function glideSvg(sink, offM, isCrash, rib) {
  const c = isCrash ? '#cf3222' : '#1b9150';
  return '<svg viewBox="0 0 680 102" class="deb-glide-svg"><line x1="18" y1="80" x2="662" y2="80" stroke="#161a24" stroke-width="2.5"/>'
    + '<rect x="448" y="73" width="194" height="11" fill="#2c3340" stroke="#161a24" stroke-width="1.8"/>'
    + tx(545, 63, `RWY 36 · ${offM}m OFF CENTERLINE`, 11, '#161a24', 'c')
    + '<line x1="56" y1="22" x2="486" y2="73" stroke="#135d78" stroke-dasharray="7 4" stroke-width="2.8"/>'
    + `<polyline points="56,28 170,37 285,50 395,63 486,73 ${isCrash ? '512,73' : '568,73'}" fill="none" stroke="#d43826" stroke-width="4.4"/>`
    + `<circle cx="486" cy="73" r="6.8" fill="${c}" stroke="#161a24" stroke-width="2"/>${tx(165, 20, 'IDEAL 3.2° GLIDE', 11, '#135d78')}`
    + `<g transform="translate(362,36) rotate(-5)"><rect x="-75" y="-12" width="156" height="30" rx="5" fill="#161a24" opacity="0.45"/>`
    + `<rect x="-78" y="-15" width="156" height="30" rx="5" fill="${c}" stroke="#161a24" stroke-width="2.5"/>`
    + tx(0, 6, rib, 14.5, '#fffdf4', 'c') + '</g>'
    + tx(24, 96, '0.65 NM FINAL · 86 KT', 10.5, '#4f483a') + tx(392, 96, `TOUCHDOWN · ${sink} FPM`, 10.5, c) + '</svg>';
}

function barsSvg(idx, score) {
  const grid = [26, 62, 98].map((y) => `<line x1="8" y1="${y}" x2="408" y2="${y}" stroke="#e2d6ba" stroke-dasharray="4 3"/>`).join('');
  const tag = `${Math.round(score / 1000)}K`;
  return `<svg viewBox="0 0 416 146" class="deb-bars-svg">${grid}` + [14, 17, 20, 23, 25, 22, 30, 35, 44, 0, 0, 0].map((v, i) => {
    const bh = Math.max(7, v * 2.45), x = 10 + i * 33, y = 124 - bh, f = v === 0 ? '#dfd3b6' : i === idx ? '#d43826' : '#e69c24';
    const top = i === idx ? `<rect x="${x - 5}" y="${y - 18}" width="35" height="15" rx="3" fill="#161a24"/>${tx(x + 12.5, y - 7, tag, 9.5, '#ffdf78', 'c')}` : '';
    return `<rect x="${x}" y="${y}" width="25" height="${bh}" rx="3" fill="${f}" stroke="#161a24" stroke-width="1.8"/>${top}`
      + tx(x + 12.5, 140, `S${i + 1}`, 10, '#2a261e', 'c');
  }).join('') + '</svg>';
}

export function renderDebriefScreen(el, s) {
  const sortie = getSortie(s.sortieIndex), v = s.touchdownVerdict, crash = Boolean(v && v.grade === 'CRASH');
  const grade = computeSortieLetterGrade(s), sink = s.touchdownFpm || (v ? v.sinkFpm : -92), off = s.touchdownOffsetM ?? 0.8;
  const sc = Math.round(s.score), badge = v ? v.label : `GREASED IT · ${sink} FPM`;
  const rib = crash ? 'CRASHED!' : v && v.grade === 'GREASED' ? 'GREASED IT!' : v ? v.grade : 'GREASED IT!';
  const medals = (crash ? ['BLACK BOX SAVED', 'AIRFRAME DAMAGED', 'RETRY SORTIE']
    : ['GREASED IT', 'RIDGE SURFER', `ON RAILS ×${s.multiplier}`, `CENTERLINE ${off}M`, 'FIREBOSS 78%', 'ZERO BINGO'])
    .map((m) => `<span class="medal-chip">★ ${m}</span>`).join('');
  const kpi = (b, l, cls = '') => `<div class="deb-kpi ${cls}"><b>${b}</b><span>${l}</span></div>`;

  el.innerHTML = `<div class="deb-banner ${crash ? 'crash' : ''}"><div>`
    + `<div class="deb-title">${crash ? 'SORTIE FAILED · CRASH RECORDER' : 'SORTIE COMPLETE · FLIGHT RECORDER'}</div>`
    + `<div class="deb-sub">SORTIE ${sortie.id}/12 ${sortie.title} · RW-4 RIDGE 04 · ${crash ? badge : 'RUNWAY 36 TOUCHDOWN BEFORE WALL'}</div></div>`
    + `<div class="deb-stamp-row"><div class="deb-score-box"><div class="deb-score-k">${crash ? 'SORTIE SCORE · CRASH' : 'FINAL SCORE · NEW BEST!'}</div>`
    + `<div class="deb-score-v">${sc.toLocaleString()}</div><span class="deb-grease ${crash ? 'crash' : ''}">${badge}</span></div>`
    + `<div class="grade-stamp">${grade}</div></div></div><div class="deb-grid"><div class="deb-card">`
    + '<h3><span>ALT / IAS / FUEL / RIDGE LIFT TELEMETRY</span><span>WALL MARGIN 1:42</span></h3>'
    + `${chartSvg(s.recorder, crash, sink)}${glideSvg(sink, off, crash, rib)}<div class="deb-medals">${medals}</div></div>`
    + `<div class="deb-card"><h3><span>SCORE &amp; DISCIPLINE BREAKDOWN</span><span>LOGBOOK ${sortie.id}/12</span></h3>`
    + `<div class="deb-stats">${kpi(sink, 'SINK FPM', crash ? 'bad' : 'ok')}${kpi(`${off}m`, 'CENTERLINE')}`
    + `${kpi(`${s.airframePct}%`, 'AIRFRAME', s.airframePct < 60 ? 'bad' : '')}${kpi(`${s.featsEarned}/24`, 'MEDALS')}</div>`
    + `${barsSvg(s.sortieIndex, sc)}<div class="deb-breakdown"><div>● RINGS CLEARED: <b>${s.ringsCleared} / ${s.ringsTotal}</b> (${s.speedGatesHit} ON SPEED)</div>`
    + `<div>● TOUCHDOWN: <b>${badge}</b> · <b>${off}m CL</b></div><div>● FUEL AT STOP: <b>${Math.round(s.fuelTotal)} KG</b> · <b>AIRFRAME ${s.airframePct}%</b></div>`
    + `<div>● VERDICT BONUS: <b>+${v ? v.bonus.toLocaleString() : '0'}</b></div></div><div class="deb-rank-wrap"><div class="deb-rank-bar">`
    + '<div class="deb-rank-fill"></div></div><div class="deb-rank-lbl"><span>CALDERA CAPTAIN</span><span>78% TO ACE</span></div></div></div></div>'
    + `<div class="deb-foot"><div class="hng-counts">CAREER: ${sortie.id}/12 SORTIES · 36 STAGES · ${s.featsEarned}/24 MEDALS · SCORE ${sc.toLocaleString()}</div>`
    + '<div class="deb-actions"><button type="button" class="btn-secondary" id="btn-deb-hangar">HANGAR DECK</button>'
    + '<button type="button" class="btn-primary" id="btn-deb-fly">FLY AGAIN ▶</button></div></div>';
}
