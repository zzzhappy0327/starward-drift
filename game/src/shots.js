// Deterministic screenshot scenes, selected with ?shot=1..4.
// Each scene pre-sets fuel, finds, ship pose and overlays so a
// screenshot catches an arranged moment of the mission.
export function parseShotMode(search) {
  const value = new URLSearchParams(search).get('shot');
  const n = Number(value);
  return [1, 2, 3, 4].includes(n) ? n : 0;
}

export const SHOT_SCENES = {
  1: {
    fuel: 68, scannedIds: ['thalassa', 'glimmerfall'], logIds: ['thalassa', 'glimmerfall'],
    ship: { x: 18, z: -18, heading: -0.6 }, thrust: true, mapOpen: false,
    scanningId: null, scanProgress: 0, win: false, cameraBack: 26,
  },
  2: {
    fuel: 54, scannedIds: ['thalassa', 'glimmerfall', 'vesper', 'relay'], logIds: ['relay', 'vesper'],
    ship: { x: -20, z: 20, heading: -0.5 }, thrust: false, mapOpen: true,
    scanningId: null, scanProgress: 0, win: false, cameraBack: 30,
  },
  3: {
    fuel: 41, scannedIds: ['thalassa', 'glimmerfall', 'vesper'], logIds: ['vesper', 'glimmerfall', 'thalassa'],
    ship: { x: 88, z: 18, heading: -2.16 }, thrust: false, mapOpen: false,
    scanningId: 'cindervault', scanProgress: 0.55, win: false, cameraBack: 24,
  },
  4: {
    fuel: 23, scannedIds: ['vesper', 'thalassa', 'cindervault', 'glimmerfall', 'choir', 'relay', 'maw'], logIds: ['maw', 'choir', 'relay', 'cindervault', 'glimmerfall', 'thalassa', 'vesper'],
    ship: { x: -30, z: 58, heading: 2.45 }, thrust: false, mapOpen: false,
    scanningId: null, scanProgress: 0, win: true, cameraBack: 30,
    // The staged log below starts at 150s and adds 47s per entry, so
    // its newest entry lands at 150 + 6 * 47 = 432s (T+07:12). The
    // win overlay must tell the same story: mission time 7m 12s.
    elapsed: 432,
  },
};

export function coresForScanned(sites, scannedIds) {
  return sites.filter((s) => scannedIds.includes(s.id)).reduce((sum, s) => sum + s.cores, 0);
}

