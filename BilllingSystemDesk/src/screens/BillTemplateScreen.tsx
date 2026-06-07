import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppTheme, spacing } from '../theme';
import { PageContainer } from '../components/layout/PageContainer';
import { TemplateOptionCard } from '../components/invoice/TemplateOptionCard';
import { InvoicePreview } from '../components/invoice/InvoicePreview';
import { useSettingsStore } from '../store/useSettingsStore';
import { useToastStore } from '../store/useToastStore';
import { useResponsive } from '../hooks/useResponsive';
import { BILL_TEMPLATES } from '../constants/billTemplates';
import { SAMPLE_PREVIEW_BILL } from '../constants/sampleBill';
import { BillTemplateId } from '../types';

export const BillTemplateScreen: React.FC = () => {
  const { colors } = useAppTheme();
  const { useDesktopLayout } = useResponsive();
  const { settings, company, updateSettings } = useSettingsStore();
  const showToast = useToastStore((s) => s.show);
  const selectedId = settings.billTemplate;

  const handleSelect = async (id: BillTemplateId) => {
    if (id === selectedId) return;
    await updateSettings({ billTemplate: id });
    showToast(`Template changed to ${BILL_TEMPLATES.find((t) => t.id === id)?.name}`, 'success');
  };

  const content = (
    <>
      <Text style={[styles.title, { color: colors.text }]}>Bill Template</Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        Choose how printed and preview bills appear. Cash Memo matches your restaurant receipt.
      </Text>

      <View style={[styles.layout, useDesktopLayout && styles.layoutDesktop]}>
        <View style={useDesktopLayout ? styles.optionsCol : undefined}>
          {BILL_TEMPLATES.map((template) => (
            <TemplateOptionCard
              key={template.id}
              template={template}
              selected={selectedId === template.id}
              onSelect={handleSelect}
            />
          ))}
        </View>

        <View style={[styles.previewCol, useDesktopLayout && styles.previewColDesktop]}>
          <Text style={[styles.previewTitle, { color: colors.text }]}>Live Preview</Text>
          <View style={[styles.previewBox, { backgroundColor: colors.surfaceVariant, borderColor: colors.border }]}>
            <InvoicePreview
              bill={SAMPLE_PREVIEW_BILL}
              company={company}
              templateId={selectedId}
            />
          </View>
        </View>
      </View>
    </>
  );

  if (useDesktopLayout) {
    return (
      <PageContainer scrollable>
        <ScrollView showsVerticalScrollIndicator contentContainerStyle={styles.scroll}>
          {content}
        </ScrollView>
      </PageContainer>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>{content}</ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: spacing.md, paddingBottom: 100 },
  title: { fontSize: 24, fontWeight: '800' },
  subtitle: { fontSize: 14, marginTop: 4, marginBottom: spacing.lg, lineHeight: 20 },
  layout: {},
  layoutDesktop: { flexDirection: 'row', gap: spacing.lg, alignItems: 'flex-start' },
  optionsCol: { flex: 1, minWidth: 280 },
  previewCol: { marginTop: spacing.md },
  previewColDesktop: { flex: 1.2, marginTop: 0 },
  previewTitle: { fontSize: 16, fontWeight: '700', marginBottom: spacing.sm },
  previewBox: {
    borderRadius: 12,
    borderWidth: 1,
    padding: spacing.sm,
    alignItems: 'center',
  },
});
