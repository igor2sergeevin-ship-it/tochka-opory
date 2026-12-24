import { useCallback, useEffect, useRef, useState } from 'react';
import { buildLocalFallbackReply } from '../data/prompts';
import type { ChatMessage } from '../types';

const STORAGE_KEY = 'tochka_chat_history_v2';
const MAX_LENGTH = 1000;
const DEBOUNCE_MS = 900;

function createWelcomeMessage(subject = 'Любой предмет'): ChatMessage {
  return {
    id: 'welcome',
    role: 'assistant',
    subject,
    timestamp: Date.now(),
    content:
      'Привет! Я ИИ-помощник «Точки Опоры». Выбери предмет слева или просто напиши условие задачи — разберём тему по шагам с формулами.\n\nПосле ответа можно нажать **«Похожая задача»** для закрепления или **«Сохранить конспект»**, чтобы скачать шпаргалку в `.md` или `.txt`.',
  };
}

function loadHistory(): ChatMessage[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [createWelcomeMessage()];
    const parsed = JSON.parse(raw) as ChatMessage[];
    if (!Array.isArray(parsed) || parsed.length === 0) return [createWelcomeMessage()];
    return parsed.map((m) => ({ ...m, streaming: false }));
  } catch {
    return [createWelcomeMessage()];
  }
}

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>(loadHistory);
  const [isGenerating, setIsGenerating] = useState(false);
  const [lastError, setLastError] = useState<string | null>(null);
  const lastSendAtRef = useRef<number>(0);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    try {
      const toStore = messages.slice(-30).map((m) => ({ ...m, streaming: false }));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toStore));
    } catch {
      // Ignore storage errors
    }
  }, [messages]);

  const updateMessage = useCallback((id: string, patch: Partial<ChatMessage>) => {
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  }, []);

  const streamLocalText = useCallback(
    async (id: string, fullText: string, isDemo: boolean) => {
      const chunks = fullText.match(/.{1,14}(\s|$)|.{1,14}/gs) || [fullText];
      let acc = '';
      for (const chunk of chunks) {
        acc += chunk;
        updateMessage(id, { content: acc, streaming: true, isDemo });
        await new Promise((r) => window.setTimeout(r, 18));
      }
      updateMessage(id, { content: fullText, streaming: false, isDemo });
    },
    [updateMessage],
  );

  const sendMessage = useCallback(
    async (rawText: string, subject: string) => {
      const text = rawText.trim();
      if (!text || isGenerating) return;

      const now = Date.now();
      if (now - lastSendAtRef.current < DEBOUNCE_MS) return;
      lastSendAtRef.current = now;

      if (text.length > MAX_LENGTH) {
        setLastError(`Сообщение слишком длинное (максимум ${MAX_LENGTH} символов).`);
        return;
      }

      setLastError(null);
      setIsGenerating(true);

      const userMsg: ChatMessage = {
        id: `u-${now}`,
        role: 'user',
        subject,
        content: text,
        timestamp: now,
      };

      const aiId = `a-${now + 1}`;
      const placeholderMsg: ChatMessage = {
        id: aiId,
        role: 'assistant',
        subject,
        content: '',
        timestamp: now + 1,
        streaming: true,
      };

      setMessages((prev) => [...prev, userMsg, placeholderMsg]);

      const historyPayload = messages
        .filter((m) => !m.isError && m.id !== 'welcome')
        .slice(-6)
        .map((m) => ({ role: m.role, content: m.content }));

      const controller = new AbortController();
      abortRef.current = controller;
      const timeoutId = window.setTimeout(() => controller.abort(), 30000);

      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: text,
            subject,
            history: historyPayload,
            stream: true,
          }),
          signal: controller.signal,
        });

        window.clearTimeout(timeoutId);

        if (res.status === 429) {
          updateMessage(aiId, {
            content: 'Слишком много запросов подряд. Подожди около минуты и попробуй снова.',
            streaming: false,
            isError: true,
          });
          setIsGenerating(false);
          return;
        }

        if (res.status === 503 || res.status === 404 || res.status === 405) {
          // Server endpoint is not configured yet (e.g. static preview or missing env key)
          const fallback = buildLocalFallbackReply(text, subject);
          await streamLocalText(aiId, fallback, true);
          setIsGenerating(false);
          return;
        }

        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }

        const contentType = res.headers.get('content-type') || '';

        if (contentType.includes('text/event-stream') && res.body) {
          const reader = res.body.getReader();
          const decoder = new TextDecoder();
          let buffer = '';
          let fullText = '';

          while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });

            const lines = buffer.split('\n');
            buffer = lines.pop() || '';

            for (const line of lines) {
              const trimmed = line.trim();
              if (!trimmed.startsWith('data:')) continue;
              const data = trimmed.slice(5).trim();
              if (data === '[DONE]') continue;
              try {
                const parsed = JSON.parse(data) as { text?: string; error?: string };
                if (parsed.error) throw new Error(parsed.error);
                if (parsed.text) {
                  fullText += parsed.text;
                  updateMessage(aiId, { content: fullText, streaming: true });
                }
              } catch {
                // Ignore malformed SSE fragments
              }
            }
          }

          updateMessage(aiId, {
            content: fullText || 'Не удалось сформировать ответ. Попробуй переформулировать вопрос.',
            streaming: false,
          });
        } else {
          const data = (await res.json()) as { reply?: string };
          const reply = data.reply || 'Не удалось сформировать ответ.';
          await streamLocalText(aiId, reply, false);
        }
      } catch (err) {
        window.clearTimeout(timeoutId);
        if ((err as Error).name === 'AbortError') {
          updateMessage(aiId, {
            content: 'Превышено время ожидания ответа от сервера. Попробуй задать вопрос короче.',
            streaming: false,
            isError: true,
          });
        } else {
          // Graceful static fallback so UI stays genuinely helpful during offline demos
          const fallback = buildLocalFallbackReply(text, subject);
          await streamLocalText(aiId, fallback, true);
        }
      } finally {
        abortRef.current = null;
        setIsGenerating(false);
      }
    },
    [isGenerating, messages, streamLocalText, updateMessage],
  );

  const clearHistory = useCallback((subject = 'Любой предмет') => {
    abortRef.current?.abort();
    setIsGenerating(false);
    setLastError(null);
    setMessages([createWelcomeMessage(subject)]);
  }, []);

  const stopGenerating = useCallback(() => {
    abortRef.current?.abort();
    setIsGenerating(false);
  }, []);

  return {
    messages,
    isGenerating,
    lastError,
    maxLength: MAX_LENGTH,
    sendMessage,
    clearHistory,
    stopGenerating,
  };
}
