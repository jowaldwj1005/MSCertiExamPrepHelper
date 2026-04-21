'use client';

import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useSettingsContext } from '@/providers/settings-provider';
import { ConnectionTester } from './connection-tester';
import { Eye, EyeOff, Save } from 'lucide-react';
import { toast } from 'sonner';

export function BYOKForm() {
  const { settings, updateSettings, resetSettings } = useSettingsContext();
  const [endpoint, setEndpoint] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [deploymentName, setDeploymentName] = useState('');
  const [showKey, setShowKey] = useState(false);

  useEffect(() => {
    if (settings) {
      setEndpoint(settings.endpoint);
      setApiKey(settings.apiKey);
      setDeploymentName(settings.deploymentName);
    }
  }, [settings]);

  const handleSave = () => {
    if (!endpoint || !apiKey || !deploymentName) {
      toast.error('All fields are required');
      return;
    }
    let cleaned = endpoint.trim();
    try {
      const url = new URL(cleaned);
      cleaned = `${url.protocol}//${url.host}`;
    } catch {
      // keep as-is if not a valid URL
    }
    updateSettings({ endpoint: cleaned, apiKey, deploymentName });
    setEndpoint(cleaned);
    toast.success('Settings saved');
  };

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>Azure OpenAI Configuration</CardTitle>
        <CardDescription>
          Enter your Azure OpenAI credentials. These are stored only in your browser&apos;s local storage
          and sent directly to Azure with each request.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="endpoint">Endpoint</Label>
          <Input
            id="endpoint"
            placeholder="https://your-resource.openai.azure.com/"
            value={endpoint}
            onChange={(e) => setEndpoint(e.target.value)}
          />
          <p className="text-xs text-muted-foreground">
            Just the base URL, e.g. <code className="bg-muted px-1 rounded">https://your-resource.cognitiveservices.azure.com</code> — extra path segments are stripped automatically.
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="apiKey">API Key</Label>
          <div className="relative">
            <Input
              id="apiKey"
              type={showKey ? 'text' : 'password'}
              placeholder="Your Azure OpenAI API key"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute right-0 top-0 h-full"
              onClick={() => setShowKey(!showKey)}
            >
              {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </Button>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="deployment">Deployment Name</Label>
          <Input
            id="deployment"
            placeholder="e.g., gpt-4.1, gpt-5.4"
            value={deploymentName}
            onChange={(e) => setDeploymentName(e.target.value)}
          />
          <p className="text-xs text-muted-foreground">
            The model deployment name in your Azure OpenAI resource
          </p>
        </div>

        <div className="flex items-center gap-3 pt-2">
          <Button onClick={handleSave}>
            <Save className="mr-2 h-4 w-4" />
            Save
          </Button>
          <Button variant="outline" onClick={resetSettings}>
            Reset
          </Button>
        </div>

        <div className="pt-4 border-t">
          <ConnectionTester />
        </div>
      </CardContent>
    </Card>
  );
}
