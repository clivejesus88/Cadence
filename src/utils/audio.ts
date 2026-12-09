import { focusStations } from '../data/focusStations';
import { PlaybackLevel } from '../types/sound';

export type PlaybackStatus = 'connecting' | 'reconnecting' | 'playing' | 'fallback' | 'error';

type SoundBuilder = (
  ctx: AudioContext,
  out: GainNode,
  level: PlaybackLevel
) => () => void;

interface ActiveGraph {
  id: string;
  stop: () => void;
  setLevel: (level: PlaybackLevel) => void;
}

let sharedCtx: AudioContext | null = null;
let active: ActiveGraph | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!sharedCtx) sharedCtx = new Ctor();
  return sharedCtx;
}

function noiseBuffer(ctx: AudioContext, brown = false): AudioBuffer {
  const seconds = 4;
  const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < data.length; i++) {
    const white = Math.random() * 2 - 1;
    last = brown ? (last + 0.02 * white) / 1.02 : white;
    data[i] = brown ? last * 3.5 : white;
  }
  return buffer;
}

function startNoise(ctx: AudioContext, out: GainNode, kind: 'brown' | 'rain'): () => void {
  const source = ctx.createBufferSource();
  source.buffer = noiseBuffer(ctx, kind === 'brown');
  source.loop = true;
  let node: AudioNode = source;
  const filters: BiquadFilterNode[] = [];

  if (kind === 'brown') {
    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 650;
    source.connect(lowpass);
    node = lowpass;
    filters.push(lowpass);
  } else {
    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 1800;
    source.connect(lowpass);
    node = lowpass;
    filters.push(lowpass);
  }

  const gain = ctx.createGain();
  gain.gain.value = kind === 'brown' ? 0.13 : 0.075;
  node.connect(gain);
  gain.connect(out);
  source.start();

  return () => {
    source.stop();
    source.disconnect();
    filters.forEach((filter) => filter.disconnect());
    gain.disconnect();
  };
}

function midiFrequency(note: number): number {
  return 440 * Math.pow(2, (note - 69) / 12);
}

function playNote(
  ctx: AudioContext,
  out: GainNode,
  note: number,
  at: number,
  options: {
    peak?: number;
    attack?: number;
    duration?: number;
    wave?: OscillatorType;
    cutoff?: number;
  } = {}
): void {
  const oscillator = ctx.createOscillator();
  oscillator.type = options.wave ?? 'triangle';
  oscillator.frequency.value = midiFrequency(note);
  const envelope = ctx.createGain();
  const attack = options.attack ?? 0.015;
  const duration = options.duration ?? 0.7;
  envelope.gain.setValueAtTime(0.0001, at);
  envelope.gain.exponentialRampToValueAtTime(options.peak ?? 0.045, at + attack);
  envelope.gain.exponentialRampToValueAtTime(0.0001, at + duration);

  if (options.cutoff) {
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = options.cutoff;
    oscillator.connect(filter);
    filter.connect(envelope);
    oscillator.onended = () => {
      oscillator.disconnect();
      filter.disconnect();
      envelope.disconnect();
    };
  } else {
    oscillator.connect(envelope);
    oscillator.onended = () => {
      oscillator.disconnect();
      envelope.disconnect();
    };
  }
  envelope.connect(out);
  oscillator.start(at);
  oscillator.stop(at + duration + 0.05);
}

function scheduleLoop(
  ctx: AudioContext,
  stepMs: number,
  stepsPerBar: number,
  onStep: (step: number, bar: number, time: number) => void
): () => void {
  const lookahead = 0.1;
  let next = ctx.currentTime + 0.06;
  let step = 0;
  let bar = 0;
  const timer = window.setInterval(() => {
    while (next < ctx.currentTime + lookahead) {
      onStep(step, bar, next);
      step += 1;
      if (step === stepsPerBar) {
        step = 0;
        bar += 1;
      }
      next += stepMs / 1000;
    }
  }, 25);
  return () => window.clearInterval(timer);
}

