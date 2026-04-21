import { v4 as uuidv4 } from 'uuid';
import type { Question, QuestionGenerationOutput } from '@/types/question';

export function parseGeneratedQuestions(
  rawJson: string,
  examId: string,
  skillAreaId: string,
  source: Question['source']
): Question[] {
  const parsed = JSON.parse(rawJson) as QuestionGenerationOutput;

  if (!parsed.questions || !Array.isArray(parsed.questions)) {
    throw new Error('Invalid response: missing questions array');
  }

  return parsed.questions.map((q) => ({
    id: uuidv4(),
    examId,
    skillAreaId,
    type: q.type,
    scenario: q.scenario,
    stem: q.stem,
    options: q.options,
    correctAnswerIds: q.options.filter((o) => o.isCorrect).map((o) => o.id),
    explanation: q.explanation,
    citations: q.citations ?? [],
    difficulty: q.difficulty,
    tags: q.tags ?? [],
    generatedAt: new Date().toISOString(),
    source,
  }));
}
