'use client';

import type { Question } from '@/types/question';
import { CitationLink } from '@/components/shared/citation-link';

interface ExplanationPanelProps {
  question: Question;
  isCorrect: boolean;
}

export function ExplanationPanel({ question, isCorrect }: ExplanationPanelProps) {
  return (
    <div
      className={cn(
        'rounded-lg border p-4 space-y-3',
        isCorrect
          ? 'border-green-200 bg-green-50 dark:border-green-900 dark:bg-green-950/20'
          : 'border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950/20'
      )}
    >
      <p className={cn('text-sm font-semibold', isCorrect ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400')}>
        {isCorrect ? 'Correct!' : 'Incorrect'}
      </p>
      <p className="text-sm leading-relaxed whitespace-pre-line">{question.explanation}</p>
      {question.citations.length > 0 && (
        <div className="space-y-1 pt-2 border-t">
          <p className="text-xs font-medium text-muted-foreground">Sources:</p>
          <div className="flex flex-wrap gap-2">
            {question.citations.map((c, i) => (
              <CitationLink key={i} citation={c} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function cn(...classes: (string | false | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}
