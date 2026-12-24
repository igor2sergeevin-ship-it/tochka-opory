import { useEffect, useState } from 'react';
import type { AppSettings, ThemeMode } from '../types';

const STORAGE_THEME = 'tochka_theme';
const STORAGE_NEWYEAR = 'tochka_newyear';
const STORAGE_SNOW = 'tochka_snow';

function readInitialSettings(): AppSettings {
  try {
    const rawTheme = localStorage.getItem(STORAGE_THEME);
    const theme: ThemeMode = rawTheme === 'light' ? 'light' : 'dark';
    const newYear = localStorage.getItem(STORAGE_NEWYEAR) === 'true';
    const snow = localStorage.getItem(STORAGE_SNOW) === 'true';
    return { theme, newYear, snow };
  } catch {
    return { theme: 'dark', newYear: false, snow: false };
  }
}

export function useSettings() {
  const [settings, setSettings] = useState<AppSettings>(readInitialSettings);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = settings.theme;
    root.dataset.newyear = settings.newYear ? 'true' : 'false';
    root.dataset.snow = settings.snow ? 'true' : 'false';

    try {
      localStorage.setItem(STORAGE_THEME, settings.theme);
      localStorage.setItem(STORAGE_NEWYEAR, String(settings.newYear));
      localStorage.setItem(STORAGE_SNOW, String(settings.snow));
    } catch {
      // Storage may be blocked in strict privacy modes
    }
  }, [settings]);

  const setTheme = (theme: ThemeMode) =>
    setSettings((prev) => ({ ...prev, theme }));

  const toggleTheme = () =>
    setSettings((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }));

  const toggleNewYear = () =>
    setSettings((prev) => ({ ...prev, newYear: !prev.newYear }));

  const toggleSnow = () =>
    setSettings((prev) => ({ ...prev, snow: !prev.snow }));

  return {
    settings,
    setTheme,
    toggleTheme,
    toggleNewYear,
    toggleSnow,
  };
}
