import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import * as Print from 'expo-print';
import { Bill } from '../types';
import { formatCurrency, formatDateTime } from '../utils/formatters';
import { buildInvoiceHtml } from './invoiceTemplate';
import { CompanyProfile, AppSettings } from '../types';
import { compareBillsByReceiptNumber } from '../utils/invoiceNumber';

const sortBillsByReceipt = (bills: Bill[]): Bill[] =>
  [...bills].sort(compareBillsByReceiptNumber);

/** Export all bills as CSV string */
export const billsToCsv = (bills: Bill[]): string => {
  const sorted = sortBillsByReceipt(bills);
  const headers = [
    'Receipt Number',
    'Date',
    'Customer',
    'Cashier',
    'Subtotal',
    'Discount',
    'Tax',
    'Grand Total',
    'Payment',
    'Status',
  ].join(',');

  const rows = sorted.map((b) =>
    [
      b.invoiceNumber,
      formatDateTime(b.createdAt),
      b.customerName ?? '',
      b.cashierName,
      b.subtotal.toFixed(2),
      b.totalDiscount.toFixed(2),
      b.tax.toFixed(2),
      b.grandTotal.toFixed(2),
      b.paymentMethod,
      b.status,
    ]
      .map((v) => `"${String(v).replace(/"/g, '""')}"`)
      .join(','),
  );

  return [headers, ...rows].join('\n');
};

/** Export all bills as JSON */
export const billsToJson = (bills: Bill[]): string =>
  JSON.stringify(sortBillsByReceipt(bills), null, 2);

/** Generate summary PDF report for all bills */
export const generateHistoryReportPdf = async (
  bills: Bill[],
  company: CompanyProfile,
  settings: AppSettings,
): Promise<string | null> => {
  const sym = settings.currencySymbol;
  const totalSales = bills
    .filter((b) => b.status === 'success')
    .reduce((s, b) => s + b.grandTotal, 0);

  const rows = sortBillsByReceipt(bills)
    .slice(0, 100)
    .map(
      (b) => `<tr>
        <td>${b.invoiceNumber}</td>
        <td>${formatDateTime(b.createdAt)}</td>
        <td>${formatCurrency(b.grandTotal, sym)}</td>
        <td>${b.status}</td>
      </tr>`,
    )
    .join('');

  const html = `<!DOCTYPE html>
<html><head><meta charset="utf-8"/>
<style>
  body { font-family: Arial, sans-serif; padding: 24px; }
  h1 { color: #6366F1; }
  table { width: 100%; border-collapse: collapse; margin-top: 16px; }
  th, td { border: 1px solid #ddd; padding: 8px; text-align: left; font-size: 12px; }
  th { background: #6366F1; color: white; }
  .summary { background: #f1f5f9; padding: 16px; border-radius: 8px; margin: 16px 0; }
</style></head><body>
  <h1>${company.name} - Sales Report</h1>
  <div class="summary">
    <p><strong>Total Bills:</strong> ${bills.length}</p>
    <p><strong>Successful Sales:</strong> ${formatCurrency(totalSales, sym)}</p>
    <p><strong>Generated:</strong> ${formatDateTime(new Date().toISOString())}</p>
  </div>
  <table>
    <thead><tr><th>Receipt</th><th>Date</th><th>Amount</th><th>Status</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>
</body></html>`;

  try {
    const { uri } = await Print.printToFileAsync({ html });
    return uri;
  } catch {
    return null;
  }
};

/** Write content to file and open share sheet */
export const exportAndShare = async (
  content: string,
  fileName: string,
  mimeType: string,
): Promise<boolean> => {
  try {
    const path = `${FileSystem.documentDirectory}${fileName}`;
    await FileSystem.writeAsStringAsync(path, content, {
      encoding: FileSystem.EncodingType.UTF8,
    });
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(path, { mimeType, dialogTitle: 'Export History' });
      return true;
    }
    return false;
  } catch {
    return false;
  }
};

/** Export history in multiple formats */
export const exportHistory = async (
  bills: Bill[],
  format: 'csv' | 'json' | 'pdf',
  company: CompanyProfile,
  settings: AppSettings,
): Promise<boolean> => {
  const timestamp = Date.now();

  switch (format) {
    case 'csv':
      return exportAndShare(
        billsToCsv(bills),
        `bill_history_${timestamp}.csv`,
        'text/csv',
      );
    case 'json':
      return exportAndShare(
        billsToJson(bills),
        `bill_history_${timestamp}.json`,
        'application/json',
      );
    case 'pdf': {
      const uri = await generateHistoryReportPdf(bills, company, settings);
      if (uri && (await Sharing.isAvailableAsync())) {
        await Sharing.shareAsync(uri, {
          mimeType: 'application/pdf',
          dialogTitle: 'Export PDF Report',
        });
        return true;
      }
      return false;
    }
    default:
      return false;
  }
};
