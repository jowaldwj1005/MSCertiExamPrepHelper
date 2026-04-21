import type { Question } from '@/types/question';
import { getItem, setItem } from './local-storage';

const QUESTIONS_KEY = 'questions';

export function getAllQuestions(): Question[] {
  return getItem<Question[]>(QUESTIONS_KEY) ?? [];
}

export function addQuestions(questions: Question[]): void {
  const existing = getAllQuestions();
  const existingIds = new Set(existing.map((q) => q.id));
  const newOnes = questions.filter((q) => !existingIds.has(q.id));
  setItem(QUESTIONS_KEY, [...existing, ...newOnes]);
}

export function getQuestionsByExam(examId: string): Question[] {
  return getAllQuestions().filter((q) => q.examId === examId);
}

export function getQuestionsBySkillArea(skillAreaId: string): Question[] {
  return getAllQuestions().filter((q) => q.skillAreaId === skillAreaId);
}

export function deleteQuestion(questionId: string): void {
  const questions = getAllQuestions().filter((q) => q.id !== questionId);
  setItem(QUESTIONS_KEY, questions);
}
