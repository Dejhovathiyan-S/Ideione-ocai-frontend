const SOUND_KEY = 'ocai_sound_enabled';

let audioCtx: AudioContext | null = null;
let enabledState = false;
const listeners = new Set<(enabled: boolean) => void>();

try {
  enabledState = localStorage.getItem(SOUND_KEY) === 'true';
} catch {
  enabledState = false;
}

const getContext = (): AudioContext | null => {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (Ctx) {
      audioCtx = new Ctx();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    void audioCtx.resume();
  }
  return audioCtx;
};

export const isSoundEnabled = (): boolean => enabledState;

export const setSoundEnabled = (next: boolean): void => {
  enabledState = next;
  try {
    localStorage.setItem(SOUND_KEY, String(next));
  } catch {
    // ignore storage failures
  }
  if (next) {
    getContext();
    playHoverTick();
  }
  listeners.forEach((fn) => fn(next));
};

export const subscribeSound = (cb: (enabled: boolean) => void): (() => void) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};

export const playHoverTick = (): void => {
  if (!enabledState) return;
  const ctx = getContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1420, now);
    osc.frequency.exponentialRampToValueAtTime(980, now + 0.035);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.016, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.05);
  } catch {
    // ignore WebAudio autoplay errors
  }
};

export const playSuccessChime = (): void => {
  if (!enabledState) return;
  const ctx = getContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    // Warm Champagne Major-9th Arpeggio (C5, E5, G5, D6)
    const freqs = [523.25, 659.25, 783.99, 1174.66];
    freqs.forEach((freq, idx) => {
      const start = now + idx * 0.07;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.035, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.95);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 1.0);
    });
  } catch {
    // ignore WebAudio autoplay errors
  }
};
