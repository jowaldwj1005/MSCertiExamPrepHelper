import { NextRequest, NextResponse } from 'next/server';
import { createAzureClient } from '@/lib/openai/client';
import { buildPrompt, type GenerateMode } from '@/lib/openai/prompts/prompt-builder';

interface GenerateRequest {
  credentials: {
    endpoint: string;
    apiKey: string;
    deploymentName: string;
  };
  mode: GenerateMode;
  examId?: string;
  skillAreaId?: string;
  questionCount?: number;
  userInput?: string;
  previousStems?: string[];
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as GenerateRequest;
    const { credentials, mode } = body;

    if (!credentials?.endpoint || !credentials?.apiKey || !credentials?.deploymentName) {
      return NextResponse.json({ error: 'Missing credentials' }, { status: 400 });
    }

    const client = createAzureClient(credentials);

    if (mode === 'validate') {
      try {
        const start = Date.now();
        await client.responses.create({
          model: credentials.deploymentName,
          input: 'Respond with just "ok".',
        });
        return NextResponse.json({
          status: 'connected',
          latencyMs: Date.now() - start,
        });
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Connection failed';
        return NextResponse.json({ status: 'failed', error: message }, { status: 502 });
      }
    }

    if (!body.examId) {
      return NextResponse.json({ error: 'Missing examId' }, { status: 400 });
    }

    const prompt = buildPrompt({
      mode,
      examId: body.examId!,
      skillAreaId: body.skillAreaId,
      questionCount: body.questionCount,
      userInput: body.userInput,
      previousStems: body.previousStems,
    });

    const stream = await client.responses.create({
      model: credentials.deploymentName,
      tools: [{ type: 'web_search' as const }],
      input: prompt,
      stream: true,
    });

    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      async start(controller) {
        try {
          for await (const event of stream) {
            let sseData: string | null = null;

            if (event.type === 'response.output_text.delta') {
              sseData = `event: text-delta\ndata: ${JSON.stringify({ delta: (event as { delta?: string }).delta ?? '' })}\n\n`;
            } else if (event.type === 'response.output_text.done') {
              sseData = `event: text-done\ndata: ${JSON.stringify({ text: (event as { text?: string }).text ?? '' })}\n\n`;
            } else if (event.type === 'response.completed') {
              sseData = `event: response-complete\ndata: ${JSON.stringify({ id: (event as { response?: { id?: string } }).response?.id ?? '' })}\n\n`;
            } else if (event.type === 'response.failed') {
              sseData = `event: error\ndata: ${JSON.stringify({ message: 'Response generation failed' })}\n\n`;
            } else if (event.type === 'response.output_item.added') {
              const item = event as { item?: { type?: string } };
              if (item.item?.type === 'web_search_call') {
                sseData = `event: search-start\ndata: ${JSON.stringify({ type: 'web_search' })}\n\n`;
              }
            } else if (event.type === 'response.output_item.done') {
              const item = event as { item?: { type?: string } };
              if (item.item?.type === 'web_search_call') {
                sseData = `event: search-complete\ndata: ${JSON.stringify({ type: 'web_search' })}\n\n`;
              }
            }

            if (sseData) {
              controller.enqueue(encoder.encode(sseData));
            }
          }
          controller.close();
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Stream error';
          controller.enqueue(
            encoder.encode(`event: error\ndata: ${JSON.stringify({ message })}\n\n`)
          );
          controller.close();
        }
      },
    });

    return new Response(readable, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Internal error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
