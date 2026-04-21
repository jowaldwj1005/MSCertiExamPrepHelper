import { getExamConfig } from '@/lib/exams/registry';
import {
  getQuizSystemPrompt,
  getGotchaSystemPrompt,
  getSimulationSystemPrompt,
  getPasteAnalyzeSystemPrompt,
  getStudyPathSystemPrompt,
  getValidationPrompt,
} from './system-prompts';

export type GenerateMode = 'quiz' | 'simulation' | 'gotcha' | 'paste-analyze' | 'study-path' | 'validate';

interface PromptParams {
  mode: GenerateMode;
  examId: string;
  skillAreaId?: string;
  questionCount?: number;
  userInput?: string;
  previousStems?: string[];
}

export function buildPrompt(params: PromptParams): string {
  if (params.mode === 'validate') {
    return getValidationPrompt();
  }

  const exam = getExamConfig(params.examId);
  if (!exam) throw new Error(`Unknown exam: ${params.examId}`);

  const skillArea = params.skillAreaId
    ? exam.skillAreas.find((sa) => sa.id === params.skillAreaId)
    : exam.skillAreas[0];

  if (!skillArea) throw new Error(`Unknown skill area: ${params.skillAreaId}`);

  const count = params.questionCount ?? 5;
  const weightStr = `${skillArea.weight.min}-${skillArea.weight.max}%`;

  switch (params.mode) {
    case 'quiz':
      return getQuizSystemPrompt(
        exam.fullName,
        exam.id,
        skillArea.name,
        weightStr,
        skillArea.subtopics,
        skillArea.searchTerms,
        count
      );
    case 'gotcha':
      return getGotchaSystemPrompt(
        exam.fullName,
        exam.id,
        skillArea.name,
        skillArea.subtopics,
        skillArea.searchTerms,
        count
      );
    case 'simulation':
      return getSimulationSystemPrompt(
        exam.fullName,
        skillArea.name,
        count,
        params.previousStems ?? []
      );
    case 'paste-analyze':
      return getPasteAnalyzeSystemPrompt() + '\n\nUser\'s question:\n' + (params.userInput ?? '');
    case 'study-path':
      return getStudyPathSystemPrompt(
        exam.fullName,
        skillArea.name,
        skillArea.subtopics,
        skillArea.searchTerms
      );
    default:
      throw new Error(`Unknown mode: ${params.mode}`);
  }
}
