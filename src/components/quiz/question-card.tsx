'use client';

import type { Question } from '@/types/question';
import { Badge } from '@/components/ui/badge';

interface QuestionCardProps {
  question: Question;
  index: number;
  total: number;
}

export function QuestionCard({ question, index, total }: QuestionCardProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">
          Question {index + 1} of {total}
        </span>
        <div className="flex gap-2">
          <Badge variant="outline">{question.difficulty}</Badge>
          <Badge variant="secondary">{question.type}</Badge>
        </div>
      </div>

      {question.scenario && (
        <div className="rounded-lg border bg-muted/50 p-4 text-sm leading-relaxed">
          {question.scenario}
        </div>
      )}

      <p className="text-base font-medium leading-relaxed">{question.stem}</p>
    </div>
  );
}
