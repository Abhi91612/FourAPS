import { Bill, CompanyProfile, AppSettings } from '../types';
import { DEFAULT_BILL_TEMPLATE } from '../constants/billTemplates';
import { buildCashMemoHtml } from './templates/cashMemoTemplate';
import { buildTaxInvoiceHtml } from './templates/taxInvoiceTemplate';

/** Build printable HTML using the selected bill template */
export const buildInvoiceHtml = (
  bill: Bill,
  company: CompanyProfile,
  settings: AppSettings,
  printedAt: string = new Date().toISOString(),
): string => {
  const templateId = settings.billTemplate ?? DEFAULT_BILL_TEMPLATE;

  if (templateId === 'cashMemo') {
    return buildCashMemoHtml(bill, company, settings);
  }

  return buildTaxInvoiceHtml(bill, company, settings, printedAt);
};

export { buildCashMemoHtml } from './templates/cashMemoTemplate';
export { buildTaxInvoiceHtml } from './templates/taxInvoiceTemplate';
