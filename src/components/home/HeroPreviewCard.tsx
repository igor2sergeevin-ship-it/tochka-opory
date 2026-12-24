import { useState } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { SUBJECTS } from '../../data/subjects';
import type { SubjectName } from '../../types';

interface HeroPreviewCardProps {
  onAskAi: (subject: SubjectName, prompt: string) => void;
}

export function HeroPreviewCard({ onAskAi }: HeroPreviewCardProps) {
  const [selectedKey, setSelectedKey] = useState(SUBJECTS[0].key);
  const current = SUBJECTS.find((s) => s.key === selectedKey) || SUBJECTS[0];

  return (
    <div className="card card-highlight hero-preview">
      <div className="preview-top">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className={`subj-badge ${current.badgeClass}`}>{current.name}</span>
          <span className="mono" style={{ fontSize: 11.5, color: 'var(--faint)' }}>
            {current.grades}
          </span>
        </div>
        <span className="mono" style={{ fontSize: 11.5, color: 'var(--accent)' }}>
          пример разбора
        </span>
      </div>

      <div className="preview-tabs" role="tablist" aria-label="Пример разбора по предмету">
        {SUBJECTS.slice(0, 4).map((s) => (
          <button
            key={s.key}
            type="button"
            role="tab"
            aria-selected={s.key === current.key}
            className={`chip ${s.key === current.key ? 'active' : ''}`}
            style={{ padding: '5px 11px', fontSize: 12 }}
            onClick={() => setSelectedKey(s.key)}
          >
            {s.name === 'Информатика' ? 'Инф.' : s.name}
          </button>
        ))}
      </div>

      <div className="preview-formula-box">
        <div className="preview-question">{current.sampleQuestion}</div>
        <div className="preview-math">{current.formulaPreview}</div>
        <div className="preview-steps">
          {current.sampleSteps.map((st) => (
            <div className="preview-step" key={st.num}>
              <span className="mono">{st.num}</span>
              <span>{st.text}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="preview-footer">
        <span className="mono" style={{ color: 'var(--text-soft)', fontSize: 12 }}>
          {current.sampleResult}
        </span>
        <button
          type="button"
          className="btn btn-secondary btn-xs"
          onClick={() => onAskAi(current.name, current.sampleQuestion)}
        >
          <Sparkles size={13} />
          Разобрать в ИИ
          <ArrowRight size={13} />
        </button>
      </div>
    </div>
  );
}
