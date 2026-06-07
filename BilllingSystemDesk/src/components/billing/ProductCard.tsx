import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Product } from '../../types';
import { useAppTheme, borderRadius, shadows } from '../../theme';
import { useSettingsStore } from '../../store/useSettingsStore';
import { formatProductPrice, needsPortionPicker } from '../../utils/productCatalog';

interface ProductCardProps {
  product: Product;
  onAdd: () => void;
  cartQuantity?: number;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onAdd,
  cartQuantity = 0,
}) => {
  const { colors } = useAppTheme();
  const currencySymbol = useSettingsStore((s) => s.settings.currencySymbol);
  const iconName = (product.icon ?? 'package-variant') as keyof typeof MaterialCommunityIcons.glyphMap;
  const hasPortions = needsPortionPicker(product);

  return (
    <TouchableOpacity
      onPress={onAdd}
      activeOpacity={0.85}
      style={[styles.card, shadows.sm, { backgroundColor: colors.card, borderColor: colors.border }]}
    >
      <View style={[styles.iconWrap, { backgroundColor: colors.primary + '18' }]}>
        <MaterialCommunityIcons name={iconName} size={28} color={colors.primary} />
      </View>
      <Text style={[styles.name, { color: colors.text }]} numberOfLines={2}>
        {product.name}
      </Text>
      <Text style={[styles.price, { color: colors.primary }]} numberOfLines={1}>
        {formatProductPrice(product, currencySymbol)}
      </Text>
      {hasPortions && (
        <Text style={[styles.portionHint, { color: colors.textMuted }]}>Half / Full</Text>
      )}
      {cartQuantity > 0 && (
        <View style={[styles.badge, { backgroundColor: colors.primary }]}>
          <Text style={styles.badgeText}>{cartQuantity}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    width: '100%',
    margin: 6,
    padding: 12,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    minHeight: 140,
    position: 'relative',
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  name: { fontSize: 14, fontWeight: '600', marginBottom: 4 },
  price: { fontSize: 15, fontWeight: '700' },
  portionHint: { fontSize: 11, marginTop: 2, fontWeight: '500' },
  badge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { color: '#fff', fontSize: 11, fontWeight: '700' },
});
