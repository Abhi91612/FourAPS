import { Bill } from '../types';

/** Sample bill for template preview (matches Vaishnavi receipt example) */
export const SAMPLE_PREVIEW_BILL: Bill = {
  id: 'preview_sample',
  invoiceNumber: 'A000058',
  createdAt: '2026-06-05T13:22:00.000Z',
  customerName: 'TABLE NO. 002',
  cashierName: 'Cashier',
  items: [
    {
      productId: 'sample_1',
      name: 'Regular Thali',
      price: 170,
      quantity: 1,
      discountPercent: 0,
      discountFlat: 0,
      lineSubtotal: 170,
      lineDiscount: 0,
      lineTotal: 170,
    },
  ],
  subtotal: 170,
  totalDiscount: 0,
  overallDiscountPercent: 0,
  overallDiscountFlat: 0,
  taxRate: 0,
  tax: 0,
  grandTotal: 170,
  paymentMethod: 'cash',
  status: 'success',
  currency: 'INR',
  currencySymbol: '₹',
};
