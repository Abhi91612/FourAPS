import { useColorScheme } from 'react-native';
import { lightColors, darkColors, AppColors } from './colors';
import { useThemeStore } from '../store/useSettingsStore';

export const useAppTheme = (): { colors: AppColors; isDark: boolean } => {
  const systemScheme = useColorScheme();
  const themeMode = useThemeStore((s) => s.themeMode);

  const isDark =
    themeMode === 'dark' || (themeMode === 'system' && systemScheme === 'dark');

  return { colors: isDark ? darkColors : lightColors, isDark };
};

export { lightColors, darkColors } from './colors';
export { spacing, borderRadius, shadows } from './spacing';
export { typography } from './typography';
