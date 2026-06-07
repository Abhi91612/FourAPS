import React from 'react';
import { View, Text, StyleSheet, DimensionValue } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAppTheme, borderRadius, shadows } from '../../theme';

interface DashboardStatCardProps {
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  label: string;
  value: string;
  accentColor: string;
  tintLight: string;
  tintDark: string;
  width?: DimensionValue;
}

export const DashboardStatCard: React.FC<DashboardStatCardProps> = ({
  icon,
  label,
  value,
  accentColor,
  tintLight,
  tintDark,
  width = '48%',
}) => {
  const { colors, isDark } = useAppTheme();

  return (
    <View
      style={[
        styles.card,
        shadows.md,
        { width },
        {
          backgroundColor: isDark ? colors.card : tintLight,
          borderColor: isDark ? colors.border : 'transparent',
        },
      ]}
    >
      <View style={[styles.accent, { backgroundColor: accentColor }]} />
      <View style={[styles.iconWrap, { backgroundColor: isDark ? tintDark : accentColor + '22' }]}>
        <MaterialCommunityIcons name={icon} size={22} color={accentColor} />
      </View>
      <View style={styles.textBlock}>
        <Text style={[styles.label, { color: colors.textSecondary }]} numberOfLines={2}>
          {label}
        </Text>
        <Text
          style={[styles.value, { color: colors.text }]}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.75}
        >
          {value}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    width: '48%',
    borderRadius: borderRadius.lg,
    padding: 14,
    paddingLeft: 16,
    borderWidth: 1,
    overflow: 'hidden',
    minHeight: 108,
  },
  accent: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    borderTopLeftRadius: borderRadius.lg,
    borderBottomLeftRadius: borderRadius.lg,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  textBlock: { flex: 1, justifyContent: 'flex-end' },
  label: {
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 16,
    marginBottom: 4,
  },
  value: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
});
