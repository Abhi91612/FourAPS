import { useState, useCallback } from 'react';
import { Bill } from '../types';
import { useSettingsStore } from '../store/useSettingsStore';
import { useBillStore } from '../store/useBillStore';
import { useCartStore } from '../store/useCartStore';
import { useToastStore } from '../store/useToastStore';
import { printInvoice, generatePdf, sharePdf, savePdfLocally } from '../services/printService';
import { settingsRepository } from '../database/settingsRepository';
import { getReceiptNumberSortValue } from '../utils/invoiceNumber';

/** Print / export bill and persist to local history */
export const usePrintBill = () => {
  const { settings, company } = useSettingsStore();
  const saveBill = useBillStore((s) => s.saveBill);
  const clearCart = useCartStore((s) => s.clearCart);
  const showToast = useToastStore((s) => s.show);
  const [loading, setLoading] = useState(false);

  const finalizeBill = useCallback(
    async (bill: Bill, isNew: boolean, success: boolean) => {
      const finalBill: Bill = { ...bill, status: success ? 'success' : 'failed' };
      const editingBillId = useCartStore.getState().editingBillId;
      if (isNew) {
        await settingsRepository.incrementInvoiceNumber(
          getReceiptNumberSortValue(bill.invoiceNumber),
        );
      }
      await saveBill(finalBill);
      if (success && (isNew || editingBillId)) {
        clearCart();
      }
      return finalBill;
    },
    [saveBill, clearCart],
  );

  const printBillNow = useCallback(
    async (bill: Bill, isNew: boolean): Promise<boolean> => {
      setLoading(true);
      try {
        const result = await printInvoice(bill, company, settings);
        await finalizeBill(bill, isNew, result.success);
        showToast(
          result.success ? 'Bill sent to printer' : result.error ?? 'Print failed',
          result.success ? 'success' : 'error',
        );
        return result.success;
      } catch {
        await finalizeBill(bill, isNew, false);
        showToast('Print failed', 'error');
        return false;
      } finally {
        setLoading(false);
      }
    },
    [company, settings, finalizeBill, showToast],
  );

  const exportPdfNow = useCallback(
    async (bill: Bill, isNew: boolean): Promise<boolean> => {
      setLoading(true);
      try {
        const result = await generatePdf(bill, company, settings);
        if (result.success && result.pdfUri) {
          await savePdfLocally(result.pdfUri, `${bill.invoiceNumber}.pdf`);
          await sharePdf(result.pdfUri);
          await finalizeBill(bill, isNew, true);
          showToast('Invoice ready — use Print → Save as PDF', 'success');
          return true;
        }
        await finalizeBill(bill, isNew, false);
        showToast('PDF export failed', 'error');
        return false;
      } catch {
        await finalizeBill(bill, isNew, false);
        showToast('PDF export failed', 'error');
        return false;
      } finally {
        setLoading(false);
      }
    },
    [company, settings, finalizeBill, showToast],
  );

  return { loading, printBillNow, exportPdfNow };
};
