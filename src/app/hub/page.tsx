import { getAllExams } from '@/lib/exams/registry';
import { ExamCard } from '@/components/exam/exam-card';

export default function HubPage() {
  const exams = getAllExams();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Exam Hub</h1>
        <p className="text-muted-foreground">
          Choose an exam to start practicing. Questions are AI-generated and grounded in MS Learn docs.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {exams.map((exam) => (
          <ExamCard key={exam.id} exam={exam} />
        ))}
      </div>
    </div>
  );
}
