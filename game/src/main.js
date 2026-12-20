// Entry point for RIDGEWIND RW-4: Three.js r170 scene, presets, HUD, turnaround & loop.

import * as THREE from '../vendor/three.module.min.js';
import { createGameState, recordTelemetrySample, resetSortieFlight, syncDerivedTelemetry } from './sim/game-state.js';
import { applyShotPreset } from './sim/shot-presets.js';
import { stepFlightPhysics } from './sim/flight-physics.js';
import { buildRidgeLiftBands, sampleRidgeLift } from './sim/ridge-lift-and-thermals.js';
import { updateWindAndWall } from './sim/wind-and-weather-fronts.js';
import { updateFuelAndBingo } from './sim/fuel-and-bingo-math.js';
import { checkSurfaceContact } from './sim/landing-and-water-contact.js';
import { updateCameraRig } from './sim/camera-modes.js';
import { initMissionRings, updateMissionDirector } from './missions/mission-director.js';
import { applyTurnaroundChoice } from './missions/refit-and-feat-catalog.js';
import { buildFireSites, triggerWaterDrop } from './missions/wildfire-water-drop.js';
import { resolveDecisionChoice } from './missions/divert-or-press-decision.js';
import { buildCalderaTerrain, buildCalderaTrees } from './world/caldera-terrain.js';
import { buildCraterLake, updateCraterLake } from './world/water-and-lake.js';
import { buildRunwayAndPapi, updateRunwayPapi } from './world/runway-and-papi.js';
import { buildVillageAndLandmarks, updateVillageWindmills } from './world/village-and-landmarks.js';
import { buildSkyAndSquallWall, updateSkyAndWall } from './world/sky-and-squall-wall.js';
import { buildLiftRibbons, updateLiftRibbons, buildRingMeshes, updateRingMeshes } from './world/lift-ribbons-and-rings.js';
import { buildWildfirePlumes, updateWildfirePlumes } from './world/wildfire-plumes.js';
import { buildCloudDeck, updateCloudDeck } from './world/cloud-deck.js';
import { buildRw4Airframe } from './aircraft/rw4-airframe.js';
import { updateControlSurfaces } from './aircraft/control-surfaces.js';
import { renderCockpitFrame } from './aircraft/cockpit-canopy.js';
import { buildExhaustAndVortices, updateExhaustAndVortices } from './aircraft/exhaust-and-vortices.js';
import { triggerCameraImpact } from './feel/camera-shake-and-turbulence.js';
import { createInputController } from './feel/input-controller.js';
import { createPropAndWindSynth } from './audio/prop-engine-and-wind-synth.js';
import { createSfxChimes } from './audio/sfx-and-radio-chimes.js';
import { renderFlightHud } from './ui/hud-renderer.js';
import { renderTitleOverlay, renderPauseOverlay, renderWorldTags } from './ui/decision-and-overlays.js';
import { renderTurnaroundScreen } from './ui/turnaround-screen.js';
import { renderDebriefScreen } from './ui/debrief-screen.js';

const q = new URLSearchParams(location.search), shot = q.get('shot'), seed = Number(q.get('seed')) || 1, els = {};
for (const id of [
  'scene', 'cockpit-frame', 'flight-hud', 'top-strip', 'heading-bar', 'world-tags', 'checklist-panel', 'radio-panel', 'radar-canvas',
  'speed-tape', 'alt-tape', 'center-callouts', 'airframe-panel', 'fuel-panel', 'decision-panel', 'annunciator-bar', 'gauges-row',
  'key-legend', 'title-overlay', 'hangar-overlay', 'debrief-overlay', 'pause-overlay',
]) els[id.replace(/-([a-z])/g, (_, c) => c.toUpperCase())] = document.getElementById(id);

