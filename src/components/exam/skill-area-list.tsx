'use client';

import type { SkillArea } from '@/types/exam';
import { Progress } from '@/components/ui/progress';

export function SkillAreaList({ skillAreas }: { skillAreas: SkillArea[] }) {
  return (
    <div className="space-y-3">
      {skillAreas.map((sa) => {
        const midWeight = (sa.weight.min + sa.weight.max) / 2;
        return (
          <div key={sa.id} className="space-y-1.5">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium">{sa.name}</span>
              <span className="text-muted-foreground">
                {sa.weight.min}-{sa.weight.max}%
              </span>
            </div>
            <Progress value={midWeight} className="h-2" />
            <div className="flex flex-wrap gap-1">
              {sa.subtopics.slice(0, 3).map((t) => (
                <span key={t} className="text-xs text-muted-foreground bg-muted rounded px-1.5 py-0.5">
                  {t}
                </span>
              ))}
              {sa.subtopics.length > 3 && (
                <span className="text-xs text-muted-foreground">+{sa.subtopics.length - 3} more</span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
