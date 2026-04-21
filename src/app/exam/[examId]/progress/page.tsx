'use client';

import { use, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getExamConfig } from '@/lib/exams/registry';
import { computeCurrentProgress } from '@/lib/storage/progress-store';
import { getSessionsByExam } from '@/lib/storage/session-store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { ProgressSnapshot } from '@/types/progress';
import type { Session } from '@/types/session';

export default function ProgressPage({ params }: { params: Promise<{ examId: string }> }) {
  const { examId } = use(params);
  const router = useRouter();
  const exam = getExamConfig(examId);

  const [progress, setProgress] = useState<ProgressSnapshot | null>(null);
  const [sessions, setSessions] = useState<Session[]>([]);

  useEffect(() => {
    if (!exam) return;
    setProgress(computeCurrentProgress(examId));
    setSessions(getSessionsByExam(examId));
  }, [examId, exam]);

  if (!exam) {
    return <p>Exam not found. <Button variant="link" onClick={() => router.push('/hub')}>Go to Hub</Button></p>;
  }

  if (!progress) {
    return (
      <div className="max-w-2xl space-y-6">
        <h1 className="text-2xl font-bold">Progress: {exam.name}</h1>
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            No data yet. Complete some quizzes or simulations to see your progress.
          </CardContent>
        </Card>
      </div>
    );
  }

  const weakAreas = [...progress.skillAccuracies]
    .filter((sa) => sa.totalQuestions > 0)
    .sort((a, b) => a.accuracy - b.accuracy);

  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="text-2xl font-bold">Progress: {exam.name}</h1>

      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-4 text-center">
            <p className="text-3xl font-bold">{Math.round(progress.overallAccuracy * 100)}%</p>
            <p className="text-sm text-muted-foreground">Overall Accuracy</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 text-center">
            <p className="text-3xl font-bold">{progress.totalQuestionsAnswered}</p>
            <p className="text-sm text-muted-foreground">Questions Answered</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 text-center">
            <p className="text-3xl font-bold">{progress.simulationsCompleted}</p>
            <p className="text-sm text-muted-foreground">Simulations</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Skill Area Accuracy</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {exam.skillAreas.map((sa) => {
            const data = progress.skillAccuracies.find((s) => s.skillAreaId === sa.id);
            const pct = data ? Math.round(data.accuracy * 100) : 0;
            const total = data?.totalQuestions ?? 0;
            return (
              <div key={sa.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{sa.name}</span>
                  <span className={pct >= 70 ? 'text-green-600' : pct > 0 ? 'text-red-600' : 'text-muted-foreground'}>
                    {total > 0 ? `${pct}% (${total} Qs)` : 'No data'}
                  </span>
                </div>
                <Progress value={pct} className="h-2" />
              </div>
            );
          })}
        </CardContent>
      </Card>

      {weakAreas.length > 0 && weakAreas[0].accuracy < 0.7 && (
        <Card>
          <CardHeader><CardTitle>Weak Spots</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {weakAreas.filter((a) => a.accuracy < 0.7).map((area) => {
              const sa = exam.skillAreas.find((s) => s.id === area.skillAreaId);
              return (
                <div key={area.skillAreaId} className="flex items-center justify-between text-sm">
                  <span>{sa?.name ?? area.skillAreaId}</span>
                  <Badge variant="destructive">{Math.round(area.accuracy * 100)}%</Badge>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader><CardTitle>Recent Sessions</CardTitle></CardHeader>
        <CardContent>
          {sessions.length === 0 ? (
            <p className="text-sm text-muted-foreground">No sessions yet.</p>
          ) : (
            <div className="space-y-2">
              {sessions.slice(-10).reverse().map((s) => (
                <div key={s.id} className="flex items-center justify-between text-sm border-b pb-2 last:border-0">
                  <div>
                    <Badge variant="outline" className="mr-2">{s.mode}</Badge>
                    <span className="text-muted-foreground">
                      {new Date(s.startedAt).toLocaleDateString()}
                    </span>
                  </div>
                  <span>
                    {s.status === 'completed' && s.mode === 'simulation'
                      ? `Score: ${(s as { scaledScore?: number }).scaledScore ?? '—'}`
                      : `${s.answers.filter((a) => a.isCorrect).length}/${s.answers.length} correct`}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
