// Tiny WebAudio cues: scan answers with a ping, a discovery lands with a
// two-note chime, the slingshot rises. Sound starts on first input (browser
// autoplay rules) and never throws when audio is unavailable.
export function createAudio() {
  let ctx = null;
  function ensure() {
    try {
      if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume();
    } catch {
      ctx = null;
    }
    return ctx;
  }
  function tone(freq, dur, type = 'sine', gain = 0.08, when = 0) {
    const ac = ensure();
    if (!ac) return;
    try {
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      g.gain.setValueAtTime(gain, ac.currentTime + when);
      g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + when + dur);
      osc.connect(g).connect(ac.destination);
      osc.start(ac.currentTime + when);
      osc.stop(ac.currentTime + when + dur);
    } catch {
      // Audio is decoration; silence is fine.
    }
  }
  return {
    scan() { tone(880, 0.18, 'sine', 0.07); tone(1320, 0.22, 'sine', 0.05, 0.08); },
    collect() { tone(660, 0.14, 'triangle', 0.09); tone(990, 0.2, 'triangle', 0.09, 0.1); },
    sling() { tone(440, 0.25, 'sawtooth', 0.04); tone(880, 0.3, 'sawtooth', 0.03, 0.12); },
    hurt() { tone(160, 0.25, 'square', 0.07); },
    win() { tone(523, 0.2, 'triangle', 0.09); tone(659, 0.2, 'triangle', 0.09, 0.14); tone(784, 0.34, 'triangle', 0.1, 0.28); },
    lose() { tone(392, 0.25, 'triangle', 0.08); tone(262, 0.4, 'triangle', 0.08, 0.18); },
  };
}
