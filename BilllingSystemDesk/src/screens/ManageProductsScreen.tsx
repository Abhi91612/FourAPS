import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAppTheme, spacing } from '../theme';
import { Input } from '../components/common/Input';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { useProductStore } from '../store/useProductStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { useCartStore } from '../store/useCartStore';
import { useToastStore } from '../store/useToastStore';
import { formatCurrency } from '../utils/formatters';
import { Product } from '../types';

export const ManageProductsScreen: React.FC = () => {
  const { colors } = useAppTheme();
  const { customProducts, addProduct, removeProduct } = useProductStore();
  const currencySymbol = useSettingsStore((s) => s.settings.currencySymbol);
  const removeFromCart = useCartStore((s) => s.removeItem);
  const showToast = useToastStore((s) => s.show);

  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);

  const handleAdd = async () => {
    const trimmed = name.trim();
    const parsedPrice = parseFloat(price);

    if (!trimmed) {
      showToast('Enter product name', 'error');
      return;
    }
    if (!parsedPrice || parsedPrice <= 0) {
      showToast('Enter a valid price', 'error');
      return;
    }

    setSaving(true);
    await addProduct(trimmed, parsedPrice);
    setSaving(false);
    setName('');
    setPrice('');
    showToast('Product added', 'success');
  };

  const handleConfirmDelete = async () => {
    if (!productToDelete) return;

    setDeleting(true);
    try {
      await removeProduct(productToDelete.id);
      removeFromCart(productToDelete.id);
      showToast('Product removed', 'info');
    } finally {
      setDeleting(false);
      setProductToDelete(null);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['bottom']}>
      <Card style={styles.formCard} elevated>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Add Product</Text>
        <Input
          label="Product name"
          value={name}
          onChangeText={setName}
          placeholder="e.g. Samosa"
        />
        <Input
          label="Price"
          value={price}
          onChangeText={setPrice}
          placeholder="0.00"
          keyboardType="decimal-pad"
        />
        <Button title="Add Product" onPress={handleAdd} loading={saving} />
      </Card>

      <Text style={[styles.listTitle, { color: colors.text }]}>
        Custom Products ({customProducts.length})
      </Text>
      <Text style={[styles.listHint, { color: colors.textSecondary }]}>
        Default restaurant menu is managed in Settings. Only custom items appear here.
      </Text>

      <FlatList
        data={customProducts}
        keyExtractor={(item) => item.id}
        style={styles.listFlex}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          <Text style={[styles.empty, { color: colors.textMuted }]}>No products yet</Text>
        }
        renderItem={({ item }) => (
          <View style={[styles.row, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.iconWrap, { backgroundColor: colors.primary + '15' }]}>
              <MaterialCommunityIcons name="package-variant" size={22} color={colors.primary} />
            </View>
            <View style={styles.rowInfo}>
              <Text style={[styles.rowName, { color: colors.text }]}>{item.name}</Text>
              <Text style={[styles.rowPrice, { color: colors.primary }]}>
                {formatCurrency(item.price, currencySymbol)}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => setProductToDelete(item)}
              style={styles.deleteBtn}
              accessibilityLabel={`Remove ${item.name}`}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <MaterialCommunityIcons name="delete-outline" size={22} color={colors.error} />
            </TouchableOpacity>
          </View>
        )}
      />

      <Modal
        visible={!!productToDelete}
        transparent
        animationType="fade"
        onRequestClose={() => !deleting && setProductToDelete(null)}
      >
        <View style={styles.modalOverlay}>
          <Pressable
            style={styles.modalBackdrop}
            onPress={() => !deleting && setProductToDelete(null)}
          />
          <View style={[styles.modalBox, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Remove product?</Text>
            <Text style={[styles.modalMessage, { color: colors.textSecondary }]}>
              Remove &quot;{productToDelete?.name}&quot; from billing? This cannot be undone.
            </Text>
            <View style={styles.modalActions}>
              <Button
                title="Cancel"
                variant="outline"
                onPress={() => setProductToDelete(null)}
                disabled={deleting}
                style={styles.modalBtn}
              />
              <Button
                title="Remove"
                variant="danger"
                onPress={handleConfirmDelete}
                loading={deleting}
                style={styles.modalBtn}
              />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  formCard: { margin: spacing.md, marginBottom: spacing.sm },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: 4 },
  listTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginHorizontal: spacing.md,
    marginBottom: 4,
  },
  listHint: {
    fontSize: 12,
    marginHorizontal: spacing.md,
    marginBottom: spacing.sm,
    lineHeight: 18,
  },
  listFlex: { flex: 1 },
  list: { paddingHorizontal: spacing.md, paddingBottom: spacing.xl },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 10,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  rowInfo: { flex: 1 },
  rowName: { fontSize: 15, fontWeight: '600' },
  rowPrice: { fontSize: 14, fontWeight: '700', marginTop: 2 },
  deleteBtn: { padding: 8 },
  empty: { textAlign: 'center', paddingVertical: 32, fontSize: 14 },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalBox: { borderRadius: 16, padding: spacing.lg },
  modalTitle: { fontSize: 18, fontWeight: '700', marginBottom: 8 },
  modalMessage: { fontSize: 14, lineHeight: 20, marginBottom: spacing.md },
  modalActions: { flexDirection: 'row', gap: 12 },
  modalBtn: { flex: 1 },
});
