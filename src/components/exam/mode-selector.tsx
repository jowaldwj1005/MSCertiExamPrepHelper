'use client';

import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Zap, Clock, Target, BookOpen, Clipboard, Search } from 'lucide-react';

interface Mode {
  href: string;
  label: string;
  description: string;
  icon: React.ElementType;
  available: boolean;
}

export function ModeSelector({ examId }: { examId: string }) {
  const modes: Mode[] = [
    {
      href: `/exam/${examId}/quiz`,
      label: 'Quick Quiz',
      description: 'Pick a skill area, get AI-generated questions with explanations',
      icon: Zap,
      available: true,
    },
    {
      href: `/exam/${examId}/simulation`,
      label: 'Exam Simulation',
      description: 'Full timed mock exam with weighted skill distribution',
      icon: Clock,
      available: true,
    },
    {
      href: `/exam/${examId}/gotcha`,
      label: 'Gotcha Drill',
      description: 'Tricky questions targeting common misconceptions',
      icon: Target,
      available: true,
    },
    {
      href: `/exam/${examId}/study-path`,
      label: 'Study Path',
      description: 'Interactive study modules mixing reading and quizzes',
      icon: BookOpen,
      available: false,
    },
    {
      href: `/exam/${examId}/paste`,
      label: 'Paste & Analyze',
      description: 'Paste any question for detailed analysis and variations',
      icon: Clipboard,
      available: false,
    },
    {
      href: `/exam/${examId}/deep-dive`,
      label: 'Deep Dive',
      description: 'Narrowing questions to find your knowledge gaps',
      icon: Search,
      available: false,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {modes.map((mode) => {
        const content = (
          <Card
            className={`transition-colors ${
              mode.available ? 'hover:border-primary/50 cursor-pointer' : 'opacity-50 cursor-not-allowed'
            }`}
          >
            <CardContent className="flex items-start gap-3 p-4">
              <mode.icon className="h-5 w-5 mt-0.5 text-primary shrink-0" />
              <div>
                <p className="font-medium text-sm">{mode.label}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{mode.description}</p>
                {!mode.available && (
                  <p className="text-xs text-muted-foreground mt-1 italic">Coming soon</p>
                )}
              </div>
            </CardContent>
          </Card>
        );

        return mode.available ? (
          <Link key={mode.href} href={mode.href}>
            {content}
          </Link>
        ) : (
          <div key={mode.href}>{content}</div>
        );
      })}
    </div>
  );
}
