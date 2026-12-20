// Primary flight HUD renderer: state-reconciled tapes, checklist, fuel & annunciators.

import { formatClock, radToDeg, wrapDeg } from '../sim/constants.js';
import { getSortie } from '../missions/sortie-catalog.js';
import { buildChecklist } from '../missions/mission-director.js';
import { computeBingoBreakdown } from '../sim/fuel-and-bingo-math.js';
import { renderAnalogInstruments } from '../instruments/analog-gauges.js';
import { renderRadarMinimap } from '../instruments/radar-minimap.js';
import { renderDecisionAndOverlays } from './decision-and-overlays.js';

const PORTRAIT = '<svg viewBox="0 0 40 40"><rect width="40" height="40" fill="#1e4959"/>'
  + '<circle cx="20" cy="17" r="8.2" fill="#e8be96" stroke="#161a24" stroke-width="1.5"/>'
  + '<path d="M11,15Q20,5 29,15V18Q20,12 11,18Z" fill="#2c2422"/>'
  + '<path d="M7,40Q20,27 33,40Z" fill="#c93828" stroke="#161a24" stroke-width="1.5"/>'
  + '<circle cx="17" cy="17" r="1.3" fill="#161a24"/><circle cx="23" cy="17" r="1.3" fill="#161a24"/>'
  + '<path d="M10,18Q20,26 26,20" fill="none" stroke="#f4c45a" stroke-width="1.6"/></svg>';

const KEYS = [
  ['W/S', 'PITCH'], ['A/D', 'ROLL'], ['Q/E', 'RUDDER'], ['R/F', 'THROTTLE'], ['V', 'FLAPS'],
  ['G', 'GEAR'], ['B', 'BRAKES'], ['SPACE', 'DROP'], ['1/2', 'DECIDE'], ['C', 'CAM'], ['P', 'PAUSE'],
].map(([k, v]) => `<span><span class="kcap">${k}</span>${v}</span>`).join('');

function airframeSvg(d) {
  const c = (p) => (p < 60 ? '#e03c28' : p < 82 ? '#e6a52e' : '#35b86f');
  const r = (x, y, w, h, rx, f, sw = 1.6) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" stroke="#161a24" stroke-width="${sw}"/>`;
  return '<svg class="af-svg" viewBox="0 0 80 80">'
    + r(35, 10, 10, 44, 5, c(d.engine), 1.8) + r(6, 27, 68, 10, 3, c(d.leftFlap), 1.8)
    + r(24, 34, 4, 32, 2, c(d.tail), 1.4) + r(52, 34, 4, 32, 2, c(d.tail), 1.4)
    + r(23, 61, 34, 6, 2, c(d.tail)) + r(20, 18, 5, 22, 2, c(d.floats), 1.4) + r(55, 18, 5, 22, 2, c(d.floats), 1.4) + '</svg>';
}

function tapeHtml(hdr, vals, val, foot, warn) {
  const ticks = vals.map((v, i) => `<div class="tape-tick" style="top:${14 + i * 33}px">${Math.max(0, Math.round(v))}</div>`).join('');
  return `<div class="tape-hdr">${hdr}</div><div class="tape-scale">${ticks}<div class="tape-readout">${Math.round(val)}</div></div>`
    + `<div class="tape-foot ${warn ? 'warn' : ''}">${foot}</div>`;
}

