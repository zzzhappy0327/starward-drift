// Starward Drift — boots the scene, owns mission state and
// runs the flight, scanning, win and lose loop.
import * as THREE from 'three';
import { FUEL_MAX, SCAN_RANGE, SITES } from './config.js';
import { createInput } from './input.js';
import { createStarfield } from './starfield.js';
import { buildSites, updateSites } from './planets.js';
import { createShip } from './ship.js';
import { grabHud, updateHud, showPrompt, showScanProgress } from './hud.js';
import { createLog } from './log.js';
import { createSectorMap } from './map.js';
import { createAudio } from './audio.js';
import { parseShotMode, SHOT_SCENES, coresForScanned } from './shots.js';
import { BOOST_DRAIN_PER_SECOND, LOW_FUEL_THRESHOLD, THRUST_DRAIN_PER_SECOND, UPGRADE_DRAIN_FACTOR } from './config.js';

const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x05070f);
const camera = new THREE.PerspectiveCamera(58, 1, 0.1, 2400);

scene.add(new THREE.AmbientLight(0x8899bb, 0.85));
const sun = new THREE.DirectionalLight(0xfff2d8, 2.4);
sun.position.set(120, 180, 60);
scene.add(sun);
const fill = new THREE.PointLight(0x4466ff, 300, 900);
fill.position.set(-160, 90, -120);
scene.add(fill);

const starfield = createStarfield(scene, 1337);
const siteRuntime = buildSites(scene);
const ship = createShip(scene);
const input = createInput();
const hud = grabHud();
const log = createLog(document.getElementById('log-list'));
const sectorMap = createSectorMap(document.getElementById('map-canvas'));
const audio = createAudio();
const shotMode = parseShotMode(window.location.search);

const startScreen = document.getElementById('start-screen');
const winScreen = document.getElementById('win-screen');
const loseScreen = document.getElementById('lose-screen');
const mapWrap = document.getElementById('map-wrap');

const state = {
  started: shotMode > 0, over: false, won: false,
  fuel: FUEL_MAX, cores: 0, scannedCount: 0, upgraded: false,
  elapsed: 0, scanningId: null, scanProgress: 0, mapOpen: false,
  lowFuelWarned: false, shotThrust: false, slow: shotMode > 0,
};

function siteById(id) { return SITES.find((s) => s.id === id); }
function runtimeById(id) { return siteRuntime.find((e) => e.config.id === id); }

function nearestUnscanned() {
  let best = null;
  for (const entry of siteRuntime) {
    if (entry.scanned) continue;
    const d = ship.group.position.distanceTo(entry.group.position);
    if (d <= SCAN_RANGE && (!best || d < best.distance)) best = { entry, distance: d };
  }
  return best;
}

function completeScan(entry) {
  const site = entry.config;
  entry.scanned = true;
  state.scannedCount += 1;
  state.cores += site.cores;
  let note = `${site.flavor} +${site.cores} data cores.`;
  if (site.fuelCache) { state.fuel = Math.min(FUEL_MAX, state.fuel + site.fuelCache); note += ` Fuel cache recovered: +${site.fuelCache} fuel.`; }
  if (site.upgrade) { state.upgraded = true; note += ' Engine tuning fitted: thrust now burns far less fuel.'; audio.upgradeChime(); }
  log.add(state.elapsed, site.name, note);
  audio.discoveryChime();
  state.scanningId = null; state.scanProgress = 0;
  if (state.scannedCount >= SITES.length) winMission();
}

function winMission() {
  state.won = true; state.over = true;
  document.getElementById('win-stats').textContent = `All seven sites charted. ${state.cores} data cores gathered, ${Math.ceil(state.fuel)} fuel left in the tank, mission time ${Math.floor(state.elapsed / 60)}m ${Math.floor(state.elapsed % 60)}s.`;
  winScreen.classList.remove('hidden');
}

function loseMission() {
  state.over = true;
  loseScreen.classList.remove('hidden');
}

function resetMission() {
  state.fuel = FUEL_MAX; state.cores = 0; state.scannedCount = 0;
  state.upgraded = false; state.elapsed = 0; state.over = false; state.won = false;
  state.scanningId = null; state.scanProgress = 0; state.lowFuelWarned = false; state.mapOpen = false;
  for (const entry of siteRuntime) entry.scanned = false;
  log.clear();
  ship.reset(0, 40, 0);
  winScreen.classList.add('hidden');
  loseScreen.classList.add('hidden');
  mapWrap.classList.remove('visible');
  log.add(0, 'Launch', 'The Kestrel leaves the dock. Seven sites wait in the Reach.');
}

function applyShotScene() {
  const shot = SHOT_SCENES[shotMode];
  if (!shot) return;
  startScreen.classList.add('hidden');
  for (const id of shot.scannedIds) { const e = runtimeById(id); if (e) e.scanned = true; }
  state.scannedCount = shot.scannedIds.length;
  state.cores = coresForScanned(SITES, shot.scannedIds);
  state.fuel = shot.fuel;
  state.upgraded = shot.scannedIds.includes('relay');
  ship.reset(shot.ship.x, shot.ship.z, shot.ship.heading);
  ship.velocity.set(-Math.sin(shot.ship.heading) * 7, 0, -Math.cos(shot.ship.heading) * 7);
  state.shotThrust = shot.thrust;
  state.scanningId = shot.scanningId;
  state.scanProgress = shot.scanProgress;
  state.mapOpen = shot.mapOpen;
  mapWrap.classList.toggle('visible', shot.mapOpen);
  const baseTime = 150;
  [...shot.logIds].reverse().forEach((id, i) => {
    const site = siteById(id);
    if (site) log.add(baseTime + i * 47, site.name, `${site.flavor} +${site.cores} data cores.`);
  });
  // A staged win scene carries its own mission clock (set to match
  // the latest log entry) so the overlay does not contradict the log.
  if (typeof shot.elapsed === 'number') state.elapsed = shot.elapsed;
  if (shot.win) winMission();
}

