'use client';

import { useState, useCallback, use } from 'react';
import { useRouter } from 'next/navigation';
import { v4 as uuidv4 } from 'uuid';
import { getExamConfig } from '@/lib/exams/registry';
import { parseGeneratedQuestions } from '@/lib/utils/question-parser';
import { addQuestions } from '@/lib/storage/question-store';
import { saveSession } from '@/lib/storage/session-store';
import { useStreaming } from '@/hooks/use-streaming';
import { StreamStatus } from '@/components/streaming/stream-status';
import { QuestionCard } from '@/components/quiz/question-card';
import { AnswerOptions } from '@/components/quiz/answer-options';
import { ExplanationPanel } from '@/components/quiz/explanation-panel';
import { QuizProgressBar } from '@/components/quiz/quiz-progress-bar';
import { QuizResults } from '@/components/quiz/quiz-results';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { Question, UserAnswer } from '@/types/question';
import type { QuizSession } from '@/types/session';

export default function QuizPage({ params }: { params: Promise<{ examId: string }> }) {
  const { examId } = use(params);
  const router = useRouter();
  const exam = getExamConfig(examId);

  const [skillAreaId, setSkillAreaId] = useState(exam?.skillAreas[0]?.id ?? '');
  const [questionCount, setQuestionCount] = useState(5);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isRevealed, setIsRevealed] = useState(false);
  const [answers, setAnswers] = useState<UserAnswer[]>([]);
  const [sessionId] = useState(uuidv4());
  const [answerStartTime, setAnswerStartTime] = useState(Date.now());
  const [phase, setPhase] = useState<'setup' | 'generating' | 'answering' | 'results'>('setup');

  const { state: streamState, generate, reset: resetStream } = useStreaming({
    onComplete: (text) => {
      try {
        const parsed = parseGeneratedQuestions(text, examId, skillAreaId, 'quiz');
        setQuestions(parsed);
        addQuestions(parsed);
        setPhase('answering');
        setAnswerStartTime(Date.now());
      } catch {
        setPhase('setup');
      }
    },
    onError: () => setPhase('setup'),
  });

  const handleStart = useCallback(() => {
    setPhase('generating');
    setQuestions([]);
    setAnswers([]);
    setCurrentIndex(0);
    setSelectedIds([]);
    setIsRevealed(false);
    generate({ mode: 'quiz', examId, skillAreaId, questionCount });
  }, [examId, skillAreaId, questionCount, generate]);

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

  const handleSubmitAnswer = () => {
    const q = questions[currentIndex];
    const isCorrect =
      selectedIds.length === q.correctAnswerIds.length &&
      selectedIds.every((id) => q.correctAnswerIds.includes(id));

    const answer: UserAnswer = {
      questionId: q.id,
      selectedOptionIds: selectedIds,
      isCorrect,
      timeSpentSeconds: Math.round((Date.now() - answerStartTime) / 1000),
      answeredAt: new Date().toISOString(),
    };

    setAnswers((prev) => [...prev, answer]);
    setIsRevealed(true);
  };

  const handleNext = () => {
    if (currentIndex + 1 >= questions.length) {
      const session: QuizSession = {
        id: sessionId,
        examId,
        skillAreaId,
        mode: 'quiz',
        questions,
        answers: [...answers],
        status: 'completed',
        startedAt: new Date().toISOString(),
        completedAt: new Date().toISOString(),
        score: answers.filter((a) => a.isCorrect).length / questions.length,
      };
      saveSession(session);
      setPhase('results');
    } else {
      setCurrentIndex((prev) => prev + 1);
      setSelectedIds([]);
      setIsRevealed(false);
      setAnswerStartTime(Date.now());
    }
  };

  const handleRetry = () => {
    resetStream();
    setPhase('setup');
    setQuestions([]);
    setAnswers([]);
    setCurrentIndex(0);
    setSelectedIds([]);
    setIsRevealed(false);
  };

  if (!exam) {
    return <p>Exam not found. <Button variant="link" onClick={() => router.push('/hub')}>Go to Hub</Button></p>;
  }

  if (phase === 'setup') {
    return (
      <div className="max-w-2xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Quick Quiz: {exam.name}</h1>
          <p className="text-muted-foreground">Select a skill area and number of questions.</p>
        </div>
        <Card>
          <CardHeader><CardTitle>Quiz Settings</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Skill Area</label>
              <Select value={skillAreaId} onValueChange={(v) => v && setSkillAreaId(v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {exam.skillAreas.map((sa) => (
                    <SelectItem key={sa.id} value={sa.id}>
                      {sa.name} ({sa.weight.min}-{sa.weight.max}%)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Number of Questions</label>
              <Select value={String(questionCount)} onValueChange={(v) => v && setQuestionCount(Number(v))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {[3, 5, 10].map((n) => (
                    <SelectItem key={n} value={String(n)}>{n} questions</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleStart} className="w-full">Start Quiz</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (phase === 'generating') {
    return (
      <div className="max-w-2xl space-y-6">
        <h1 className="text-2xl font-bold">Generating Quiz...</h1>
        <StreamStatus phase={streamState.phase} searchCount={streamState.searchCount} />
      </div>
    );
  }

  if (phase === 'results') {
    return (
      <div className="max-w-2xl">
        <QuizResults questions={questions} answers={answers} examId={examId} onRetry={handleRetry} />
      </div>
    );
  }

  const currentQ = questions[currentIndex];
  if (!currentQ) return null;

  return (
    <div className="max-w-2xl space-y-6">
      <QuizProgressBar
        current={currentIndex}
        total={questions.length}
        correctCount={answers.filter((a) => a.isCorrect).length}
      />
      <QuestionCard question={currentQ} index={currentIndex} total={questions.length} />
      <AnswerOptions
        options={currentQ.options}
        selectedIds={selectedIds}
        isMultiple={currentQ.type === 'multiple-choice'}
        isRevealed={isRevealed}
        onSelect={handleSelect}
      />
      {!isRevealed ? (
        <Button onClick={handleSubmitAnswer} disabled={selectedIds.length === 0} className="w-full">
          Submit Answer
        </Button>
      ) : (
        <>
          <ExplanationPanel
            question={currentQ}
            isCorrect={answers[answers.length - 1]?.isCorrect ?? false}
          />
          <Button onClick={handleNext} className="w-full">
            {currentIndex + 1 >= questions.length ? 'View Results' : 'Next Question'}
          </Button>
        </>
      )}
    </div>
  );
}
