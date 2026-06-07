import React, { useState } from 'react';
import { View, FlatList, StyleSheet, Text, Modal, TouchableOpacity, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { CompositeScreenProps } from '@react-navigation/native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAppTheme, spacing } from '../theme';
import { Input } from '../components/common/Input';
import { Button } from '../components/common/Button';
import { BillHistoryItem } from '../components/history/BillHistoryItem';
import { HistoryFilters } from '../components/history/HistoryFilters';
import { SkeletonCard } from '../components/common/Skeleton';
import { PageContainer } from '../components/layout/PageContainer';
import { useBills } from '../hooks/useBills';
import { useSettingsStore } from '../store/useSettingsStore';
import { useToastStore } from '../store/useToastStore';
import { useResponsive } from '../hooks/useResponsive';
import { exportHistory } from '../services/exportService';
import { billRepository } from '../database/billRepository';
import { useCartStore } from '../store/useCartStore';
import { RootStackParamList, TabParamList } from '../navigation/types';
import { Bill } from '../types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, 'HistoryTab'>,
  NativeStackScreenProps<RootStackParamList>
>;

export const HistoryScreen: React.FC<Props> = ({ navigation }) => {
  const { colors } = useAppTheme();
  const { useDesktopLayout } = useResponsive();
  const { bills, isLoading, filters, setFilters, refresh, allBills } = useBills();
  const { company, settings } = useSettingsStore();
  const showToast = useToastStore((s) => s.show);
  const loadFromBill = useCartStore((s) => s.loadFromBill);
  const [showExport, setShowExport] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [billToDelete, setBillToDelete] = useState<Bill | null>(null);
  const [deleting, setDeleting] = useState(false);

  const handleExport = async (format: 'csv' | 'json' | 'pdf') => {
    setExporting(true);
    const ok = await exportHistory(allBills, format, company, settings);
    setExporting(false);
    setShowExport(false);
    showToast(ok ? 'Export successful' : 'Export failed', ok ? 'success' : 'error');
  };

  const handleDelete = async () => {
    if (!billToDelete) return;
    setDeleting(true);
    try {
      await billRepository.delete(billToDelete.id);
      refresh();
      showToast('Bill deleted', 'info');
    } finally {
      setDeleting(false);
      setBillToDelete(null);
    }
  };

  const handleEdit = (bill: Bill) => {
    loadFromBill(bill);
    showToast('Bill loaded in Billing — add or change items', 'success');
    navigation.navigate('BillingTab');
  };

  const header = (
    <View style={[styles.header, useDesktopLayout && styles.headerDesktop]}>
      <View>
        <Text style={[styles.title, { color: colors.text }]}>Bill History</Text>
        {useDesktopLayout && (
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            {allBills.length} total bills · Search, filter, and export
          </Text>
        )}
      </View>
      <TouchableOpacity
        onPress={() => setShowExport(true)}
        style={[styles.exportBtn, { backgroundColor: colors.primary + '15' }]}
      >
        <MaterialCommunityIcons name="download" size={22} color={colors.primary} />
        {useDesktopLayout && (
          <Text style={[styles.exportLabel, { color: colors.primary }]}>Export</Text>
        )}
      </TouchableOpacity>
    </View>
  );

  const filtersBlock = (
    <View style={[styles.filtersBlock, useDesktopLayout && styles.filtersBlockDesktop]}>
      <Input
        placeholder="Search by receipt or customer..."
        value={filters.search}
        onChangeText={(text) => setFilters({ search: text })}
      />
      <HistoryFilters
        status={filters.status}
        onStatusChange={(status) => setFilters({ status })}
      />
    </View>
  );

  const listContent = isLoading ? (
    <View style={styles.list}>
      {[1, 2, 3].map((i) => (
        <SkeletonCard key={i} />
      ))}
    </View>
  ) : bills.length === 0 ? (
    <View style={styles.empty}>
      <MaterialCommunityIcons name="file-document-outline" size={64} color={colors.textMuted} />
      <Text style={[styles.emptyText, { color: colors.textMuted }]}>No bills found</Text>
    </View>
  ) : (
    <FlatList
      data={bills}
      keyExtractor={(item) => item.id}
      contentContainerStyle={[styles.list, useDesktopLayout && styles.listDesktop]}
      showsVerticalScrollIndicator={useDesktopLayout}
      renderItem={({ item }) => (
        <BillHistoryItem
          bill={item}
          onPress={() => navigation.navigate('InvoiceDetail', { billId: item.id })}
          onEdit={() => handleEdit(item)}
          onDelete={() => setBillToDelete(item)}
        />
      )}
    />
  );

  const body = (
    <>
      {header}
      {filtersBlock}
      {listContent}
    </>
  );

  return (
    <>
      {useDesktopLayout ? (
        <PageContainer style={styles.desktopContainer}>
          <View style={styles.desktopBody}>{body}</View>
        </PageContainer>
      ) : (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
          {body}
        </SafeAreaView>
      )}

      <Modal visible={showExport} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalBox, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Download History</Text>
            <Text style={[styles.modalSub, { color: colors.textSecondary }]}>
              Export {allBills.length} bills
            </Text>
            <Button title="Export CSV" onPress={() => handleExport('csv')} loading={exporting} />
            <Button
              title="Export JSON"
              variant="secondary"
              onPress={() => handleExport('json')}
              loading={exporting}
              style={{ marginTop: 8 }}
            />
            <Button
              title="Export PDF Report"
              variant="outline"
              onPress={() => handleExport('pdf')}
              loading={exporting}
              style={{ marginTop: 8 }}
            />
            <Button
              title="Cancel"
              variant="outline"
              onPress={() => setShowExport(false)}
              style={{ marginTop: 12 }}
            />
          </View>
        </View>
      </Modal>

      <Modal visible={!!billToDelete} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <Pressable
            style={styles.modalBackdrop}
            onPress={() => !deleting && setBillToDelete(null)}
          />
          <View style={[styles.modalBox, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Delete bill?</Text>
            <Text style={[styles.modalSub, { color: colors.textSecondary }]}>
              Remove receipt {billToDelete?.invoiceNumber}? This cannot be undone.
            </Text>
            <View style={styles.modalActions}>
              <Button
                title="Cancel"
                variant="outline"
                onPress={() => setBillToDelete(null)}
                disabled={deleting}
                style={styles.modalBtn}
              />
              <Button
                title="Delete"
                variant="danger"
                onPress={handleDelete}
                loading={deleting}
                style={styles.modalBtn}
              />
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  desktopContainer: { flex: 1 },
  desktopBody: { flex: 1, minHeight: 0 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingTop: 12,
  },
  headerDesktop: { paddingHorizontal: 0 },
  title: { fontSize: 24, fontWeight: '800' },
  subtitle: { fontSize: 13, marginTop: 2 },
  exportBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
  },
  exportLabel: { fontSize: 14, fontWeight: '600' },
  filtersBlock: { paddingHorizontal: spacing.md, gap: 4 },
  filtersBlockDesktop: { paddingHorizontal: 0, marginTop: spacing.sm },
  list: { padding: spacing.md, paddingBottom: 100 },
  listDesktop: { paddingHorizontal: 0, paddingBottom: spacing.xl },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 80 },
  emptyText: { fontSize: 16, marginTop: 12 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  modalBox: { borderRadius: 16, padding: spacing.lg, maxWidth: 420, alignSelf: 'center', width: '100%' },
  modalBackdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.5)' },
  modalActions: { flexDirection: 'row', gap: 12 },
  modalBtn: { flex: 1 },
  modalTitle: { fontSize: 20, fontWeight: '700', marginBottom: 4 },
  modalSub: { fontSize: 13, marginBottom: 16 },
});
