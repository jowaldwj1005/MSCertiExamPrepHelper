'use client';

import Link from 'next/link';
import type { ExamConfig } from '@/types/exam';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock, Target, BookOpen } from 'lucide-react';

export function ExamCard({ exam }: { exam: ExamConfig }) {
  return (
    <Link href={`/exam/${exam.id}`}>
      <Card className="transition-colors hover:border-primary/50 cursor-pointer">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">{exam.name}</CardTitle>
            {exam.retireDate && (
              <Badge variant="outline" className="text-xs">
                Retires {exam.retireDate}
              </Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground">{exam.fullName}</p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <span>{exam.durationMinutes} min</span>
            </div>
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4 text-muted-foreground" />
              <span>{exam.passingScore}/{exam.maxScore}</span>
            </div>
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-muted-foreground" />
              <span>{exam.skillAreas.length} areas</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