function pointerHeading() {
  const ndc = new THREE.Vector2((input.mouseX / window.innerWidth) * 2 - 1, -(input.mouseY / window.innerHeight) * 2 + 1);
  const ray = new THREE.Raycaster();
  ray.setFromCamera(ndc, camera);
  const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const hit = new THREE.Vector3();
  if (!ray.ray.intersectPlane(plane, hit)) return null;
  const dx = hit.x - ship.group.position.x;
  const dz = hit.z - ship.group.position.z;
  if (Math.hypot(dx, dz) < 4) return null;
  return Math.atan2(-dx, -dz);
}

let lastTime = performance.now();
let mapWasDown = false;
let humTimer = 0;

function frame(now) {
  requestAnimationFrame(frame);
  const rawDt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;
  const dt = state.slow ? rawDt * 0.22 : rawDt;
  const elapsed = now / 1000;

  const mapDown = input.isDown('KeyM');
  if (mapDown && !mapWasDown && state.started) {
    state.mapOpen = !state.mapOpen;
    mapWrap.classList.toggle('visible', state.mapOpen);
  }
  mapWasDown = mapDown;
  if (input.isDown('KeyR') && state.started) { resetMission(); state.started = true; startScreen.classList.add('hidden'); }

  let speed = 0;
  if (state.started && !state.over) {
    state.elapsed += dt;
    const thrust = (input.thrustHeld() || state.shotThrust) && state.fuel > 0;
    const boost = input.boostHeld() && thrust;
    speed = ship.update(dt, { thrust, boost, turnAxis: state.slow ? 0 : input.turnAxis(), desiredHeading: state.slow ? null : pointerHeading() });
    if (thrust) {
      const drain = (boost ? BOOST_DRAIN_PER_SECOND : THRUST_DRAIN_PER_SECOND) * (state.upgraded ? UPGRADE_DRAIN_FACTOR : 1);
      state.fuel = Math.max(0, state.fuel - drain * dt);
      humTimer += dt;
      if (humTimer > 0.3) { humTimer = 0; audio.thrustHum(); }
    }
    if (state.fuel <= LOW_FUEL_THRESHOLD && !state.lowFuelWarned && state.fuel > 0) {
      state.lowFuelWarned = true;
      log.add(state.elapsed, 'Low fuel', 'Tanks under a quarter. Chart a course to a cache, or make every burn count.');
      audio.lowFuelBlip();
    }
    const near = nearestUnscanned();
    if (near && input.scanHeld()) {
      if (state.scanningId !== near.entry.config.id) { state.scanningId = near.entry.config.id; state.scanProgress = 0; audio.scanSweep(); }
      state.scanProgress += dt / near.entry.config.scanSeconds;
      if (state.scanProgress >= 1) completeScan(near.entry);
    } else if (state.scanningId && !shotMode) {
      state.scanningId = null; state.scanProgress = 0;
    }
    if (shotMode && SHOT_SCENES[shotMode].scanningId) { state.scanningId = SHOT_SCENES[shotMode].scanningId; state.scanProgress = SHOT_SCENES[shotMode].scanProgress; }
    showPrompt(hud, shotMode ? '' : (near ? (input.scanHeld() ? '' : `Hold E to scan ${near.entry.config.name}`) : ''));
    showScanProgress(hud, state.scanningId ? state.scanProgress : null, state.scanningId ? siteById(state.scanningId).name : '');
    if (state.fuel <= 0 && speed < 0.6) loseMission();
  } else {
    ship.group.position.y = Math.sin(elapsed * 0.7) * 0.4;
    ship.group.rotation.y += dt * 0.05;
  }

  updateSites(siteRuntime, elapsed, dt, state.scanningId, state.scanProgress);
  starfield.update(elapsed);
  updateHud(hud, state);

  const back = shotMode ? SHOT_SCENES[shotMode].cameraBack : 24;
  const camTarget = new THREE.Vector3(
    ship.group.position.x + Math.sin(ship.heading) * back,
    13.5,
    ship.group.position.z + Math.cos(ship.heading) * back,
  );
  camera.position.lerp(camTarget, state.slow ? 1 : 0.06);
  camera.lookAt(ship.group.position.x, 0, ship.group.position.z);
  if (state.mapOpen) sectorMap.draw(siteRuntime, ship);

  renderer.setSize(window.innerWidth, window.innerHeight, false);
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.render(scene, camera);
}

function launch() {
  audio.ensure();
  if (!state.started) {
    state.started = true;
    startScreen.classList.add('hidden');
    log.add(0, 'Launch', 'The Kestrel leaves the dock. Seven sites wait in the Reach.');
  }
}
document.getElementById('launch-button').addEventListener('click', launch);
document.getElementById('win-restart').addEventListener('click', () => { resetMission(); state.started = true; });
document.getElementById('lose-restart').addEventListener('click', () => { resetMission(); state.started = true; });
window.addEventListener('pointerdown', () => audio.ensure(), { once: true });

if (shotMode) applyShotScene();
requestAnimationFrame(frame);

