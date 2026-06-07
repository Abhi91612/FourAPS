import { AppSettings, CompanyProfile } from '../types';
import { DEFAULT_BILL_TEMPLATE } from './billTemplates';

export const DEFAULT_SETTINGS: AppSettings = {
  currency: 'INR',
  currencySymbol: '₹',
  taxRate: 5,
  taxEnabled: true,
  cashierName: 'Cashier',
  paperWidth: 80,
  language: 'en',
  soundEnabled: true,
  theme: 'system',
  lastInvoiceNumber: 57,
  invoicePrefix: 'A',
  showDefaultMenu: true,
  billTemplate: DEFAULT_BILL_TEMPLATE,
};

export const DEFAULT_COMPANY: CompanyProfile = {
  name: 'Vaishnavi Restaurant And Fast Food',
  address: 'B-41, Sector-61A, Chotput, Noida',
  phone: '9211646150, 9211646151',
  email: '',
  gstNumber: '',
  tagline: 'Pure Veg · Lunch & Dinner',
};

export const THANK_YOU_MESSAGE = 'Thank you for your purchase! Visit again.';
