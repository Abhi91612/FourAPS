import { Bill, CompanyProfile, AppSettings } from '../../types';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import {
  escapeHtml,
  formatItemDiscount,
  formatOverallDiscount,
  getBillSummary,
  getPaymentLabel,
} from '../../utils/invoiceDetails';
import { THANK_YOU_MESSAGE } from '../../constants/defaults';

const getPaperWidth = (settings: AppSettings) =>
  settings.paperWidth === 58 ? '58mm' : '80mm';

/** Detailed tax invoice HTML (original BillFlow format) */
export const buildTaxInvoiceHtml = (
  bill: Bill,
  company: CompanyProfile,
  settings: AppSettings,
  printedAt: string = new Date().toISOString(),
): string => {
  const paperWidth = getPaperWidth(settings);
  const sym = bill.currencySymbol;
  const summary = getBillSummary(bill);

  const itemRows = bill.items
    .map(
      (item, index) => `
      <tr>
        <td class="col-sno">${index + 1}</td>
        <td class="col-item">
          <strong>${escapeHtml(item.name)}</strong>
          <div class="item-sub">
            Rate: ${formatCurrency(item.price, sym)} × ${item.quantity} = ${formatCurrency(item.lineSubtotal, sym)}
          </div>
          ${item.lineDiscount > 0 ? `<div class="item-disc">Discount: ${escapeHtml(formatItemDiscount(item, sym))} (−${formatCurrency(item.lineDiscount, sym)})</div>` : ''}
        </td>
        <td class="col-amt">${formatCurrency(item.lineTotal, sym)}</td>
      </tr>`,
    )
    .join('');

  const overallDiscRow =
    summary.overallDiscount > 0
      ? `<div class="total-row"><span>Overall Discount (${escapeHtml(formatOverallDiscount(bill, sym))})</span><span>−${formatCurrency(summary.overallDiscount, sym)}</span></div>`
      : '';

  const itemDiscRow =
    summary.itemDiscount > 0
      ? `<div class="total-row"><span>Item Discount</span><span>−${formatCurrency(summary.itemDiscount, sym)}</span></div>`
      : '';

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=${paperWidth}"/>
  <style>
    @page { size: ${paperWidth} auto; margin: 4mm; }
    @media print { html, body { background: #fff !important; } .paper { box-shadow: none !important; border: none !important; } }
    * { margin: 0; padding: 0; box-sizing: border-box; }
    html, body { background: #f5f5f5; }
    .paper { font-family: Arial, Helvetica, sans-serif; font-size: 11px; color: #111827; max-width: ${paperWidth}; margin: 0 auto; padding: 12px 10px; background: #fff; border: 1px solid #e5e7eb; }
    .tax-title { text-align: center; font-size: 10px; letter-spacing: 2px; font-weight: bold; margin-bottom: 4px; color: #374151; }
    .header { text-align: center; margin-bottom: 10px; }
    .company-name { font-size: 15px; font-weight: bold; text-transform: uppercase; }
    .tagline { font-size: 9px; color: #6b7280; margin-top: 2px; }
    .company-info { font-size: 9px; color: #4b5563; line-height: 1.45; margin-top: 4px; }
    .divider { border-top: 1px dashed #9ca3af; margin: 8px 0; }
    .divider-bold { border-top: 2px solid #111827; margin: 8px 0; }
    .meta-row { display: flex; justify-content: space-between; gap: 8px; font-size: 10px; padding: 1px 0; }
    .section-title { font-size: 10px; font-weight: bold; text-transform: uppercase; margin: 6px 0 4px; letter-spacing: 1px; }
    table.items { width: 100%; border-collapse: collapse; margin: 6px 0; font-size: 10px; }
    table.items th { border-bottom: 1px solid #111827; padding: 4px 2px; text-align: left; font-size: 9px; text-transform: uppercase; }
    table.items th.col-amt, table.items td.col-amt { text-align: right; width: 22%; }
    table.items th.col-sno, table.items td.col-sno { width: 8%; text-align: center; }
    table.items td { padding: 5px 2px; border-bottom: 1px dashed #d1d5db; vertical-align: top; }
    .item-sub { font-size: 9px; color: #6b7280; margin-top: 2px; }
    .total-row { display: flex; justify-content: space-between; padding: 2px 0; font-size: 10px; }
    .grand-total { font-size: 13px; font-weight: bold; border-top: 2px solid #111827; border-bottom: 2px solid #111827; padding: 6px 0; margin-top: 6px; }
    .pay-box { border: 1px dashed #9ca3af; padding: 8px; margin-top: 8px; text-align: center; font-size: 10px; background: #fafafa; }
    .pay-amount { font-size: 16px; font-weight: bold; margin-top: 2px; }
    .footer { text-align: center; margin-top: 12px; font-size: 10px; line-height: 1.5; }
    .print-note { font-size: 8px; color: #6b7280; text-align: center; margin-top: 6px; }
    .status { text-align: center; font-weight: bold; margin-top: 8px; font-size: 10px; }
    .status.success { color: #059669; }
    .status.failed { color: #dc2626; }
  </style>
</head>
<body>
  <div class="paper">
    <div class="tax-title">TAX INVOICE / RECEIPT</div>
    <div class="header">
      <div class="company-name">${escapeHtml(company.name)}</div>
      ${company.tagline ? `<div class="tagline">${escapeHtml(company.tagline)}</div>` : ''}
      <div class="company-info">
        ${escapeHtml(company.address)}<br/>
        Phone: ${escapeHtml(company.phone)}<br/>
        ${company.email ? `Email: ${escapeHtml(company.email)}<br/>` : ''}
        ${company.gstNumber ? `<strong>GSTIN:</strong> ${escapeHtml(company.gstNumber)}` : ''}
      </div>
    </div>
    <div class="divider-bold"></div>
    <div class="meta">
      <div class="meta-row"><span>Receipt No.</span><span>${escapeHtml(bill.invoiceNumber)}</span></div>
      <div class="meta-row"><span>Cashier</span><span>${escapeHtml(bill.cashierName)}</span></div>
      <div class="meta-row"><span>Customer</span><span>${escapeHtml(bill.customerName || 'Walk-in Customer')}</span></div>
      <div class="meta-row"><span>Payment Mode</span><span>${getPaymentLabel(bill.paymentMethod)}</span></div>
      <div class="meta-row"><span>Items / Qty</span><span>${summary.itemCount} items · ${summary.totalQty} pcs</span></div>
    </div>
    <div class="divider"></div>
    <div class="section-title">Product Details</div>
    <table class="items">
      <thead><tr><th class="col-sno">#</th><th>Description</th><th class="col-amt">Amount</th></tr></thead>
      <tbody>${itemRows}</tbody>
    </table>
    <div class="divider"></div>
    <div class="section-title">Amount Summary</div>
    <div class="totals">
      <div class="total-row"><span>Subtotal (Before Discount)</span><span>${formatCurrency(bill.subtotal, sym)}</span></div>
      ${itemDiscRow}
      ${overallDiscRow}
      ${bill.totalDiscount > 0 ? `<div class="total-row"><span>Total Discount</span><span>−${formatCurrency(bill.totalDiscount, sym)}</span></div>` : ''}
      <div class="total-row"><span>Taxable Amount</span><span>${formatCurrency(summary.taxableAmount, sym)}</span></div>
      ${bill.tax > 0 ? `<div class="total-row"><span>Tax / GST (${bill.taxRate}%)</span><span>${formatCurrency(bill.tax, sym)}</span></div>` : ''}
      <div class="total-row grand-total"><span>GRAND TOTAL</span><span>${formatCurrency(bill.grandTotal, sym)}</span></div>
    </div>
    <div class="pay-box">
      <div>Amount Paid via ${getPaymentLabel(bill.paymentMethod)}</div>
      <div class="pay-amount">${formatCurrency(bill.grandTotal, sym)}</div>
    </div>
    <div class="footer">
      <p><strong>${THANK_YOU_MESSAGE}</strong></p>
      <p>Goods once sold will not be taken back.</p>
    </div>
    <div class="print-note">Printed on ${formatDateTime(printedAt)}</div>
    <div class="status ${bill.status}">Status: ${bill.status.toUpperCase()}</div>
  </div>
</body>
</html>`;
};
