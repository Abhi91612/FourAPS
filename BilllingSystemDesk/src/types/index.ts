export type PaymentMethod = 'cash' | 'card' | 'upi';
export type BillStatus = 'success' | 'failed';
export type ThemeMode = 'light' | 'dark' | 'system';
export type PaperWidth = 58 | 80;
export type PortionSize = 'half' | 'full';
export type BillTemplateId = 'cashMemo' | 'taxInvoice';

export interface PortionPrices {
  half?: number;
  full?: number;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  image?: string;
  icon?: string;
  portionPrices?: PortionPrices;
  isDefaultMenu?: boolean;
}

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  discountPercent: number;
  discountFlat: number;
  image?: string;
  icon?: string;
}

export interface BillLineItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  discountPercent: number;
  discountFlat: number;
  lineSubtotal: number;
  lineDiscount: number;
  lineTotal: number;
}

export interface Bill {
  id: string;
  invoiceNumber: string;
  createdAt: string;
  customerName?: string;
  cashierName: string;
  items: BillLineItem[];
  subtotal: number;
  totalDiscount: number;
  overallDiscountPercent: number;
  overallDiscountFlat: number;
  taxRate: number;
  tax: number;
  grandTotal: number;
  paymentMethod: PaymentMethod;
  status: BillStatus;
  currency: string;
  currencySymbol: string;
}

export interface CompanyProfile {
  name: string;
  address: string;
  phone: string;
  email: string;
  gstNumber: string;
  logoUri?: string;
  tagline?: string;
}

export interface AppSettings {
  currency: string;
  currencySymbol: string;
  taxRate: number;
  taxEnabled: boolean;
  cashierName: string;
  paperWidth: PaperWidth;
  language: string;
  soundEnabled: boolean;
  theme: ThemeMode;
  lastInvoiceNumber: number;
  invoicePrefix: string;
  showDefaultMenu: boolean;
  billTemplate: BillTemplateId;
}

export interface BillFilters {
  search: string;
  status: BillStatus | 'all';
  dateFrom?: string;
  dateTo?: string;
}

export interface BillingTotals {
  subtotal: number;
  itemDiscount: number;
  overallDiscount: number;
  totalDiscount: number;
  tax: number;
  grandTotal: number;
}

export interface DailySalesSummary {
  date: string;
  totalSales: number;
  billCount: number;
  successCount: number;
  failedCount: number;
}
