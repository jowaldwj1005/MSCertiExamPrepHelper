export interface SkillArea {
  id: string;
  name: string;
  weight: { min: number; max: number };
  subtopics: string[];
  searchTerms: string[];
}

export interface ExamConfig {
  id: string;
  name: string;
  fullName: string;
  provider: string;
  durationMinutes: number;
  questionRange: { min: number; max: number };
  passingScore: number;
  maxScore: number;
  skillAreas: SkillArea[];
  retireDate?: string;
  msLearnUrl: string;
  studyGuideUrl: string;
}
