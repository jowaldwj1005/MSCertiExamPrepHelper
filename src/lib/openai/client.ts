import { AzureOpenAI } from 'openai';

const DEFAULT_API_VERSION = '2025-04-01-preview';

interface ClientCredentials {
  endpoint: string;
  apiKey: string;
  deploymentName: string;
}

function extractBaseEndpoint(raw: string): string {
  try {
    const url = new URL(raw);
    return `${url.protocol}//${url.host}`;
  } catch {
    return raw.replace(/\/openai\/.*$/, '').replace(/\/$/, '');
  }
}

export function createAzureClient(credentials: ClientCredentials): AzureOpenAI {
  const endpoint = extractBaseEndpoint(credentials.endpoint);

  return new AzureOpenAI({
    endpoint,
    apiKey: credentials.apiKey,
    apiVersion: DEFAULT_API_VERSION,
  });
}
