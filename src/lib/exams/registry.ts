import type { ExamConfig } from '@/types/exam';
import { PL600_CONFIG } from './pl-600';
import { AB100_CONFIG } from './ab-100';

const EXAM_REGISTRY: Record<string, ExamConfig> = {
  'pl-600': PL600_CONFIG,
  'ab-100': AB100_CONFIG,
};

export function getExamConfig(examId: string): ExamConfig | undefined {
  return EXAM_REGISTRY[examId];
}

export function getAllExams(): ExamConfig[] {
  return Object.values(EXAM_REGISTRY);
}

export function getExamIds(): string[] {
  return Object.keys(EXAM_REGISTRY);
}
