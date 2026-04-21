export type QuestionType =
  | 'single-choice'
  | 'multiple-choice'
  | 'case-study'
  | 'yes-no';

export interface QuestionOption {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface Citation {
  title: string;
  url: string;
  snippet?: string;
}

export interface Question {
  id: string;
  examId: string;
  skillAreaId: string;
  type: QuestionType;
  scenario?: string;
  stem: string;
  options: QuestionOption[];
  correctAnswerIds: string[];
  explanation: string;
  citations: Citation[];
  difficulty: 'easy' | 'medium' | 'hard';
  tags: string[];
  generatedAt: string;
  source: 'quiz' | 'simulation' | 'gotcha' | 'paste-analyze' | 'deep-dive' | 'study-path';
}

export interface UserAnswer {
  questionId: string;
  selectedOptionIds: string[];
  isCorrect: boolean;
  timeSpentSeconds: number;
  answeredAt: string;
}

export interface QuestionGenerationOutput {
  questions: Array<{
    type: QuestionType;
    scenario?: string;
    stem: string;
    options: Array<{ id: string; text: string; isCorrect: boolean }>;
    explanation: string;
    citations: Array<{ title: string; url: string }>;
    difficulty: 'easy' | 'medium' | 'hard';
    tags: string[];
  }>;
}
