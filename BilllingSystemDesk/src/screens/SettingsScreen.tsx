import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Switch,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppTheme, spacing } from '../theme';
import { Input } from '../components/common/Input';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { PageContainer } from '../components/layout/PageContainer';
import { useSettingsStore } from '../store/useSettingsStore';
import { useThemeStore } from '../store/useSettingsStore';
import { useToastStore } from '../store/useToastStore';
import { useResponsive } from '../hooks/useResponsive';
import { ThemeMode, PaperWidth } from '../types';

const CURRENCIES = [
  { code: 'INR', symbol: '₹' },
  { code: 'USD', symbol: '$' },
  { code: 'EUR', symbol: '€' },
  { code: 'GBP', symbol: '£' },
];

export const SettingsScreen: React.FC = () => {
  const { colors } = useAppTheme();
  const { useDesktopLayout } = useResponsive();
  const { settings, company, updateSettings, updateCompany } = useSettingsStore();
  const { themeMode, setThemeMode } = useThemeStore();
  const showToast = useToastStore((s) => s.show);

  const [cashierName, setCashierName] = useState(settings.cashierName);
  const [taxRate, setTaxRate] = useState(String(settings.taxRate));
  const [companyName, setCompanyName] = useState(company.name);
  const [address, setAddress] = useState(company.address);
  const [phone, setPhone] = useState(company.phone);
  const [email, setEmail] = useState(company.email);
  const [gst, setGst] = useState(company.gstNumber);

  const saveSettings = async () => {
    await updateSettings({
      cashierName,
      taxRate: parseFloat(taxRate) || 0,
    });
    await updateCompany({
      name: companyName,
      address,
      phone,
      email,
      gstNumber: gst,
    });
    showToast('Settings saved', 'success');
  };

  const setTheme = async (theme: ThemeMode) => {
    setThemeMode(theme);
    await updateSettings({ theme });
  };

  const setCurrency = async (code: string, symbol: string) => {
    await updateSettings({ currency: code, currencySymbol: symbol });
  };

  const setPaperWidth = async (width: PaperWidth) => {
    await updateSettings({ paperWidth: width });
  };

  const content = (
    <>
      <Text style={[styles.title, { color: colors.text }, useDesktopLayout && styles.titleDesktop]}>
        Settings
      </Text>
      {useDesktopLayout && (
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Configure company profile, billing preferences, and appearance
        </Text>
      )}

      <Card
        style={[
          styles.section,
          useDesktopLayout && styles.sectionWide,
          {
            borderWidth: 1,
            borderColor: colors.warning,
            backgroundColor: colors.warningBg,
          },
        ]}
      >
        <View style={styles.warningHeader}>
          <MaterialCommunityIcons name="shield-check-outline" size={22} color={colors.warning} />
          <Text style={[styles.warningTitle, { color: colors.text }]}>Your Data Stays Here</Text>
        </View>
        <Text style={[styles.warningText, { color: colors.textSecondary }]}>
          Bill history, products, and settings are saved on this device and stay here until you
          delete them. Do not clear app cache or browser storage, as that will permanently delete
          everything.
        </Text>
      </Card>

      <View style={[styles.grid, useDesktopLayout && styles.gridDesktop]}>
        <Card style={useDesktopLayout ? { ...styles.section, ...styles.halfSection } : styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Appearance</Text>
          <View style={styles.themeRow}>
            {(['light', 'dark', 'system'] as ThemeMode[]).map((t) => (
              <TouchableOpacity
                key={t}
                onPress={() => setTheme(t)}
                style={[
                  styles.themeBtn,
                  {
                    backgroundColor: themeMode === t ? colors.primary : colors.surfaceVariant,
                  },
                ]}
              >
                <Text style={{ color: themeMode === t ? '#fff' : colors.text, fontWeight: '600', fontSize: 12 }}>
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </Card>

        <Card style={useDesktopLayout ? { ...styles.section, ...styles.halfSection } : styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Currency</Text>
          <View style={styles.chipRow}>
            {CURRENCIES.map((c) => (
              <TouchableOpacity
                key={c.code}
                onPress={() => setCurrency(c.code, c.symbol)}
                style={[
                  styles.chip,
                  {
                    backgroundColor:
                      settings.currency === c.code ? colors.primary : colors.surfaceVariant,
                  },
                ]}
              >
                <Text style={{ color: settings.currency === c.code ? '#fff' : colors.text, fontWeight: '600' }}>
                  {c.symbol} {c.code}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </Card>

        <Card style={useDesktopLayout ? { ...styles.section, ...styles.sectionWide } : styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Company Profile</Text>
          <Input label="Company Name" value={companyName} onChangeText={setCompanyName} />
          <Input label="Address" value={address} onChangeText={setAddress} multiline />
          <View style={useDesktopLayout ? styles.twoCol : undefined}>
            <View style={useDesktopLayout ? styles.col : undefined}>
              <Input label="Phone" value={phone} onChangeText={setPhone} />
            </View>
            <View style={useDesktopLayout ? styles.col : undefined}>
              <Input label="Email" value={email} onChangeText={setEmail} />
            </View>
          </View>
          <Input label="GST/VAT Number" value={gst} onChangeText={setGst} />
        </Card>

        <Card style={useDesktopLayout ? { ...styles.section, ...styles.halfSection } : styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Billing</Text>
          <Input label="Cashier Name" value={cashierName} onChangeText={setCashierName} />
          <Input label="Tax Rate (%)" value={taxRate} onChangeText={setTaxRate} keyboardType="numeric" />
          <View style={styles.switchRow}>
            <Text style={[styles.switchLabel, { color: colors.text }]}>Enable Tax</Text>
            <Switch
              value={settings.taxEnabled}
              onValueChange={(v) => updateSettings({ taxEnabled: v })}
              trackColor={{ true: colors.primary }}
            />
          </View>
          <View style={styles.switchRow}>
            <Text style={[styles.switchLabel, { color: colors.text }]}>Sound Effects</Text>
            <Switch
              value={settings.soundEnabled}
              onValueChange={(v) => updateSettings({ soundEnabled: v })}
              trackColor={{ true: colors.primary }}
            />
          </View>
          <View style={styles.switchRow}>
            <View style={styles.switchTextBlock}>
              <Text style={[styles.switchLabel, { color: colors.text }]}>Default Menu List</Text>
              <Text style={[styles.switchHint, { color: colors.textSecondary }]}>
                Show Vaishnavi restaurant menu items in billing
              </Text>
            </View>
            <Switch
              value={settings.showDefaultMenu}
              onValueChange={(v) => updateSettings({ showDefaultMenu: v })}
              trackColor={{ true: colors.primary }}
            />
          </View>
        </Card>

        <Card style={useDesktopLayout ? { ...styles.section, ...styles.halfSection } : styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Printer</Text>
          <Text style={[styles.hint, { color: colors.textSecondary }]}>Thermal paper width</Text>
          <View style={styles.chipRow}>
            {([58, 80] as PaperWidth[]).map((w) => (
              <TouchableOpacity
                key={w}
                onPress={() => setPaperWidth(w)}
                style={[
                  styles.chip,
                  {
                    backgroundColor:
                      settings.paperWidth === w ? colors.primary : colors.surfaceVariant,
                  },
                ]}
              >
                <Text style={{ color: settings.paperWidth === w ? '#fff' : colors.text, fontWeight: '600' }}>
                  {w}mm
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </Card>
      </View>

      <Button
        title="Save Settings"
        onPress={saveSettings}
        style={useDesktopLayout ? { ...styles.saveBtn, ...styles.saveBtnDesktop } : { ...styles.saveBtn, ...styles.saveBtnMobile }}
      />
    </>
  );

  if (useDesktopLayout) {
    return (
      <PageContainer scrollable>
        <ScrollView showsVerticalScrollIndicator contentContainerStyle={styles.desktopScroll}>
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
  scroll: { padding: spacing.md },
  desktopScroll: { paddingBottom: spacing.xl },
  title: { fontSize: 24, fontWeight: '800', marginBottom: spacing.md },
  titleDesktop: { marginBottom: 4 },
  subtitle: { fontSize: 14, marginBottom: spacing.lg },
  grid: {},
  gridDesktop: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  section: { marginBottom: spacing.md },
  halfSection: { width: '48%', flexGrow: 1, minWidth: 280 },
  sectionWide: { width: '100%' },
  warningHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  warningTitle: { fontSize: 15, fontWeight: '700' },
  warningText: { fontSize: 13, lineHeight: 20 },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: 12 },
  themeRow: { flexDirection: 'row', gap: 8 },
  themeBtn: { flex: 1, padding: 12, borderRadius: 10, alignItems: 'center' },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  switchLabel: { fontSize: 15 },
  switchTextBlock: { flex: 1, marginRight: 12 },
  switchHint: { fontSize: 12, marginTop: 2 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20 },
  hint: { fontSize: 12, marginBottom: 8 },
  twoCol: { flexDirection: 'row', gap: spacing.md },
  col: { flex: 1 },
  saveBtn: {},
  saveBtnMobile: { marginBottom: 100 },
  saveBtnDesktop: { marginTop: spacing.sm, maxWidth: 280 },
});
