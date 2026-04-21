import type { ExamConfig } from '@/types/exam';
import type { Question, UserAnswer } from '@/types/question';

export function calculateScaledScore(
  exam: ExamConfig,
  questions: Question[],
  answers: UserAnswer[]
): { scaledScore: number; passed: boolean; perArea: Record<string, { correct: number; total: number; accuracy: number }> } {
  const answerMap = new Map(answers.map((a) => [a.questionId, a]));
  const perArea: Record<string, { correct: number; total: number; accuracy: number }> = {};

  for (const sa of exam.skillAreas) {
    const areaQuestions = questions.filter((q) => q.skillAreaId === sa.id);
    const correct = areaQuestions.filter((q) => answerMap.get(q.id)?.isCorrect).length;
    perArea[sa.id] = {
      correct,
      total: areaQuestions.length,
      accuracy: areaQuestions.length > 0 ? correct / areaQuestions.length : 0,
    };
  }

  let weightedAccuracy = 0;
  let totalWeight = 0;

  for (const sa of exam.skillAreas) {
    const midWeight = (sa.weight.min + sa.weight.max) / 2;
    weightedAccuracy += (perArea[sa.id]?.accuracy ?? 0) * midWeight;
    totalWeight += midWeight;
  }

  const normalizedAccuracy = totalWeight > 0 ? weightedAccuracy / totalWeight : 0;
  const scaledScore = Math.round(200 + normalizedAccuracy * 800);

  return {
    scaledScore: Math.min(exam.maxScore, Math.max(200, scaledScore)),
    passed: scaledScore >= exam.passingScore,
    perArea,
  };
}

export function getQuestionDistribution(
  exam: ExamConfig,
  totalQuestions: number
): Record<string, number> {
  const distribution: Record<string, number> = {};
  let remaining = totalQuestions;

  const sorted = [...exam.skillAreas].sort(
    (a, b) => (b.weight.min + b.weight.max) / 2 - (a.weight.min + a.weight.max) / 2
  );

  for (let i = 0; i < sorted.length; i++) {
    const sa = sorted[i];
    const midWeight = (sa.weight.min + sa.weight.max) / 200;
    if (i === sorted.length - 1) {
      distribution[sa.id] = remaining;
    } else {
      const count = Math.round(totalQuestions * midWeight);
      distribution[sa.id] = count;
      remaining -= count;
    }
  }

  return distribution;
}
