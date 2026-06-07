import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { CartItem } from '../../types';
import { useAppTheme } from '../../theme';
import { formatCurrency } from '../../utils/formatters';
import { QuantitySelector } from './QuantitySelector';
import { useSettingsStore } from '../../store/useSettingsStore';
import { calculateLineItem } from '../../utils/calculations';

interface CartItemRowProps {
  item: CartItem;
  onUpdateQuantity: (qty: number) => void;
  onRemove: () => void;
  onEditDiscount: () => void;
}

export const CartItemRow: React.FC<CartItemRowProps> = ({
  item,
  onUpdateQuantity,
  onRemove,
  onEditDiscount,
}) => {
  const { colors } = useAppTheme();
  const currencySymbol = useSettingsStore((s) => s.settings.currencySymbol);
  const line = calculateLineItem(item);

  return (
    <View style={[styles.row, { borderBottomColor: colors.border }]}>
      <View style={styles.info}>
        <Text style={[styles.name, { color: colors.text }]}>{item.name}</Text>
        <Text style={[styles.price, { color: colors.textSecondary }]}>
          {formatCurrency(item.price, currencySymbol)} each
        </Text>
        {(item.discountPercent > 0 || item.discountFlat > 0) && (
          <TouchableOpacity onPress={onEditDiscount}>
            <Text style={[styles.discount, { color: colors.warning }]}>
              Disc: {item.discountPercent}% + {formatCurrency(item.discountFlat, currencySymbol)}
            </Text>
          </TouchableOpacity>
        )}
      </View>
      <View style={styles.actions}>
        <Text style={[styles.total, { color: colors.primary }]}>
          {formatCurrency(line.lineTotal, currencySymbol)}
        </Text>
        <QuantitySelector
          quantity={item.quantity}
          onIncrease={() => onUpdateQuantity(item.quantity + 1)}
          onDecrease={() => onUpdateQuantity(item.quantity - 1)}
          compact
        />
        <View style={styles.iconRow}>
          <TouchableOpacity onPress={onEditDiscount} style={styles.iconBtn}>
            <MaterialCommunityIcons name="sale" size={18} color={colors.warning} />
          </TouchableOpacity>
          <TouchableOpacity onPress={onRemove} style={styles.iconBtn}>
            <MaterialCommunityIcons name="delete-outline" size={18} color={colors.error} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  info: { flex: 1 },
  name: { fontSize: 15, fontWeight: '600' },
  price: { fontSize: 12, marginTop: 2 },
  discount: { fontSize: 11, marginTop: 4 },
  actions: { alignItems: 'flex-end', gap: 6 },
  total: { fontSize: 15, fontWeight: '700' },
  iconRow: { flexDirection: 'row', gap: 8 },
  iconBtn: { padding: 4 },
});