export function renderFlightHud(els, s, rings, bands) {
  const sortie = getSortie(s.sortieIndex), hdg = wrapDeg(radToDeg(-s.yaw) + 360), bingo = computeBingoBreakdown(s);
  const wFill = Math.min(100, Math.max(8, 100 - (s.wallEtaSec / 300) * 100)).toFixed(0);

  els.topStrip.innerHTML = `<div class="ts-brand"><span class="ts-title">RIDGEWIND RW-4</span>`
    + `<span class="ts-sub">SORTIE ${sortie.id}/12 · ${sortie.title}</span></div>`
    + `<div class="ts-wall"><span class="ts-wall-label">WALL IN</span><div class="ts-wall-bar"><div class="ts-wall-fill" style="width:${wFill}%"></div></div>`
    + `<span class="ts-timer">${formatClock(s.wallEtaSec)}</span></div>`
    + '<div class="ts-rule">RIDE RIDGE LIFT = FREE CLIMB · CUT WIND = BURN FUEL · BEAT THE WALL</div>'
    + `<div class="ts-right"><div class="ts-stat"><div class="ts-stat-k">SCORE</div><div class="ts-stat-v">${s.score.toLocaleString()}</div></div>`
    + `<button type="button" class="ts-cam-btn" id="cam-toggle-btn">${s.cameraMode === 'cockpit' ? 'COCKPIT' : 'CHASE'} [C]</button></div>`;

  const hTicks = [-60, -30, 0, 30, 60].map((off) => {
    const v = Math.round(wrapDeg(hdg + off)), lbl = v === 0 ? 'N' : v === 90 ? 'E' : v === 180 ? 'S' : v === 270 ? 'W' : String(v).padStart(3, '0');
    return `<span class="hdg-tick" style="left:${(50 + (off / 75) * 44).toFixed(1)}%">${lbl}</span>`;
  }).join('');
  els.headingBar.innerHTML = `<div class="hdg-scale">${hTicks}</div><span class="hdg-wind">WIND ${Math.round(s.windDirDeg)}°/${Math.round(s.windKt)}KT</span>`
    + `<span class="hdg-box">${String(Math.round(hdg)).padStart(3, '0')}°</span><span class="hdg-phase">RWY 36 · ${s.runwayDistNm}NM</span>`;

  const onSpd = s.speedKt >= sortie.targetKt[0] && s.speedKt <= sortie.targetKt[1];
  els.speedTape.innerHTML = tapeHtml('SPEED KT', [-20, -10, 0, 10, 20].map((d) => s.speedKt - d), s.speedKt,
    s.stalling ? 'STALL!' : onSpd ? 'ON SPEED ✓' : 'TRIM SPD', !onSpd);
  els.altTape.innerHTML = tapeHtml('ALT FT', [100, 50, 0, -50, -100].map((d) => s.altFt + d), s.altFt,
    `${s.vsFpm >= 0 ? '+' : ''}${Math.round(s.vsFpm)} FPM`, s.vsFpm < 0);

  const items = buildChecklist(s).map((it) => {
    const cls = it.done ? 'done' : it.warn ? 'warn' : '', mk = it.done ? '✓' : it.warn ? '!' : '';
    return `<div class="chk-row"><span class="chk-mark ${cls}">${mk}</span><span class="chk-text">${it.label}</span><span class="chk-num">${it.num}</span></div>`;
  }).join('');
  els.checklistPanel.innerHTML = `<div class="card card-cream"><div class="card-title"><span>${sortie.type}</span><span>STG 3/3</span></div>${items}</div>`;
  els.radioPanel.innerHTML = `<div class="card"><div class="radio-box"><div class="radio-avatar">${PORTRAIT}</div>`
    + `<div><div class="radio-who">${s.radioWho}</div><div class="radio-line">${s.radioLine}</div></div></div></div>`;

  const d = s.damage;
  els.airframePanel.innerHTML = `<div class="card card-cream"><div class="card-title"><span>AIRFRAME</span><span>${s.airframePct}%</span></div>`
    + `<div class="af-grid">${airframeSvg(d)}<div class="af-stats"><div class="${d.leftFlap < 70 ? 'af-bad' : 'af-ok'}">L FLAP ${d.leftFlap}%</div>`
    + `<div class="${d.engine < 82 ? 'af-warn' : 'af-ok'}">ENGINE ${d.engine}%</div><div class="af-ok">FLOATS ${d.floats}%</div>`
    + `<div class="af-ok">TAIL ${d.tail}%</div></div></div></div>`;

  const fNote = s.isBingo ? `BINGO ${bingo.bingoKg} KG (${bingo.burnToRwy}+${bingo.floorKg} FLR)` : `RESERVE OK · BINGO ${bingo.bingoKg} KG`;
  els.fuelPanel.innerHTML = `<div class="card"><div class="card-title"><span>FUEL · DUAL TANK</span>`
    + `<span class="${s.isBingo ? 'fuel-bingo' : ''}">${Math.round(s.fuelTotal)} KG (${Math.round(s.fuelPct)}%)</span></div>`
    + `<div class="fuel-bar-wrap"><div class="fuel-bar" style="width:${s.fuelPct.toFixed(0)}%"></div></div>`
    + `<div class="fuel-meta">L ${Math.round(s.fuelL)} · R ${Math.round(s.fuelR)} KG · ${s.burnRateKgMin}/M<br/>`
    + `RANGE ${s.rangeNm} NM · ${s.enduranceMin} MIN<br/><span class="${s.isBingo ? 'fuel-bingo' : ''}">${fNote}</span></div></div>`;

  els.annunciatorBar.innerHTML = [
    [s.gearDown ? 'green' : '', `GEAR ${s.gearDown ? 'DOWN' : 'UP'}`], [s.flaps > 0 ? 'blue' : '', `FLAPS ${s.flaps}`],
    [s.isBingo ? 'amber' : '', 'LOW FUEL'], [s.stalling ? 'red' : '', 'STALL'],
    [s.engTempC > 110 ? 'red' : '', 'HOT ENG'], [s.gLoad > 2.2 ? 'amber' : '', 'OVER G'],
  ].map(([c, l]) => `<span class="ann ${c}">${l}</span>`).join('');
  els.keyLegend.innerHTML = KEYS;

  renderAnalogInstruments(els.gaugesRow, s);
  renderRadarMinimap(els.radarCanvas, s, rings, bands);
  renderDecisionAndOverlays(els, s);
}
