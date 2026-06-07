import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Bill } from '../../types';
import { useAppTheme, borderRadius, shadows } from '../../theme';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import { StatusBadge } from '../common/StatusBadge';

interface BillHistoryItemProps {
  bill: Bill;
  onPress: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

export const BillHistoryItem: React.FC<BillHistoryItemProps> = ({
  bill,
  onPress,
  onEdit,
  onDelete,
}) => {
  const { colors } = useAppTheme();

  return (
    <View style={[styles.card, shadows.sm, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <TouchableOpacity onPress={onPress} activeOpacity={0.85} style={styles.main}>
        <View style={styles.left}>
          <View style={[styles.iconWrap, { backgroundColor: colors.primary + '15' }]}>
            <MaterialCommunityIcons name="receipt" size={22} color={colors.primary} />
          </View>
          <View style={styles.info}>
            <Text style={[styles.receiptLabel, { color: colors.textSecondary }]}>Receipt No.</Text>
            <Text style={[styles.receiptNumber, { color: colors.text }]}>{bill.invoiceNumber}</Text>
            <Text style={[styles.date, { color: colors.textMuted }]}>
              {formatDateTime(bill.createdAt)}
            </Text>
            {bill.customerName ? (
              <Text style={[styles.customer, { color: colors.textSecondary }]} numberOfLines={1}>
                {bill.customerName}
              </Text>
            ) : null}
          </View>
        </View>
        <View style={styles.right}>
          <Text style={[styles.amount, { color: colors.primary }]}>
            {formatCurrency(bill.grandTotal, bill.currencySymbol)}
          </Text>
          <StatusBadge status={bill.status} />
        </View>
      </TouchableOpacity>

      {(onEdit || onDelete) && (
        <View style={[styles.actions, { borderTopColor: colors.border }]}>
          {onEdit && (
            <TouchableOpacity
              onPress={onEdit}
              style={[styles.actionBtn, { backgroundColor: colors.primary + '12' }]}
              accessibilityLabel={`Edit bill ${bill.invoiceNumber}`}
            >
              <MaterialCommunityIcons name="pencil-outline" size={18} color={colors.primary} />
              <Text style={[styles.actionText, { color: colors.primary }]}>Edit</Text>
            </TouchableOpacity>
          )}
          {onDelete && (
            <TouchableOpacity
              onPress={onDelete}
              style={[styles.actionBtn, { backgroundColor: colors.error + '12' }]}
              accessibilityLabel={`Delete bill ${bill.invoiceNumber}`}
            >
              <MaterialCommunityIcons name="delete-outline" size={18} color={colors.error} />
              <Text style={[styles.actionText, { color: colors.error }]}>Delete</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    marginBottom: 10,
    overflow: 'hidden',
  },
  main: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
  },
  left: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  info: { flex: 1 },
  receiptLabel: { fontSize: 11, fontWeight: '500' },
  receiptNumber: { fontSize: 15, fontWeight: '700', marginTop: 1 },
  date: { fontSize: 11, marginTop: 2 },
  customer: { fontSize: 11, marginTop: 2 },
  right: { alignItems: 'flex-end', gap: 6, marginLeft: 8 },
  amount: { fontSize: 16, fontWeight: '800' },
  actions: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 8,
    gap: 8,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    borderRadius: 10,
  },
  actionText: { fontSize: 13, fontWeight: '600' },
});
