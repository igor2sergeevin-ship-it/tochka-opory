import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { ArrowUp, Lightbulb, Sparkles, Square, Trash2 } from 'lucide-react';
import { QUICK_PROMPTS } from '../../data/prompts';
import { SUBJECT_LIST } from '../../data/subjects';
import { useChat } from '../../hooks/useChat';
import type { SubjectName } from '../../types';
import { ChatMessage } from './ChatMessage';
import { PomodoroCard } from './PomodoroCard';

interface AiSectionProps {
  pendingPrompt?: { subject: SubjectName; text: string; nonce: number } | null;
  onConsumePending?: () => void;
}

export function AiSection({ pendingPrompt, onConsumePending }: AiSectionProps) {
  const [subject, setSubject] = useState<'Любой предмет' | SubjectName>('Любой предмет');
  const [input, setInput] = useState('');
  const {
    messages,
    isGenerating,
    lastError,
    maxLength,
    sendMessage,
    clearHistory,
    stopGenerating,
  } = useChat();
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages]);

  useEffect(() => {
    if (!pendingPrompt) return;
    setSubject(pendingPrompt.subject);
    sendMessage(pendingPrompt.text, pendingPrompt.subject);
    onConsumePending?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingPrompt?.nonce]);

  const sortedPrompts = [...QUICK_PROMPTS].sort((a, b) => {
    if (subject === 'Любой предмет') return 0;
    return (b.subject === subject ? 1 : 0) - (a.subject === subject ? 1 : 0);
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isGenerating) return;
    const text = input;
    setInput('');
    sendMessage(text, subject);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!input.trim() || isGenerating) return;
      const text = input;
      setInput('');
      sendMessage(text, subject);
    }
  };

  return (
    <div className="section-view">
      <div className="page-head">
        <h2>ИИ-помощник</h2>
        <p>
          Объясняет сложные темы простыми словами, поддерживает формулы и Markdown, генерирует похожие задачи и сохраняет ответы в конспект.
        </p>
      </div>

      <div className="ai-layout">
        {/* Sidebar: Subject + Quick examples + Pomodoro (NO developer/API key UI) */}
        <aside className="ai-sidebar">
          <div className="card">
            <label className="field-label" htmlFor="ai-subject-select">
              Предмет
            </label>
            <select
              id="ai-subject-select"
              className="select"
              value={subject}
              onChange={(e) => setSubject(e.target.value as 'Любой предмет' | SubjectName)}
            >
              <option value="Любой предмет">Любой предмет</option>
              {SUBJECT_LIST.filter((s) => s !== 'Все').map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontSize: 12.5,
                fontWeight: 500,
                color: 'var(--muted)',
                marginTop: 16,
              }}
            >
              <Lightbulb size={14} color="var(--accent)" />
              Быстрые примеры
            </div>
            <div className="quick-prompts">
              {sortedPrompts.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  className="quick-prompt-btn"
                  disabled={isGenerating}
                  onClick={() => {
                    const nextSubj = item.subject === 'Любой предмет' ? subject : item.subject;
                    setSubject(nextSubj);
                    sendMessage(item.prompt, nextSubj);
                  }}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <PomodoroCard subject={subject} />
        </aside>

        {/* Main Chat Card */}
        <div className="card card-highlight chat-card">
          <div className="chat-header">
            <div className="chat-title-wrap">
              <div className={`ai-status-icon ${isGenerating ? 'generating' : ''}`}>
                <Sparkles size={17} />
              </div>
              <div>
                <strong style={{ display: 'block', fontSize: 14.5 }}>Чат с ИИ-наставником</strong>
                <span style={{ fontSize: 12, color: 'var(--muted)' }}>
                  {isGenerating
                    ? 'Формулирует пошаговый ответ...'
                    : `Готов помочь · ${subject}`}
                </span>
              </div>
            </div>

            <button
              type="button"
              className="btn btn-secondary btn-xs"
              onClick={() => clearHistory(subject)}
              title="Очистить историю чата"
            >
              <Trash2 size={13} />
              Очистить
            </button>
          </div>

          <div className="chat-messages" role="log" aria-live="polite">
            {messages.map((msg) => (
              <ChatMessage
                key={msg.id}
                message={msg}
                disableActions={isGenerating}
                onSimilarTask={(prompt) => sendMessage(prompt, msg.subject || subject)}
              />
            ))}
            <div ref={messagesEndRef} />
          </div>

          <form className="chat-composer" onSubmit={handleSubmit}>
            {lastError && (
              <div style={{ fontSize: 12.5, color: 'var(--danger)' }}>{lastError}</div>
            )}
            <div className="chat-composer-row">
              <textarea
                className="textarea"
                rows={1}
                maxLength={maxLength}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Напиши тему, вопрос или условие задачи..."
                aria-label="Сообщение для ИИ-помощника"
              />
              {isGenerating ? (
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ height: 44 }}
                  onClick={stopGenerating}
                  title="Остановить генерацию"
                >
                  <Square size={15} />
                  Стоп
                </button>
              ) : (
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ height: 44 }}
                  disabled={!input.trim()}
                >
                  <ArrowUp size={17} />
                  Отправить
                </button>
              )}
            </div>
            <div className="chat-hints">
              <span>Enter — отправить · Shift + Enter — новая строка</span>
              <span className="mono">
                {input.length}/{maxLength}
              </span>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
