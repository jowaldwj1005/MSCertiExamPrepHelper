'use client';

import { useEffect, useState, useCallback } from 'react';
import { formatTime, getTimerColor } from '@/lib/utils/timer';

interface ExamTimerProps {
  totalSeconds: number;
  isRunning: boolean;
  onTimeUp: () => void;
  onTick?: (remaining: number) => void;
}

export function ExamTimer({ totalSeconds, isRunning, onTimeUp, onTick }: ExamTimerProps) {
  const [remaining, setRemaining] = useState(totalSeconds);

  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(() => {
      setRemaining((prev) => {
        const next = prev - 1;
        onTick?.(next);
        if (next <= 0) {
          clearInterval(interval);
          onTimeUp();
          return 0;
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isRunning, onTimeUp, onTick]);

  const reset = useCallback(() => setRemaining(totalSeconds), [totalSeconds]);

  return (
    <div className={`font-mono text-lg font-bold ${getTimerColor(remaining, totalSeconds)}`}>
      {formatTime(remaining)}
    </div>
  );
}
