'use client';

import { useState, useEffect, useMemo } from 'react';
import { getAllQuestions } from '@/lib/storage/question-store';
import { getAllExams, getExamConfig } from '@/lib/exams/registry';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { CitationLink } from '@/components/shared/citation-link';
import type { Question } from '@/types/question';
import { ChevronDown, ChevronUp, Search } from 'lucide-react';

export default function QuestionsPage() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [examFilter, setExamFilter] = useState('all');
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    setQuestions(getAllQuestions());
  }, []);

  const filtered = useMemo(() => {
    return questions.filter((q) => {
      if (examFilter !== 'all' && q.examId !== examFilter) return false;
      if (difficultyFilter !== 'all' && q.difficulty !== difficultyFilter) return false;
      if (searchQuery && !q.stem.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      return true;
    });
  }, [questions, examFilter, difficultyFilter, searchQuery]);

  const exams = getAllExams();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Question Bank</h1>
        <p className="text-muted-foreground">
          {questions.length} questions saved from your practice sessions.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search questions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 w-64"
          />
        </div>
        <Select value={examFilter} onValueChange={(v) => v && setExamFilter(v)}>
          <SelectTrigger className="w-40"><SelectValue placeholder="All exams" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All exams</SelectItem>
            {exams.map((e) => (
              <SelectItem key={e.id} value={e.id}>{e.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={difficultyFilter} onValueChange={(v) => v && setDifficultyFilter(v)}>
          <SelectTrigger className="w-40"><SelectValue placeholder="All difficulties" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All difficulties</SelectItem>
            <SelectItem value="easy">Easy</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="hard">Hard</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            {questions.length === 0
              ? 'No questions yet. Complete a quiz or simulation to build your question bank.'
              : 'No questions match your filters.'}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {filtered.map((q) => {
            const isExpanded = expandedId === q.id;
            const exam = getExamConfig(q.examId);
            return (
              <Card key={q.id}>
                <CardContent className="p-4">
                  <button
                    onClick={() => setExpandedId(isExpanded ? null : q.id)}
                    className="w-full text-left"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{q.stem}</p>
                        <div className="flex gap-1.5 mt-1.5">
                          <Badge variant="outline" className="text-xs">{exam?.name}</Badge>
                          <Badge variant="outline" className="text-xs">{q.difficulty}</Badge>
                          <Badge variant="secondary" className="text-xs">{q.source}</Badge>
                        </div>
                      </div>
                      {isExpanded ? (
                        <ChevronUp className="h-4 w-4 shrink-0 text-muted-foreground" />
                      ) : (
                        <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
                      )}
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="mt-4 space-y-3 border-t pt-3">
                      {q.scenario && (
                        <div className="rounded bg-muted/50 p-3 text-sm">{q.scenario}</div>
                      )}
                      <p className="text-sm font-medium">{q.stem}</p>
                      <div className="space-y-1.5">
                        {q.options.map((o) => (
                          <div
                            key={o.id}
                            className={`flex items-start gap-2 rounded p-2 text-sm ${
                              o.isCorrect ? 'bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900' : ''
                            }`}
                          >
                            <span className="font-medium">{o.id}.</span>
                            <span>{o.text}</span>
                          </div>
                        ))}
                      </div>
                      <div className="rounded bg-muted/50 p-3 text-sm">
                        <p className="font-medium mb-1">Explanation:</p>
                        <p className="whitespace-pre-line">{q.explanation}</p>
                      </div>
                      {q.citations.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {q.citations.map((c, i) => (
                            <CitationLink key={i} citation={c} />
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