function musicStation(
  ctx: AudioContext,
  out: GainNode,
  level: PlaybackLevel,
  style: 'study' | 'soft' | 'classical' | 'jazz'
): () => void {
  const stepsPerBar = 8;
  const stepMs = style === 'jazz' ? 260 : style === 'classical' ? 360 : 375;
  const activity = level === 'low' ? 0.35 : level === 'medium' ? 0.7 : 1;
  const classicalProgressions = [
    [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65]],
    [[62, 65, 69, 72], [59, 62, 65, 69], [55, 59, 62, 65], [57, 61, 64, 67]],
    [[60, 64, 67, 71], [65, 69, 72, 76], [62, 65, 69, 72], [55, 59, 62, 65]]
  ];
  const jazzProgressions = [
    [[48, 55, 59, 64, 67], [50, 57, 60, 64, 67], [43, 53, 59, 62, 69], [48, 55, 59, 64, 67]],
    [[53, 60, 64, 67, 71], [58, 64, 67, 71, 74], [48, 55, 59, 62, 67], [53, 60, 64, 67, 71]],
    [[45, 52, 55, 59, 62], [50, 57, 60, 64, 67], [43, 53, 59, 62, 69], [45, 52, 55, 59, 62]]
  ];
  const softProgressions = [
    [[48, 55, 60, 64], [45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 59]],
    [[50, 57, 62, 65], [46, 53, 58, 62], [43, 50, 55, 58], [45, 52, 57, 60]]
  ];
  const progressions = style === 'jazz'
    ? jazzProgressions
    : style === 'soft'
      ? softProgressions
      : classicalProgressions;
  let progressionIndex = Math.floor(Math.random() * progressions.length);
  const melodySteps = level === 'low' ? [0, 4] : level === 'medium' ? [0, 3, 6] : [0, 2, 4, 6];
  const stopLoop = scheduleLoop(ctx, stepMs, stepsPerBar, (step, bar, time) => {
    if (step === 0 && bar > 0 && bar % 4 === 0 && progressions.length > 1) {
      progressionIndex = (progressionIndex + 1 + Math.floor(Math.random() * (progressions.length - 1))) % progressions.length;
    }
    const progression = progressions[progressionIndex];
    const chord = progression[bar % progression.length];
    if (style === 'soft') {
      if (step === 0) {
        chord.forEach((note, i) => {
          playNote(ctx, out, note, time + i * 0.025, {
            peak: 0.025,
            attack: 0.8,
            duration: 5.2,
            wave: 'sine'
          });
        });
      }
      return;
    }

    if (style === 'study') {
      if (step === 0 || step === 4) {
        playNote(ctx, out, chord[0] - 12, time, {
          peak: 0.055,
          duration: 0.32,
          wave: 'sine'
        });
      }
      if (step === 0) {
        chord.slice(1, 4).forEach((note, i) => {
          playNote(ctx, out, note, time + i * 0.018, {
            peak: 0.026,
            duration: 1.1,
            wave: 'triangle',
            cutoff: 2200
          });
        });
      }
      if ((step === 2 || step === 6) && Math.random() < activity) {
        playNote(ctx, out, chord[2] + 12, time, {
          peak: 0.025,
          duration: 0.42,
          cutoff: 2600
        });
      }
      return;
    }

    if (style === 'jazz') {
      if (step % 2 === 0) {
        const bassNote = chord[0] + (step === 4 ? 5 : 0);
        playNote(ctx, out, bassNote - 12, time, {
          peak: 0.04,
          duration: 0.38,
          wave: 'sine'
        });
      }
      if (step === 1 || step === 5) {
        chord.slice(1, 4).forEach((note, i) => {
          playNote(ctx, out, note, time + i * 0.012, {
            peak: 0.028,
            duration: 0.62,
            cutoff: 2200
          });
        });
      }
      if (melodySteps.includes(step) && Math.random() < activity) {
        const tone = chord[1 + Math.floor(Math.random() * (chord.length - 1))] + 12;
        playNote(ctx, out, tone, time, {
          peak: 0.022,
          duration: 0.5,
          cutoff: 2800
        });
      }
      return;
    }

    if (step === 0) {
      playNote(ctx, out, chord[0] - 12, time, {
        peak: 0.03,
        duration: 1.4,
        wave: 'sine'
      });
    }
    if (step % 2 === 0) {
      playNote(ctx, out, chord[(step / 2) % chord.length] + 12, time, {
        peak: 0.035,
        duration: 0.9,
        cutoff: 2400
      });
    }
    if (melodySteps.includes(step) && Math.random() < activity) {
      const tone = chord[1 + Math.floor(Math.random() * (chord.length - 1))] + 12;
      playNote(ctx, out, tone, time, {
        peak: 0.023,
        duration: 0.7,
        cutoff: 2600
      });
    }
  });
  return stopLoop;
}

const fallbackBuilders: Record<string, SoundBuilder> = {
  'deep-focus': (ctx, out) => startNoise(ctx, out, 'brown'),
  'study-flow': (ctx, out, intensity) => musicStation(ctx, out, intensity, 'study'),
  'nature-quiet': (ctx, out) => startNoise(ctx, out, 'rain'),
  'soft-instrumental': (ctx, out, intensity) => musicStation(ctx, out, intensity, 'soft'),
  classical: (ctx, out, intensity) => musicStation(ctx, out, intensity, 'classical'),
  jazz: (ctx, out, intensity) => musicStation(ctx, out, intensity, 'jazz')
};

const levelGain: Record<PlaybackLevel, number> = {
  low: 0.28,
  medium: 0.55,
  high: 0.8
};

