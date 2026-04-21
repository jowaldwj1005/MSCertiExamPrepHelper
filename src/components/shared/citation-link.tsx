import type { Citation } from '@/types/question';
import { ExternalLink } from 'lucide-react';

export function CitationLink({ citation }: { citation: Citation }) {
  return (
    <a
      href={citation.url}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400 hover:underline"
    >
      <ExternalLink className="h-3 w-3" />
      {citation.title}
    </a>
  );
}
