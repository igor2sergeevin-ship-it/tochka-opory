import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  FileText,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { BENEFITS, CALENDAR_ITEMS, STATS, STEPS } from '../../data/content';
import type { BookingPrefill, SectionId, SubjectName } from '../../types';
import { FaqAccordion } from './FaqAccordion';
import { HeroPreviewCard } from './HeroPreviewCard';
import { LessonPreview } from './LessonPreview';
import { PricingSection } from './PricingSection';
import { SubjectsOverview } from './SubjectsOverview';

interface HomeSectionProps {
  newYear: boolean;
  onNavigate: (section: SectionId) => void;
  onOpenSubjectTutors: (subject: SubjectName) => void;
  onAskSubjectAi: (subject: SubjectName, prompt: string) => void;
  onOpenBooking: (prefill?: BookingPrefill) => void;
}

const BENEFIT_ICONS = {
  clock: Clock,
  'file-text': FileText,
  sparkles: Sparkles,
  shield: ShieldCheck,
};

export function HomeSection({
  newYear,
  onNavigate,
  onOpenSubjectTutors,
  onAskSubjectAi,
  onOpenBooking,
}: HomeSectionProps) {
  return (
    <div className="section-view">
      {/* Split Hero */}
      <section className="hero-grid">
        <div>
          <span className={`hero-tag ${newYear ? 'festive' : ''}`}>
            {newYear ? <Sparkles size={14} /> : <CheckCircle2 size={14} />}
            {newYear
              ? 'С наступающим Новым годом! Набор на 3-ю четверть открыт'
              : 'Онлайн-помощь для учеников 9–11 классов'}
          </span>

          <h1>Помогаем разобраться с учёбой спокойно и без зубрёжки</h1>

          <p className="hero-lead">
            Выбирай проверенного учителя для разбора тем, домашек и подготовки к СОР/СОЧ или задай быстрый вопрос нашему ИИ-помощнику с формулами и конспектами прямо на сайте.
          </p>

          <div className="hero-actions">
            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={() => onNavigate('tutors')}
            >
              Выбрать учителя
              <ArrowRight size={17} />
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-lg"
              onClick={() => onNavigate('ai')}
            >
              <Sparkles size={17} />
              Спросить ИИ-помощника
            </button>
          </div>

          <div className="hero-trust">
            <span className="hero-trust-item">
              <CheckCircle2 size={15} /> Разовые уроки и пакеты
            </span>
            <span className="hero-trust-item">
              <CheckCircle2 size={15} /> Цены прозрачно в тенге ₸
            </span>
            <span className="hero-trust-item">
              <CheckCircle2 size={15} /> Конспект после каждого занятия
            </span>
          </div>
        </div>

        <HeroPreviewCard onAskAi={onAskSubjectAi} />
      </section>

      {/* Stats Strip */}
      <div className="stats-strip">
        {STATS.map((item) => (
          <div className="card stat-card" key={item.label}>
            <div className="stat-num">{item.value}</div>
            <div className="stat-label">{item.label}</div>
          </div>
        ))}
      </div>

      {/* Benefits */}
      <section className="block-section">
        <div className="block-head">
          <div>
            <h2>Почему с «Точкой Опоры» легче учиться</h2>
            <p className="block-sub">
              Без криков, скучных лекций и лишней суеты — только понятная система, которая экономит вечера.
            </p>
          </div>
        </div>
        <div className="grid-4">
          {BENEFITS.map((b) => {
            const Icon = BENEFIT_ICONS[b.icon as keyof typeof BENEFIT_ICONS] || Sparkles;
            return (
              <div className="card card-interactive" key={b.title}>
                <div className="benefit-icon">
                  <Icon size={20} />
                </div>
                <h4>{b.title}</h4>
                <p className="benefit-desc">{b.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Subjects Overview */}
      <SubjectsOverview
        onOpenSubjectTutors={onOpenSubjectTutors}
        onAskSubjectAi={onAskSubjectAi}
      />

      {/* Interactive Lesson Preview */}
      <LessonPreview />

      {/* Steps 01–04 */}
      <section className="block-section">
        <div className="block-head">
          <div>
            <h2>Как это работает</h2>
            <p className="block-sub">Всего 4 понятных шага от заявки до спокойной уверенности на контрольной.</p>
          </div>
        </div>
        <div className="grid-4">
          {STEPS.map((st) => (
            <div className="card card-interactive" key={st.num}>
              <span className="step-num">{st.num}</span>
              <h4>{st.title}</h4>
              <p className="benefit-desc">{st.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Academic Calendar */}
      <section className="block-section">
        <div className="block-head">
          <div>
            <h2>Ритм учебного года</h2>
            <p className="block-sub">Помогаем распределить нагрузку заранее — без авралов в последнюю неделю четверти.</p>
          </div>
        </div>
        <div className="calendar-strip">
          {CALENDAR_ITEMS.map((item) => (
            <div className="card" key={item.period}>
              <div className="calendar-date" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <CalendarDays size={14} />
                {item.period}
              </div>
              <h4>{item.title}</h4>
              <p className="benefit-desc">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Transparent Pricing */}
      <PricingSection onSelectPlan={(prefill) => onOpenBooking(prefill)} />

      {/* FAQ */}
      <FaqAccordion />

      {/* Bottom CTA Banner */}
      <section className="card card-highlight cta-banner">
        <div>
          <h2 style={{ marginBottom: 6 }}>Не жди конца четверти — разберём тему спокойно уже на этой неделе</h2>
          <p style={{ color: 'var(--muted)', fontSize: 15, maxWidth: 620 }}>
            Оставь заявку на разовый урок или попробуй ИИ-помощник прямо сейчас — без регистрации и лишних настроек.
          </p>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <button type="button" className="btn btn-primary btn-lg" onClick={() => onOpenBooking()}>
            Записаться на занятие
          </button>
          <button type="button" className="btn btn-secondary btn-lg" onClick={() => onNavigate('ai')}>
            Открыть ИИ-чат
          </button>
        </div>
      </section>
    </div>
  );
}
