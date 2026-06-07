import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform, ViewStyle } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useAppTheme, spacing, borderRadius } from '../../theme';
import { useSettingsStore } from '../../store/useSettingsStore';
import { TabParamList } from '../../navigation/types';
import { useResponsive } from '../../hooks/useResponsive';

const TAB_CONFIG: {
  name: keyof TabParamList;
  label: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  shortcut: string;
}[] = [
  { name: 'HomeTab', label: 'Dashboard', icon: 'view-dashboard', shortcut: '1' },
  { name: 'BillingTab', label: 'Billing', icon: 'cash-register', shortcut: '2' },
  { name: 'HistoryTab', label: 'History', icon: 'history', shortcut: '3' },
  { name: 'BillTemplateTab', label: 'Bill Template', icon: 'file-document-outline', shortcut: '4' },
  { name: 'SettingsTab', label: 'Settings', icon: 'cog', shortcut: '5' },
];

export const DesktopSidebar: React.FC<BottomTabBarProps> = ({ state, navigation }) => {
  const { colors } = useAppTheme();
  const { company } = useSettingsStore();
  const { sidebarWidth } = useResponsive();

  return (
    <View
      style={[
        styles.sidebar,
        {
          width: sidebarWidth,
          backgroundColor: colors.surface,
          borderRightColor: colors.border,
        },
      ]}
    >
      <View style={[styles.brand, { borderBottomColor: colors.border }]}>
        <View style={[styles.brandIcon, { backgroundColor: colors.primary }]}>
          <MaterialCommunityIcons name="cash-register" size={26} color="#fff" />
        </View>
        <View style={styles.brandText}>
          <Text style={[styles.brandName, { color: colors.text }]} numberOfLines={1}>
            BillFlow POS
          </Text>
          <Text style={[styles.brandCompany, { color: colors.textSecondary }]} numberOfLines={1}>
            {company.name}
          </Text>
        </View>
      </View>

      <View style={styles.nav}>
        {TAB_CONFIG.map((tab, index) => {
          const isFocused = state.index === index;
          return (
            <TouchableOpacity
              key={tab.name}
              onPress={() => {
                const event = navigation.emit({
                  type: 'tabPress',
                  target: state.routes[index].key,
                  canPreventDefault: true,
                });
                if (!isFocused && !event.defaultPrevented) {
                  navigation.navigate(tab.name);
                }
              }}
              style={[
                styles.navItem,
                {
                  backgroundColor: isFocused ? colors.primary + '18' : 'transparent',
                  borderColor: isFocused ? colors.primary + '40' : 'transparent',
                },
              ]}
              accessibilityRole="button"
              accessibilityState={{ selected: isFocused }}
            >
              <MaterialCommunityIcons
                name={tab.icon}
                size={22}
                color={isFocused ? colors.primary : colors.textMuted}
              />
              <Text
                style={[
                  styles.navLabel,
                  { color: isFocused ? colors.primary : colors.text },
                ]}
              >
                {tab.label}
              </Text>
              <Text style={[styles.shortcut, { color: colors.textMuted }]}>Ctrl+{tab.shortcut}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={[styles.footer, { borderTopColor: colors.border }]}>
        <MaterialCommunityIcons name="desktop-classic" size={16} color={colors.textMuted} />
        <Text style={[styles.footerText, { color: colors.textMuted }]}>Desktop Edition</Text>
      </View>
    </View>
  );
};

const webSidebarPosition: ViewStyle =
  Platform.OS === 'web'
    ? ({ position: 'fixed', left: 0, top: 0, bottom: 0, zIndex: 100 } as unknown as ViewStyle)
    : {};

const styles = StyleSheet.create({
  sidebar: {
    borderRightWidth: 1,
    height: '100%',
    ...webSidebarPosition,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.lg,
    borderBottomWidth: 1,
  },
  brandIcon: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandText: { flex: 1 },
  brandName: { fontSize: 17, fontWeight: '800', letterSpacing: -0.3 },
  brandCompany: { fontSize: 12, marginTop: 2 },
  nav: { flex: 1, padding: spacing.sm, paddingTop: spacing.md, gap: 4 },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: borderRadius.md,
    borderWidth: 1,
  },
  navLabel: { flex: 1, fontSize: 15, fontWeight: '600' },
  shortcut: { fontSize: 11, fontWeight: '500' },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderTopWidth: 1,
  },
  footerText: { fontSize: 12, fontWeight: '500' },
});
