import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Bill, CompanyProfile } from '../../types';
import { borderRadius } from '../../theme';
import { formatReceiptDate, formatReceiptTime } from '../../utils/formatters';
import { getBillSummary } from '../../utils/invoiceDetails';
import { amountInWords, getRoundOff } from '../../utils/amountInWords';
import { PAPER_RECEIPT } from '../../constants/paperReceipt';
import { StatusBadge } from '../common/StatusBadge';

interface CashMemoPreviewProps {
  bill: Bill;
  company: CompanyProfile;
  showStatus?: boolean;
}

export const CashMemoPreview: React.FC<CashMemoPreviewProps> = ({
  bill,
  company,
  showStatus,
}) => {
  const paper = PAPER_RECEIPT;
  const summary = getBillSummary(bill);
  const { roundOff, total } = getRoundOff(bill.grandTotal);

  return (
    <View style={styles.paperWrap}>
      <View style={[styles.receipt, styles.paperShadow, { backgroundColor: paper.background, borderColor: paper.border }]}>
        <Text style={[styles.title, { color: paper.text }]}>CASH MEMO</Text>
        <Text style={[styles.shopName, { color: paper.text }]}>{company.name.toUpperCase()}</Text>
        <Text style={[styles.addr, { color: paper.text }]}>{company.address.toUpperCase()}</Text>
        <Text style={[styles.addr, { color: paper.text }]}>Phone : {company.phone}</Text>

        <View style={[styles.line, { borderColor: paper.borderDark }]} />

        <View style={styles.infoRow}>
          <View style={styles.infoCol}>
            <Text style={[styles.infoText, { color: paper.text }]}>
              Customer: {bill.customerName || 'Walk-in Customer'}
            </Text>
            <Text style={[styles.infoText, { color: paper.text }]}>Mobile :</Text>
            <Text style={[styles.infoText, { color: paper.text }]}>Add :</Text>
          </View>
          <View style={[styles.infoCol, styles.infoRight]}>
            <Text style={[styles.infoText, { color: paper.text }]}>Bill No. {bill.invoiceNumber}</Text>
            <Text style={[styles.infoText, { color: paper.text }]}>
              Date : {formatReceiptDate(bill.createdAt)}
            </Text>
            <Text style={[styles.infoText, { color: paper.text }]}>
              Time : {formatReceiptTime(bill.createdAt)}
            </Text>
          </View>
        </View>

        <View style={[styles.line, { borderColor: paper.borderDark }]} />

        <View style={[styles.tableHead, { borderBottomColor: paper.borderDark }]}>
          <Text style={[styles.colS, styles.th, { color: paper.text }]}>S.</Text>
          <Text style={[styles.colDesc, styles.th, { color: paper.text }]}>Description</Text>
          <Text style={[styles.colQty, styles.th, { color: paper.text }]}>Qty</Text>
          <Text style={[styles.colRate, styles.th, { color: paper.text }]}>Rate</Text>
          <Text style={[styles.colAmt, styles.th, { color: paper.text }]}>Amt</Text>
        </View>

        {bill.items.map((item, index) => (
          <View key={`${item.productId}-${index}`} style={[styles.tableRow, { borderBottomColor: paper.border }]}>
            <Text style={[styles.colS, { color: paper.text }]}>{index + 1}</Text>
            <Text style={[styles.colDesc, { color: paper.text }]} numberOfLines={2}>
              {item.name.toUpperCase()}
            </Text>
            <Text style={[styles.colQty, { color: paper.text }]}>{item.quantity}</Text>
            <Text style={[styles.colRate, { color: paper.text }]}>{item.price.toFixed(2)}</Text>
            <Text style={[styles.colAmt, { color: paper.text }]}>{item.lineTotal.toFixed(2)}</Text>
          </View>
        ))}

        <View style={[styles.line, { borderColor: paper.borderDark }]} />

        <Text style={[styles.qtyLine, { color: paper.text }]}>Item Qty: {summary.totalQty}</Text>

        <View style={styles.totals}>
          <TotalLine label="SUB TOTAL:" value={bill.grandTotal.toFixed(2)} />
          <TotalLine label="Round off:" value={roundOff.toFixed(2)} />
          <TotalLine label="G.TOTAL :-" value={total.toFixed(2)} bold />
        </View>

        <Text style={[styles.words, { color: paper.textSecondary }]}>{amountInWords(total)}</Text>

        <View style={[styles.line, { borderColor: paper.borderDark }]} />

        <View style={styles.footerRow}>
          <Text style={[styles.footerSmall, { color: paper.text }]}>E. & O.E</Text>
          <Text style={[styles.footerSmall, { color: paper.text }]}>
            For '{company.name.toUpperCase()}'
          </Text>
        </View>

        <Text style={[styles.thanks, { color: paper.text }]}>!!! Thanks !!! Visit Again !!!</Text>
        <Text style={[styles.software, { color: paper.textMuted }]}>
          Our Billing Software # +91-8882117475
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

const TotalLine: React.FC<{ label: string; value: string; bold?: boolean }> = ({
  label,
  value,
  bold,
}) => (
  <View style={styles.totalLine}>
    <Text style={[styles.totalLabel, bold && styles.bold]}>{label}</Text>
    <Text style={[styles.totalValue, bold && styles.bold]}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  paperWrap: { paddingVertical: 8, alignItems: 'center' },
  receipt: {
    width: '100%',
    maxWidth: 380,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    padding: 16,
    fontFamily: Platform.OS === 'web' ? 'Courier New, monospace' : undefined,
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
  title: { textAlign: 'center', fontSize: 14, fontWeight: '800', letterSpacing: 1, marginBottom: 4 },
  shopName: { textAlign: 'center', fontSize: 12, fontWeight: '800', lineHeight: 16 },
  addr: { textAlign: 'center', fontSize: 10, lineHeight: 14, marginTop: 2 },
  line: { borderTopWidth: 1, marginVertical: 8 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  infoCol: { flex: 1 },
  infoRight: { alignItems: 'flex-end' },
  infoText: { fontSize: 10, lineHeight: 15 },
  tableHead: { flexDirection: 'row', borderBottomWidth: 1, paddingBottom: 4, marginBottom: 2 },
  tableRow: { flexDirection: 'row', paddingVertical: 4, borderBottomWidth: StyleSheet.hairlineWidth },
  th: { fontSize: 10, fontWeight: '800' },
  colS: { width: '8%', fontSize: 10 },
  colDesc: { width: '38%', fontSize: 10, fontWeight: '600' },
  colQty: { width: '12%', fontSize: 10, textAlign: 'center' },
  colRate: { width: '20%', fontSize: 10, textAlign: 'right' },
  colAmt: { width: '22%', fontSize: 10, textAlign: 'right', fontWeight: '700' },
  qtyLine: { fontSize: 10, marginTop: 4 },
  totals: { marginTop: 6, alignItems: 'flex-end' },
  totalLine: { flexDirection: 'row', gap: 12, marginBottom: 2 },
  totalLabel: { fontSize: 10, minWidth: 90, textAlign: 'right' },
  totalValue: { fontSize: 10, minWidth: 56, textAlign: 'right' },
  bold: { fontWeight: '800', fontSize: 11 },
  words: { fontSize: 10, fontStyle: 'italic', marginVertical: 8 },
  footerRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  footerSmall: { fontSize: 9 },
  thanks: {
    textAlign: 'center',
    fontSize: 11,
    fontWeight: '800',
    fontStyle: 'italic',
    marginVertical: 10,
    letterSpacing: 0.5,
  },
  software: { fontSize: 8 },
  statusWrap: { alignItems: 'center', marginTop: 8 },
});
