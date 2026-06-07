import React, { useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAppTheme, spacing } from '../theme';
import { Button } from '../components/common/Button';
import { InvoicePreview } from '../components/invoice/InvoicePreview';
import { useSettingsStore } from '../store/useSettingsStore';
import { useBillStore } from '../store/useBillStore';
import { useCartStore } from '../store/useCartStore';
import { useToastStore } from '../store/useToastStore';
import { printInvoice, generatePdf, sharePdf, savePdfLocally } from '../services/printService';
import { settingsRepository } from '../database/settingsRepository';
import { getReceiptNumberSortValue } from '../utils/invoiceNumber';
import { Bill } from '../types';
import { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Print'>;

export const PrintScreen: React.FC<Props> = ({ navigation, route }) => {
  const { bill: initialBill, isNew, shareOnly } = route.params;
  const { colors } = useAppTheme();
  const { settings, company } = useSettingsStore();
  const saveBill = useBillStore((s) => s.saveBill);
  const clearCart = useCartStore((s) => s.clearCart);
  const showToast = useToastStore((s) => s.show);

  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'failed'>('idle');
  const printTime = new Date().toISOString();

  const finalizeBill = async (bill: Bill, success: boolean): Promise<Bill> => {
    const finalBill: Bill = { ...bill, status: success ? 'success' : 'failed' };
    if (isNew) {
      await settingsRepository.incrementInvoiceNumber(
        getReceiptNumberSortValue(bill.invoiceNumber),
      );
    }
    await saveBill(finalBill);
    if (isNew && success) {
      clearCart();
    }
    return finalBill;
  };

  const handlePrint = async () => {
    setLoading(true);
    const result = await printInvoice(initialBill, company, settings);
    await finalizeBill(initialBill, result.success);
    setStatus(result.success ? 'success' : 'failed');
    setLoading(false);
    showToast(
      result.success ? 'Bill sent to printer' : result.error ?? 'Print failed',
      result.success ? 'success' : 'error',
    );
    if (result.success) {
      setTimeout(() => navigation.navigate('Main', { screen: 'HistoryTab' }), 1500);
    }
  };

  const handleExportPdf = async () => {
    setLoading(true);
    const result = await generatePdf(initialBill, company, settings);
    if (result.success && result.pdfUri) {
      await savePdfLocally(result.pdfUri, `${initialBill.invoiceNumber}.pdf`);
      await sharePdf(result.pdfUri);
      await finalizeBill(initialBill, true);
      setStatus('success');
      showToast('Invoice opened — use Print → Save as PDF', 'success');
    } else {
      await finalizeBill(initialBill, false);
      setStatus('failed');
      showToast('PDF export failed', 'error');
    }
    setLoading(false);
  };

  React.useEffect(() => {
    if (shareOnly) {
      handleExportPdf();
    }
  }, []);

  if (shareOnly && loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.textSecondary }]}>Generating PDF...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={[styles.title, { color: colors.text }]}>Print Invoice</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Review your bill below, then print the white paper receipt
        </Text>

        <InvoicePreview bill={initialBill} company={company} printTime={printTime} />

        {status === 'success' && (
          <View style={[styles.statusBanner, { backgroundColor: colors.successBg }]}>
            <MaterialCommunityIcons name="check-circle" size={20} color={colors.success} />
            <Text style={[styles.statusText, { color: colors.success }]}>Print Successful</Text>
          </View>
        )}
        {status === 'failed' && (
          <View style={[styles.statusBanner, { backgroundColor: colors.errorBg }]}>
            <MaterialCommunityIcons name="alert-circle" size={20} color={colors.error} />
            <Text style={[styles.statusText, { color: colors.error }]}>Print Failed</Text>
          </View>
        )}

        <View style={styles.buttons}>
          <Button title="Print Bill" onPress={handlePrint} loading={loading} />
          <Button
            title="Export PDF"
            variant="secondary"
            onPress={handleExportPdf}
            loading={loading}
            style={{ marginTop: 12 }}
          />
          <Button
            title="Back to Preview"
            variant="outline"
            onPress={() => navigation.goBack()}
            style={{ marginTop: 12 }}
          />
        </View>

        <Text style={[styles.hint, { color: colors.textMuted }]}>
          Print opens your full invoice with products, discounts, tax, and totals — not this
          button screen. Paper width: {settings.paperWidth}mm
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: spacing.md, paddingBottom: 40 },
  title: { fontSize: 22, fontWeight: '800', marginBottom: 4 },
  subtitle: { fontSize: 13, marginBottom: spacing.md },
  statusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 12,
    marginTop: spacing.md,
  },
  statusText: { fontWeight: '600' },
  buttons: { width: '100%', marginTop: spacing.md },
  hint: { fontSize: 11, textAlign: 'center', marginTop: 16, lineHeight: 16 },
  loadingText: { marginTop: 16, fontSize: 14, textAlign: 'center' },
});
