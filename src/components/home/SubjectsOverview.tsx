import { ArrowRight, Sparkles } from 'lucide-react';
import { SUBJECTS } from '../../data/subjects';
import type { SubjectName } from '../../types';

interface SubjectsOverviewProps {
  onOpenSubjectTutors: (subject: SubjectName) => void;
  onAskSubjectAi: (subject: SubjectName, prompt: string) => void;
}

export function SubjectsOverview({
  onOpenSubjectTutors,
  onAskSubjectAi,
}: SubjectsOverviewProps) {
  return (
    <section className="block-section">
      <div className="block-head">
        <div>
          <h2>6 предметов программы 9–11 классов</h2>
          <p className="block-sub">
            Каждому предмету — спокойный цвет, понятные конспекты, проверенные учителя и примеры для быстрого старта.
          </p>
        </div>
      </div>

      <div className="grid-3">
        {SUBJECTS.map((subject, idx) => (
          <div
            key={subject.key}
            className="card card-interactive subject-card card-stagger"
            style={{ animationDelay: `${idx * 35}ms` }}
          >
            <div className="subject-card-head">
              <span className={`subj-badge ${subject.badgeClass}`}>{subject.name}</span>
              <span className="mono" style={{ fontSize: 12, color: 'var(--muted)' }}>
                от {subject.priceFrom.toLocaleString('ru-RU')} ₸
              </span>
            </div>

            <p style={{ fontSize: 13.8, color: 'var(--muted)' }}>{subject.shortDesc}</p>

            <div className="subject-formula">{subject.formulaPreview}</div>

            <div className="subject-topics">
              {subject.topics.map((topic) => (
                <span className="topic-pill" key={topic}>
                  {topic}
                </span>
              ))}
            </div>

            <div className="subject-actions">
              <button
                type="button"
                className="btn btn-secondary btn-xs"
                style={{ flex: 1 }}
                onClick={() => onOpenSubjectTutors(subject.name)}
              >
                Учителя
                <ArrowRight size={13} />
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-xs"
                onClick={() => onAskSubjectAi(subject.name, subject.sampleQuestion)}
              >
                <Sparkles size={13} />
                ИИ-разбор
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
