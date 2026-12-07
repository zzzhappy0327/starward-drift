// Tiny WebAudio synth: scan sweeps, discovery chimes and
// low-fuel blips, composed in code. No audio files.
export function createAudio() {
  let ctx = null;
  const ensure = () => {
    if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  };
  const tone = (freqA, freqB, seconds, type = 'sine', gainPeak = 0.08, delay = 0) => {
    const ac = ensure(); if (!ac) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    const start = ac.currentTime + delay;
    osc.type = type;
    osc.frequency.setValueAtTime(freqA, start);
    osc.frequency.exponentialRampToValueAtTime(Math.max(freqB, 1), start + seconds);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(gainPeak, start + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    osc.connect(gain).connect(ac.destination);
    osc.start(start); osc.stop(start + seconds + 0.05);
  };
  return {
    ensure,
    scanSweep() { tone(320, 1180, 0.5, 'sine', 0.05); },
    discoveryChime() { tone(660, 660, 0.35, 'sine', 0.07); tone(880, 880, 0.45, 'sine', 0.07, 0.12); tone(1320, 1320, 0.6, 'sine', 0.06, 0.24); },
    lowFuelBlip() { tone(220, 180, 0.22, 'square', 0.045); },
    upgradeChime() { tone(520, 1040, 0.5, 'triangle', 0.08); },
    thrustHum() { tone(72, 58, 0.28, 'sawtooth', 0.018); },
  };
}

