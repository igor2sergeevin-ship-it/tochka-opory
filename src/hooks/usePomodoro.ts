import { useCallback, useEffect, useRef, useState } from 'react';

export type PomoMode = '25' | '50';
export type PomoPhase = 'focus' | 'break';

const DURATIONS: Record<PomoMode, { focus: number; break: number }> = {
  '25': { focus: 25 * 60, break: 5 * 60 },
  '50': { focus: 50 * 60, break: 10 * 60 },
};

function playGentleChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.18);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.7);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.75);
  } catch {
    // Audio playback is optional
  }
}

export function usePomodoro() {
  const [mode, setModeState] = useState<PomoMode>('25');
  const [phase, setPhase] = useState<PomoPhase>('focus');
  const [secondsLeft, setSecondsLeft] = useState(DURATIONS['25'].focus);
  const [isRunning, setIsRunning] = useState(false);
  const [completedSessions, setCompletedSessions] = useState(0);
  const intervalRef = useRef<number | null>(null);

  const totalSeconds = DURATIONS[mode][phase];
  const progress = Math.min(1, Math.max(0, 1 - secondsLeft / totalSeconds));

  const stop = useCallback(() => {
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIsRunning(false);
  }, []);

  useEffect(() => {
    if (!isRunning) return;
    intervalRef.current = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;
        playGentleChime();
        setPhase((curPhase) => {
          const nextPhase: PomoPhase = curPhase === 'focus' ? 'break' : 'focus';
          if (curPhase === 'focus') {
            setCompletedSessions((c) => c + 1);
          }
          setSecondsLeft(DURATIONS[mode][nextPhase]);
          return nextPhase;
        });
        return 0;
      });
    }, 1000);

    return () => {
      if (intervalRef.current !== null) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isRunning, mode]);

  const toggle = () => setIsRunning((prev) => !prev);

  const reset = () => {
    stop();
    setPhase('focus');
    setSecondsLeft(DURATIONS[mode].focus);
  };

  const setMode = (nextMode: PomoMode) => {
    stop();
    setModeState(nextMode);
    setPhase('focus');
    setSecondsLeft(DURATIONS[nextMode].focus);
  };

  const switchPhase = (nextPhase: PomoPhase) => {
    stop();
    setPhase(nextPhase);
    setSecondsLeft(DURATIONS[mode][nextPhase]);
  };

  const formatted = `${String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:${String(
    secondsLeft % 60,
  ).padStart(2, '0')}`;

  return {
    mode,
    phase,
    isRunning,
    formatted,
    progress,
    completedSessions,
    toggle,
    reset,
    setMode,
    switchPhase,
  };
}
