import React from 'react';
import { View, Pressable, Text, StyleSheet, useWindowDimensions } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { BillStatus } from '../../types';
import { useAppTheme, borderRadius, spacing, shadows } from '../../theme';

interface HistoryFiltersProps {
  status: BillStatus | 'all';
  onStatusChange: (status: BillStatus | 'all') => void;
}

const FILTERS: {
  key: BillStatus | 'all';
  label: string;
  shortLabel: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
}[] = [
  { key: 'all', label: 'All', shortLabel: 'All', icon: 'format-list-bulleted' },
  { key: 'success', label: 'Success', shortLabel: 'Success', icon: 'check-circle-outline' },
  { key: 'failed', label: 'Failed', shortLabel: 'Failed', icon: 'close-circle-outline' },
];

export const HistoryFilters: React.FC<HistoryFiltersProps> = ({
  status,
  onStatusChange,
}) => {
  const { colors } = useAppTheme();
  const { width } = useWindowDimensions();
  const compact = width < 380;

  return (
    <View style={styles.wrapper}>
      <View
        style={[
          styles.track,
          { backgroundColor: colors.surfaceVariant, borderColor: colors.border },
        ]}
      >
        {FILTERS.map((f) => {
          const active = status === f.key;
          const label = compact ? f.shortLabel : f.label;

          return (
            <Pressable
              key={f.key}
              onPress={() => onStatusChange(f.key)}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              accessibilityLabel={`Show ${f.label.toLowerCase()} bills`}
              style={({ pressed }) => [
                styles.segment,
                active && [
                  styles.segmentActive,
                  shadows.sm,
                  { backgroundColor: colors.card },
                ],
                pressed && !active && styles.segmentPressed,
              ]}
            >
              <MaterialCommunityIcons
                name={f.icon}
                size={compact ? 16 : 18}
                color={active ? colors.primary : colors.textSecondary}
              />
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.8}
                style={[
                  styles.label,
                  { color: active ? colors.primary : colors.textSecondary },
                  active && styles.labelActive,
                ]}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
  },
  track: {
    flexDirection: 'row',
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    padding: 4,
    gap: 4,
  },
  segment: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 44,
    paddingHorizontal: 6,
    paddingVertical: 8,
    borderRadius: borderRadius.md,
  },
  segmentActive: {
    minHeight: 44,
  },
  segmentPressed: {
    opacity: 0.75,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    flexShrink: 1,
  },
  labelActive: {
    fontWeight: '700',
  },
});
