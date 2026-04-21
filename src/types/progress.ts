export interface SkillAccuracy {
  skillAreaId: string;
  totalQuestions: number;
  correctAnswers: number;
  accuracy: number;
  lastAttemptDate: string;
}

export interface ProgressSnapshot {
  examId: string;
  date: string;
  overallAccuracy: number;
  skillAccuracies: SkillAccuracy[];
  totalQuestionsAnswered: number;
  simulationsCompleted: number;
  averageSimulationScore?: number;
}

export interface SpacedRepetitionItem {
  questionId: string;
  easeFactor: number;
  interval: number;
  repetitions: number;
  nextReviewDate: string;
  lastReviewDate: string;
}
