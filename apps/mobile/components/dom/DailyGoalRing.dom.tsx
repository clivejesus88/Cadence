'use dom';

import './daily-goal-ring.css';

export type DailyGoalRingDomProps = {
  minutes: number;
  goal: number;
  onLogMinutes: (amount: number) => Promise<void>;
  dom?: import('expo/dom').DOMProps;
};

export default function DailyGoalRingDom({
  minutes,
  goal,
  onLogMinutes,
}: DailyGoalRingDomProps) {
  const safeGoal = Math.max(1, goal);
  const progress = Math.min(1, minutes / safeGoal);
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - progress);
  const done = minutes >= safeGoal;

  return (
    <section className="goal-card" aria-label="Daily focus goal">
      <div className="ring" role="progressbar" aria-valuemin={0} aria-valuemax={safeGoal} aria-valuenow={minutes}>
        <svg width="120" height="120" viewBox="0 0 120 120" aria-hidden="true">
          <circle cx="60" cy="60" r={radius} fill="none" stroke="rgba(255,255,255,.1)" strokeWidth="9" />
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke={done ? '#fbbf24' : '#fb923c'}
            strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
          />
        </svg>
        <div className="ring-label">
          <strong>{minutes}</strong>
          <span>of {safeGoal}m</span>
        </div>
      </div>

      <button
        type="button"
        className="log-button"
        onClick={() => void onLogMinutes(5)}
        disabled={done}
      >
        {done ? 'Goal complete' : '+5 focus minutes'}
      </button>
    </section>
  );
}
