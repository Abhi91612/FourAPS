import React from 'react';
import { View, Text, Modal, Pressable, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Product, PortionSize } from '../../types';
import { useAppTheme, spacing, borderRadius } from '../../theme';
import { useSettingsStore } from '../../store/useSettingsStore';
import { formatCurrency } from '../../utils/formatters';
import { getPortionLabel } from '../../utils/productCatalog';

interface PortionPickerModalProps {
  product: Product | null;
  visible: boolean;
  onSelect: (portion: PortionSize) => void;
  onClose: () => void;
}

export const PortionPickerModal: React.FC<PortionPickerModalProps> = ({
  product,
  visible,
  onSelect,
  onClose,
}) => {
  const { colors } = useAppTheme();
  const currencySymbol = useSettingsStore((s) => s.settings.currencySymbol);

  if (!product?.portionPrices) return null;

  const options: PortionSize[] = ['half', 'full'];

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View style={[styles.box, { backgroundColor: colors.card }]}>
          <Text style={[styles.title, { color: colors.text }]}>{product.name}</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Select portion size
          </Text>

          <View style={styles.options}>
            {options.map((portion) => {
              const price = product.portionPrices?.[portion];
              if (price == null) return null;

              return (
                <TouchableOpacity
                  key={portion}
                  onPress={() => onSelect(portion)}
                  style={[styles.option, { borderColor: colors.border, backgroundColor: colors.surfaceVariant }]}
                  activeOpacity={0.85}
                >
                  <View style={[styles.optionIcon, { backgroundColor: colors.primary + '18' }]}>
                    <MaterialCommunityIcons
                      name={portion === 'half' ? 'circle-half-full' : 'circle-outline'}
                      size={22}
                      color={colors.primary}
                    />
                  </View>
                  <View style={styles.optionText}>
                    <Text style={[styles.optionLabel, { color: colors.text }]}>
                      {getPortionLabel(portion)}
                    </Text>
                    <Text style={[styles.optionPrice, { color: colors.primary }]}>
                      {formatCurrency(price, currencySymbol)}
                    </Text>
                  </View>
                  <MaterialCommunityIcons name="chevron-right" size={22} color={colors.textMuted} />
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity onPress={onClose} style={styles.cancelBtn}>
            <Text style={{ color: colors.textSecondary, fontWeight: '600' }}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'center', padding: spacing.lg },
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.5)' },
  box: { borderRadius: borderRadius.lg, padding: spacing.lg },
  title: { fontSize: 18, fontWeight: '700' },
  subtitle: { fontSize: 13, marginTop: 4, marginBottom: spacing.md },
  options: { gap: 10 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: borderRadius.md,
    borderWidth: 1,
  },
  optionIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionText: { flex: 1 },
  optionLabel: { fontSize: 15, fontWeight: '600' },
  optionPrice: { fontSize: 14, fontWeight: '700', marginTop: 2 },
  cancelBtn: { alignItems: 'center', marginTop: spacing.md, paddingVertical: 8 },
});
