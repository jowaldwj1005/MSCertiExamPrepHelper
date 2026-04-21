'use client';

import { cn } from '@/lib/utils';
import { Flag } from 'lucide-react';

interface QuestionNavigatorProps {
  total: number;
  currentIndex: number;
  answeredIndices: Set<number>;
  flaggedIndices: Set<number>;
  onNavigate: (index: number) => void;
}

export function QuestionNavigator({
  total,
  currentIndex,
  answeredIndices,
  flaggedIndices,
  onNavigate,
}: QuestionNavigatorProps) {
  return (
    <div className="space-y-2">
      <p className="text-xs font-medium text-muted-foreground">Questions</p>
      <div className="grid grid-cols-5 gap-1.5">
        {Array.from({ length: total }, (_, i) => {
          const isAnswered = answeredIndices.has(i);
          const isFlagged = flaggedIndices.has(i);
          const isCurrent = i === currentIndex;

          return (
            <button
              key={i}
              onClick={() => onNavigate(i)}
              className={cn(
                'relative flex h-8 w-8 items-center justify-center rounded text-xs font-medium transition-colors',
                isCurrent && 'ring-2 ring-primary',
                isAnswered
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              )}
            >
              {i + 1}
              {isFlagged && (
                <Flag className="absolute -top-1 -right-1 h-3 w-3 text-amber-500 fill-amber-500" />
              )}
            </button>
          );
        })}
      </div>
      <div className="flex gap-3 text-xs text-muted-foreground pt-1">
        <span className="flex items-center gap-1">
          <span className="h-3 w-3 rounded bg-primary" /> Answered
        </span>
        <span className="flex items-center gap-1">
          <Flag className="h-3 w-3 text-amber-500 fill-amber-500" /> Flagged
        </span>
      </div>
    </div>
  );
}
