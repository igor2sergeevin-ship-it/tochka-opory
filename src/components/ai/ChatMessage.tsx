import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import remarkGfm from 'remark-gfm';
import rehypeKatex from 'rehype-katex';
import { Check, Copy, Download, Repeat } from 'lucide-react';
import type { ChatMessage as ChatMessageType } from '../../types';

interface ChatMessageProps {
  message: ChatMessageType;
  disableActions: boolean;
  onSimilarTask: (prompt: string) => void;
}

function downloadFile(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function ChatMessage({ message, disableActions, onSimilarTask }: ChatMessageProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard API may be blocked
    }
  };

  const slugDate = new Date(message.timestamp).toISOString().slice(0, 10);

  if (message.role === 'user') {
    return (
      <div className="msg-bubble msg-user">
        <div className="msg-meta" style={{ justifyContent: 'flex-end' }}>
          <span>Ты · {message.subject}</span>
        </div>
        <div style={{ whiteSpace: 'pre-wrap' }}>{message.content}</div>
      </div>
    );
  }

  return (
    <div className={`msg-bubble msg-assistant ${message.isError ? 'msg-error' : ''}`}>
      <div className="msg-meta">
        <span>ИИ-наставник · {message.subject}</span>
      </div>

      <div className="md-content">
        <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeKatex]}>
          {message.content}
        </ReactMarkdown>
        {message.streaming && <span className="streaming-cursor" aria-label="Генерация ответа" />}
      </div>

      {message.isDemo && !message.streaming && (
        <div className="msg-demo-note">
          Локальная демо-подсказка. На развёрнутом сайте с подключённым серверным ИИ ответы формируются на любые вопросы в реальном времени.
        </div>
      )}

      {!message.streaming && !message.isError && message.id !== 'welcome' && (
        <div className="msg-actions">
          <button
            type="button"
            className="btn btn-secondary btn-xs"
            disabled={disableActions}
            onClick={() =>
              onSimilarTask(
                `Дай 1–2 похожие задачи для закрепления по теме «${message.subject}» (на основе предыдущего ответа) без подсказок и ответов.`,
              )
            }
          >
            <Repeat size={13} />
            Похожая задача
          </button>

          <button
            type="button"
            className="btn btn-secondary btn-xs"
            onClick={() =>
              downloadFile(
                `# Конспект — Точка Опоры (${message.subject})\n\n${message.content}\n`,
                `konspekt-${slugDate}.md`,
                'text/markdown;charset=utf-8',
              )
            }
          >
            <Download size={13} />
            Сохранить .md
          </button>

          <button
            type="button"
            className="btn btn-ghost btn-xs"
            onClick={() =>
              downloadFile(
                `Конспект — Точка Опоры (${message.subject})\n\n${message.content}\n`,
                `konspekt-${slugDate}.txt`,
                'text/plain;charset=utf-8',
              )
            }
          >
            .txt
          </button>

          <button type="button" className="btn btn-ghost btn-xs" onClick={handleCopy}>
            {copied ? <Check size={13} /> : <Copy size={13} />}
            {copied ? 'Скопировано' : 'Копировать'}
          </button>
        </div>
      )}
    </div>
  );
}
