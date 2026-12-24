import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Compass,
  Menu,
  MessageSquareHeart,
  Moon,
  SlidersHorizontal,
  Sparkles,
  Sun,
  User,
  Users,
} from 'lucide-react';
import type { AppSettings, SectionId, ThemeMode, UserProfile } from '../types';
import { FestiveGarland } from './FestiveGarland';
import { SettingsPanel } from './SettingsPanel';

interface HeaderProps {
  activeSection: SectionId;
  settings: AppSettings;
  user: UserProfile | null;
  onNavigate: (section: SectionId) => void;
  onOpenBooking: () => void;
  onOpenAuth: () => void;
  onOpenDrawer: () => void;
  onToggleTheme: () => void;
  onSetTheme: (theme: ThemeMode) => void;
  onToggleNewYear: () => void;
  onToggleSnow: () => void;
}

export const NAV_ITEMS: Array<{ id: SectionId; label: string; icon: typeof Compass }> = [
  { id: 'home', label: 'Главная', icon: Compass },
  { id: 'tutors', label: 'Учителя', icon: Users },
  { id: 'ai', label: 'ИИ-помощник', icon: Sparkles },
  { id: 'reviews', label: 'Отзывы', icon: MessageSquareHeart },
];

export function Header({
  activeSection,
  settings,
  user,
  onNavigate,
  onOpenBooking,
  onOpenAuth,
  onOpenDrawer,
  onToggleTheme,
  onSetTheme,
  onToggleNewYear,
  onToggleSnow,
}: HeaderProps) {
  const navRef = useRef<HTMLElement | null>(null);
  const btnRefs = useRef<Partial<Record<SectionId, HTMLButtonElement | null>>>({});
  const settingsWrapRef = useRef<HTMLDivElement | null>(null);
  const [indicator, setIndicator] = useState<{ left: number; width: number; ready: boolean }>({
    left: 4,
    width: 80,
    ready: false,
  });
  const [settingsOpen, setSettingsOpen] = useState(false);

  const measureIndicator = () => {
    const navEl = navRef.current;
    const activeBtn = btnRefs.current[activeSection];
    if (!navEl || !activeBtn) return;
    const navRect = navEl.getBoundingClientRect();
    const btnRect = activeBtn.getBoundingClientRect();
    if (navRect.width === 0 || btnRect.width === 0) return;
    setIndicator({
      left: btnRect.left - navRect.left,
      width: btnRect.width,
      ready: true,
    });
  };

  useLayoutEffect(() => {
    measureIndicator();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSection]);

  useEffect(() => {
    const onResize = () => measureIndicator();
    window.addEventListener('resize', onResize);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(measureIndicator);
    }
    return () => window.removeEventListener('resize', onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSection]);

  useEffect(() => {
    if (!settingsOpen) return;
    const onClickOutside = (e: MouseEvent) => {
      if (settingsWrapRef.current && !settingsWrapRef.current.contains(e.target as Node)) {
        setSettingsOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSettingsOpen(false);
    };
    document.addEventListener('mousedown', onClickOutside);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [settingsOpen]);

  return (
    <header className="site-header">
      <div className="container header-inner">
        <button type="button" className="brand" onClick={() => onNavigate('home')}>
          <div className="brand-mark">
            <BookOpen size={19} strokeWidth={2.1} />
            {settings.newYear && <span className="brand-star" aria-hidden="true">✦</span>}
          </div>
          <span>
            <span className="brand-title">Точка Опоры</span>
            <span className="brand-sub">Учёба 9–11 класс · ₸</span>
          </span>
        </button>

        <nav className="desktop-nav" ref={navRef} aria-label="Основная навигация">
          <div
            className="nav-indicator"
            style={{
              width: `${indicator.width}px`,
              transform: `translateX(${indicator.left}px)`,
              opacity: indicator.ready ? 1 : 0,
            }}
            aria-hidden="true"
          />
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              ref={(el) => {
                btnRefs.current[id] = el;
              }}
              className={`nav-tab ${activeSection === id ? 'active' : ''}`}
              onClick={() => onNavigate(id)}
              aria-current={activeSection === id ? 'page' : undefined}
            >
              <Icon size={15} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={onToggleTheme}
            title={
              settings.theme === 'dark'
                ? 'Включить «Дневной режим»'
                : 'Включить «Спокойный фокус»'
            }
            aria-label="Переключить тему"
          >
            {settings.theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>

          <div className="settings-wrap" ref={settingsWrapRef}>
            <button
              type="button"
              className={`icon-btn ${settingsOpen || settings.newYear || settings.snow ? 'active' : ''}`}
              onClick={() => setSettingsOpen((prev) => !prev)}
              title="Настройки оформления"
              aria-label="Настройки оформления"
              aria-expanded={settingsOpen}
            >
              <SlidersHorizontal size={17} />
            </button>
            {settingsOpen && (
              <SettingsPanel
                settings={settings}
                onSetTheme={onSetTheme}
                onToggleNewYear={onToggleNewYear}
                onToggleSnow={onToggleSnow}
                onClose={() => setSettingsOpen(false)}
              />
            )}
          </div>

          <button
            type="button"
            className={`icon-btn ${user ? 'active' : ''}`}
            onClick={onOpenAuth}
            title={user ? `Кабинет: ${user.fullName}` : 'Войти / Регистрация'}
            aria-label={user ? 'Личный кабинет' : 'Войти в аккаунт'}
          >
            {user ? (
              <span className="mono" style={{ fontSize: 12, fontWeight: 600 }}>
                {user.fullName.slice(0, 2).toUpperCase()}
              </span>
            ) : (
              <User size={17} />
            )}
          </button>

          <button
            type="button"
            className="btn btn-primary btn-sm header-cta"
            onClick={onOpenBooking}
          >
            Записаться
          </button>

          <button
            type="button"
            className="icon-btn burger-btn"
            onClick={onOpenDrawer}
            aria-label="Открыть меню"
          >
            <Menu size={19} />
          </button>
        </div>
      </div>

      <FestiveGarland enabled={settings.newYear} />
    </header>
  );
}
