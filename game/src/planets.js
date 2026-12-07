// The seven survey sites as distinct three-dimensional bodies,
// each with a halo, a slow rotation and a sweeping scan ring.
import * as THREE from 'three';
import { SITES } from './config.js';
import { glowTexture } from './starfield.js';

function makeHalo(accent, size) {
  const mat = new THREE.SpriteMaterial({ map: glowTexture('rgba(255,255,255,0.9)', 'rgba(255,255,255,0)'), color: accent, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.setScalar(size * 4.6);
  return sprite;
}

// Surface fissures, not wrapped yarn: each crack is a short, open
// random walk across the sphere — a thin bright core seated half in
// the surface, wrapped in a much fainter, only slightly wider glow
// tube — and walks throw off shorter, thinner branches at uneven
// intervals, so the network reads as crust split by glowing seams.
// The walk is driven by a seeded RNG, so every load (and every
// screenshot) shows the same crack system.
function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randomUnitVector(rng) {
  const u = rng() * 2 - 1;
  const phi = rng() * Math.PI * 2;
  const r = Math.sqrt(Math.max(0, 1 - u * u));
  return new THREE.Vector3(r * Math.cos(phi), u, r * Math.sin(phi));
}

function tangentAt(point, rng) {
  const ref = Math.abs(point.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
  const d = new THREE.Vector3().crossVectors(point, ref).normalize();
  if (rng() < 0.5) d.negate();
  return d;
}

// One fissure path: step the point along its tangent in small,
// jittered increments; collect sphere-surface points and any
// branches spawned along the way (returned as extra paths).
function walkFissure(rng, radius, steps, stepAngle, jitter) {
  const paths = [];
  const start = randomUnitVector(rng);
  let point = start.clone();
  let dir = tangentAt(point, rng);
  const points = [point.clone().multiplyScalar(radius)];
  for (let s = 0; s < steps; s++) {
    const cos = Math.cos(stepAngle), sin = Math.sin(stepAngle);
    point = point.clone().multiplyScalar(cos).addScaledVector(dir, sin).normalize();
    // Jitter the heading inside the tangent plane, unevenly.
    const side = new THREE.Vector3().crossVectors(point, dir).normalize();
    dir = dir.addScaledVector(side, (rng() * 2 - 1) * jitter).normalize();
    dir = dir.addScaledVector(point, -dir.dot(point)).normalize();
    points.push(point.clone().multiplyScalar(radius));
    // Occasional branch: shorter, heading off at a sharp angle.
    if (s > 2 && rng() < 0.16) {
      const branch = [point.clone().multiplyScalar(radius)];
      let bPoint = point.clone();
      const bSide = new THREE.Vector3().crossVectors(bPoint, dir).normalize();
      let bDir = dir.clone().multiplyScalar(rng() < 0.5 ? 0.35 : -0.35).addScaledVector(bSide, 0.94).normalize();
      bDir = bDir.addScaledVector(bPoint, -bDir.dot(bPoint)).normalize();
      const bSteps = 3 + Math.floor(rng() * 5);
      for (let b = 0; b < bSteps; b++) {
        bPoint = bPoint.clone().multiplyScalar(Math.cos(stepAngle)).addScaledVector(bDir, Math.sin(stepAngle)).normalize();
        const bJitterSide = new THREE.Vector3().crossVectors(bPoint, bDir).normalize();
        bDir = bDir.addScaledVector(bJitterSide, (rng() * 2 - 1) * jitter * 1.4).normalize();
        bDir = bDir.addScaledVector(bPoint, -bDir.dot(bPoint)).normalize();
        branch.push(bPoint.clone().multiplyScalar(radius));
      }
      if (branch.length > 2) paths.push(branch);
    }
  }
  paths.unshift(points);
  return paths;
}

function crackNetwork(coreColor, glowColor, count, radius, thickness, glowOpacity, seed) {
  const group = new THREE.Group();
  const rng = mulberry32(seed);
  const coreMat = new THREE.MeshBasicMaterial({ color: coreColor });
  const glowMat = new THREE.MeshBasicMaterial({ color: glowColor, transparent: true, opacity: glowOpacity, blending: THREE.AdditiveBlending, depthWrite: false });
  for (let i = 0; i < count; i++) {
    const steps = 12 + Math.floor(rng() * 13);
    const paths = walkFissure(rng, radius, steps, 0.085 + rng() * 0.05, 0.55);
    paths.forEach((points, pathIndex) => {
      if (points.length < 3) return;
      const width = pathIndex === 0 ? thickness : thickness * 0.62;
      const curve = new THREE.CatmullRomCurve3(points, false);
      const segments = Math.max(8, (points.length - 1) * 3);
      group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, segments, width * 1.7, 5, false), glowMat));
      group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, segments, width, 5, false), coreMat));
    });
  }
  return group;
}

