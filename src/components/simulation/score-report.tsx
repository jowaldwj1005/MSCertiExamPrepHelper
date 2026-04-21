'use client';

import type { ExamConfig } from '@/types/exam';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, XCircle } from 'lucide-react';

interface ScoreReportProps {
  exam: ExamConfig;
  scaledScore: number;
  passed: boolean;
  perArea: Record<string, { correct: number; total: number; accuracy: number }>;
}

export function ScoreReport({ exam, scaledScore, passed, perArea }: ScoreReportProps) {
  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="pt-6">
          <div className="text-center space-y-3">
            <div className="flex items-center justify-center gap-3">
              {passed ? (
                <CheckCircle2 className="h-8 w-8 text-green-500" />
              ) : (
                <XCircle className="h-8 w-8 text-red-500" />
              )}
              <Badge variant={passed ? 'default' : 'destructive'} className="text-lg px-4 py-1">
                {passed ? 'PASS' : 'FAIL'}
              </Badge>
            </div>
            <p className="text-5xl font-bold">{scaledScore}</p>
            <p className="text-muted-foreground">
              Score (passing: {exam.passingScore}/{exam.maxScore})
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Skill Area Breakdown</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {exam.skillAreas.map((sa) => {
            const area = perArea[sa.id];
            if (!area) return null;
            const pct = Math.round(area.accuracy * 100);
            return (
              <div key={sa.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{sa.name}</span>
                  <span className={pct >= 70 ? 'text-green-600' : 'text-red-600'}>
                    {area.correct}/{area.total} ({pct}%)
                  </span>
                </div>
                <Progress value={pct} className="h-2" />
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
