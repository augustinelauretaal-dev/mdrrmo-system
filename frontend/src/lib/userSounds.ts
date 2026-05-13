let _ctx: AudioContext | null = null;

function ctx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!_ctx) {
    try {
      const AC = window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      _ctx = new AC();
    } catch { return null; }
  }
  return _ctx;
}

function resume(c: AudioContext): Promise<void> {
  return c.state === 'suspended' ? c.resume() : Promise.resolve();
}

/** Wangwang siren — two-tone alternating, used for announcements & broadcasts */
export function playBroadcastSound() {
  const c = ctx();
  if (!c) return;
  resume(c).then(() => {
    const now = c.currentTime;
    const duration = 2.4;
    const tones = [880, 660];
    const stepLen = 0.15;
    const steps = Math.floor(duration / stepLen);

    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.connect(gain);
    gain.connect(c.destination);

    osc.type = 'sine';
    gain.gain.setValueAtTime(0.35, now);
    gain.gain.linearRampToValueAtTime(0, now + duration);

    for (let i = 0; i < steps; i++) {
      osc.frequency.setValueAtTime(tones[i % 2], now + i * stepLen);
    }

    osc.start(now);
    osc.stop(now + duration);
  });
}

/** Pop sound — short soft thud, used for rescue_assigned / rescue_cancelled */
export function playPopSound() {
  const c = ctx();
  if (!c) return;
  resume(c).then(() => {
    const now = c.currentTime;

    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.connect(gain);
    gain.connect(c.destination);

    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(60, now + 0.12);

    gain.gain.setValueAtTime(0.5, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    osc.start(now);
    osc.stop(now + 0.2);
  });
}

/** Unlock audio context on first user interaction (call once on mount) */
export function unlockUserAudio() {
  const c = ctx();
  if (c?.state === 'suspended') c.resume();
}
