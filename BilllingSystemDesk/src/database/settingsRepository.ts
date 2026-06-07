import { AppSettings, CompanyProfile } from '../types';
import { DEFAULT_SETTINGS, DEFAULT_COMPANY } from '../constants/defaults';
import { STORAGE_KEYS } from '../constants/storageKeys';
import { storage } from './storage';
import { getMaxInvoiceSequence } from '../utils/invoiceNumber';
import { billRepository } from './billRepository';

export const settingsRepository = {
  async getSettings(): Promise<AppSettings> {
    const saved = await storage.get<AppSettings>(STORAGE_KEYS.SETTINGS);
    return { ...DEFAULT_SETTINGS, ...saved };
  },

  async saveSettings(settings: AppSettings): Promise<void> {
    await storage.set(STORAGE_KEYS.SETTINGS, settings);
  },

  async getCompany(): Promise<CompanyProfile> {
    return (await storage.get<CompanyProfile>(STORAGE_KEYS.COMPANY)) ?? DEFAULT_COMPANY;
  },

  async saveCompany(company: CompanyProfile): Promise<void> {
    await storage.set(STORAGE_KEYS.COMPANY, company);
  },

  /** Persist counter after a new bill uses this sequence (e.g. 58 for A000058) */
  async incrementInvoiceNumber(usedSequence: number): Promise<number> {
    const settings = await this.getSettings();
    const nextCounter = Math.max(settings.lastInvoiceNumber, usedSequence);
    await this.saveSettings({ ...settings, lastInvoiceNumber: nextCounter });
    return nextCounter;
  },

  /** Align stored counter with highest invoice already in history */
  async syncInvoiceCounter(): Promise<void> {
    const [settings, bills] = await Promise.all([this.getSettings(), billRepository.getAll()]);
    const maxUsed = getMaxInvoiceSequence(bills);
    if (maxUsed > settings.lastInvoiceNumber) {
      await this.saveSettings({ ...settings, lastInvoiceNumber: maxUsed });
    }
  },
};
