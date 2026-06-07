import { create } from 'zustand';
import { AppSettings, CompanyProfile, ThemeMode } from '../types';
import { DEFAULT_SETTINGS, DEFAULT_COMPANY } from '../constants/defaults';
import { settingsRepository } from '../database/settingsRepository';

interface SettingsState {
  settings: AppSettings;
  company: CompanyProfile;
  isLoaded: boolean;
  load: () => Promise<void>;
  updateSettings: (partial: Partial<AppSettings>) => Promise<void>;
  updateCompany: (partial: Partial<CompanyProfile>) => Promise<void>;
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  settings: DEFAULT_SETTINGS,
  company: DEFAULT_COMPANY,
  isLoaded: false,

  load: async () => {
    const [settings, company] = await Promise.all([
      settingsRepository.getSettings(),
      settingsRepository.getCompany(),
    ]);
    await settingsRepository.syncInvoiceCounter();
    const syncedSettings = await settingsRepository.getSettings();
    set({ settings: syncedSettings, company, isLoaded: true });
  },

  updateSettings: async (partial) => {
    const settings = { ...get().settings, ...partial };
    await settingsRepository.saveSettings(settings);
    set({ settings });
  },

  updateCompany: async (partial) => {
    const company = { ...get().company, ...partial };
    await settingsRepository.saveCompany(company);
    set({ company });
  },
}));

/** Theme mode store (synced with settings) */
interface ThemeState {
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
}

export const useThemeStore = create<ThemeState>((set) => ({
  themeMode: 'system',
  setThemeMode: (mode) => set({ themeMode: mode }),
}));
