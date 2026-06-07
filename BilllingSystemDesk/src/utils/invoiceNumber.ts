import { AppSettings, Bill } from '../types';

const INVOICE_DIGITS = 6;

/** Extract numeric sequence from receipt (e.g. A000058 → 58, RCP-01001 → 1001) */
export const getReceiptNumberSortValue = (receiptNumber: string): number => {
  const trailing = receiptNumber.match(/(\d+)\s*$/);
  if (trailing) return parseInt(trailing[1], 10);
  const digits = receiptNumber.replace(/\D/g, '');
  return digits ? parseInt(digits, 10) : 0;
};

/** Highest invoice sequence already used in saved bills */
export const getMaxInvoiceSequence = (bills: Bill[]): number =>
  bills.reduce((max, bill) => Math.max(max, getReceiptNumberSortValue(bill.invoiceNumber)), 0);

/** Next unused sequence (always greater than settings counter and existing bills) */
export const getNextInvoiceSequence = (
  settings: AppSettings,
  existingBills: Bill[] = [],
): number => Math.max(settings.lastInvoiceNumber, getMaxInvoiceSequence(existingBills)) + 1;

/** Format like receipt: A000058 (prefix + 6-digit increasing number) */
export const formatInvoiceNumber = (settings: AppSettings, sequence: number): string => {
  const padded = String(sequence).padStart(INVOICE_DIGITS, '0');
  return `${settings.invoicePrefix}${padded}`;
};

/** Generate next unique invoice number for a new order */
export const generateInvoiceNumber = (
  settings: AppSettings,
  existingBills: Bill[] = [],
): string => formatInvoiceNumber(settings, getNextInvoiceSequence(settings, existingBills));

export const getNextInvoiceNumberValue = (
  settings: AppSettings,
  existingBills: Bill[] = [],
): number => getNextInvoiceSequence(settings, existingBills);

/** Oldest / lowest receipt number first */
export const compareBillsByReceiptNumber = (a: Bill, b: Bill): number => {
  const byReceipt =
    getReceiptNumberSortValue(a.invoiceNumber) - getReceiptNumberSortValue(b.invoiceNumber);
  if (byReceipt !== 0) return byReceipt;
  return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
};

/** Newest bill first (for history list) */
export const compareBillsByNewest = (a: Bill, b: Bill): number =>
  new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();

/** True if this invoice number is already used by another bill */
export const isInvoiceNumberTaken = (
  invoiceNumber: string,
  bills: Bill[],
  excludeBillId?: string,
): boolean =>
  bills.some(
    (b) => b.invoiceNumber === invoiceNumber && (!excludeBillId || b.id !== excludeBillId),
  );