const renderer = new THREE.WebGLRenderer({ canvas: els.scene, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.14;

const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(52, innerWidth / innerHeight, 0.8, 3400);
scene.fog = new THREE.FogExp2(0xf0a668, 0.00018);
scene.add(new THREE.HemisphereLight(0xfff0d0, 0x165a6e, 1.25));
const sun = new THREE.DirectionalLight(0xffcb78, 2.05), fill = new THREE.DirectionalLight(0x7ac8e0, 0.55);
sun.position.set(240, 240, -480);
fill.position.set(-220, 120, 320);
scene.add(sun, fill);

const state = createGameState(seed), bands = buildRidgeLiftBands(), fires = buildFireSites(), rings = initMissionRings(state);
const lake = buildCraterLake(), rwy = buildRunwayAndPapi(), vil = buildVillageAndLandmarks(seed), sky = buildSkyAndSquallWall();
const lift = buildLiftRibbons(bands), rRig = buildRingMeshes(rings), fRig = buildWildfirePlumes(fires), cld = buildCloudDeck();
const plane = buildRw4Airframe(), fx = buildExhaustAndVortices(scene);
scene.add(buildCalderaTerrain(seed), buildCalderaTrees(seed), lake.group, rwy.group, vil.group, sky.group, lift.group, rRig.group, fRig.group, cld.group, plane.root);

const synth = createPropAndWindSynth(), sfx = createSfxChimes(synth);
const unlockAudio = () => { synth.init(); const c = synth.getCtx(); if (c && c.state === 'suspended') c.resume(); };
addEventListener('pointerdown', unlockAudio, { once: true });
addEventListener('keydown', unlockAudio, { once: true });

function syncMode() {
  const m = state.mode;
  for (const [k, v] of [['flightHud', 'playing'], ['titleOverlay', 'title'], ['hangarOverlay', 'hangar'], ['debriefOverlay', 'debrief'], ['pauseOverlay', 'paused']]) {
    els[k].classList.toggle('hidden', m !== v);
  }
  if (m === 'title') renderTitleOverlay(els.titleOverlay);
  else if (m === 'hangar') renderTurnaroundScreen(els.hangarOverlay, state);
  else if (m === 'debrief') renderDebriefScreen(els.debriefOverlay, state);
  else if (m === 'paused') renderPauseOverlay(els.pauseOverlay, state);
}

function startFlight(fromHangar = false) {
  unlockAudio();
  if (fromHangar) { applyTurnaroundChoice(state); syncDerivedTelemetry(state); }
  resetSortieFlight(state, 320);
  rings.forEach((r) => { r.cleared = false; });
  state.mode = 'playing';
  syncMode();
}

const input = createInputController({
  onFlaps: () => { state.flaps = (state.flaps + 1) % 3; },
  onGear: () => { state.gearDown = !state.gearDown; },
  onCamera: () => { state.cameraMode = state.cameraMode === 'chase' ? 'cockpit' : 'chase'; state.camSnap = true; },
  onDrop: () => { if (state.mode === 'playing' && triggerWaterDrop(state, fires, () => triggerCameraImpact(state, 0.7))) sfx.drop(); },
  onDecide: (n) => { if (resolveDecisionChoice(state, n)) sfx.radio(); },
  onPause: () => { state.mode = state.mode === 'playing' ? 'paused' : state.mode === 'paused' ? 'playing' : state.mode; syncMode(); },
  onMute: () => { synth.toggleMute(); },
});

function onEvent(type) {
  if (type === 'ring') { sfx.ring(); triggerCameraImpact(state, 0.25); }
  else if (type === 'decision') sfx.radio();
  else if (type === 'landed') { sfx.landed(); triggerCameraImpact(state, 0.55); }
  else if (type === 'crash') { sfx.crash(); triggerCameraImpact(state, 1); state.mode = 'debrief'; syncMode(); }
  else if (type === 'complete') { state.mode = 'debrief'; syncMode(); }
}

document.addEventListener('click', (e) => {
  const t = e.target;
  if (!(t instanceof HTMLElement)) return;
  if (t.id === 'btn-hangar-launch') startFlight(true);
  else if (/btn-(launch|deb-fly)/.test(t.id)) startFlight(false);
  else if (/btn-(open|deb|pause)-hangar/.test(t.id)) { state.mode = 'hangar'; syncMode(); }
  else if (t.id === 'btn-resume') { state.mode = 'playing'; syncMode(); }
  else if (t.id === 'cam-toggle-btn') { state.cameraMode = state.cameraMode === 'chase' ? 'cockpit' : 'chase'; state.camSnap = true; }
  else if (t.dataset.decide) { resolveDecisionChoice(state, Number(t.dataset.decide)); sfx.radio(); }
  else if (t.closest('[data-refit]')) { state.selectedRefit = t.closest('[data-refit]').dataset.refit; renderTurnaroundScreen(els.hangarOverlay, state); }
});

const shotMood = applyShotPreset(shot, state, rings, scene);
if (!shot && q.get('autostart') === '1') { state.mode = 'playing'; resetSortieFlight(state, 320); }
syncMode();
addEventListener('resize', () => { cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); });

const tmpV = new THREE.Vector3();
let lastTs = performance.now();
function tick(now) {
  const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000)), sample = input.sample(), inH = state.mode === 'hangar';
  lastTs = now;

  if (state.mode !== 'paused') {
    state.elapsed += dt;
    if (state.mode === 'playing' && !shot) {
      sampleRidgeLift(state, bands, state.windKt);
      updateWindAndWall(state, dt);
      stepFlightPhysics(state, sample, dt);
      updateFuelAndBingo(state, dt);
      checkSurfaceContact(state, sample, dt, onEvent);
      updateMissionDirector(state, rings, dt, onEvent);
      recordTelemetrySample(state, dt);
      synth.update(state);
    }
    updateControlSurfaces(plane, state, sample, dt);
    updateCraterLake(lake, state.elapsed);
    rwy.group.visible = !inH;
    if (!inH) updateRunwayPapi(rwy, state);
    updateVillageWindmills(vil, state.elapsed);
    updateLiftRibbons(lift, state.elapsed, !inH && shot !== 'fire');
    updateRingMeshes(rRig, rings, state.elapsed, !inH && shot !== 'fire');
    updateWildfirePlumes(fRig, state, shot === 'fire' || state.fireContainment > 0 || state.sortieIndex === 2 || state.sortieIndex === 6);
    updateCloudDeck(cld, state.elapsed);
    updateSkyAndWall(sky, state, shotMood);
  }

  plane.root.position.set(state.pos.x, state.pos.y, state.pos.z);
  plane.root.rotation.order = 'YXZ';
  plane.root.rotation.set(state.pitch, state.yaw, state.roll);
  updateExhaustAndVortices(fx, state, dt);
  if (inH) fx.trailL.visible = fx.trailR.visible = false;
  updateCameraRig(cam, plane.root, state, state.mode, dt);

  if (state.mode === 'playing') {
    renderFlightHud(els, state, rings, bands);
    renderCockpitFrame(els.cockpitFrame, state);
    renderWorldTags(els.worldTags, state, rings, cam, tmpV);
  } else { els.cockpitFrame.classList.add('hidden'); els.worldTags.innerHTML = ''; }
  renderer.render(scene, cam);
  requestAnimationFrame(tick);
}

window.__ridgewind = {
  getState: () => ({
    mode: state.mode, cameraMode: state.cameraMode, speedKt: Math.round(state.speedKt), altFt: state.altFt, vsFpm: state.vsFpm,
    yaw: +state.yaw.toFixed(3), roll: +state.roll.toFixed(3), pitch: +state.pitch.toFixed(3), flaps: state.flaps, gearDown: state.gearDown,
    throttle: +state.throttle.toFixed(2), score: state.score, ringsCleared: state.ringsCleared, fuelTotal: state.fuelTotal, airframePct: state.airframePct,
  }),
};
requestAnimationFrame(tick);
