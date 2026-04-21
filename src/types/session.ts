import type { Question, UserAnswer } from './question';

export type SessionMode = 'quiz' | 'simulation' | 'gotcha' | 'deep-dive' | 'study-path' | 'paste-analyze';

export interface QuizSession {
  id: string;
  examId: string;
  skillAreaId: string;
  mode: 'quiz' | 'gotcha' | 'deep-dive';
  questions: Question[];
  answers: UserAnswer[];
  status: 'generating' | 'in-progress' | 'completed' | 'abandoned';
  startedAt: string;
  completedAt?: string;
  score?: number;
}

export interface SimulationSession {
  id: string;
  examId: string;
  mode: 'simulation';
  questions: Question[];
  answers: UserAnswer[];
  skillAreaDistribution: Record<string, number>;
  status: 'generating' | 'in-progress' | 'review' | 'completed' | 'abandoned';
  durationMinutes: number;
  timeRemainingSeconds: number;
  startedAt: string;
  completedAt?: string;
  scaledScore?: number;
  passed?: boolean;
  flaggedQuestionIds: string[];
  currentQuestionIndex: number;
}

export type Session = QuizSession | SimulationSession;
