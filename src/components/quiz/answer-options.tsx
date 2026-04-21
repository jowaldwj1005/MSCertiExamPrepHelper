'use client';

import type { QuestionOption } from '@/types/question';
import { cn } from '@/lib/utils';
import { CheckCircle2, XCircle } from 'lucide-react';

interface AnswerOptionsProps {
  options: QuestionOption[];
  selectedIds: string[];
  isMultiple: boolean;
  isRevealed: boolean;
  onSelect: (optionId: string) => void;
}

export function AnswerOptions({
  options,
  selectedIds,
  isMultiple,
  isRevealed,
  onSelect,
}: AnswerOptionsProps) {
  return (
    <div className="space-y-2">
      {isMultiple && (
        <p className="text-xs text-muted-foreground">Select all that apply</p>
      )}
      {options.map((option) => {
        const isSelected = selectedIds.includes(option.id);
        const isCorrect = option.isCorrect;

        let borderClass = 'border-border hover:border-primary/50';
        if (isRevealed) {
          if (isCorrect) borderClass = 'border-green-500 bg-green-50 dark:bg-green-950/30';
          else if (isSelected && !isCorrect) borderClass = 'border-red-500 bg-red-50 dark:bg-red-950/30';
        } else if (isSelected) {
          borderClass = 'border-primary bg-primary/5';
        }

        return (
          <button
            key={option.id}
            onClick={() => !isRevealed && onSelect(option.id)}
            disabled={isRevealed}
            className={cn(
              'flex w-full items-start gap-3 rounded-lg border p-4 text-left transition-colors',
              borderClass,
              !isRevealed && 'cursor-pointer'
            )}
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-medium">
              {option.id}
            </span>
            <span className="flex-1 text-sm">{option.text}</span>
            {isRevealed && isCorrect && (
              <CheckCircle2 className="h-5 w-5 shrink-0 text-green-500" />
            )}
            {isRevealed && isSelected && !isCorrect && (
              <XCircle className="h-5 w-5 shrink-0 text-red-500" />
            )}
          </button>
        );
      })}
    </div>
  );
}
