import { Platform } from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system/legacy';
import { Bill, CompanyProfile, AppSettings } from '../types';
import { buildInvoiceHtml } from './invoiceTemplate';
import { downloadHtmlInBrowser, openHtmlInNewTab, printHtmlInBrowser } from './webPrint';

export interface PrintResult {
  success: boolean;
  error?: string;
  pdfUri?: string;
}

const buildHtml = (
  bill: Bill,
  company: CompanyProfile,
  settings: AppSettings,
): { html: string; printedAt: string } => {
  const printedAt = new Date().toISOString();
  const html = buildInvoiceHtml(bill, company, settings, printedAt);
  return { html, printedAt };
};

/** Print invoice using native print dialog with full bill HTML */
export const printInvoice = async (
  bill: Bill,
  company: CompanyProfile,
  settings: AppSettings,
): Promise<PrintResult> => {
  try {
    const { html } = buildHtml(bill, company, settings);

    if (Platform.OS === 'web') {
      await printHtmlInBrowser(html);
      return { success: true };
    }

    await Print.printAsync({ html });
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Print failed',
    };
  }
};

/** Generate PDF file from invoice HTML */
export const generatePdf = async (
  bill: Bill,
  company: CompanyProfile,
  settings: AppSettings,
): Promise<PrintResult> => {
  try {
    const { html } = buildHtml(bill, company, settings);

    if (Platform.OS === 'web') {
      const uri = openHtmlInNewTab(html);
      return { success: true, pdfUri: uri };
    }

    const { uri } = await Print.printToFileAsync({ html });
    return { success: true, pdfUri: uri };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'PDF generation failed',
    };
  }
};

/** Share PDF invoice via system share sheet */
export const sharePdf = async (pdfUri: string): Promise<boolean> => {
  try {
    if (Platform.OS === 'web') {
      window.open(pdfUri, '_blank', 'noopener,noreferrer');
      return true;
    }

    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(pdfUri, {
        mimeType: 'application/pdf',
        dialogTitle: 'Share Invoice',
      });
      return true;
    }
    return false;
  } catch {
    return false;
  }
};

/** Save PDF to device documents directory */
export const savePdfLocally = async (
  pdfUri: string,
  fileName: string,
): Promise<string | null> => {
  try {
    if (Platform.OS === 'web') {
      return pdfUri;
    }

    const dest = `${FileSystem.documentDirectory}${fileName}`;
    await FileSystem.copyAsync({ from: pdfUri, to: dest });
    return dest;
  } catch {
    return null;
  }
};

/** Download invoice as HTML file (web fallback) */
export const downloadInvoiceHtml = (
  bill: Bill,
  company: CompanyProfile,
  settings: AppSettings,
): boolean => {
  const { html } = buildHtml(bill, company, settings);
  return downloadHtmlInBrowser(html, `${bill.invoiceNumber}.html`);
};
