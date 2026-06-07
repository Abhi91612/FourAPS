import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Bill, CompanyProfile } from '../../types';
import { borderRadius } from '../../theme';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import {
  formatItemDiscount,
  formatOverallDiscount,
  getBillSummary,
  getPaymentLabel,
} from '../../utils/invoiceDetails';
import { THANK_YOU_MESSAGE } from '../../constants/defaults';
import { PAPER_RECEIPT } from '../../constants/paperReceipt';
import { StatusBadge } from '../common/StatusBadge';

interface TaxInvoicePreviewProps {
  bill: Bill;
  company: CompanyProfile;
  showStatus?: boolean;
  printTime?: string;
}

export const TaxInvoicePreview: React.FC<TaxInvoicePreviewProps> = ({
  bill,
  company,
  showStatus,
  printTime,
}) => {
  const paper = PAPER_RECEIPT;
  const sym = bill.currencySymbol;
  const summary = getBillSummary(bill);
  const displayPrintTime = printTime ?? new Date().toISOString();

  return (
    <View style={styles.paperWrap}>
      <View style={[styles.receipt, styles.paperShadow, { backgroundColor: paper.background, borderColor: paper.border }]}>
        <Text style={[styles.taxTitle, { color: paper.textSecondary }]}>TAX INVOICE / RECEIPT</Text>

        <View style={styles.header}>
          <View style={[styles.logoCircle, { backgroundColor: paper.logoBg, borderColor: paper.border }]}>
            <MaterialCommunityIcons name="store" size={32} color={paper.text} />
          </View>
          <Text style={[styles.companyName, { color: paper.text }]}>{company.name}</Text>
          {company.tagline && (
            <Text style={[styles.tagline, { color: paper.textMuted }]}>{company.tagline}</Text>
          )}
          <Text style={[styles.companyInfo, { color: paper.textMuted }]}>{company.address}</Text>
          <Text style={[styles.companyInfo, { color: paper.textMuted }]}>Phone: {company.phone}</Text>
          {company.email ? (
            <Text style={[styles.companyInfo, { color: paper.textMuted }]}>Email: {company.email}</Text>
          ) : null}
          {company.gstNumber ? (
            <Text style={[styles.gst, { color: paper.textSecondary }]}>GSTIN: {company.gstNumber}</Text>
          ) : null}
        </View>

        <View style={[styles.dividerBold, { borderColor: paper.borderDark }]} />

        <View style={styles.meta}>
          <MetaRow label="Receipt No." value={bill.invoiceNumber} bold />
          <MetaRow label="Cashier" value={bill.cashierName} />
          <MetaRow label="Customer" value={bill.customerName || 'Walk-in Customer'} />
          <MetaRow label="Payment Mode" value={getPaymentLabel(bill.paymentMethod)} />
          <MetaRow label="Currency" value={`${bill.currency} (${sym})`} />
          <MetaRow label="Items / Qty" value={`${summary.itemCount} items · ${summary.totalQty} pcs`} />
        </View>

        <View style={[styles.divider, { borderColor: paper.border }]} />

        <Text style={[styles.sectionTitle, { color: paper.text }]}>PRODUCT DETAILS</Text>
        <View style={[styles.tableHeader, { borderBottomColor: paper.borderDark }]}>
          <Text style={[styles.colSno, styles.headerCell, { color: paper.textSecondary }]}>#</Text>
          <Text style={[styles.colDesc, styles.headerCell, { color: paper.textSecondary }]}>Description</Text>
          <Text style={[styles.colAmt, styles.headerCell, { color: paper.textSecondary }]}>Amount</Text>
        </View>

        {bill.items.map((item, index) => (
          <View
            key={`${item.productId}-${index}`}
            style={[styles.itemBlock, { borderBottomColor: paper.border }]}
          >
            <View style={styles.itemRow}>
              <Text style={[styles.colSno, { color: paper.textMuted }]}>{index + 1}</Text>
              <View style={styles.colDesc}>
                <Text style={[styles.itemName, { color: paper.text }]}>{item.name}</Text>
                <Text style={[styles.itemDetail, { color: paper.textMuted }]}>
                  Rate: {formatCurrency(item.price, sym)} × {item.quantity} ={' '}
                  {formatCurrency(item.lineSubtotal, sym)}
                </Text>
                {item.lineDiscount > 0 && (
                  <Text style={[styles.itemDisc, { color: paper.discount }]}>
                    Discount: {formatItemDiscount(item, sym)} (−
                    {formatCurrency(item.lineDiscount, sym)})
                  </Text>
                )}
              </View>
              <Text style={[styles.colAmt, styles.itemTotal, { color: paper.text }]}>
                {formatCurrency(item.lineTotal, sym)}
              </Text>
            </View>
          </View>
        ))}

        <View style={[styles.divider, { borderColor: paper.border }]} />

        <Text style={[styles.sectionTitle, { color: paper.text }]}>AMOUNT SUMMARY</Text>
        <TotalRow label="Subtotal (Before Discount)" value={formatCurrency(bill.subtotal, sym)} />
        {summary.itemDiscount > 0 && (
          <TotalRow
            label="Item Discount"
            value={`−${formatCurrency(summary.itemDiscount, sym)}`}
            highlight={paper.discount}
          />
        )}
        {summary.overallDiscount > 0 && (
          <TotalRow
            label={`Overall Discount (${formatOverallDiscount(bill, sym)})`}
            value={`−${formatCurrency(summary.overallDiscount, sym)}`}
            highlight={paper.discount}
          />
        )}
        {bill.totalDiscount > 0 && (
          <TotalRow
            label="Total Discount"
            value={`−${formatCurrency(bill.totalDiscount, sym)}`}
            highlight={paper.discount}
          />
        )}
        <TotalRow label="Taxable Amount" value={formatCurrency(summary.taxableAmount, sym)} />
        {bill.tax > 0 && (
          <TotalRow label={`Tax / GST (${bill.taxRate}%)`} value={formatCurrency(bill.tax, sym)} />
        )}
        <View style={[styles.grandTotal, { borderColor: paper.borderDark }]}>
          <Text style={[styles.grandLabel, { color: paper.text }]}>GRAND TOTAL</Text>
          <Text style={[styles.grandValue, { color: paper.text }]}>{formatCurrency(bill.grandTotal, sym)}</Text>
        </View>

        <View style={[styles.payBox, { borderColor: paper.border }]}>
          <Text style={[styles.payLabel, { color: paper.textSecondary }]}>
            Amount Paid via {getPaymentLabel(bill.paymentMethod)}
          </Text>
          <Text style={[styles.payAmount, { color: paper.text }]}>{formatCurrency(bill.grandTotal, sym)}</Text>
        </View>

        <Text style={[styles.thankYou, { color: paper.textSecondary }]}>{THANK_YOU_MESSAGE}</Text>
        <Text style={[styles.policy, { color: paper.textMuted }]}>
          Goods once sold will not be taken back.
        </Text>

        <Text style={[styles.footerNote, { color: paper.textMuted }]}>
          Printed on {formatDateTime(displayPrintTime)}
        </Text>

        {showStatus && (
          <View style={styles.statusWrap}>
            <StatusBadge status={bill.status} />
          </View>
        )}
      </View>
    </View>
  );
};

