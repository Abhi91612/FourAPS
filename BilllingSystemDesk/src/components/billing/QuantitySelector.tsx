import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAppTheme, borderRadius } from '../../theme';

interface QuantitySelectorProps {
  quantity: number;
  onIncrease: () => void;
  onDecrease: () => void;
  compact?: boolean;
}

export const QuantitySelector: React.FC<QuantitySelectorProps> = ({
  quantity,
  onIncrease,
  onDecrease,
  compact,
}) => {
  const { colors } = useAppTheme();
  const size = compact ? 28 : 34;

  return (
    <View style={[styles.container, { backgroundColor: colors.surfaceVariant }]}>
      <TouchableOpacity
        onPress={onDecrease}
        style={[styles.btn, { width: size, height: size }]}
      >
        <MaterialCommunityIcons name="minus" size={compact ? 16 : 20} color={colors.primary} />
      </TouchableOpacity>
      <Text style={[styles.qty, { color: colors.text }, compact && styles.qtyCompact]}>
        {quantity}
      </Text>
      <TouchableOpacity
        onPress={onIncrease}
        style={[styles.btn, { width: size, height: size }]}
      >
        <MaterialCommunityIcons name="plus" size={compact ? 16 : 20} color={colors.primary} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: borderRadius.full,
    padding: 4,
  },
  btn: { alignItems: 'center', justifyContent: 'center', borderRadius: 20 },
  qty: { fontSize: 16, fontWeight: '700', minWidth: 32, textAlign: 'center' },
  qtyCompact: { fontSize: 14, minWidth: 24 },
});
