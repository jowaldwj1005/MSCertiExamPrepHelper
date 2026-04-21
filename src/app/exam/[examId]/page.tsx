'use client';

import { use } from 'react';
import { useRouter } from 'next/navigation';
import { getExamConfig } from '@/lib/exams/registry';
import { SkillAreaList } from '@/components/exam/skill-area-list';
import { ModeSelector } from '@/components/exam/mode-selector';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ExternalLink, BarChart3 } from 'lucide-react';
import Link from 'next/link';

export default function ExamDashboard({ params }: { params: Promise<{ examId: string }> }) {
  const { examId } = use(params);
  const router = useRouter();
  const exam = getExamConfig(examId);

  if (!exam) {
    return <p>Exam not found. <Button variant="link" onClick={() => router.push('/hub')}>Back to Hub</Button></p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold">{exam.name}</h1>
            {exam.retireDate && (
              <Badge variant="outline">Retires {exam.retireDate}</Badge>
            )}
          </div>
          <p className="text-muted-foreground">{exam.fullName}</p>
        </div>
        <div className="flex gap-2">
          <Link href={`/exam/${examId}/progress`}>
            <Button variant="outline" size="sm">
              <BarChart3 className="mr-2 h-4 w-4" />
              Progress
            </Button>
          </Link>
          <a href={exam.studyGuideUrl} target="_blank" rel="noopener noreferrer">
            <Button variant="outline" size="sm">
              <ExternalLink className="mr-2 h-4 w-4" />
              Study Guide
            </Button>
          </a>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 text-sm">
        <Card>
          <CardContent className="pt-4 text-center">
            <p className="text-2xl font-bold">{exam.durationMinutes} min</p>
            <p className="text-muted-foreground">Duration</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 text-center">
            <p className="text-2xl font-bold">{exam.questionRange.min}-{exam.questionRange.max}</p>
            <p className="text-muted-foreground">Questions</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 text-center">
            <p className="text-2xl font-bold">{exam.passingScore}</p>
            <p className="text-muted-foreground">Passing Score</p>
          </CardContent>
        </Card>
      </div>

      <div>
        <h2 className="text-lg font-semibold mb-3">Practice Modes</h2>
        <ModeSelector examId={examId} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Skill Areas</CardTitle>
        </CardHeader>
        <CardContent>
          <SkillAreaList skillAreas={exam.skillAreas} />
        </CardContent>
      </Card>
    </div>
  );
}
