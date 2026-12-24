// Cloudflare Pages Function: functions/api/chat.ts
// Serverless SSE proxy for «Точка Опоры».
// API keys are read ONLY from Cloudflare environment variables (never from the client).

export interface Env {
  GEMINI_API_KEY?: string;
  GEMINI_MODEL?: string;
  OPENAI_API_KEY?: string;
  OPENAI_BASE_URL?: string;
  OPENAI_MODEL?: string;
}

interface ChatHistoryItem {
  role: 'user' | 'assistant';
  content: string;
}

interface ChatRequestBody {
  message?: string;
  subject?: string;
  history?: ChatHistoryItem[];
  stream?: boolean;
}

const MAX_MESSAGE_LENGTH = 1000;
const REQUEST_TIMEOUT_MS = 25000;

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}

function buildSystemPrompt(subject: string): string {
  return [
    'Ты — дружелюбный школьный ИИ-наставник проекта «Точка Опоры» для учеников 9–11 классов (Казахстан, подготовка к СОР/СОЧ и экзаменам).',
    `Текущий предмет: ${subject}.`,
    'Правила ответа:',
    '- Объясняй спокойно, по шагам и понятным языком без лишней воды.',
    '- Используй Markdown для структуры (списки, жирный шрифт, блоки кода для информатики).',
    '- Все математические, физические и химические формулы записывай в LaTeX: $...$ для строчных и $$...$$ для выключных.',
    '- Если ученик просит похожую задачу — дай 1–2 аналогичных примера без решений и без подсказок.',
  ].join('\n');
}

function sseHeaders(): HeadersInit {
  return {
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
  };
}

function encodeSseChunk(text: string): Uint8Array {
  return new TextEncoder().encode(`data: ${JSON.stringify({ text })}\n\n`);
}

function encodeSseDone(): Uint8Array {
  return new TextEncoder().encode('data: [DONE]\n\n');
}

async function handleGeminiStream(
  apiKey: string,
  model: string,
  systemPrompt: string,
  message: string,
  history: ChatHistoryItem[],
  signal: AbortSignal,
): Promise<Response> {
  const contents = [
    ...history.map((item) => ({
      role: item.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: item.content.slice(0, 1500) }],
    })),
    { role: 'user', parts: [{ text: message }] },
  ];

  const upstream = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model,
    )}:streamGenerateContent?alt=sse&key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents,
        generationConfig: { temperature: 0.55, maxOutputTokens: 1200 },
      }),
      signal,
    },
  );

  if (!upstream.ok || !upstream.body) {
    const status = upstream.status === 429 ? 429 : 502;
    return jsonResponse({ error: `AI upstream error (${upstream.status})` }, status);
  }

  const reader = upstream.body.getReader();
  const decoder = new TextDecoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let buffer = '';
      try {
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed.startsWith('data:')) continue;
            const raw = trimmed.slice(5).trim();
            if (!raw || raw === '[DONE]') continue;
            try {
              const parsed = JSON.parse(raw) as {
                candidates?: Array<{
                  content?: { parts?: Array<{ text?: string }> };
                }>;
              };
              const text = parsed.candidates?.[0]?.content?.parts?.[0]?.text;
              if (text) controller.enqueue(encodeSseChunk(text));
            } catch {
              // Skip partial JSON frames
            }
          }
        }
        controller.enqueue(encodeSseDone());
      } catch (err) {
        controller.enqueue(
          new TextEncoder().encode(
            `data: ${JSON.stringify({ error: (err as Error).message || 'Stream interrupted' })}\n\n`,
          ),
        );
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, { headers: sseHeaders() });
}

async function handleOpenAiCompatibleStream(
  apiKey: string,
  baseUrl: string,
  model: string,
  systemPrompt: string,
  message: string,
  history: ChatHistoryItem[],
  signal: AbortSignal,
): Promise<Response> {
  const endpoint = `${baseUrl.replace(/\/$/, '')}/chat/completions`;
  const messages = [
    { role: 'system', content: systemPrompt },
    ...history.map((item) => ({
      role: item.role,
      content: item.content.slice(0, 1500),
    })),
    { role: 'user', content: message },
  ];

  const upstream = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.55,
      max_tokens: 1200,
      stream: true,
    }),
    signal,
  });

  if (!upstream.ok || !upstream.body) {
    const status = upstream.status === 429 ? 429 : 502;
    return jsonResponse({ error: `AI upstream error (${upstream.status})` }, status);
  }

  const reader = upstream.body.getReader();
  const decoder = new TextDecoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let buffer = '';
      try {
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed.startsWith('data:')) continue;
            const raw = trimmed.slice(5).trim();
            if (!raw || raw === '[DONE]') continue;
            try {
              const parsed = JSON.parse(raw) as {
                choices?: Array<{ delta?: { content?: string } }>;
              };
              const text = parsed.choices?.[0]?.delta?.content;
              if (text) controller.enqueue(encodeSseChunk(text));
            } catch {
              // Skip partial JSON frames
            }
          }
        }
        controller.enqueue(encodeSseDone());
      } catch (err) {
        controller.enqueue(
          new TextEncoder().encode(
            `data: ${JSON.stringify({ error: (err as Error).message || 'Stream interrupted' })}\n\n`,
          ),
        );
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, { headers: sseHeaders() });
}

export const onRequestPost: PagesFunction<Env> = async (context) => {
  try {
    const body = (await context.request.json()) as ChatRequestBody;
    const message = (body.message || '').trim();
    const subject = (body.subject || 'Любой предмет').trim().slice(0, 60);
    const history = Array.isArray(body.history) ? body.history.slice(-6) : [];

    if (!message || message.length > MAX_MESSAGE_LENGTH) {
      return jsonResponse(
        { error: `Некорректная длина сообщения (1–${MAX_MESSAGE_LENGTH} символов).` },
        400,
      );
    }

    const systemPrompt = buildSystemPrompt(subject);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      if (context.env.GEMINI_API_KEY) {
        const model = context.env.GEMINI_MODEL || 'gemini-2.5-flash';
        return await handleGeminiStream(
          context.env.GEMINI_API_KEY,
          model,
          systemPrompt,
          message,
          history,
          controller.signal,
        );
      }

      if (context.env.OPENAI_API_KEY) {
        const baseUrl = context.env.OPENAI_BASE_URL || 'https://api.openai.com/v1';
        const model = context.env.OPENAI_MODEL || 'gpt-4o-mini';
        return await handleOpenAiCompatibleStream(
          context.env.OPENAI_API_KEY,
          baseUrl,
          model,
          systemPrompt,
          message,
          history,
          controller.signal,
        );
      }

      return jsonResponse(
        { error: 'API key is not configured on the server.' },
        503,
      );
    } finally {
      clearTimeout(timeoutId);
    }
  } catch (err) {
    if ((err as Error).name === 'AbortError') {
      return jsonResponse({ error: 'Upstream timeout' }, 504);
    }
    return jsonResponse({ error: 'Internal server error' }, 500);
  }
};
