'use client';

import { useState } from 'react';
import { Loader2, CheckCircle2, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSettingsContext } from '@/providers/settings-provider';

export function ConnectionTester() {
  const { settings, connectionStatus, setConnectionStatus, updateSettings } = useSettingsContext();
  const [latency, setLatency] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const testConnection = async () => {
    if (!settings?.endpoint || !settings?.apiKey || !settings?.deploymentName) return;

    setConnectionStatus('testing');
    setError(null);
    const start = Date.now();

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          credentials: {
            endpoint: settings.endpoint,
            apiKey: settings.apiKey,
            deploymentName: settings.deploymentName,
          },
          mode: 'validate',
        }),
      });

      const data = await res.json();
      const elapsed = Date.now() - start;
      setLatency(elapsed);

      if (res.ok && data.status === 'connected') {
        setConnectionStatus('connected');
        updateSettings({ ...settings, lastValidated: new Date().toISOString() });
      } else {
        setConnectionStatus('failed');
        setError(data.error || 'Connection failed');
      }
    } catch (err) {
      setConnectionStatus('failed');
      setError(err instanceof Error ? err.message : 'Network error');
    }
  };

  return (
    <div className="space-y-3">
      <Button onClick={testConnection} disabled={connectionStatus === 'testing'} variant="outline">
        {connectionStatus === 'testing' && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Test Connection
      </Button>

      {connectionStatus === 'connected' && (
        <div className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400">
          <CheckCircle2 className="h-4 w-4" />
          Connected{latency ? ` (${latency}ms)` : ''}
        </div>
      )}

      {connectionStatus === 'failed' && (
        <div className="flex items-center gap-2 text-sm text-red-600 dark:text-red-400">
          <XCircle className="h-4 w-4" />
          {error || 'Connection failed'}
        </div>
      )}
    </div>
  );
}
