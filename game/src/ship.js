// The survey ship Kestrel, built from primitives, with
// thrust-and-drift flight on the sector plane.
import * as THREE from 'three';
import { glowTexture } from './starfield.js';

export function createShip(scene) {
  const group = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: 0xd8dee8, roughness: 0.35, metalness: 0.7 });
  const accentMat = new THREE.MeshStandardMaterial({ color: 0x2e7fc2, roughness: 0.4, metalness: 0.5 });
  const hull = new THREE.Mesh(new THREE.ConeGeometry(0.85, 3.6, 8), hullMat);
  hull.rotation.x = -Math.PI / 2;
  group.add(hull);
  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.5, 2.6), accentMat);
  spine.position.z = 0.5; group.add(spine);
  const cockpit = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 10), new THREE.MeshBasicMaterial({ color: 0x9fe8ff }));
  cockpit.position.set(0, 0.32, -0.7); cockpit.scale.z = 1.4; group.add(cockpit);
  for (const side of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.1, 1.1), accentMat);
    wing.position.set(side * 1.25, -0.05, 1.0); wing.rotation.y = side * -0.35; group.add(wing);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffc857 }));
    tip.position.set(side * 2.25, 0, 1.35); group.add(tip);
  }
  const engineMat = new THREE.MeshBasicMaterial({ color: 0x66d9ff, transparent: true, opacity: 0.85 });
  const engine = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.55, 0.9, 12), engineMat);
  engine.rotation.x = Math.PI / 2; engine.position.z = 2.0; group.add(engine);
  const trail = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture('rgba(255,255,255,0.9)', 'rgba(255,255,255,0)'), color: 0x4fc3ff, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false }));
  trail.position.z = 3.1; trail.scale.set(1.6, 3.4, 1); group.add(trail);
  const light = new THREE.PointLight(0x66d9ff, 14, 22);
  light.position.z = 2.2; group.add(light);
  scene.add(group);

  const ship = {
    group,
    velocity: new THREE.Vector3(),
    heading: 0,
    thrusting: false,
    boosting: false,
    reset(x = 0, z = 40, heading = 0) {
      group.position.set(x, 0, z);
      ship.velocity.set(0, 0, 0);
      ship.heading = heading;
    },
    update(dt, control) {
      const turn = control.turnAxis || 0;
      if (control.desiredHeading !== null && control.desiredHeading !== undefined && !turn) {
        let diff = control.desiredHeading - ship.heading;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        ship.heading += THREE.MathUtils.clamp(diff, -2.4 * dt, 2.4 * dt);
      } else if (turn) {
        ship.heading += turn * 1.9 * dt;
      }
      ship.thrusting = !!control.thrust;
      ship.boosting = !!control.boost;
      if (ship.thrusting) {
        const accel = ship.boosting ? 34 : 17;
        ship.velocity.x += -Math.sin(ship.heading) * accel * dt;
        ship.velocity.z += -Math.cos(ship.heading) * accel * dt;
      }
      ship.velocity.multiplyScalar(Math.pow(0.55, dt));
      const speed = ship.velocity.length();
      const maxSpeed = ship.boosting ? 46 : 30;
      if (speed > maxSpeed) ship.velocity.multiplyScalar(maxSpeed / speed);
      group.position.addScaledVector(ship.velocity, dt);
      group.position.y = Math.sin(performance.now() * 0.0012) * 0.35;
      group.rotation.set(0, ship.heading, THREE.MathUtils.clamp(-turn * 0.4 - (control.bank || 0), -0.55, 0.55));
      const flare = ship.thrusting ? (ship.boosting ? 1.9 : 1.25) : 0.55;
      engine.scale.setScalar(flare);
      engineMat.opacity = ship.thrusting ? 0.95 : 0.5;
      trail.material.opacity = ship.thrusting ? 0.75 : 0.18;
      trail.scale.set(1.6 * flare, 3.4 * flare, 1);
      light.intensity = ship.thrusting ? 26 : 10;
      return speed;
    },
  };
  ship.reset();
  return ship;
}

