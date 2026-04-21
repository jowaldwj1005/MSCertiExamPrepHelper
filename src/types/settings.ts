export interface BYOKSettings {
  endpoint: string;
  apiKey: string;
  deploymentName: string;
  lastValidated?: string;
}

export type ConnectionStatus = 'untested' | 'testing' | 'connected' | 'failed';

export interface ConnectionTestResult {
  status: ConnectionStatus;
  latencyMs?: number;
  modelName?: string;
  error?: string;
}
