// Renders mid-flight decision cards, in-world callout tags, title & pause overlays.

import { WORLD, radToDeg } from '../sim/constants.js';

export function renderDecisionAndOverlays(els, s) {
  const d = s.activeDecision;
  els.decisionPanel.innerHTML = d ? `<div class="dec-card"><div class="dec-head"><span>${d.title}</span><span>${Math.ceil(d.timer)}S</span></div>`
    + `<div class="dec-body">${d.note}</div>`
    + [d.opt1, d.opt2].map((o, i) => `<button type="button" class="dec-btn ${i ? '' : 'primary'}" data-decide="${i + 1}">`
      + `<span class="dec-key">${o.key}</span><span><b>${o.label}</b> · ${o.sub}</span></button>`).join('') + '</div>' : '';

  let html = '';
  if (s.calloutText) {
    html = s.calloutText.includes('DIRECT HIT') ? `<div class="callout-hit">${s.calloutText}</div>`
      : `<div class="callout-pill">${s.calloutText}${s.calloutSub ? `<div class="callout-sub">${s.calloutSub}</div>` : ''}</div>`;
  } else if (s.vsFpm > 80 && s.ridgeLiftFpm > 80 && s.cameraMode === 'chase') {
    html = `<div class="callout-lift">▲ ${s.activeLiftLabel || 'RIDGE LIFT'} · +${Math.round(s.vsFpm)} FPM FREE CLIMB</div>`;
  }
  els.centerCallouts.innerHTML = html;
}

export function renderWorldTags(el, s, rings, cam, tmpV) {
  if (s.mode !== 'playing' || s.cameraMode !== 'chase') { el.innerHTML = ''; return; }
  const tags = [], next = rings.find((r) => !r.cleared);
  const items = [
    [WORLD.runwayPos.x - 42, WORLD.runwayPos.y + 44, WORLD.runwayPos.z + 90, 'rwy', `<b>RWY 36 · ${s.runwayDistNm} NM</b> · ON GLIDESLOPE`],
    ...(next ? [[next.x + 28, next.y + 22, next.z, 'ring', `<b>RING ${next.id}/${s.ringsTotal}</b> · ${Math.round(s.speedKt)} KT ✓`]] : []),
  ];
  for (const [x, y, z, cls, text] of items) {
    tmpV.set(x, y, z).project(cam);
    if (tmpV.z > 1 || tmpV.z < -1) continue;
    const sx = (tmpV.x * 0.5 + 0.5) * innerWidth, sy = (-tmpV.y * 0.5 + 0.5) * innerHeight;
    if (sx > 270 && sx < innerWidth - 270 && sy > 125 && sy < innerHeight - 190) {
      tags.push(`<div class="world-tag ${cls}" style="left:${sx.toFixed(0)}px;top:${sy.toFixed(0)}px">${text}</div>`);
    }
  }
  const bank = Math.abs(Math.round(radToDeg(s.roll)));
  if (bank >= 8 && Math.abs(s.slip) < 0.22) tags.push(`<div class="turn-badge"><b>CLEAN TURN</b> · ${bank}° BANK · +4,200</div>`);
  tags.push(`<div class="streak-float">${s.turnGrade}! ×${s.multiplier}</div>`);
  el.innerHTML = tags.join('');
}

export function renderTitleOverlay(el) {
  el.innerHTML = '<div class="title-card"><h1 class="title-logo">RIDGEWIND</h1><div class="title-tag">RW-4 · CALDERA BUSH-MAIL AIR SERVICE</div></div>'
    + '<div class="title-actions"><button type="button" class="btn-primary" id="btn-launch">TAKE OFF ▶</button>'
    + '<button type="button" class="btn-secondary" id="btn-open-hangar">HANGAR DECK</button></div>';
}

export function renderPauseOverlay(el, s) {
  el.innerHTML = `<div class="pause-box"><h2 class="pause-h2">FLIGHT PAUSED</h2><p class="pause-p">Sortie ${s.sortieIndex + 1}/12 · Score ${s.score.toLocaleString()}</p>`
    + '<div class="pause-btns"><button type="button" class="btn-primary" id="btn-resume">RESUME</button>'
    + '<button type="button" class="btn-secondary" id="btn-pause-hangar">HANGAR</button></div></div>';
}
