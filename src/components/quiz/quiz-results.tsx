'use client';

import type { Question, UserAnswer } from '@/types/question';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, XCircle, RotateCcw, Home } from 'lucide-react';
import Link from 'next/link';

interface QuizResultsProps {
  questions: Question[];
  answers: UserAnswer[];
  examId: string;
  onRetry: () => void;
}

export function QuizResults({ questions, answers, examId, onRetry }: QuizResultsProps) {
  const correct = answers.filter((a) => a.isCorrect).length;
  const total = questions.length;
  const percentage = total > 0 ? Math.round((correct / total) * 100) : 0;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Quiz Results</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center space-y-2">
            <p className="text-5xl font-bold">{percentage}%</p>
            <p className="text-muted-foreground">
              {correct} of {total} correct
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-3">
        <h3 className="font-semibold">Question Summary</h3>
        {questions.map((q, i) => {
          const answer = answers[i];
          return (
            <div
              key={q.id}
              className="flex items-start gap-3 rounded-lg border p-3 text-sm"
            >
              {answer?.isCorrect ? (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-green-500 mt-0.5" />
              ) : (
                <XCircle className="h-5 w-5 shrink-0 text-red-500 mt-0.5" />
              )}
              <div className="flex-1 min-w-0">
                <p className="truncate">{q.stem}</p>
                <Badge variant="outline" className="mt-1 text-xs">
                  {q.difficulty}
                </Badge>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex gap-3">
        <Button onClick={onRetry}>
          <RotateCcw className="mr-2 h-4 w-4" />
          New Quiz
        </Button>
        <Link href={`/exam/${examId}`}>
          <Button variant="outline">
            <Home className="mr-2 h-4 w-4" />
            Exam Dashboard
          </Button>
        </Link>
      </div>
    </div>
  );
}
