import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAppTheme, spacing, borderRadius } from '../../theme';
import { CartItemRow } from './CartItemRow';
import { CartSummary } from './CartSummary';
import { Input } from '../common/Input';
import { Button } from '../common/Button';
import { useCartStore } from '../../store/useCartStore';
import { useSettingsStore } from '../../store/useSettingsStore';
import { BillingTotals } from '../../types';

interface CartPanelProps {
  totals: BillingTotals;
  onCheckout: () => void;
  onEditDiscount: (productId: string) => void;
  onClose?: () => void;
  embedded?: boolean;
}

const paymentMethods = [
  { key: 'cash' as const, icon: 'cash', label: 'Cash' },
  { key: 'card' as const, icon: 'credit-card', label: 'Card' },
  { key: 'upi' as const, icon: 'cellphone', label: 'UPI' },
];

export const CartPanel: React.FC<CartPanelProps> = ({
  totals,
  onCheckout,
  onEditDiscount,
  onClose,
  embedded = false,
}) => {
  const { colors } = useAppTheme();
  const {
    items,
    updateQuantity,
    removeItem,
    customerName,
    setCustomerName,
    paymentMethod,
    setPaymentMethod,
  } = useCartStore();

  const itemCount = items.reduce((s, i) => s + i.quantity, 0);

  return (
    <View
      style={[
        styles.panel,
        embedded
          ? { backgroundColor: colors.surface, borderLeftColor: colors.border }
          : { backgroundColor: colors.background },
      ]}
    >
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <View style={styles.headerLeft}>
          <MaterialCommunityIcons name="cart" size={22} color={colors.primary} />
          <Text style={[styles.title, { color: colors.text }]}>
            Cart ({items.length})
          </Text>
        </View>
        {onClose && (
          <TouchableOpacity onPress={onClose} accessibilityLabel="Close cart">
            <MaterialCommunityIcons name="close" size={24} color={colors.text} />
          </TouchableOpacity>
        )}
      </View>

      <ScrollView style={styles.list} contentContainerStyle={styles.listContent}>
        {items.length === 0 ? (
          <View style={styles.empty}>
            <MaterialCommunityIcons name="cart-outline" size={48} color={colors.textMuted} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>Cart is empty</Text>
            <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
              Add products from the catalog to start billing
            </Text>
          </View>
        ) : (
          items.map((item) => (
            <CartItemRow
              key={item.productId}
              item={item}
              onUpdateQuantity={(qty) => updateQuantity(item.productId, qty)}
              onRemove={() => removeItem(item.productId)}
              onEditDiscount={() => onEditDiscount(item.productId)}
            />
          ))
        )}

        {items.length > 0 && (
          <>
            <Input
              label="Customer Name (optional)"
              value={customerName}
              onChangeText={setCustomerName}
              placeholder="Enter customer name"
            />

            <Text style={[styles.payLabel, { color: colors.textSecondary }]}>Payment Method</Text>
            <View style={styles.payRow}>
              {paymentMethods.map((pm) => (
                <TouchableOpacity
                  key={pm.key}
                  onPress={() => setPaymentMethod(pm.key)}
                  style={[
                    styles.payBtn,
                    {
                      backgroundColor:
                        paymentMethod === pm.key ? colors.primary : colors.surfaceVariant,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <MaterialCommunityIcons
                    name={pm.icon as keyof typeof MaterialCommunityIcons.glyphMap}
                    size={20}
                    color={paymentMethod === pm.key ? '#fff' : colors.text}
                  />
                  <Text
                    style={{
                      color: paymentMethod === pm.key ? '#fff' : colors.text,
                      fontSize: 12,
                      fontWeight: '600',
                    }}
                  >
                    {pm.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <CartSummary totals={totals} itemCount={itemCount} />
          </>
        )}
      </ScrollView>

      {items.length > 0 && (
        <View style={[styles.checkoutBar, { borderTopColor: colors.border }]}>
          <Button title="Preview Invoice" onPress={onCheckout} />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  panel: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
    borderBottomWidth: 1,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  title: { fontSize: 18, fontWeight: '700' },
  list: { flex: 1 },
  listContent: { padding: spacing.md, paddingBottom: spacing.lg },
  empty: { alignItems: 'center', paddingVertical: spacing.xxl, paddingHorizontal: spacing.lg },
  emptyTitle: { fontSize: 16, fontWeight: '700', marginTop: 12 },
  emptySub: { fontSize: 13, marginTop: 4, textAlign: 'center' },
  payLabel: { fontSize: 13, fontWeight: '600', marginBottom: 8, marginTop: 8 },
  payRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  payBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    padding: 12,
    borderRadius: borderRadius.md,
    borderWidth: 1,
  },
  checkoutBar: { padding: spacing.md, borderTopWidth: 1 },
});
