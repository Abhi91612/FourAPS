import { BillTemplateId } from '../types';

export interface BillTemplateMeta {
  id: BillTemplateId;
  name: string;
  description: string;
  badge?: string;
}

export const BILL_TEMPLATES: BillTemplateMeta[] = [
  {
    id: 'cashMemo',
    name: 'Cash Memo',
    description: 'Thermal receipt style — Vaishnavi restaurant format with qty, rate, and amount in words.',
    badge: 'Default',
  },
  {
    id: 'taxInvoice',
    name: 'Tax Invoice',
    description: 'Detailed tax invoice with GST breakdown, discounts, and payment summary.',
  },
];

export const DEFAULT_BILL_TEMPLATE: BillTemplateId = 'cashMemo';

export function getBillTemplateMeta(id: BillTemplateId): BillTemplateMeta {
  return BILL_TEMPLATES.find((t) => t.id === id) ?? BILL_TEMPLATES[0];
}
