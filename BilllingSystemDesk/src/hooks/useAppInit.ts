import { useEffect } from 'react';
import { useSettingsStore } from '../store/useSettingsStore';
import { useThemeStore } from '../store/useSettingsStore';
import { useProductStore } from '../store/useProductStore';

/** Initialize app data on startup */
export const useAppInit = () => {
  const load = useSettingsStore((s) => s.load);
  const isLoaded = useSettingsStore((s) => s.isLoaded);
  const loadProducts = useProductStore((s) => s.loadProducts);
  const setThemeMode = useThemeStore((s) => s.setThemeMode);
  const settingsTheme = useSettingsStore((s) => s.settings.theme);

  useEffect(() => {
    load();
    loadProducts();
  }, [load, loadProducts]);

  useEffect(() => {
    if (isLoaded) {
      setThemeMode(settingsTheme);
    }
  }, [isLoaded, settingsTheme, setThemeMode]);

  return { isLoaded };
};
