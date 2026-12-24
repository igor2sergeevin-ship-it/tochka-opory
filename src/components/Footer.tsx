import { BookOpen, Mail, MessageCircle, Snowflake, Sparkles, Sun, Moon } from 'lucide-react';
import { SUBJECTS } from '../data/subjects';
import type { AppSettings, SectionId, SubjectName } from '../types';

interface FooterProps {
  settings: AppSettings;
  onNavigate: (section: SectionId) => void;
  onSelectSubject: (subject: SubjectName) => void;
  onToggleTheme: () => void;
  onToggleNewYear: () => void;
  onToggleSnow: () => void;
  onOpenBooking: () => void;
}

export function Footer({
  settings,
  onNavigate,
  onSelectSubject,
  onToggleTheme,
  onToggleNewYear,
  onToggleSnow,
  onOpenBooking,
}: FooterProps) {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <div className="brand-mark" style={{ width: 34, height: 34 }}>
                <BookOpen size={17} />
              </div>
              <strong style={{ fontSize: 16 }}>Точка Опоры</strong>
            </div>
            <p style={{ fontSize: 13.5, color: 'var(--muted)', maxWidth: 280, lineHeight: 1.55 }}>
              Спокойная онлайн-помощь с учёбой для учеников 9–11 классов. Разбор тем, подготовка к СОР/СОЧ, конспекты и ИИ-помощник.
            </p>
            <div style={{ marginTop: 14, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-secondary btn-sm" onClick={onOpenBooking}>
                Записаться на урок
              </button>
            </div>
          </div>

          <div>
            <div className="footer-heading">Разделы</div>
            <ul className="footer-list">
              <li><button type="button" className="footer-link" onClick={() => onNavigate('home')}>Главная</button></li>
              <li><button type="button" className="footer-link" onClick={() => onNavigate('tutors')}>Учителя</button></li>
              <li><button type="button" className="footer-link" onClick={() => onNavigate('ai')}>ИИ-помощник</button></li>
              <li><button type="button" className="footer-link" onClick={() => onNavigate('reviews')}>Отзывы</button></li>
            </ul>
          </div>

          <div>
            <div className="footer-heading">Предметы</div>
            <ul className="footer-list">
              {SUBJECTS.map((s) => (
                <li key={s.key}>
                  <button
                    type="button"
                    className="footer-link"
                    onClick={() => onSelectSubject(s.name)}
                  >
                    {s.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="footer-heading">Быстрые настройки</div>
            <div className="footer-toggles">
              <button type="button" className="footer-toggle-btn" onClick={onToggleTheme}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                  {settings.theme === 'dark' ? <Moon size={14} /> : <Sun size={14} />}
                  Тема
                </span>
                <span className="mono" style={{ color: 'var(--accent)', fontSize: 11.5 }}>
                  {settings.theme === 'dark' ? 'Фокус' : 'Дневной'}
                </span>
              </button>

              <button type="button" className="footer-toggle-btn" onClick={onToggleNewYear}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                  <Sparkles size={14} color={settings.newYear ? 'var(--ny-gold)' : undefined} />
                  Новогодний дизайн
                </span>
                <span className="mono" style={{ color: settings.newYear ? 'var(--ny-gold)' : 'var(--faint)', fontSize: 11.5 }}>
                  {settings.newYear ? 'Вкл' : 'Выкл'}
                </span>
              </button>

              <button type="button" className="footer-toggle-btn" onClick={onToggleSnow}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                  <Snowflake size={14} color={settings.snow ? 'var(--accent)' : undefined} />
                  Снег
                </span>
                <span className="mono" style={{ color: settings.snow ? 'var(--accent)' : 'var(--faint)', fontSize: 11.5 }}>
                  {settings.snow ? 'Вкл' : 'Выкл'}
                </span>
              </button>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <div>© 2026 «Точка Опоры» · Онлайн-обучение для 9–11 классов · Цены в ₸</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }} className="mono">
              <Mail size={13} /> hello@tochka-opory.kz
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }} className="mono">
              <MessageCircle size={13} /> @tochka_opory_kz
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
