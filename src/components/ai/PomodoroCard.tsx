import { Pause, Play, RotateCcw, Timer } from 'lucide-react';
import { usePomodoro, type PomoMode } from '../../hooks/usePomodoro';

interface PomodoroCardProps {
  subject: string;
}

const RADIUS = 66;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function PomodoroCard({ subject }: PomodoroCardProps) {
  const {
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
  } = usePomodoro();

  const dashOffset = CIRCUMFERENCE * (1 - progress);

  return (
    <div className="card">
      <div className="pomo-head">
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 14, fontWeight: 600 }}>
          <Timer size={16} color="var(--accent)" />
          Таймер Pomodoro
        </span>
        <select
          className="select"
          value={mode}
          onChange={(e) => setMode(e.target.value as PomoMode)}
          style={{ width: 'auto', padding: '5px 9px', fontSize: 12 }}
          aria-label="Режим таймера"
        >
          <option value="25">25 / 5</option>
          <option value="50">50 / 10</option>
        </select>
      </div>

      <div className="theme-segment" style={{ marginBottom: 4 }}>
        <button
          type="button"
          className={`theme-seg-btn ${phase === 'focus' ? 'active' : ''}`}
          onClick={() => switchPhase('focus')}
        >
          Фокус
        </button>
        <button
          type="button"
          className={`theme-seg-btn ${phase === 'break' ? 'active' : ''}`}
          onClick={() => switchPhase('break')}
        >
          Перерыв
        </button>
      </div>

      <div className="pomo-ring-wrap">
        <svg className="pomo-svg" width="156" height="156" viewBox="0 0 156 156" aria-hidden="true">
          <circle className="pomo-track" cx="78" cy="78" r={RADIUS} />
          <circle
            className="pomo-progress"
            cx="78"
            cy="78"
            r={RADIUS}
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={dashOffset}
          />
        </svg>
        <div className="pomo-center">
          <span className="pomo-clock">{formatted}</span>
          <span className="pomo-phase">{phase === 'focus' ? 'Концентрация' : 'Отдых'}</span>
        </div>
      </div>

      <div className="pomo-subject">
        Предмет: <strong style={{ color: 'var(--text-soft)' }}>{subject}</strong>
        {completedSessions > 0 && (
          <span className="mono" style={{ display: 'block', marginTop: 2, color: 'var(--accent)' }}>
            Завершено сессий: {completedSessions}
          </span>
        )}
      </div>

      <div className="pomo-controls">
        <button type="button" className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={toggle}>
          {isRunning ? <Pause size={15} /> : <Play size={15} />}
          {isRunning ? 'Пауза' : 'Старт'}
        </button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={reset} aria-label="Сбросить таймер">
          <RotateCcw size={15} />
        </button>
      </div>
    </div>
  );
}
