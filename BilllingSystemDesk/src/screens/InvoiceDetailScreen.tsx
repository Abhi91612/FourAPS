import React from 'react';
import { View, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAppTheme, spacing } from '../theme';
import { InvoicePreview } from '../components/invoice/InvoicePreview';
import { Button } from '../components/common/Button';
import { useBillStore } from '../store/useBillStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { usePrintBill } from '../hooks/usePrintBill';
import { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'InvoiceDetail'>;

export const InvoiceDetailScreen: React.FC<Props> = ({ navigation, route }) => {
  const { colors } = useAppTheme();
  const { billId } = route.params;
  const bill = useBillStore((s) => s.getBillById(billId));
  const company = useSettingsStore((s) => s.company);
  const { loading, printBillNow, exportPdfNow } = usePrintBill();

  if (!bill) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={[styles.error, { color: colors.text }]}>Bill not found</Text>
        <Button title="Go Back" onPress={() => navigation.goBack()} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <InvoicePreview bill={bill} company={company} showStatus />
      </ScrollView>
      <View style={[styles.actions, { borderTopColor: colors.border }]}>
        <Button
          title="Reprint Invoice"
          onPress={() => printBillNow(bill, false)}
          loading={loading}
        />
        <Button
          title="Export PDF"
          variant="secondary"
          onPress={() => exportPdfNow(bill, false)}
          loading={loading}
          style={{ marginTop: 8 }}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: spacing.md, paddingBottom: 120 },
  actions: { padding: spacing.md, borderTopWidth: 1 },
  error: { textAlign: 'center', margin: 24, fontSize: 16 },
});
