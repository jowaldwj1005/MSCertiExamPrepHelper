import type { ProgressSnapshot, SkillAccuracy } from '@/types/progress';
import type { UserAnswer } from '@/types/question';
import { getItem, setItem } from './local-storage';
import { getAllSessions } from './session-store';
import { getAllQuestions } from './question-store';
import { getExamConfig } from '../exams/registry';

const PROGRESS_KEY = 'progress_snapshots';

export function getProgressSnapshots(examId: string): ProgressSnapshot[] {
  const all = getItem<ProgressSnapshot[]>(PROGRESS_KEY) ?? [];
  return all.filter((p) => p.examId === examId);
}

export function computeCurrentProgress(examId: string): ProgressSnapshot | null {
  const exam = getExamConfig(examId);
  if (!exam) return null;

  const sessions = getAllSessions().filter(
    (s) => s.examId === examId && s.status === 'completed'
  );
  if (sessions.length === 0) return null;

  const allAnswers: (UserAnswer & { skillAreaId: string })[] = [];
  const questions = getAllQuestions();
  const questionMap = new Map(questions.map((q) => [q.id, q]));

  for (const session of sessions) {
    for (const answer of session.answers) {
      const q = questionMap.get(answer.questionId);
      if (q) {
        allAnswers.push({ ...answer, skillAreaId: q.skillAreaId });
      }
    }
  }

  const skillAccuracies: SkillAccuracy[] = exam.skillAreas.map((sa) => {
    const areaAnswers = allAnswers.filter((a) => a.skillAreaId === sa.id);
    const correct = areaAnswers.filter((a) => a.isCorrect).length;
    return {
      skillAreaId: sa.id,
      totalQuestions: areaAnswers.length,
      correctAnswers: correct,
      accuracy: areaAnswers.length > 0 ? correct / areaAnswers.length : 0,
      lastAttemptDate: areaAnswers.length > 0
        ? areaAnswers.sort((a, b) => b.answeredAt.localeCompare(a.answeredAt))[0].answeredAt
        : '',
    };
  });

  const totalCorrect = allAnswers.filter((a) => a.isCorrect).length;
  const simSessions = sessions.filter((s) => s.mode === 'simulation');

  return {
    examId,
    date: new Date().toISOString().split('T')[0],
    overallAccuracy: allAnswers.length > 0 ? totalCorrect / allAnswers.length : 0,
    skillAccuracies,
    totalQuestionsAnswered: allAnswers.length,
    simulationsCompleted: simSessions.length,
    averageSimulationScore: simSessions.length > 0
      ? simSessions.reduce((sum, s) => sum + ((s as { scaledScore?: number }).scaledScore ?? 0), 0) / simSessions.length
      : undefined,
  };
}

export function saveProgressSnapshot(snapshot: ProgressSnapshot): void {
  const all = getItem<ProgressSnapshot[]>(PROGRESS_KEY) ?? [];
  all.push(snapshot);
  setItem(PROGRESS_KEY, all);
}
