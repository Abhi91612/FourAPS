import React, { useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  RefreshControl,
  TouchableOpacity,
  DimensionValue,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { CompositeNavigationProp } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAppTheme, spacing } from '../theme';
import { Card } from '../components/common/Card';
import { DashboardStatCard } from '../components/home/DashboardStatCard';
import { SalesChart } from '../components/charts/SalesChart';
import { PageContainer } from '../components/layout/PageContainer';
import { useBillStore } from '../store/useBillStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { getTodayStats, getWeeklyChartData } from '../utils/analytics';
import { formatCurrency } from '../utils/formatters';
import { SkeletonCard } from '../components/common/Skeleton';
import { useResponsive } from '../hooks/useResponsive';
import { RootStackParamList, TabParamList } from '../navigation/types';

type HomeNav = CompositeNavigationProp<
  BottomTabNavigationProp<TabParamList, 'HomeTab'>,
  NativeStackNavigationProp<RootStackParamList>
>;

export const HomeScreen: React.FC = () => {
  const { colors, isDark } = useAppTheme();
  const { useDesktopLayout, statColumns } = useResponsive();
  const navigation = useNavigation<HomeNav>();
  const { bills, isLoading, loadBills } = useBillStore();
  const { company, settings } = useSettingsStore();
  const todayStats = getTodayStats(bills);
  const chartData = getWeeklyChartData(bills);
  const successBills = bills.filter((b) => b.status === 'success');
  const totalRevenue = successBills.reduce((s, b) => s + b.grandTotal, 0);
  const statWidth = `${100 / statColumns - 2}%` as DimensionValue;

  useEffect(() => {
    loadBills();
  }, [loadBills]);

  const stats = [
    {
      icon: 'cash-multiple' as const,
      label: "Today's Sales",
      value: formatCurrency(todayStats.revenue, settings.currencySymbol),
      color: colors.success,
      tintLight: '#ECFDF5',
      tintDark: '#064E3B',
    },
    {
      icon: 'receipt' as const,
      label: "Today's Bills",
      value: String(todayStats.count),
      color: colors.primary,
      tintLight: '#EEF2FF',
      tintDark: '#312E81',
    },
    {
      icon: 'chart-line' as const,
      label: 'Total Revenue',
      value: formatCurrency(totalRevenue, settings.currencySymbol),
      color: colors.secondary,
      tintLight: '#F5F3FF',
      tintDark: '#4C1D95',
    },
    {
      icon: 'file-document-multiple' as const,
      label: 'Total Bills',
      value: String(bills.length),
      color: colors.accent,
      tintLight: '#ECFEFF',
      tintDark: '#164E63',
    },
  ];

  const content = (
  <>
      <View style={[styles.topBar, useDesktopLayout && styles.topBarDesktop]}>
        <View>
          <Text style={[styles.pageTitle, { color: colors.text }]}>Dashboard</Text>
          {useDesktopLayout && (
            <Text style={[styles.pageSubtitle, { color: colors.textSecondary }]}>
              Overview of your billing activity
            </Text>
          )}
        </View>
        <TouchableOpacity
          onPress={() => navigation.navigate('ManageProducts')}
          style={[styles.actionBtn, { backgroundColor: colors.primary }]}
          accessibilityLabel="Manage products"
        >
          <MaterialCommunityIcons name="package-variant-plus" size={20} color="#fff" />
          {useDesktopLayout && <Text style={styles.actionBtnText}>Manage Products</Text>}
        </TouchableOpacity>
      </View>

      <LinearGradient
        colors={isDark ? [colors.surface, colors.background] : [colors.gradientStart, colors.gradientEnd]}
        style={[styles.header, useDesktopLayout && styles.headerDesktop]}
      >
        <Text style={styles.greeting}>Welcome back</Text>
        <Text style={styles.company}>{company.name}</Text>
        <Text style={styles.tagline}>{company.tagline}</Text>
      </LinearGradient>

      <View style={[styles.statsSection, useDesktopLayout && styles.statsSectionDesktop]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Overview</Text>
        <View style={styles.statsGrid}>
          {isLoading
            ? [1, 2, 3, 4].map((i) => (
                <View key={i} style={[styles.skeletonWrap, { width: statWidth }]}>
                  <SkeletonCard />
                </View>
              ))
            : stats.map((stat) => (
                <DashboardStatCard
                  key={stat.label}
                  icon={stat.icon}
                  label={stat.label}
                  value={stat.value}
                  accentColor={stat.color}
                  tintLight={stat.tintLight}
                  tintDark={stat.tintDark}
                  width={statWidth}
                />
              ))}
        </View>
      </View>

      <View style={[styles.lowerSection, useDesktopLayout && styles.lowerSectionDesktop]}>
        <View style={[styles.chartWrap, useDesktopLayout && styles.chartWrapDesktop]}>
          <SalesChart labels={chartData.labels} data={chartData.data} />
        </View>

        <Card style={useDesktopLayout ? { ...styles.quickInfo, ...styles.quickInfoDesktop } : styles.quickInfo} elevated>
          <Text style={[styles.quickTitle, { color: colors.text }]}>Quick Info</Text>
          <InfoRow icon="account" label="Cashier" value={settings.cashierName} colors={colors} />
          <InfoRow
            icon="percent"
            label="Tax Rate"
            value={settings.taxEnabled ? `${settings.taxRate}%` : 'Disabled'}
            colors={colors}
          />
          <InfoRow icon="currency-inr" label="Currency" value={settings.currency} colors={colors} />
        </Card>
      </View>
  </>
  );

  if (useDesktopLayout) {
    return (
      <PageContainer scrollable contentStyle={styles.desktopPage}>
        <ScrollView
          refreshControl={
            <RefreshControl refreshing={isLoading} onRefresh={loadBills} tintColor={colors.primary} />
          }
          showsVerticalScrollIndicator
        >
          {content}
        </ScrollView>
      </PageContainer>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={loadBills} tintColor={colors.primary} />
        }
      >
        {content}
      </ScrollView>
    </SafeAreaView>
  );
};

const InfoRow: React.FC<{
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  label: string;
  value: string;
  colors: ReturnType<typeof useAppTheme>['colors'];
}> = ({ icon, label, value, colors }) => (
  <View style={styles.infoRow}>
    <MaterialCommunityIcons name={icon} size={18} color={colors.primary} />
    <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>{label}</Text>
    <Text style={[styles.infoValue, { color: colors.text }]}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1 },
  desktopPage: { paddingBottom: spacing.xl },
  scroll: { paddingBottom: 100 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
  },
  topBarDesktop: { paddingHorizontal: 0, paddingTop: 0 },
  pageTitle: { fontSize: 24, fontWeight: '800' },
  pageSubtitle: { fontSize: 14, marginTop: 2 },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
  },
  actionBtnText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  header: {
    padding: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xl + 8,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerDesktop: {
    borderRadius: 16,
    marginBottom: spacing.md,
  },
  greeting: { fontSize: 14, color: 'rgba(255,255,255,0.85)' },
  company: { fontSize: 26, fontWeight: '800', color: '#fff', marginTop: 4 },
  tagline: { fontSize: 13, color: 'rgba(255,255,255,0.75)', marginTop: 4 },
  statsSection: {
    marginTop: -28,
    paddingHorizontal: spacing.md,
  },
  statsSectionDesktop: {
    marginTop: 0,
    paddingHorizontal: 0,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    marginBottom: spacing.sm,
    marginLeft: 2,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'space-between',
  },
  skeletonWrap: { minHeight: 108 },
  lowerSection: {
    gap: spacing.md,
  },
  lowerSectionDesktop: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'flex-start',
  },
  chartWrap: { marginHorizontal: spacing.md, marginTop: spacing.md },
  chartWrapDesktop: {
    flex: 1.4,
    minWidth: 0,
    marginHorizontal: 0,
    marginTop: spacing.md,
  },
  quickInfo: { marginHorizontal: spacing.md, marginTop: spacing.md },
  quickInfoDesktop: {
    flex: 1,
    minWidth: 0,
    marginHorizontal: 0,
    marginTop: spacing.md,
  },
  quickTitle: { fontSize: 16, fontWeight: '700', marginBottom: 12 },
  infoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10, gap: 10 },
  infoLabel: { flex: 1, fontSize: 14 },
  infoValue: { fontSize: 14, fontWeight: '600' },
});
