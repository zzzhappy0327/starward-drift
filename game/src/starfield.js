// Layered starfield and nebula backdrop, built from a fixed seed
// so arranged screenshot scenes are stable between visits.
import * as THREE from 'three';

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function glowTexture(inner, outer) {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size; canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  grad.addColorStop(0, inner);
  grad.addColorStop(1, outer);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

export function createStarfield(scene, seed = 1337) {
  const rand = mulberry32(seed);
  const group = new THREE.Group();
  const layers = [
    { count: 900, radius: 900, size: 1.6, color: 0xffffff, opacity: 0.85 },
    { count: 500, radius: 700, size: 2.6, color: 0xbcd8ff, opacity: 0.7 },
    { count: 160, radius: 560, size: 4.2, color: 0xffe3b3, opacity: 0.8 },
  ];
  for (const layer of layers) {
    const positions = new Float32Array(layer.count * 3);
    for (let i = 0; i < layer.count; i++) {
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      const r = layer.radius * (0.55 + rand() * 0.45);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi) * 0.6;
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({ color: layer.color, size: layer.size, sizeAttenuation: false, transparent: true, opacity: layer.opacity, depthWrite: false });
    group.add(new THREE.Points(geo, mat));
  }
  const nebulaTex = glowTexture('rgba(255,255,255,0.85)', 'rgba(255,255,255,0)');
  const nebulae = [
    { color: 0x5b2ea6, x: -260, y: 60, z: -420, s: 620 },
    { color: 0x0e6e6e, x: 320, y: -40, z: -380, s: 540 },
    { color: 0xb06a1e, x: 60, y: 120, z: -520, s: 460 },
    { color: 0x27348f, x: -420, y: -90, z: -260, s: 500 },
  ];
  const sprites = [];
  for (const n of nebulae) {
    const mat = new THREE.SpriteMaterial({ map: nebulaTex, color: n.color, transparent: true, opacity: 0.34, blending: THREE.AdditiveBlending, depthWrite: false });
    const sprite = new THREE.Sprite(mat);
    sprite.position.set(n.x, n.y, n.z);
    sprite.scale.setScalar(n.s);
    group.add(sprite);
    sprites.push(sprite);
  }
  scene.add(group);
  scene.fog = new THREE.FogExp2(0x05070f, 0.0011);
  return {
    group,
    update(elapsed) {
      group.rotation.y = elapsed * 0.004;
      sprites.forEach((s, i) => { s.material.opacity = 0.3 + Math.sin(elapsed * 0.11 + i * 1.7) * 0.05; });
    },
  };
}

export { glowTexture };

