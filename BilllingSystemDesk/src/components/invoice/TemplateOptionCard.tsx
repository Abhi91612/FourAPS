import React from 'react';
import { View, Text, StyleSheet, Platform, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { BillTemplateId } from '../../types';
import { useAppTheme, borderRadius, spacing, shadows } from '../../theme';
import { BillTemplateMeta } from '../../constants/billTemplates';

interface TemplateOptionCardProps {
  template: BillTemplateMeta;
  selected: boolean;
  onSelect: (id: BillTemplateId) => void;
}

export const TemplateOptionCard: React.FC<TemplateOptionCardProps> = ({
  template,
  selected,
  onSelect,
}) => {
  const { colors } = useAppTheme();

  return (
    <TouchableOpacity
      onPress={() => onSelect(template.id)}
      activeOpacity={0.85}
      style={[
        styles.card,
        shadows.sm,
        {
          backgroundColor: selected ? colors.primary + '12' : colors.card,
          borderColor: selected ? colors.primary : colors.border,
        },
      ]}
    >
      <View style={styles.header}>
        <View style={[styles.iconWrap, { backgroundColor: colors.primary + '18' }]}>
          <MaterialCommunityIcons
            name={template.id === 'cashMemo' ? 'receipt' : 'file-document-outline'}
            size={24}
            color={colors.primary}
          />
        </View>
        <View style={styles.titleBlock}>
          <View style={styles.titleRow}>
            <Text style={[styles.name, { color: colors.text }]}>{template.name}</Text>
            {template.badge && (
              <View style={[styles.badge, { backgroundColor: colors.success + '20' }]}>
                <Text style={[styles.badgeText, { color: colors.success }]}>{template.badge}</Text>
              </View>
            )}
          </View>
          <Text style={[styles.desc, { color: colors.textSecondary }]}>{template.description}</Text>
        </View>
        <MaterialCommunityIcons
          name={selected ? 'radiobox-marked' : 'radiobox-blank'}
          size={24}
          color={selected ? colors.primary : colors.textMuted}
        />
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: borderRadius.lg,
    borderWidth: 2,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleBlock: { flex: 1 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  name: { fontSize: 16, fontWeight: '700' },
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999 },
  badgeText: { fontSize: 10, fontWeight: '700' },
  desc: { fontSize: 13, lineHeight: 18, marginTop: 4 },
});
