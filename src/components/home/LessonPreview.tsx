import { useState } from 'react';
import { CheckCircle2, FileText } from 'lucide-react';
import { LESSON_FORMAT_TABS } from '../../data/content';

export function LessonPreview() {
  const [activeId, setActiveId] = useState(LESSON_FORMAT_TABS[0].id);
  const tab = LESSON_FORMAT_TABS.find((t) => t.id === activeId) || LESSON_FORMAT_TABS[0];

  return (
    <section className="block-section">
      <div className="block-head">
        <div>
          <h2>Что именно ты получаешь на занятиях</h2>
          <p className="block-sub">
            Переключи вкладку, чтобы посмотреть структуру урока, конспекта-шпаргалки и подготовки к СОР/СОЧ.
          </p>
        </div>
      </div>

      <div className="lesson-tabs" role="tablist" aria-label="Формат обучения">
        {LESSON_FORMAT_TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={item.id === activeId}
            className={`chip ${item.id === activeId ? 'active' : ''}`}
            onClick={() => setActiveId(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="card card-highlight">
        <div className="lesson-preview-grid">
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <h3 style={{ fontSize: 22, marginBottom: 10 }}>{tab.title}</h3>
            <p style={{ fontSize: 14.5, color: 'var(--muted)', lineHeight: 1.6 }}>{tab.desc}</p>
            <ul className="lesson-checklist">
              {tab.checklist.map((line) => (
                <li key={line}>
                  <CheckCircle2 size={17} />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="notes-mockup">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 13, fontWeight: 600 }}>
                <FileText size={15} color="var(--accent)" />
                {tab.previewTitle}
              </span>
              <span className="subj-badge subj-math mono" style={{ fontSize: 11 }}>
                {tab.previewBadge}
              </span>
            </div>
            <pre className="notes-code">{tab.previewCode}</pre>
            <div style={{ fontSize: 12, color: 'var(--muted)' }}>{tab.previewFooter}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
