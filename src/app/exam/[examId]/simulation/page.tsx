'use client';

import { useState, useCallback, use } from 'react';
import { useRouter } from 'next/navigation';
import { v4 as uuidv4 } from 'uuid';
import { getExamConfig } from '@/lib/exams/registry';
import { getQuestionDistribution, calculateScaledScore } from '@/lib/utils/exam-scoring';
import { parseGeneratedQuestions } from '@/lib/utils/question-parser';
import { addQuestions } from '@/lib/storage/question-store';
import { saveSession } from '@/lib/storage/session-store';
import { useStreaming } from '@/hooks/use-streaming';
import { StreamStatus } from '@/components/streaming/stream-status';
import { ExamTimer } from '@/components/simulation/exam-timer';
import { QuestionNavigator } from '@/components/simulation/question-navigator';
import { QuestionCard } from '@/components/quiz/question-card';
import { AnswerOptions } from '@/components/quiz/answer-options';
import { ScoreReport } from '@/components/simulation/score-report';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { Question, UserAnswer } from '@/types/question';
import type { SimulationSession } from '@/types/session';
import { Flag } from 'lucide-react';

type Phase = 'setup' | 'generating' | 'exam' | 'review' | 'results';

export default function SimulationPage({ params }: { params: Promise<{ examId: string }> }) {
  const { examId } = use(params);
  const router = useRouter();
  const exam = getExamConfig(examId);

  const [totalQuestions, setTotalQuestions] = useState(20);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Map<string, UserAnswer>>(new Map());
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [flagged, setFlagged] = useState<Set<number>>(new Set());
  const [phase, setPhase] = useState<Phase>('setup');
  const [genProgress, setGenProgress] = useState('');
  const [scoreData, setScoreData] = useState<ReturnType<typeof calculateScaledScore> | null>(null);

  const { state: streamState, generate } = useStreaming();

  const handleStart = useCallback(async () => {
    if (!exam) return;
    setPhase('generating');
    setQuestions([]);
    setAnswers(new Map());
    setFlagged(new Set());

    const dist = getQuestionDistribution(exam, totalQuestions);
    const allQuestions: Question[] = [];

    for (const sa of exam.skillAreas) {
      const count = dist[sa.id] ?? 0;
      if (count === 0) continue;

      setGenProgress(`Generating questions for: ${sa.name} (${count} questions)...`);

      const result = await new Promise<string>((resolve, reject) => {
        let accumulated = '';
        fetch('/api/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            credentials: JSON.parse(localStorage.getItem('msceph_settings') ?? '{}'),
            mode: 'simulation',
            examId,
            skillAreaId: sa.id,
            questionCount: count,
            previousStems: allQuestions.map((q) => q.stem),
          }),
        })
          .then((res) => {
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const reader = res.body?.getReader();
            if (!reader) throw new Error('No body');

            const decoder = new TextDecoder();
            let buffer = '';

            const read = (): Promise<void> =>
              reader.read().then(({ done, value }) => {
                if (done) { resolve(accumulated); return; }
                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split('\n');
                buffer = lines.pop() ?? '';

                let eventType = '';
                for (const line of lines) {
                  if (line.startsWith('event: ')) eventType = line.slice(7);
                  else if (line.startsWith('data: ') && eventType) {
                    try {
                      const data = JSON.parse(line.slice(6));
                      if (eventType === 'text-delta') accumulated += data.delta ?? '';
                      else if (eventType === 'text-done') accumulated = data.text ?? accumulated;
                    } catch {}
                    eventType = '';
                  }
                }
                return read();
              });

            return read();
          })
          .catch(reject);
      });

      try {
        const parsed = parseGeneratedQuestions(result, examId, sa.id, 'simulation');
        allQuestions.push(...parsed);
      } catch {}
    }

    if (allQuestions.length > 0) {
      setQuestions(allQuestions);
      addQuestions(allQuestions);
      setPhase('exam');
    } else {
      setPhase('setup');
    }
  }, [exam, examId, totalQuestions]);

  const handleSelect = (optionId: string) => {
    const q = questions[currentIndex];
    if (q.type === 'multiple-choice') {
      setSelectedIds((prev) =>
        prev.includes(optionId) ? prev.filter((id) => id !== optionId) : [...prev, optionId]
      );
    } else {
      setSelectedIds([optionId]);
    }
  };

  const saveAnswer = () => {
    if (selectedIds.length === 0) return;
    const q = questions[currentIndex];
    const isCorrect =
      selectedIds.length === q.correctAnswerIds.length &&
      selectedIds.every((id) => q.correctAnswerIds.includes(id));

    setAnswers((prev) => {
      const next = new Map(prev);
      next.set(q.id, {
        questionId: q.id,
        selectedOptionIds: [...selectedIds],
        isCorrect,
        timeSpentSeconds: 0,
        answeredAt: new Date().toISOString(),
      });
      return next;
    });
  };

  const navigateTo = (index: number) => {
    saveAnswer();
    setCurrentIndex(index);
    const q = questions[index];
    const existing = answers.get(q?.id);
    setSelectedIds(existing?.selectedOptionIds ?? []);
  };

  const toggleFlag = () => {
    setFlagged((prev) => {
      const next = new Set(prev);
      if (next.has(currentIndex)) next.delete(currentIndex);
      else next.add(currentIndex);
      return next;
    });
  };

  const finishExam = () => {
    saveAnswer();
    if (!exam) return;

    const answerArray = Array.from(answers.values());
    const result = calculateScaledScore(exam, questions, answerArray);
    setScoreData(result);

    const session: SimulationSession = {
      id: uuidv4(),
      examId,
      mode: 'simulation',
      questions,
      answers: answerArray,
      skillAreaDistribution: {},
      status: 'completed',
      durationMinutes: exam.durationMinutes,
      timeRemainingSeconds: 0,
      startedAt: new Date().toISOString(),
      completedAt: new Date().toISOString(),
      scaledScore: result.scaledScore,
      passed: result.passed,
      flaggedQuestionIds: [...flagged].map((i) => questions[i]?.id).filter(Boolean),
      currentQuestionIndex: 0,
    };
    saveSession(session);
    setPhase('results');
  };

  if (!exam) {
    return <p>Exam not found. <Button variant="link" onClick={() => router.push('/hub')}>Go to Hub</Button></p>;
  }

  if (phase === 'setup') {
    return (
      <div className="max-w-2xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Exam Simulation: {exam.name}</h1>
          <p className="text-muted-foreground">Full timed mock exam with weighted skill distribution.</p>
        </div>
        <Card>
          <CardHeader><CardTitle>Simulation Settings</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Number of Questions</label>
              <Select value={String(totalQuestions)} onValueChange={(v) => v && setTotalQuestions(Number(v))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {[10, 20, 30, 40, 50].map((n) => (
                    <SelectItem key={n} value={String(n)}>{n} questions</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <p className="text-xs text-muted-foreground">
              Duration: {exam.durationMinutes} minutes | Pass: {exam.passingScore}/{exam.maxScore}
            </p>
            <Button onClick={handleStart} className="w-full">Start Simulation</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (phase === 'generating') {
    return (
      <div className="max-w-2xl space-y-6">
        <h1 className="text-2xl font-bold">Generating Exam...</h1>
        <p className="text-sm text-muted-foreground">{genProgress}</p>
        <StreamStatus phase={streamState.phase === 'idle' ? 'searching' : streamState.phase} searchCount={streamState.searchCount} />
      </div>
    );
  }

  if (phase === 'results' && scoreData) {
    return (
      <div className="max-w-2xl space-y-6">
        <h1 className="text-2xl font-bold">Simulation Results: {exam.name}</h1>
        <ScoreReport exam={exam} scaledScore={scoreData.scaledScore} passed={scoreData.passed} perArea={scoreData.perArea} />
        <div className="flex gap-3">
          <Button onClick={() => setPhase('setup')}>New Simulation</Button>
          <Button variant="outline" onClick={() => router.push(`/exam/${examId}`)}>Exam Dashboard</Button>
        </div>
      </div>
    );
  }

  const currentQ = questions[currentIndex];
  if (!currentQ) return null;
  const answeredIndices = new Set(
    questions.map((q, i) => (answers.has(q.id) ? i : -1)).filter((i) => i >= 0)
  );

  return (
    <div className="flex gap-6">
      <div className="flex-1 max-w-2xl space-y-4">
        <div className="flex items-center justify-between">
          <ExamTimer
            totalSeconds={exam.durationMinutes * 60}
            isRunning={phase === 'exam'}
            onTimeUp={finishExam}
          />
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={toggleFlag}>
              <Flag className={`mr-1 h-4 w-4 ${flagged.has(currentIndex) ? 'fill-amber-500 text-amber-500' : ''}`} />
              {flagged.has(currentIndex) ? 'Unflag' : 'Flag'}
            </Button>
            <Button variant="destructive" size="sm" onClick={finishExam}>
              End Exam
            </Button>
          </div>
        </div>

        <QuestionCard question={currentQ} index={currentIndex} total={questions.length} />
        <AnswerOptions
          options={currentQ.options}
          selectedIds={selectedIds}
          isMultiple={currentQ.type === 'multiple-choice'}
          isRevealed={false}
          onSelect={handleSelect}
        />

        <div className="flex justify-between">
          <Button
            variant="outline"
            onClick={() => navigateTo(Math.max(0, currentIndex - 1))}
            disabled={currentIndex === 0}
          >
            Previous
          </Button>
          <Button
            onClick={() => navigateTo(Math.min(questions.length - 1, currentIndex + 1))}
            disabled={currentIndex === questions.length - 1}
          >
            Next
          </Button>
        </div>
      </div>

      <aside className="hidden lg:block w-48">
        <QuestionNavigator
          total={questions.length}
          currentIndex={currentIndex}
          answeredIndices={answeredIndices}
          flaggedIndices={flagged}
          onNavigate={navigateTo}
        />
      </aside>
    </div>
  );
}
