# MS Cert Exam Prep Helper

AI-powered Microsoft certification exam preparation app. Uses Azure OpenAI Responses API with built-in web search to generate realistic exam questions grounded in live MS Learn documentation and community brain dumps.

## Supported Exams

- **PL-600** - Microsoft Power Platform Solution Architect
- **AB-100** - Agentic AI Business Solutions Architect

## Features

- **Quick Quiz** - Pick a skill area, get AI-generated questions with detailed explanations and MS Learn citations
- **Exam Simulation** - Full timed mock exam with weighted skill distribution, question flagging, and score report (pass/fail at 700)
- **Gotcha Drill** - Deliberately tricky questions targeting licensing gotchas, marketing-heavy distractors, and common misconceptions
- **Progress Dashboard** - Per-skill accuracy tracking, weak spot identification, session history
- **Question Bank** - Browse, filter, and review all generated questions
- **BYOK** - Bring Your Own Key: uses your Azure OpenAI credentials, zero backend costs

## How It Works

The app sends prompts to Azure OpenAI's Responses API with `web_search` enabled. The model searches MS Learn docs and exam community forums in real-time, then generates questions that match Microsoft's exact exam style: scenario-heavy, marketing-positive correct answers, and realistic distractors.

All data (credentials, questions, progress) is stored in browser localStorage. No backend, no accounts, no telemetry.

## Tech Stack

- Next.js 16 (App Router) + TypeScript
- Tailwind CSS + shadcn/ui (v4, base-ui)
- Azure OpenAI Responses API via `openai` npm package (`AzureOpenAI` class)
- Browser localStorage for persistence

## Getting Started

```bash
npm install
npm run dev
```

Open http://localhost:3000 and configure your Azure OpenAI credentials:

1. **Endpoint** - Your Azure OpenAI resource base URL (e.g. `https://your-resource.cognitiveservices.azure.com`)
2. **API Key** - Your Azure OpenAI API key
3. **Deployment Name** - The model deployment name (e.g. `gpt-5.4-global`, `gpt-4.1`)

The model must support the Responses API with `web_search` tool.

## Requirements

- Node.js 18+
- An Azure OpenAI resource with a deployed model (GPT-4o, GPT-4.1, GPT-5 series)
- Web search / Bing grounding enabled on the Azure OpenAI resource