const MetaRow: React.FC<{ label: string; value: string; bold?: boolean }> = ({
  label,
  value,
  bold,
}) => (
  <View style={styles.metaRow}>
    <Text style={[styles.metaLabel, { color: PAPER_RECEIPT.textSecondary }]}>{label}</Text>
    <Text
      style={[
        styles.metaValue,
        { color: PAPER_RECEIPT.text, fontWeight: bold ? '700' : '600' },
      ]}
    >
      {value}
    </Text>
  </View>
);

const TotalRow: React.FC<{ label: string; value: string; highlight?: string }> = ({
  label,
  value,
  highlight,
}) => (
  <View style={styles.totalRow}>
    <Text style={[styles.totalLabel, { color: PAPER_RECEIPT.textSecondary }]}>{label}</Text>
    <Text style={[styles.totalValue, { color: highlight ?? PAPER_RECEIPT.text }]}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  paperWrap: { paddingVertical: 8, alignItems: 'center' },
  receipt: {
    width: '100%',
    maxWidth: 420,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    padding: 20,
  },
  paperShadow: {
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.12,
        shadowRadius: 12,
      },
      android: { elevation: 6 },
      web: { boxShadow: '0 4px 12px rgba(0,0,0,0.12)' },
    }),
  },
  taxTitle: { textAlign: 'center', fontSize: 11, fontWeight: '700', letterSpacing: 2, marginBottom: 8 },
  header: { alignItems: 'center' },
  logoCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    borderWidth: 1,
  },
  companyName: {
    fontSize: 20,
    fontWeight: '800',
    textAlign: 'center',
    textTransform: 'uppercase',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  tagline: { fontSize: 12, marginTop: 2 },
  companyInfo: { fontSize: 11, textAlign: 'center', marginTop: 4, lineHeight: 16 },
  gst: { fontSize: 12, fontWeight: '600', marginTop: 6 },
  divider: { borderTopWidth: 1, borderStyle: 'dashed', marginVertical: 12 },
  dividerBold: { borderTopWidth: 2, marginVertical: 10 },
  meta: { gap: 5 },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  metaLabel: { fontSize: 12, flex: 1 },
  metaValue: { fontSize: 12, textAlign: 'right', flex: 1 },
  sectionTitle: { fontSize: 11, fontWeight: '800', letterSpacing: 1, marginBottom: 8 },
  tableHeader: { flexDirection: 'row', borderBottomWidth: 1, paddingBottom: 6, marginBottom: 4 },
  headerCell: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase' },
  colSno: { width: 24, fontSize: 11, fontWeight: '600' },
  colDesc: { flex: 1, fontSize: 11, fontWeight: '600' },
  colAmt: { width: 72, fontSize: 11, fontWeight: '600', textAlign: 'right' },
  itemBlock: { borderBottomWidth: 1, borderStyle: 'dashed', paddingVertical: 8 },
  itemRow: { flexDirection: 'row', alignItems: 'flex-start' },
  itemName: { fontSize: 14, fontWeight: '700' },
  itemDetail: { fontSize: 11, marginTop: 3, lineHeight: 15 },
  itemDisc: { fontSize: 10, marginTop: 2 },
  itemTotal: { fontSize: 14, fontWeight: '700' },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5, gap: 8 },
  totalLabel: { fontSize: 12, flex: 1 },
  totalValue: { fontSize: 12, fontWeight: '600' },
  grandTotal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 2,
    borderBottomWidth: 2,
    paddingVertical: 8,
    marginTop: 8,
    marginBottom: 12,
  },
  grandLabel: { fontSize: 14, fontWeight: '800' },
  grandValue: { fontSize: 18, fontWeight: '800' },
  payBox: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: 4,
    padding: 10,
    alignItems: 'center',
    marginBottom: 12,
    backgroundColor: '#FAFAFA',
  },
  payLabel: { fontSize: 11 },
  payAmount: { fontSize: 20, fontWeight: '800', marginTop: 4 },
  thankYou: { textAlign: 'center', fontSize: 13, fontStyle: 'italic', marginBottom: 4 },
  policy: { textAlign: 'center', fontSize: 10, marginBottom: 12 },
  footerNote: { textAlign: 'center', fontSize: 10, marginTop: 4 },
  statusWrap: { alignItems: 'center', marginTop: 8 },
});
