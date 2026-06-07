import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { BillingTotals } from '../../types';
import { useAppTheme } from '../../theme';
import { formatCurrency } from '../../utils/formatters';
import { useSettingsStore } from '../../store/useSettingsStore';
import { Card } from '../common/Card';

interface CartSummaryProps {
  totals: BillingTotals;
  itemCount: number;
}

export const CartSummary: React.FC<CartSummaryProps> = ({ totals, itemCount }) => {
  const { colors } = useAppTheme();
  const { currencySymbol, taxEnabled, taxRate } = useSettingsStore((s) => s.settings);

  const rows = [
    { label: 'Subtotal', value: formatCurrency(totals.subtotal, currencySymbol) },
    ...(totals.totalDiscount > 0
      ? [{ label: 'Discount', value: `-${formatCurrency(totals.totalDiscount, currencySymbol)}`, color: colors.warning }]
      : []),
    ...(taxEnabled
      ? [{ label: `Tax (${taxRate}%)`, value: formatCurrency(totals.tax, currencySymbol) }]
      : []),
  ];

  return (
    <Card style={styles.card}>
      <Text style={[styles.title, { color: colors.textSecondary }]}>
        {itemCount} item{itemCount !== 1 ? 's' : ''} in cart
      </Text>
      {rows.map((row) => (
        <View key={row.label} style={styles.row}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>{row.label}</Text>
          <Text style={[styles.value, { color: row.color ?? colors.text }]}>{row.value}</Text>
        </View>
      ))}
      <View style={[styles.grandRow, { borderTopColor: colors.border }]}>
        <Text style={[styles.grandLabel, { color: colors.text }]}>Grand Total</Text>
        <Text style={[styles.grandValue, { color: colors.primary }]}>
          {formatCurrency(totals.grandTotal, currencySymbol)}
        </Text>
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: { marginTop: 8 },
  title: { fontSize: 12, marginBottom: 12, fontWeight: '500' },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  label: { fontSize: 14 },
  value: { fontSize: 14, fontWeight: '600' },
  grandRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    paddingTop: 12,
    marginTop: 4,
  },
  grandLabel: { fontSize: 16, fontWeight: '700' },
  grandValue: { fontSize: 20, fontWeight: '800' },
});
