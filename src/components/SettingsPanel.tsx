import { Moon, Snowflake, Sparkles, Sun, X } from 'lucide-react';
import type { AppSettings, ThemeMode } from '../types';

interface SettingsPanelProps {
  settings: AppSettings;
  onSetTheme: (theme: ThemeMode) => void;
  onToggleNewYear: () => void;
  onToggleSnow: () => void;
  onClose?: () => void;
  variant?: 'popover' | 'inline';
}

export function SettingsPanel({
  settings,
  onSetTheme,
  onToggleNewYear,
  onToggleSnow,
  onClose,
  variant = 'popover',
}: SettingsPanelProps) {
  const content = (
    <>
      <div className="settings-title">
        <span>Оформление сайта</span>
        {onClose && variant === 'popover' && (
          <button
            type="button"
            className="btn btn-ghost btn-xs"
            onClick={onClose}
            aria-label="Закрыть настройки"
            style={{ padding: 4 }}
          >
            <X size={16} />
          </button>
        )}
      </div>

      <div className="theme-segment" role="radiogroup" aria-label="Тема оформления">
        <button
          type="button"
          className={`theme-seg-btn ${settings.theme === 'dark' ? 'active' : ''}`}
          role="radio"
          aria-checked={settings.theme === 'dark'}
          onClick={() => onSetTheme('dark')}
        >
          <Moon size={14} />
          Фокус
        </button>
        <button
          type="button"
          className={`theme-seg-btn ${settings.theme === 'light' ? 'active' : ''}`}
          role="radio"
          aria-checked={settings.theme === 'light'}
          onClick={() => onSetTheme('light')}
        >
          <Sun size={14} />
          Дневной
        </button>
      </div>

      <div className="settings-row">
        <div className="settings-row-info">
          <div className="settings-row-icon gold">
            <Sparkles size={15} />
          </div>
          <div>
            <span className="settings-row-label">Новогодний дизайн</span>
            <span className="settings-row-desc">Тёплые акценты и гирлянда под шапкой</span>
          </div>
        </div>
        <button
          type="button"
          className="switch switch-festive"
          role="switch"
          aria-checked={settings.newYear}
          aria-label="Включить новогодний дизайн"
          onClick={onToggleNewYear}
        />
      </div>

      <div className="settings-row">
        <div className="settings-row-info">
          <div className="settings-row-icon">
            <Snowflake size={15} />
          </div>
          <div>
            <span className="settings-row-label">Снег</span>
            <span className="settings-row-desc">Плавный снегопад поверх фона</span>
          </div>
        </div>
        <button
          type="button"
          className="switch"
          role="switch"
          aria-checked={settings.snow}
          aria-label="Включить снег"
          onClick={onToggleSnow}
        />
      </div>
    </>
  );

  if (variant === 'inline') {
    return <div className="drawer-settings-card">{content}</div>;
  }

  return (
    <div className="settings-popover" role="dialog" aria-label="Настройки оформления">
      {content}
    </div>
  );
}