// Procedurally painted gas-giant surface: soft horizontal bands in
// warm tan, cream and rust, blended row by row with a gentle wavy
// turbulence and faint horizontal streaks, so a single sphere reads
// unmistakably as a banded gas giant.
function gasGiantTexture() {
  const w = 512, h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d');
  const stops = [
    [0.00, '#a06a3c'], [0.10, '#d9b77c'], [0.20, '#f0dcab'], [0.30, '#c08a4e'],
    [0.40, '#e8d3a3'], [0.48, '#b4622f'], [0.56, '#eedcae'], [0.65, '#c9a06a'],
    [0.74, '#96502c'], [0.83, '#e2c184'], [0.92, '#cfa96e'], [1.00, '#9c6236'],
  ];
  const rgb = (hex) => [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
  const colorAt = (v) => {
    for (let i = 1; i < stops.length; i++) {
      if (v <= stops[i][0]) {
        const [p0, c0] = stops[i - 1];
        const [p1, c1] = stops[i];
        const f = (v - p0) / Math.max(1e-5, p1 - p0);
        const a = rgb(c0), b = rgb(c1);
        return `rgb(${Math.round(a[0] + (b[0] - a[0]) * f)},${Math.round(a[1] + (b[1] - a[1]) * f)},${Math.round(a[2] + (b[2] - a[2]) * f)})`;
      }
    }
    return stops[stops.length - 1][1];
  };
  for (let y = 0; y < h; y++) {
    const v = y / (h - 1);
    ctx.fillStyle = colorAt(v);
    ctx.fillRect(0, y, w, 1);
    // Wavy turbulence: short translucent strokes that drift each
    // row's band edge sideways, breaking the stripes into weather.
    ctx.globalAlpha = 0.10;
    ctx.fillStyle = colorAt(Math.min(1, Math.max(0, v + 0.045)));
    const drift = Math.sin(v * 44) * 26 + Math.sin(v * 13 + 1.3) * 40;
    ctx.fillRect(((drift % w) + w) % w - w / 4, y, w / 2, 1);
    ctx.globalAlpha = 1;
  }
  // Faint long streaks, like high cloud lanes.
  for (let i = 0; i < 46; i++) {
    const y = ((i * 53) % h) + Math.sin(i * 2.1) * 4;
    ctx.globalAlpha = 0.05 + (i % 3) * 0.02;
    ctx.fillStyle = i % 2 ? '#fff6dd' : '#8a4f26';
    ctx.fillRect(0, y, w, 1 + (i % 3));
  }
  ctx.globalAlpha = 1;
  // One soft rust storm oval, low in the southern hemisphere.
  const storm = ctx.createRadialGradient(w * 0.68, h * 0.66, 2, w * 0.68, h * 0.66, 34);
  storm.addColorStop(0, 'rgba(196,96,44,0.55)');
  storm.addColorStop(0.7, 'rgba(176,84,38,0.28)');
  storm.addColorStop(1, 'rgba(176,84,38,0)');
  ctx.fillStyle = storm;
  ctx.save();
  ctx.translate(w * 0.68, h * 0.66);
  ctx.scale(1, 0.45);
  ctx.translate(-w * 0.68, -h * 0.66);
  ctx.fillRect(w * 0.68 - 40, h * 0.66 - 40, 80, 80);
  ctx.restore();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

function buildBody(site) {
  const group = new THREE.Group();
  const s = site.size;
  const mat = new THREE.MeshStandardMaterial({ color: site.color, roughness: 0.75, metalness: 0.08 });
  if (site.kind === 'gas-giant') {
    // One true sphere with a painted banded surface — the old stack
    // of flattened spheres read as pancakes, not as a planet.
    const globe = new THREE.Mesh(
      new THREE.SphereGeometry(s, 56, 36),
      new THREE.MeshStandardMaterial({ map: gasGiantTexture(), roughness: 0.82, metalness: 0.02 }),
    );
    group.add(globe);
    // A thin, elegant ring, slightly tilted, hugging the globe
    // rather than spanning far past it, plus one faint outer strand.
    const ringTilt = Math.PI / 2 - 0.30;
    const ring = new THREE.Mesh(new THREE.RingGeometry(s * 1.38, s * 1.74, 96), new THREE.MeshBasicMaterial({ color: 0xf6e3b0, transparent: true, opacity: 0.5, side: THREE.DoubleSide }));
    ring.rotation.x = ringTilt; ring.rotation.y = 0.12; group.add(ring);
    const ring2 = new THREE.Mesh(new THREE.RingGeometry(s * 1.86, s * 1.94, 96), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.18, side: THREE.DoubleSide }));
    ring2.rotation.x = ringTilt; ring2.rotation.y = 0.12; group.add(ring2);
  } else if (site.kind === 'ocean') {
    const sea = new THREE.Mesh(new THREE.SphereGeometry(s, 40, 28), new THREE.MeshPhongMaterial({ color: site.color, shininess: 90, specular: 0xcfefff }));
    group.add(sea);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(s * 0.99, 24, 12, 0, Math.PI * 2, 0, 0.7), new THREE.MeshStandardMaterial({ color: 0xeaf7ff, roughness: 0.4 }));
    group.add(cap);
  } else if (site.kind === 'lava') {
    // Dark crust split by glowing fissures: a deep red-brown shell
    // with only a faint internal warmth, cut by many thin, branching
    // orange seams, plus a point light and a tight orange halo, so
    // the world reads as a lava world at a glance.
    const crust = new THREE.Mesh(
      new THREE.SphereGeometry(s, 40, 28),
      new THREE.MeshStandardMaterial({ color: 0x522a1a, roughness: 0.95, emissive: 0x2a0d05, emissiveIntensity: 0.7 }),
    );
    group.add(crust);
    group.add(crackNetwork(0xff9e3d, 0xff5a1a, 15, s * 1.008, s * 0.016, 0.17, 20261203));
    const glow = new THREE.PointLight(site.accent, 140, s * 8); group.add(glow);
    const halo = makeHalo(0xff6a26, s * 0.62);
    halo.material.opacity = 0.55;
    group.add(halo);
  } else if (site.kind === 'ice') {
    // Pale blue-grey body lifted by a cool emissive tint, with many
    // fine, irregular cyan-white fissures. The specular is kept low
    // and broad so the sun makes a soft sheen, not a blown-out
    // white glare patch.
    const iceBall = new THREE.Mesh(
      new THREE.SphereGeometry(s, 40, 28),
      new THREE.MeshPhongMaterial({ color: 0xd9eef7, shininess: 22, specular: 0x4d7d94, emissive: 0x2c4653 }),
    );
    group.add(iceBall);
    group.add(crackNetwork(0xf2fdff, 0x6fd8ff, 19, s * 1.008, s * 0.012, 0.15, 20261204));
  } else if (site.kind === 'crystal') {
    for (let i = 0; i < 14; i++) {
      const shard = new THREE.Mesh(new THREE.OctahedronGeometry(s * (0.22 + (i % 5) * 0.09)), new THREE.MeshPhongMaterial({ color: i % 3 ? site.color : site.accent, shininess: 80, transparent: true, opacity: 0.92 }));
      const a = (i / 14) * Math.PI * 2;
      shard.position.set(Math.cos(a) * s * 0.75, Math.sin(i * 2.3) * s * 0.5, Math.sin(a) * s * 0.75);
      shard.rotation.set(i * 0.7, i * 1.1, i * 0.4);
      group.add(shard);
    }
  } else if (site.kind === 'derelict') {
    const hullMat = new THREE.MeshStandardMaterial({ color: site.color, roughness: 0.55, metalness: 0.65 });
    const core = new THREE.Mesh(new THREE.CylinderGeometry(s * 0.32, s * 0.32, s * 1.9, 12), hullMat);
    core.rotation.z = Math.PI / 2; group.add(core);
    const dock = new THREE.Mesh(new THREE.BoxGeometry(s * 0.9, s * 0.7, s * 0.9), hullMat); group.add(dock);
    const spar = new THREE.Mesh(new THREE.BoxGeometry(s * 2.4, s * 0.12, s * 0.12), hullMat); spar.rotation.y = 0.6; group.add(spar);
    const dish = new THREE.Mesh(new THREE.CylinderGeometry(s * 0.55, s * 0.2, s * 0.25, 16), hullMat);
    dish.position.set(s * 0.5, s * 0.6, 0); group.add(dish);
    site.blinkers = [];
    for (let i = 0; i < 6; i++) {
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(s * 0.07, 8, 8), new THREE.MeshBasicMaterial({ color: site.accent }));
      bulb.position.set((i - 2.5) * s * 0.34, s * 0.42, s * 0.3);
      group.add(bulb); site.blinkers.push(bulb);
    }
  } else if (site.kind === 'anomaly') {
    const core = new THREE.Mesh(new THREE.SphereGeometry(s * 0.72, 32, 24), new THREE.MeshBasicMaterial({ color: 0x000000 }));
    group.add(core);
    const disc = new THREE.Mesh(new THREE.RingGeometry(s * 0.85, s * 1.9, 64), new THREE.MeshBasicMaterial({ color: site.accent, transparent: true, opacity: 0.7, side: THREE.DoubleSide }));
    disc.rotation.x = Math.PI / 2.7; group.add(disc); site.disc = disc;
    const disc2 = new THREE.Mesh(new THREE.RingGeometry(s * 1.95, s * 2.2, 64), new THREE.MeshBasicMaterial({ color: 0xffd9a0, transparent: true, opacity: 0.35, side: THREE.DoubleSide }));
    disc2.rotation.x = Math.PI / 2.7; group.add(disc2);
  }
  return group;
}

