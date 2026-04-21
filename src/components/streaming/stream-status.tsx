'use client';

import { Loader2, Search, FileText, CheckCircle2, AlertCircle } from 'lucide-react';
import type { StreamPhase } from '@/types/streaming';

interface StreamStatusProps {
  phase: StreamPhase;
  searchCount: number;
}

export function StreamStatus({ phase, searchCount }: StreamStatusProps) {
  if (phase === 'idle') return null;

  return (
    <div className="flex items-center gap-3 rounded-lg border bg-card p-4">
      {phase === 'connecting' && (
        <>
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          <span className="text-sm text-muted-foreground">Connecting to Azure OpenAI...</span>
        </>
      )}
      {phase === 'searching' && (
        <>
          <Search className="h-5 w-5 animate-pulse text-blue-500" />
          <span className="text-sm">
            Searching MS Learn documentation...
            {searchCount > 1 && ` (search ${searchCount})`}
          </span>
        </>
      )}
      {phase === 'generating' && (
        <>
          <FileText className="h-5 w-5 animate-pulse text-amber-500" />
          <span className="text-sm">Generating exam questions...</span>
        </>
      )}
      {phase === 'complete' && (
        <>
          <CheckCircle2 className="h-5 w-5 text-green-500" />
          <span className="text-sm text-green-600 dark:text-green-400">Questions ready</span>
        </>
      )}
      {phase === 'error' && (
        <>
          <AlertCircle className="h-5 w-5 text-red-500" />
          <span className="text-sm text-red-600 dark:text-red-400">Generation failed</span>
        </>
      )}
    </div>
  );
}
