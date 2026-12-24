import { BookOpen, User, X } from 'lucide-react';
import type { AppSettings, SectionId, ThemeMode, UserProfile } from '../types';
import { NAV_ITEMS } from './Header';
import { SettingsPanel } from './SettingsPanel';

interface MobileDrawerProps {
  open: boolean;
  activeSection: SectionId;
  settings: AppSettings;
  user: UserProfile | null;
  onClose: () => void;
  onNavigate: (section: SectionId) => void;
  onOpenAuth: () => void;
  onOpenBooking: () => void;
  onSetTheme: (theme: ThemeMode) => void;
  onToggleNewYear: () => void;
  onToggleSnow: () => void;
}

export function MobileDrawer({
  open,
  activeSection,
  settings,
  user,
  onClose,
  onNavigate,
  onOpenAuth,
  onOpenBooking,
  onSetTheme,
  onToggleNewYear,
  onToggleSnow,
}: MobileDrawerProps) {
  return (
    <>
      <div
        className={`drawer-backdrop ${open ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className={`mobile-drawer ${open ? 'open' : ''}`}
        aria-label="Мобильное меню"
        aria-hidden={!open}
      >
        <div className="drawer-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="brand-mark" style={{ width: 34, height: 34 }}>
              <BookOpen size={17} />
            </div>
            <div>
              <strong style={{ display: 'block', fontSize: 15 }}>Точка Опоры</strong>
              <span style={{ fontSize: 11.5, color: 'var(--muted)' }}>9–11 классы · ₸</span>
            </div>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Закрыть меню"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="drawer-nav" aria-label="Разделы сайта">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              className={`drawer-link ${activeSection === id ? 'active' : ''}`}
              onClick={() => {
                onNavigate(id);
                onClose();
              }}
            >
              <Icon size={17} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <button
          type="button"
          className="btn btn-secondary"
          style={{ width: '100%' }}
          onClick={() => {
            onClose();
            onOpenAuth();
          }}
        >
          <User size={16} />
          {user ? `${user.fullName} · ${user.grade}` : 'Аккаунт ученика / Вход'}
        </button>

        <SettingsPanel
          variant="inline"
          settings={settings}
          onSetTheme={onSetTheme}
          onToggleNewYear={onToggleNewYear}
          onToggleSnow={onToggleSnow}
        />

        <button
          type="button"
          className="btn btn-primary btn-lg"
          style={{ marginTop: 'auto', width: '100%' }}
          onClick={() => {
            onClose();
            onOpenBooking();
          }}
        >
          Записаться на занятие
        </button>
      </aside>
    </>
  );
}
