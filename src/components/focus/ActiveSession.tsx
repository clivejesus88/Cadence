
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { PauseIcon, PlayIcon, SquareIcon, ShieldCheckIcon, LockIcon, Volume2Icon, VolumeXIcon } from 'lucide-react';
import { CircularTimer } from '../CircularTimer';
import { TickRing } from './TickRing';
import { SoundPalette, Equalizer } from './SoundPalette';
import { Modal, ModalHeader } from '../ui/Modal';
import { focusStations } from '../../data/focusStations';
import { formatCountdown } from '../../utils/time';
import { FeatureKey } from '../../utils/premium';
import { Task } from '../../types/task';
import { PlaybackLevel } from '../../types/sound';

interface ActiveSessionProps {
  sessionType: 'focus' | 'break';
  elapsedSeconds: number;
  targetSeconds: number;
  isPaused: boolean;
  onTogglePause: () => void;
  onEnd: () => void;
  strictMode: boolean;
  soundId: string;
  playbackLevel: PlaybackLevel;
  soundStatusText: string | null;
  soundPlaying: boolean;
  onChangeSound: (id: string) => void;
  onChangePlaybackLevel: (level: PlaybackLevel) => void;
  onToggleSound: () => void;
  onUpgrade?: (feature: FeatureKey) => void;
  hasPremiumAccess: boolean;
  blockingEnabled: boolean;
  activeTask?: Task;
}

