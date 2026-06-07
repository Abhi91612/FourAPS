import React from 'react';
import { Bill, BillTemplateId, CompanyProfile } from '../../types';
import { useSettingsStore } from '../../store/useSettingsStore';
import { DEFAULT_BILL_TEMPLATE } from '../../constants/billTemplates';
import { CashMemoPreview } from './CashMemoPreview';
import { TaxInvoicePreview } from './TaxInvoicePreview';

interface InvoicePreviewProps {
  bill: Bill;
  company: CompanyProfile;
  showStatus?: boolean;
  printTime?: string;
  templateId?: BillTemplateId;
}

/** Renders the active bill template preview */
export const InvoicePreview: React.FC<InvoicePreviewProps> = ({
  bill,
  company,
  showStatus,
  printTime,
  templateId,
}) => {
  const settingsTemplate = useSettingsStore((s) => s.settings.billTemplate);
  const activeTemplate = templateId ?? settingsTemplate ?? DEFAULT_BILL_TEMPLATE;

  if (activeTemplate === 'cashMemo') {
    return <CashMemoPreview bill={bill} company={company} showStatus={showStatus} />;
  }

  return (
    <TaxInvoicePreview
      bill={bill}
      company={company}
      showStatus={showStatus}
      printTime={printTime}
    />
  );
};
