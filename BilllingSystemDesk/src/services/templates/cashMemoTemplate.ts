import { Bill, CompanyProfile, AppSettings } from '../../types';
import { formatCurrency, formatReceiptDate, formatReceiptTime } from '../../utils/formatters';
import { escapeHtml, getBillSummary } from '../../utils/invoiceDetails';
import { amountInWords, getRoundOff } from '../../utils/amountInWords';

const getPaperWidth = (settings: AppSettings) =>
  settings.paperWidth === 58 ? '58mm' : '80mm';

/** Vaishnavi-style CASH MEMO thermal receipt HTML */
export const buildCashMemoHtml = (
  bill: Bill,
  company: CompanyProfile,
  settings: AppSettings,
): string => {
  const paperWidth = getPaperWidth(settings);
  const sym = bill.currencySymbol;
  const summary = getBillSummary(bill);
  const { roundOff, total } = getRoundOff(bill.grandTotal);
  const billDate = bill.createdAt;
  const customerLabel = bill.customerName || 'Walk-in Customer';

  const itemRows = bill.items
    .map(
      (item, index) => `
      <tr>
        <td class="c-s">${index + 1}</td>
        <td class="c-desc">${escapeHtml(item.name.toUpperCase())}</td>
        <td class="c-qty">${item.quantity}</td>
        <td class="c-rate">${item.price.toFixed(2)}</td>
        <td class="c-amt">${item.lineTotal.toFixed(2)}</td>
      </tr>`,
    )
    .join('');

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=${paperWidth}"/>
  <style>
    @page { size: ${paperWidth} auto; margin: 3mm; }
    @media print { html, body { background: #fff !important; } }
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { background: #fff; font-family: "Courier New", Courier, monospace; font-size: 11px; color: #000; }
    .paper { max-width: ${paperWidth}; margin: 0 auto; padding: 8px 6px; }
    .center { text-align: center; }
    .title { font-size: 13px; font-weight: bold; letter-spacing: 1px; margin-bottom: 4px; }
    .shop { font-size: 12px; font-weight: bold; text-transform: uppercase; line-height: 1.35; }
    .addr { font-size: 10px; line-height: 1.4; margin-top: 2px; }
    .phone { font-size: 10px; margin-top: 2px; }
    .line { border-top: 1px solid #000; margin: 6px 0; }
    .info { display: flex; justify-content: space-between; gap: 8px; font-size: 10px; line-height: 1.5; }
    .info-col { flex: 1; }
    .info-col.right { text-align: right; }
    table { width: 100%; border-collapse: collapse; font-size: 10px; margin: 4px 0; }
    th { text-align: left; border-bottom: 1px solid #000; padding: 3px 2px; font-weight: bold; }
    td { padding: 3px 2px; vertical-align: top; }
    .c-s { width: 8%; }
    .c-desc { width: 42%; }
    .c-qty { width: 10%; text-align: center; }
    .c-rate { width: 18%; text-align: right; }
    .c-amt { width: 22%; text-align: right; }
    th.c-qty, th.c-rate, th.c-amt { text-align: right; }
    th.c-qty { text-align: center; }
    .qty-row { font-size: 10px; margin-top: 4px; }
    .totals { margin-top: 6px; font-size: 10px; }
    .total-line { display: flex; justify-content: flex-end; gap: 12px; padding: 1px 0; }
    .total-line span:first-child { min-width: 90px; text-align: right; }
    .total-line span:last-child { min-width: 60px; text-align: right; font-weight: bold; }
    .g-total { font-weight: bold; font-size: 11px; margin-top: 2px; }
    .words { font-size: 10px; margin: 8px 0; font-style: italic; }
    .footer-row { display: flex; justify-content: space-between; font-size: 9px; margin-top: 8px; }
    .thanks { text-align: center; font-size: 11px; font-style: italic; font-weight: bold; margin: 10px 0 6px; letter-spacing: 0.5px; }
    .software { font-size: 8px; text-align: left; margin-top: 4px; }
  </style>
</head>
<body>
  <div class="paper">
    <div class="center title">CASH MEMO</div>
    <div class="center shop">${escapeHtml(company.name.toUpperCase())}</div>
    <div class="center addr">${escapeHtml(company.address.toUpperCase())}</div>
    <div class="center phone">Phone : ${escapeHtml(company.phone)}</div>

    <div class="line"></div>

    <div class="info">
      <div class="info-col">
        <div>Customer: ${escapeHtml(customerLabel)}</div>
        <div>Mobile :</div>
        <div>Add :</div>
      </div>
      <div class="info-col right">
        <div>Bill No. ${escapeHtml(bill.invoiceNumber)}</div>
        <div>Date : ${formatReceiptDate(billDate)}</div>
        <div>Time : ${formatReceiptTime(billDate)}</div>
      </div>
    </div>

    <div class="line"></div>

    <table>
      <thead>
        <tr>
          <th class="c-s">S.</th>
          <th class="c-desc">Description</th>
          <th class="c-qty">Qty</th>
          <th class="c-rate">Rate</th>
          <th class="c-amt">Amt</th>
        </tr>
      </thead>
      <tbody>${itemRows}</tbody>
    </table>

    <div class="line"></div>

    <div class="qty-row">Item Qty: ${summary.totalQty}</div>

    <div class="totals">
      <div class="total-line"><span>SUB TOTAL:</span><span>${bill.grandTotal.toFixed(2)}</span></div>
      <div class="total-line"><span>Round off:</span><span>${roundOff.toFixed(2)}</span></div>
      <div class="total-line g-total"><span>G.TOTAL :-</span><span>${total.toFixed(2)}</span></div>
    </div>

    <div class="words">${escapeHtml(amountInWords(total))}</div>

    <div class="line"></div>

    <div class="footer-row">
      <span>E. &amp; O.E</span>
      <span>For '${escapeHtml(company.name.toUpperCase())}'</span>
    </div>

    <div class="thanks">!!! Thanks !!! Visit Again !!!</div>

    <div class="software">Our Billing Software # +91-8882117475</div>
  </div>
</body>
</html>`;
};