export function ActiveSession({
  sessionType,
  elapsedSeconds,
  targetSeconds,
  isPaused,
  onTogglePause,
  onEnd,
  strictMode,
  soundId,
  playbackLevel,
  soundStatusText,
  soundPlaying,
  onChangeSound,
  onChangePlaybackLevel,
  onToggleSound,
  onUpgrade,
  hasPremiumAccess,
  blockingEnabled,
  activeTask
}: ActiveSessionProps) {
  const [showSounds, setShowSounds] = useState(false);
  const isOvertime = sessionType === 'focus' && elapsedSeconds >= targetSeconds;
  const endLocked = strictMode && sessionType === 'focus' && !isOvertime;
  const displaySeconds = isOvertime ? elapsedSeconds - targetSeconds : Math.max(0, targetSeconds - elapsedSeconds);
  const progress = targetSeconds > 0 ? Math.min(1, elapsedSeconds / targetSeconds) : 0;
  const sound = focusStations.find((s) => s.id === soundId) ?? focusStations[0];
  const SoundIcon = sound.icon;
  const isBreathing = sessionType === 'focus' && !isPaused;

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-8rem)] w-full max-w-lg flex-col items-center px-5 pt-10 pb-6 lg:px-8">
      <p className="text-neutral-400 text-sm uppercase tracking-wide font-medium">
        {sessionType === 'focus' ? 'Focusing' : 'Break'}
      </p>
      {activeTask && sessionType === 'focus' &&
      <p className="text-white text-sm mt-1 truncate max-w-[220px]">{activeTask.title}</p>
      }

      <div className="mt-8 relative">
        <div className={`absolute inset-6 rounded-full bg-ember-500/10 blur-2xl ${isOvertime ? 'bg-ember-500/20' : ''}`} />
        <motion.div
          className="relative"
          style={{ width: 240, height: 240 }}
          animate={isBreathing ? { scale: [1, 1.015, 1] } : { scale: 1 }}
          transition={isBreathing ? { duration: 4, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.3, ease: 'easeOut' }}>
          
          <TickRing size={240} radius={95} progress={progress} tickCount={40} />
          <CircularTimer progress={progress} size={240} strokeWidth={12}>
            <div className="text-center">
              <p className="font-numeric text-5xl font-semibold text-white tabular-nums">
                {isOvertime && <span className="text-ember-400">+</span>}
                {formatCountdown(displaySeconds)}
              </p>
              {isPaused ?
              <p className="text-xs text-ember-400 mt-1 font-medium">Paused</p> :
              isOvertime ?
              <p className="text-xs text-ember-400 mt-1 font-medium">Bonus focus time</p> :
              null}
            </div>
          </CircularTimer>
        </motion.div>
      </div>

      <div className="flex items-center gap-4 mt-10">
        <button
          onClick={endLocked ? undefined : onEnd}
          aria-label={endLocked ? 'End session locked until the timer finishes' : 'End session'}
          disabled={endLocked}
          className={`glass w-12 h-12 rounded-full flex items-center justify-center transition-all active:scale-95 ${
            endLocked ? 'text-neutral-600 cursor-not-allowed' : 'text-neutral-300 hover:text-white'
          }`}>
          {endLocked ? <LockIcon className="w-4 h-4" /> : <SquareIcon className="w-4 h-4" />}
        </button>
        <button
          onClick={onTogglePause}
          aria-label={isPaused ? 'Resume' : 'Pause'}
          className="w-16 h-16 rounded-full bg-gradient-to-br from-ember-400 to-ember-600 flex items-center justify-center text-ink-950 overflow-hidden transition-transform active:scale-95">
          
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={isPaused ? 'play' : 'pause'}
              initial={{ opacity: 0, scale: 0.6, rotate: -45 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, scale: 0.6, rotate: 45 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="flex items-center justify-center">
              
              {isPaused ? <PlayIcon className="w-6 h-6" /> : <PauseIcon className="w-6 h-6" />}
            </motion.span>
          </AnimatePresence>
        </button>
        <div className="w-12 h-12" />
      </div>

      {endLocked &&
      <p className="mt-3 text-xs text-neutral-500">Strict mode is on — this session runs until it&apos;s done.</p>
      }

      {sessionType === 'focus' &&
      <div className="mt-10 w-full space-y-2.5">
          <div className="glass flex items-center gap-2 rounded-2xl p-2 pl-3">
            <button
              type="button"
              onClick={() => setShowSounds(true)}
              className="flex min-w-0 flex-1 items-center gap-3 text-left transition-opacity active:opacity-70">
              
              <span
                className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl"
                style={{ background: `${sound.accent}22` }}>
                <SoundIcon className="w-4 h-4" style={{ color: sound.accent }} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm text-white">{sound.name}</span>
                <span className="block text-[11px] text-neutral-500">
                  {soundStatusText ?? (soundPlaying ? `${sound.provider} · tap to change` : 'Muted · tap to play')}
                </span>
              </span>
              {soundPlaying &&
              <span style={{ color: sound.accent }}>
                  <Equalizer active />
                </span>
              }
            </button>
            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundPlaying ? 'Stop sound' : 'Play sound'}
              className="glass-inset hit-slop flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full text-neutral-300 transition-colors hover:text-white active:scale-90">
              
              {soundPlaying ? <Volume2Icon className="h-4 w-4" /> : <VolumeXIcon className="h-4 w-4" />}
            </button>
          </div>
          {blockingEnabled &&
            <div className="glass flex items-center gap-3 rounded-2xl px-4 py-3">
              <ShieldCheckIcon className="w-4 h-4 text-ember-400 flex-shrink-0" />
              <p className="text-sm text-white flex-1">Staying off distractions</p>
              <span className="text-xs text-neutral-400">Active</span>
            </div>
        }
        </div>
      }

      <Modal open={showSounds} onClose={() => setShowSounds(false)} variant="sheet">
          <ModalHeader
          eyebrow="Session audio"
          title="Radio stations"
          onClose={() => setShowSounds(false)} />

          <div className="modal-divider my-4 h-px" />

          <SoundPalette
          soundId={soundId}
          onChangeSound={onChangeSound}
          playbackLevel={playbackLevel}
          onChangePlaybackLevel={onChangePlaybackLevel}
          onUpgrade={(feature) => {
            setShowSounds(false);
            onUpgrade?.(feature);
          }}
          hasPremiumAccess={hasPremiumAccess}
          hideHeader />

          <button
          type="button"
          onClick={() => {
            onToggleSound();
            setShowSounds(false);
          }}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-[15px] font-semibold glass-inset text-neutral-200 transition-all hover:text-white active:scale-[0.98]">
          
            {soundPlaying ? <VolumeXIcon className="h-4 w-4" /> : <Volume2Icon className="h-4 w-4" />}
            {soundPlaying ? 'Stop sound' : 'Play sound'}
          </button>
        </Modal>
    </div>);

}
