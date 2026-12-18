// Tiny synthesized sound: no audio files, everything is WebAudio oscillators.
let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.08, delay = 0, slide = 0) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export const sfx = {
  play() { tone(520, 0.16, 'triangle', 0.09); tone(780, 0.2, 'sine', 0.06, 0.05); },
  draw() { tone(880, 0.08, 'sine', 0.04); },
  attack() { tone(220, 0.22, 'sawtooth', 0.07, 0, -140); tone(110, 0.3, 'triangle', 0.09, 0.03); },
  hurt() { tone(160, 0.25, 'square', 0.05, 0, -60); },
  spell() { tone(660, 0.3, 'sine', 0.07, 0, 440); tone(990, 0.35, 'sine', 0.05, 0.08, 220); },
  heal() { tone(523, 0.3, 'sine', 0.06); tone(659, 0.3, 'sine', 0.06, 0.1); tone(784, 0.4, 'sine', 0.06, 0.2); },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.45, 'triangle', 0.09, i * 0.14)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.5, 'triangle', 0.08, i * 0.16)); },
  click() { tone(700, 0.06, 'sine', 0.04); },
  toggleMute() { muted = !muted; return muted; },
  get muted() { return muted; },
};