export function buildSites(scene) {
  const runtime = [];
  for (const site of SITES) {
    const group = new THREE.Group();
    group.position.set(site.x, 0, site.z);
    const body = buildBody(site);
    group.add(body);
    group.add(makeHalo(site.accent, site.size));
    // Scan effect: a thin partial arc band that hugs the surface
    // (barely wider than the body itself) and sweeps over it as the
    // scan progresses — deliberately unlike any decorative ring,
    // which is a full, wide, tilted ellipse around the whole planet.
    const scanRing = new THREE.Mesh(new THREE.RingGeometry(site.size * 1.04, site.size * 1.14, 48, 1, 0, Math.PI * 1.35), new THREE.MeshBasicMaterial({ color: site.accent, transparent: true, opacity: 0, side: THREE.DoubleSide }));
    scanRing.rotation.x = -Math.PI / 2;
    scanRing.position.y = 0;
    group.add(scanRing);
    scene.add(group);
    runtime.push({ config: site, group, body, scanRing, scanned: false });
  }
  return runtime;
}

export function updateSites(runtime, elapsed, dt, scanningId, scanProgress) {
  for (const entry of runtime) {
    entry.body.rotation.y += dt * 0.12;
    if (entry.config.disc) entry.config.disc.rotation.z += dt * 0.6;
    if (entry.config.blinkers) entry.config.blinkers.forEach((b, i) => { b.visible = Math.sin(elapsed * 2.4 + i * 1.3) > -0.2; });
    const active = entry.config.id === scanningId;
    entry.scanRing.material.opacity = active ? 0.9 : (entry.scanned ? 0.18 : 0);
    if (active) {
      // Sweep the band from the lower hemisphere to the upper one
      // as the scan advances, shrinking it to the body's cross
      // section at that height so it stays glued to the surface,
      // while the arc itself keeps rotating around the body.
      const yNorm = (scanProgress - 0.5) * 1.25;
      entry.scanRing.position.y = yNorm * entry.config.size;
      const crossSection = Math.sqrt(Math.max(0.3, 1 - yNorm * yNorm));
      entry.scanRing.scale.set(crossSection, crossSection, 1);
      entry.scanRing.rotation.z = elapsed * 1.4;
    }
  }
}

