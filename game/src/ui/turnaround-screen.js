// Thumbnail-proof TURNAROUND hangar deck with functional cards & balanced sortie brief.

import { SORTIES, TOTAL_STAGES, getSortie } from '../missions/sortie-catalog.js';
import { REFITS, FEATS, buildTurnaroundChoices } from '../missions/refit-and-feat-catalog.js';
import { getWeatherFront } from '../sim/wind-and-weather-fronts.js';

const ICONS = {
  refuel: '<rect x="5" y="7" width="13" height="17" rx="2" fill="#fff"/><path d="M18,11L23,8V20Q23,23 20,23H18" '
    + 'fill="none" stroke="#fff" stroke-width="2.6"/><rect x="8" y="11" width="7" height="5" fill="#145a73"/>',
  repair: '<path d="M19,5A6,6 0 0,0 11,13L5,19L9,23L15,17A6,6 0 0,0 23,9L19,12L16,9Z" fill="#fff"/>',
  refit: '<circle cx="14" cy="14" r="4" fill="#1a1b22"/><path d="M14,3L17,12L14,14L11,12ZM25,14L16,17L14,14L16,11Z'
    + 'M14,25L11,16L14,14L17,16ZM3,14L12,11L14,14L12,17Z" fill="#fff"/>',
};

function walkaroundSvg(d) {
  const c = (p) => (p < 60 ? '#d93826' : p < 82 ? '#e69b22' : '#269458');
  const r = (x, y, w, h, rx, f, sw = 2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" stroke="#161a24" stroke-width="${sw}"/>`;
  const t = (x, y, s, f) => `<text x="${x}" y="${y}" font-size="11" font-weight="900" fill="${f}">${s}</text>`;
  return '<svg viewBox="0 0 220 132" class="hng-af-svg">'
    + r(99, 10, 22, 74, 9, c(d.engine), 2.2) + r(24, 36, 172, 17, 5, c(d.leftFlap), 2.2)
    + r(74, 46, 8, 68, 3, c(d.tail), 1.8) + r(138, 46, 8, 68, 3, c(d.tail), 1.8)
    + r(72, 105, 76, 11, 3, c(d.tail)) + r(64, 20, 10, 44, 4, c(d.floats), 1.8) + r(146, 20, 10, 44, 4, c(d.floats), 1.8)
    + t(8, 20, `ENG ${d.engine}%`, c(d.engine)) + t(8, 76, `FLAP ${d.leftFlap}%`, c(d.leftFlap))
    + t(158, 20, `FLT ${d.floats}%`, c(d.floats)) + t(156, 128, `TAIL ${d.tail}%`, c(d.tail)) + '</svg>';
}

export function renderTurnaroundScreen(el, s) {
  const next = getSortie(s.sortieIndex), fr = getWeatherFront(next.front);
  const board = SORTIES.map((it, i) => {
    const cls = i < s.sortieIndex ? 'done' : i === s.sortieIndex ? 'next' : '';
    const ic = i < s.sortieIndex ? '✓' : i === s.sortieIndex ? '▶' : '○';
    return `<div class="sortie-item ${cls}"><span>${ic} ${it.code} · ${it.title}</span><span>${it.front.toUpperCase()}</span></div>`;
  }).join('');

  const cards = buildTurnaroundChoices(s).map((ch) =>
    `<button type="button" class="choice-card ${s.selectedRefit === ch.id ? 'selected' : ''}" data-refit="${ch.id}">`
    + `<div class="choice-band ${ch.tone}"><svg class="ch-ico" viewBox="0 0 28 28">${ICONS[ch.id]}</svg><span>${ch.title}</span></div>`
    + `<div class="choice-body"><div class="choice-delta">${ch.delta}</div><div class="choice-desc">${ch.desc}</div>`
    + `<div class="choice-cost">${ch.cost}</div></div></button>`
  ).join('');

  const chips = s.refitsInstalled.slice(0, 4).map((id) => {
    const rf = REFITS.find((r) => r.id === id);
    return `<span class="hng-chip">★ ${rf ? rf.name : id}</span>`;
  }).join('');

  el.innerHTML = '<div class="hng-banner"><div class="hng-ban-left"><span class="hng-title">TURNAROUND</span>'
    + '<span class="hng-pill">PICK 1 OF 3</span></div>'
    + `<div class="hng-scale">${SORTIES.length} SORTIES · ${TOTAL_STAGES} STAGES · ${REFITS.length} REFITS · ${FEATS.length} MEDALS</div></div>`
    + `<div class="hng-mid"><div class="hng-panel"><h3>SORTIE BOARD (${s.sortieIndex}/12 CLEARED)</h3><div class="sortie-list">${board}</div></div>`
    + `<div class="hng-center"><div class="hng-cards">${cards}</div></div>`
    + `<div class="hng-panel"><h3>AIRFRAME ${s.airframePct}% · RW-4</h3>${walkaroundSvg(s.damage)}<div class="hng-specs">`
    + `<div>● FUEL: <b>${Math.round(s.fuelTotal)} / 140 KG</b> · WATER <b>${Math.round(s.waterTank)}%</b></div>`
    + `<div>● MEDALS: <b>${s.featsEarned} / ${FEATS.length}</b> · REFITS <b>${s.refitsInstalled.length}/${REFITS.length}</b></div></div>`
    + `<div class="hng-brief"><div class="hng-brief-k">NEXT: ${next.code} · ${next.title}</div>`
    + `<div>FRONT: <b>${fr.name} · ${fr.baseKt}–${fr.gustKt} KT</b></div>`
    + `<div>GATE SPD: <b>${next.targetKt[0]}–${next.targetKt[1]} KT · RWY 36</b></div>`
    + `<div>PAR TIME: <b>${Math.floor(next.parSec / 60)}:${String(next.parSec % 60).padStart(2, '0')} · ${next.rings} RINGS</b></div>`
    + `<div>REWARD: <b>+${next.reward.toLocaleString()} PTS</b></div>`
    + `<div class="hng-chips">${chips}</div><div class="hng-tip">TIP: RIDE EAST CLIFF LIFT TO SAVE FUEL</div></div></div></div>`
    + '<div class="hng-foot"><div class="hng-counts">CALDERA SEAPLANE RAMP · WALL IN 3:42 · EVERY MINUTE COUNTS</div>'
    + '<button type="button" class="btn-primary" id="btn-hangar-launch">LAUNCH SORTIE ▶</button></div>';
}