export function startSound(
  id: string,
  level: PlaybackLevel = 'medium',
  onStatus: (status: PlaybackStatus) => void = () => undefined
): boolean {
  stopSound();
  const station = focusStations.find((item) => item.id === id);
  if (!station) {
    onStatus('error');
    return false;
  }

  const ctx = getContext();
  const audio = new Audio();
  audio.preload = 'none';
  audio.volume = levelGain[level];
  let stopped = false;
  let fallbackStarted = false;
  let streamPlaying = false;
  let streamIndex = 0;
  let attemptId = 0;
  let connectionTimer = 0;
  let reconnectTimer = 0;
  let fallbackOut: GainNode | null = null;
  let fallbackStop: (() => void) | null = null;

  const isOnline = () => typeof navigator === 'undefined' || navigator.onLine;

  const clearConnectionTimer = () => {
    if (connectionTimer) {
      window.clearTimeout(connectionTimer);
      connectionTimer = 0;
    }
  };

  const clearReconnectTimer = () => {
    if (reconnectTimer) {
      window.clearTimeout(reconnectTimer);
      reconnectTimer = 0;
    }
  };

  const stopRemoteStream = () => {
    attemptId += 1;
    streamPlaying = false;
    clearConnectionTimer();
    audio.onerror = null;
    audio.onplaying = null;
    audio.onwaiting = null;
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
  };

  const stopFallback = () => {
    fallbackStop?.();
    fallbackStop = null;
    fallbackOut?.disconnect();
    fallbackOut = null;
    fallbackStarted = false;
  };

  const scheduleReconnect = () => {
    if (stopped || !fallbackStarted || !isOnline()) return;
    clearReconnectTimer();
    reconnectTimer = window.setTimeout(() => {
      if (stopped || !fallbackStarted || !isOnline()) return;
      streamIndex = 0;
      onStatus('reconnecting');
      tryNextStream();
    }, 45000);
  };

  const startFallback = () => {
    if (stopped || fallbackStarted) return;
    fallbackStarted = true;
    stopRemoteStream();
    const builder = fallbackBuilders[station.fallbackSoundId];
    if (!ctx || !builder || ctx.state === 'closed') {
      onStatus('error');
      return;
    }
    const buildFallback = () => {
      if (stopped || !fallbackStarted || streamPlaying) return;
      fallbackOut = ctx.createGain();
      fallbackOut.gain.value = levelGain[level];
      fallbackOut.connect(ctx.destination);
      fallbackStop = builder(ctx, fallbackOut, level);
      onStatus('fallback');
    };
    if (ctx.state === 'suspended') {
      void ctx.resume().then(buildFallback).catch(() => {
        if (!stopped && fallbackStarted) onStatus('error');
      });
    } else {
      buildFallback();
    }
  };

  const tryNextStream = () => {
    if (stopped) return;
    if (!isOnline()) {
      startFallback();
      return;
    }
    clearConnectionTimer();
    if (streamIndex >= station.streamUrls.length) {
      startFallback();
      if (fallbackStarted) onStatus('fallback');
      scheduleReconnect();
      return;
    }

    const currentIndex = streamIndex++;
    const currentAttempt = ++attemptId;
    audio.src = station.streamUrls[currentIndex];
    audio.onerror = () => {
      if (!stopped && currentAttempt === attemptId) tryNextStream();
    };
    audio.onplaying = () => {
      if (stopped || currentAttempt !== attemptId) return;
      clearConnectionTimer();
      clearReconnectTimer();
      streamPlaying = true;
      if (fallbackStarted) stopFallback();
      onStatus('playing');
    };
    audio.onwaiting = () => {
      clearConnectionTimer();
      connectionTimer = window.setTimeout(() => {
        if (!stopped && currentAttempt === attemptId && audio.readyState < 3) {
          tryNextStream();
        }
      }, 12000);
    };
    audio.load();
    connectionTimer = window.setTimeout(() => {
      if (!stopped && currentAttempt === attemptId && audio.readyState < 3) {
        tryNextStream();
      }
    }, 12000);
    void audio.play().catch(() => {
      if (!stopped && currentAttempt === attemptId) tryNextStream();
    });
  };

  const handleOffline = () => {
    if (stopped) return;
    clearReconnectTimer();
    stopRemoteStream();
    startFallback();
  };

  const handleOnline = () => {
    if (stopped || !fallbackStarted) return;
    clearReconnectTimer();
    streamIndex = 0;
    onStatus('reconnecting');
    tryNextStream();
  };

  active = {
    id,
    stop: () => {
      stopped = true;
      clearReconnectTimer();
      stopRemoteStream();
      stopFallback();
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    },
    setLevel: (nextLevel) => {
      audio.volume = levelGain[nextLevel];
      if (fallbackOut && ctx) {
        fallbackOut.gain.setTargetAtTime(levelGain[nextLevel], ctx.currentTime, 0.12);
      }
    }
  };

  window.addEventListener('offline', handleOffline);
  window.addEventListener('online', handleOnline);
  if (isOnline()) {
    onStatus('connecting');
    tryNextStream();
  } else {
    startFallback();
  }
  return true;
}

export function setSoundLevel(level: PlaybackLevel): void {
  active?.setLevel(level);
}

export function stopSound(): void {
  if (active) {
    active.stop();
    active = null;
  }
}

export function isSoundActive(id: string): boolean {
  return active?.id === id;
}
