'use client';

import { useState, useCallback, useRef } from 'react';
import type { StreamState, StreamPhase } from '@/types/streaming';
import type { GenerateMode } from '@/lib/openai/prompts/prompt-builder';

interface UseStreamingOptions {
  onComplete?: (text: string) => void;
  onError?: (error: string) => void;
}

interface StreamRequest {
  mode: GenerateMode;
  examId: string;
  skillAreaId?: string;
  questionCount?: number;
  userInput?: string;
  previousStems?: string[];
}

export function useStreaming(options?: UseStreamingOptions) {
  const [state, setState] = useState<StreamState>({
    phase: 'idle',
    searchCount: 0,
    accumulatedText: '',
  });
  const abortRef = useRef<AbortController | null>(null);

  const generate = useCallback(
    async (request: StreamRequest) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setState({ phase: 'connecting', searchCount: 0, accumulatedText: '' });

      try {
        const settingsRaw = localStorage.getItem('msceph_settings');
        if (!settingsRaw) throw new Error('No API credentials configured');
        const settings = JSON.parse(settingsRaw);

        const res = await fetch('/api/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ credentials: settings, ...request }),
          signal: controller.signal,
        });

        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.error || `HTTP ${res.status}`);
        }

        const reader = res.body?.getReader();
        if (!reader) throw new Error('No response body');

        const decoder = new TextDecoder();
        let buffer = '';
        let accumulated = '';
        let searches = 0;

        const setPhase = (phase: StreamPhase) =>
          setState((prev) => ({ ...prev, phase }));

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() ?? '';

          let eventType = '';
          for (const line of lines) {
            if (line.startsWith('event: ')) {
              eventType = line.slice(7);
            } else if (line.startsWith('data: ') && eventType) {
              try {
                const data = JSON.parse(line.slice(6));

                switch (eventType) {
                  case 'search-start':
                    searches++;
                    setState((prev) => ({
                      ...prev,
                      phase: 'searching',
                      searchCount: searches,
                    }));
                    break;
                  case 'search-complete':
                    break;
                  case 'text-delta':
                    accumulated += data.delta ?? '';
                    setState((prev) => ({
                      ...prev,
                      phase: 'generating',
                      accumulatedText: accumulated,
                    }));
                    break;
                  case 'text-done':
                    accumulated = data.text ?? accumulated;
                    setState((prev) => ({
                      ...prev,
                      accumulatedText: accumulated,
                    }));
                    break;
                  case 'response-complete':
                    setState((prev) => ({
                      ...prev,
                      phase: 'complete',
                      accumulatedText: accumulated,
                    }));
                    options?.onComplete?.(accumulated);
                    break;
                  case 'error':
                    setState((prev) => ({
                      ...prev,
                      phase: 'error',
                      error: data.message,
                    }));
                    options?.onError?.(data.message);
                    break;
                }
              } catch {
                // skip malformed JSON lines
              }
              eventType = '';
            }
          }
        }

        setState((prev) =>
          prev.phase !== 'complete' && prev.phase !== 'error'
            ? { ...prev, phase: 'complete', accumulatedText: accumulated }
            : prev
        );
        if (accumulated) options?.onComplete?.(accumulated);
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
        const message = err instanceof Error ? err.message : 'Unknown error';
        setState((prev) => ({ ...prev, phase: 'error', error: message }));
        options?.onError?.(message);
      }
    },
    [options]
  );

  const cancel = useCallback(() => {
    abortRef.current?.abort();
    setState((prev) => ({ ...prev, phase: 'idle' }));
  }, []);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    setState({ phase: 'idle', searchCount: 0, accumulatedText: '' });
  }, []);

  return { state, generate, cancel, reset };
}
