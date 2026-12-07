// Sector definition and tuning constants for Starward Drift.
// Every survey site in the Vael Reach, with its yield and story.
export const SECTOR_RADIUS = 230;
export const FUEL_MAX = 100;
export const THRUST_DRAIN_PER_SECOND = 2.1;
export const BOOST_DRAIN_PER_SECOND = 5.4;
export const SCAN_RANGE = 30;
export const SHIP_NAME = 'Kestrel';

export const SITES = [
  { id: 'vesper', name: 'Vesper Ring', kind: 'gas-giant', x: 64, z: -86, size: 13, color: 0xc9a06a, accent: 0xf2d492, cores: 12, fuelCache: 0, upgrade: false, scanSeconds: 3.2, flavor: 'Ammonia choirs sing in the ring shadow; the survey lattice drinks them in.' },
  { id: 'thalassa', name: 'Thalassa Deep', kind: 'ocean', x: -96, z: -44, size: 10, color: 0x2e7fc2, accent: 0x9fe8ff, cores: 10, fuelCache: 25, upgrade: false, scanSeconds: 3.0, flavor: 'A world-ocean with a sun-glint like a held breath — and a sealed fuel bladder beneath the swell.' },
  { id: 'cindervault', name: 'Cindervault', kind: 'lava', x: 112, z: 34, size: 10, color: 0x3a2320, accent: 0xff7a2e, cores: 14, fuelCache: 0, upgrade: false, scanSeconds: 3.4, flavor: 'Magma seams spell something almost like writing. The cores here are dense and hot.' },
  { id: 'glimmerfall', name: 'Glimmerfall', kind: 'ice', x: -58, z: 92, size: 10, color: 0xbfe6f2, accent: 0x6fd8ff, cores: 11, fuelCache: 0, upgrade: false, scanSeconds: 3.0, flavor: 'Cracks of pale light run through the ice — frozen lightning, still faintly singing.' },
  { id: 'choir', name: 'Shattered Choir', kind: 'crystal', x: 24, z: 138, size: 9, color: 0x9a7fe0, accent: 0xd6c2ff, cores: 13, fuelCache: 20, upgrade: false, scanSeconds: 3.2, flavor: 'Crystal shards orbit in chord clusters, chiming against the hull. A cache floats among them.' },
  { id: 'relay', name: 'Hollow Relay', kind: 'derelict', x: -128, z: 64, size: 9, color: 0x8a94a0, accent: 0xffc857, cores: 9, fuelCache: 0, upgrade: true, scanSeconds: 3.0, flavor: 'A dead station, lights still blinking. Its engine-tuning core is intact — and now yours.' },
  { id: 'maw', name: 'Umbral Maw', kind: 'anomaly', x: 152, z: -112, size: 11, color: 0x12081f, accent: 0xb46bff, cores: 20, fuelCache: 0, upgrade: false, scanSeconds: 5.5, flavor: 'A dark anomaly wearing a crown of bent light. The richest data in the Reach — if you linger.' },
];

export const UPGRADE_DRAIN_FACTOR = 0.55;
export const LOW_FUEL_THRESHOLD = 25;

