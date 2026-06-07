import React, { useMemo, useState } from 'react';
import { View, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { generateId } from '../utils/id';
import { useAppTheme, spacing } from '../theme';
import { InvoicePreview } from '../components/invoice/InvoicePreview';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { useCartStore } from '../store/useCartStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { useBillStore } from '../store/useBillStore';
import { useToastStore } from '../store/useToastStore';
import { usePrintBill } from '../hooks/usePrintBill';
import { cartToBillItems, calculateBillingTotals } from '../utils/calculations';
import { generateInvoiceNumber, getReceiptNumberSortValue } from '../utils/invoiceNumber';
import { Bill } from '../types';
import { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'InvoicePreview'>;

export const InvoicePreviewScreen: React.FC<Props> = ({ navigation, route }) => {
  const { colors } = useAppTheme();
  const { fromCart, billId } = route.params ?? {};
  const { items, customerName, paymentMethod, overallDiscountPercent, overallDiscountFlat, editingBillId, clearCart } =
    useCartStore();
  const { settings, company } = useSettingsStore();
  const { getBillById, bills } = useBillStore();
  const showToast = useToastStore((s) => s.show);
  const { loading, printBillNow, exportPdfNow } = usePrintBill();
  const [overallDiscPct, setOverallDiscPct] = useState(String(overallDiscountPercent));
  const [overallDiscFlat, setOverallDiscFlat] = useState(String(overallDiscountFlat));

  const existingBill = billId ? getBillById(billId) : undefined;
  const editingBill = editingBillId ? getBillById(editingBillId) : undefined;

  const previewBill: Bill | null = useMemo(() => {
    if (existingBill) return existingBill;
    if (!fromCart || items.length === 0) return null;

    const discPct = parseFloat(overallDiscPct) || 0;
    const discFlat = parseFloat(overallDiscFlat) || 0;
    const totals = calculateBillingTotals(
      items,
      discPct,
      discFlat,
      settings.taxRate,
      settings.taxEnabled,
    );
    const lineItems = cartToBillItems(items);

    return {
      id: editingBill?.id ?? generateId(),
      invoiceNumber: editingBill?.invoiceNumber ?? generateInvoiceNumber(settings, bills),
      createdAt: editingBill?.createdAt ?? new Date().toISOString(),
      customerName: customerName || undefined,
      cashierName: settings.cashierName,
      items: lineItems,
      subtotal: totals.subtotal,
      totalDiscount: totals.totalDiscount,
      overallDiscountPercent: discPct,
      overallDiscountFlat: discFlat,
      taxRate: settings.taxRate,
      tax: totals.tax,
      grandTotal: totals.grandTotal,
      paymentMethod,
      status: 'success',
      currency: settings.currency,
      currencySymbol: settings.currencySymbol,
    };
  }, [
    existingBill,
    editingBill,
    fromCart,
    items,
    settings,
    customerName,
    paymentMethod,
    overallDiscPct,
    overallDiscFlat,
    editingBillId,
    bills,
  ]);

  if (!previewBill) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={[styles.error, { color: colors.text }]}>No invoice to preview</Text>
        <Button title="Go Back" onPress={() => navigation.goBack()} />
      </SafeAreaView>
    );
  }

  const applyDiscountsToCart = () => {
    useCartStore.getState().setOverallDiscountPercent(parseFloat(overallDiscPct) || 0);
    useCartStore.getState().setOverallDiscountFlat(parseFloat(overallDiscFlat) || 0);
  };

  const isUpdatingBill = !!editingBillId && fromCart;

  const handlePrint = async () => {
    applyDiscountsToCart();
    const ok = await printBillNow(previewBill, !isUpdatingBill);
    if (ok) {
      setTimeout(() => navigation.navigate('Main', { screen: 'HistoryTab' }), 1500);
    }
  };

  const handleExportPdf = async () => {
    applyDiscountsToCart();
    const ok = await exportPdfNow(previewBill, !isUpdatingBill);
    if (ok && fromCart) {
      setTimeout(() => navigation.navigate('Main', { screen: 'HistoryTab' }), 1500);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={[styles.title, { color: colors.text }]}>
          {isUpdatingBill ? 'Update Invoice Preview' : 'Invoice Preview'}
        </Text>

        {fromCart && (
          <View style={styles.discountSection}>
            <Input
              label="Overall Discount %"
              value={overallDiscPct}
              onChangeText={setOverallDiscPct}
              keyboardType="numeric"
            />
            <Input
              label="Overall Flat Discount"
              value={overallDiscFlat}
              onChangeText={setOverallDiscFlat}
              keyboardType="numeric"
            />
          </View>
        )}

        <InvoicePreview bill={previewBill} company={company} showStatus={!!existingBill} />
      </ScrollView>

      <View style={[styles.actions, { borderTopColor: colors.border }]}>
        {!existingBill && (
          <>
            <Button title={isUpdatingBill ? 'Update & Print' : 'Print Bill'} onPress={handlePrint} loading={loading} />
            <Button
              title="Export PDF"
              variant="secondary"
              onPress={handleExportPdf}
              loading={loading}
              style={{ marginTop: 8 }}
            />
            <Button
              title="Cancel"
              variant="outline"
              onPress={() => navigation.goBack()}
              style={{ marginTop: 8 }}
            />
          </>
        )}
        {existingBill && (
          <>
            <Button
              title="Reprint"
              onPress={() => printBillNow(existingBill, false)}
              loading={loading}
            />
            <Button
              title="Export PDF"
              variant="secondary"
              onPress={() => exportPdfNow(existingBill, false)}
              loading={loading}
              style={{ marginTop: 8 }}
            />
            <Button
              title="Edit in Billing"
              variant="outline"
              onPress={() => {
                clearCart();
                useCartStore.getState().loadFromBill(existingBill);
                showToast('Bill loaded in Billing', 'success');
                navigation.navigate('Main', { screen: 'BillingTab' });
              }}
              style={{ marginTop: 8 }}
            />
          </>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: spacing.md, paddingBottom: 120 },
  title: { fontSize: 22, fontWeight: '800', marginBottom: spacing.md },
  discountSection: { marginBottom: spacing.sm },
  actions: { padding: spacing.md, borderTopWidth: 1 },
  error: { textAlign: 'center', margin: 24, fontSize: 16 },
});
