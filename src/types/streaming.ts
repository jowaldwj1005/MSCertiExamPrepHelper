export type StreamPhase = 'idle' | 'connecting' | 'searching' | 'generating' | 'complete' | 'error';

export interface StreamState {
  phase: StreamPhase;
  searchCount: number;
  accumulatedText: string;
  error?: string;
}

export interface StreamEvent {
  type: 'search-start' | 'search-complete' | 'text-delta' | 'text-done' | 'response-complete' | 'error';
  data: string;
}
