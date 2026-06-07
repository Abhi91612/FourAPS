import { Bill, BillLineItem, PaymentMethod } from '../types';
import { formatCurrency } from './formatters';

export const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

export const getPaymentLabel = (method: PaymentMethod): string => {
  const labels: Record<PaymentMethod, string> = {
    cash: 'Cash',
    card: 'Card',
    upi: 'UPI',
  };
  return labels[method];
};

/** Format per-item discount for receipt display */
export const formatItemDiscount = (item: BillLineItem, symbol: string): string => {
  const parts: string[] = [];
  if (item.discountPercent > 0) parts.push(`${item.discountPercent}%`);
  if (item.discountFlat > 0) parts.push(formatCurrency(item.discountFlat, symbol));
  if (item.lineDiscount > 0 && parts.length === 0) {
    return `-${formatCurrency(item.lineDiscount, symbol)}`;
  }
  return parts.length > 0 ? parts.join(' + ') : '-';
};

/** Aggregate counts and discount breakdown for invoice footer */
export const getBillSummary = (bill: Bill) => {
  const itemDiscount = bill.items.reduce((sum, item) => sum + item.lineDiscount, 0);
  const overallDiscount = Math.max(0, bill.totalDiscount - itemDiscount);
  const totalQty = bill.items.reduce((sum, item) => sum + item.quantity, 0);
  const taxableAmount = Math.max(0, bill.subtotal - bill.totalDiscount);

  return {
    itemCount: bill.items.length,
    totalQty,
    itemDiscount,
    overallDiscount,
    taxableAmount,
  };
};

export const formatOverallDiscount = (bill: Bill, symbol: string): string => {
  const parts: string[] = [];
  if (bill.overallDiscountPercent > 0) parts.push(`${bill.overallDiscountPercent}%`);
  if (bill.overallDiscountFlat > 0) parts.push(formatCurrency(bill.overallDiscountFlat, symbol));
  return parts.length > 0 ? parts.join(' + ') : '-';
};
