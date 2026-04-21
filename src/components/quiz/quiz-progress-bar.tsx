'use client';

import { Progress } from '@/components/ui/progress';

interface QuizProgressBarProps {
  current: number;
  total: number;
  correctCount: number;
}

export function QuizProgressBar({ current, total, correctCount }: QuizProgressBarProps) {
  const progress = total > 0 ? ((current + 1) / total) * 100 : 0;

  return (
    <div className="space-y-2">
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>
          {current + 1} / {total} questions
        </span>
        <span>
          {correctCount} correct
        </span>
      </div>
      <Progress value={progress} className="h-2" />
    </div>
  );
}
