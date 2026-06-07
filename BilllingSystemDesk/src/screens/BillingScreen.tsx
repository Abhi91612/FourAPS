import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  ScrollView,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TextInput,
  Keyboard,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { CompositeScreenProps } from '@react-navigation/native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useFocusEffect } from '@react-navigation/native';
import { useAppTheme, spacing } from '../theme';
import { ProductCard } from '../components/billing/ProductCard';
import { CartPanel } from '../components/billing/CartPanel';
import { PortionPickerModal } from '../components/billing/PortionPickerModal';
import { Input } from '../components/common/Input';
import { Button } from '../components/common/Button';
import { FAB } from '../components/common/FAB';
import { useCartStore } from '../store/useCartStore';
import { useProductStore } from '../store/useProductStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { useToastStore } from '../store/useToastStore';
import { useResponsive } from '../hooks/useResponsive';
import { Product, PortionSize } from '../types';
import {
  needsPortionPicker,
  resolveProductPrice,
  getCartLineId,
  getDisplayName,
} from '../utils/productCatalog';
import { RootStackParamList, TabParamList } from '../navigation/types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, 'BillingTab'>,
  NativeStackScreenProps<RootStackParamList>
>;

export const BillingScreen: React.FC<Props> = ({ navigation }) => {
  const { colors } = useAppTheme();
  const { useDesktopLayout, productColumns } = useResponsive();
  const [category, setCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCart, setShowCart] = useState(false);
  const [discountModal, setDiscountModal] = useState<string | null>(null);
  const [discPercent, setDiscPercent] = useState('0');
  const [discFlat, setDiscFlat] = useState('0');
  const [portionProduct, setPortionProduct] = useState<Product | null>(null);

  const {
    items,
    addItem,
    updateItemDiscount,
    getTotals,
    editingBillId,
    clearCart,
  } = useCartStore();

  const { settings } = useSettingsStore();
  const { loadProducts, getBillingProducts, getCategories } = useProductStore();
  const showToast = useToastStore((s) => s.show);
  const totals = getTotals(settings.taxRate, settings.taxEnabled);
  const products = getBillingProducts(settings.showDefaultMenu);
  const productCategories = getCategories(settings.showDefaultMenu);

  useFocusEffect(
    useCallback(() => {
      loadProducts();
    }, [loadProducts]),
  );

  React.useEffect(() => {
    if (!productCategories.includes(category)) {
      setCategory('All');
    }
  }, [productCategories, category]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      return products.filter((p) => p.name.toLowerCase().includes(q));
    }
    return category === 'All'
      ? products
      : products.filter((p) => p.category === category);
  }, [category, searchQuery, products]);

  const isSearching = searchQuery.trim().length > 0;

  const handleCategoryPress = (cat: string) => {
    Keyboard.dismiss();
    if (isSearching) {
      setSearchQuery('');
    }
    setCategory(cat);
  };

  const getCartQty = (productId: string) =>
    items
      .filter((i) => i.productId === productId || i.productId.startsWith(`${productId}:`))
      .reduce((sum, i) => sum + i.quantity, 0);

  const addProductToCart = (product: Product, portion?: PortionSize) => {
    const price = resolveProductPrice(product, portion);
    const cartId = getCartLineId(product.id, portion);
    addItem({
      productId: cartId,
      name: getDisplayName(product, portion),
      price,
      icon: product.icon,
    });
    showToast(`${getDisplayName(product, portion)} added`, 'success');
  };

  const handleProductPress = (product: Product) => {
    if (needsPortionPicker(product)) {
      setPortionProduct(product);
      return;
    }
    const autoPortion =
      product.portionPrices?.full != null && product.portionPrices.half == null
        ? 'full'
        : undefined;
    addProductToCart(product, autoPortion);
  };

  const handleCheckout = () => {
    if (items.length === 0) {
      showToast('Add items to cart first', 'error');
      return;
    }
    navigation.navigate('InvoicePreview', { fromCart: true });
    setShowCart(false);
  };

  const openDiscountModal = (productId: string) => {
    const item = items.find((i) => i.productId === productId);
    if (item) {
      setDiscPercent(String(item.discountPercent));
      setDiscFlat(String(item.discountFlat));
      setDiscountModal(productId);
    }
  };

  const saveDiscount = () => {
    if (discountModal) {
      updateItemDiscount(
        discountModal,
        parseFloat(discPercent) || 0,
        parseFloat(discFlat) || 0,
      );
      setDiscountModal(null);
      showToast('Discount applied', 'success');
    }
  };

  const catalogHeader = (
    <View style={styles.topSection}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: colors.text }]}>Billing</Text>
          {useDesktopLayout && (
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              Select products and manage cart on the right
            </Text>
          )}
        </View>
        {!useDesktopLayout && (
          <TouchableOpacity
            onPress={() => setShowCart(true)}
            style={[styles.cartBtn, { backgroundColor: colors.primary }]}
          >
            <MaterialCommunityIcons name="cart" size={22} color="#fff" />
            {items.length > 0 && (
              <View style={styles.cartBadge}>
                <Text style={styles.cartBadgeText}>
                  {items.reduce((s, i) => s + i.quantity, 0)}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        )}
      </View>

      {editingBillId && (
        <View style={[styles.editBanner, { backgroundColor: colors.warningBg, borderColor: colors.warning }]}>
          <MaterialCommunityIcons name="pencil-circle" size={20} color={colors.warning} />
          <Text style={[styles.editBannerText, { color: colors.text }]}>
            Editing bill — add or remove items, then preview invoice to save
          </Text>
          <TouchableOpacity onPress={clearCart} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <MaterialCommunityIcons name="close" size={18} color={colors.textMuted} />
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.searchWrap}>
        <View style={[styles.searchBox, { backgroundColor: colors.surfaceVariant, borderColor: colors.border }]}>
          <MaterialCommunityIcons name="magnify" size={22} color={colors.textMuted} />
          <TextInput
            placeholder="Search all products by name..."
            placeholderTextColor={colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
            autoCorrect={false}
            autoCapitalize="none"
            style={[styles.searchInput, { color: colors.text }]}
          />
          {isSearching && (
            <TouchableOpacity
              onPress={() => setSearchQuery('')}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              accessibilityLabel="Clear search"
            >
              <MaterialCommunityIcons name="close-circle" size={20} color={colors.textMuted} />
            </TouchableOpacity>
          )}
        </View>
        {isSearching && (
          <Text style={[styles.searchHint, { color: colors.textSecondary }]}>
            Showing {filteredProducts.length} result{filteredProducts.length === 1 ? '' : 's'} across all
            categories
          </Text>
        )}
      </View>

      <View style={styles.categoriesBar}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={useDesktopLayout}
          nestedScrollEnabled
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.categoriesContent}
        >
          {productCategories.map((cat) => {
            const active = category === cat && !isSearching;
            return (
              <Pressable
                key={cat}
                onPress={() => handleCategoryPress(cat)}
                style={({ pressed }) => [
                  styles.catChip,
                  {
                    backgroundColor: active ? colors.primary : colors.surfaceVariant,
                    borderColor: active ? colors.primary : colors.border,
                  },
                  pressed && styles.catChipPressed,
                ]}
              >
                <Text
                  style={[
                    styles.catChipText,
                    { color: active ? '#fff' : colors.text },
                  ]}
                >
                  {cat}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
    </View>
  );

  const productList = (
    <FlatList
      style={styles.productGrid}
      data={filteredProducts}
      numColumns={productColumns}
      key={productColumns}
      keyExtractor={(item) => item.id}
      contentContainerStyle={[
        styles.productList,
        useDesktopLayout && styles.productListDesktop,
      ]}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      ListHeaderComponent={useDesktopLayout ? undefined : catalogHeader}
      ListEmptyComponent={
        <View style={styles.emptyProducts}>
          <MaterialCommunityIcons name="package-variant-closed" size={48} color={colors.textMuted} />
          <Text style={[styles.emptyTitle, { color: colors.text }]}>
            {isSearching ? 'No products found' : 'No products in this category'}
          </Text>
          <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
            {isSearching ? 'Try a different name' : 'Select another category'}
          </Text>
        </View>
      }
      renderItem={({ item }) => (
        <View style={[styles.productCell, { width: `${100 / productColumns}%` }]}>
          <ProductCard
            product={item}
            cartQuantity={getCartQty(item.id)}
            onAdd={() => handleProductPress(item)}
          />
        </View>
      )}
    />
  );

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
      edges={useDesktopLayout ? [] : ['top']}
    >
      {useDesktopLayout ? (
        <View style={styles.desktopSplit}>
          <View style={styles.catalogPane}>
            {catalogHeader}
            {productList}
          </View>
          <View style={[styles.cartPane, { borderLeftColor: colors.border }]}>
            <CartPanel
              embedded
              totals={totals}
              onCheckout={handleCheckout}
              onEditDiscount={openDiscountModal}
            />
          </View>
        </View>
      ) : (
        <>
          {productList}
          {items.length > 0 && (
            <FAB icon="cart-arrow-right" onPress={() => setShowCart(true)} />
          )}
        </>
      )}

      {!useDesktopLayout && (
        <Modal visible={showCart} animationType="slide" presentationStyle="pageSheet">
          <SafeAreaView style={[styles.modal, { backgroundColor: colors.background }]}>
            <CartPanel
              totals={totals}
              onCheckout={handleCheckout}
              onEditDiscount={openDiscountModal}
              onClose={() => setShowCart(false)}
            />
          </SafeAreaView>
        </Modal>
      )}

      <PortionPickerModal
        product={portionProduct}
        visible={!!portionProduct}
        onSelect={(portion) => {
          if (portionProduct) addProductToCart(portionProduct, portion);
          setPortionProduct(null);
        }}
        onClose={() => setPortionProduct(null)}
      />

      <Modal visible={!!discountModal} transparent animationType="fade">
        <View style={styles.discountOverlay}>
          <View style={[styles.discountBox, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Item Discount</Text>
            <Input
              label="Discount %"
              value={discPercent}
              onChangeText={setDiscPercent}
              keyboardType="numeric"
            />
            <Input
              label="Flat Discount"
              value={discFlat}
              onChangeText={setDiscFlat}
              keyboardType="numeric"
            />
            <View style={styles.discountActions}>
              <Button title="Cancel" variant="outline" onPress={() => setDiscountModal(null)} style={{ flex: 1 }} />
              <Button title="Apply" onPress={saveDiscount} style={{ flex: 1 }} />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  desktopSplit: { flex: 1, flexDirection: 'row', minHeight: 0 },
  catalogPane: { flex: 1, minWidth: 0 },
  cartPane: {
    width: 380,
    maxWidth: '36%',
    borderLeftWidth: 1,
    minHeight: 0,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
  },
  title: { fontSize: 24, fontWeight: '800' },
  subtitle: { fontSize: 13, marginTop: 2 },
  editBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: spacing.md,
    marginBottom: spacing.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  editBannerText: { flex: 1, fontSize: 12, fontWeight: '600', lineHeight: 16 },
  cartBtn: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  cartBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#EF4444',
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartBadgeText: { color: '#fff', fontSize: 10, fontWeight: '700' },
  searchWrap: { paddingHorizontal: spacing.md, marginBottom: 4 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    paddingLeft: 12,
    paddingRight: 8,
    gap: 4,
  },
  searchInput: { flex: 1, paddingVertical: 12, fontSize: 16 },
  searchHint: { fontSize: 12, marginTop: 6, marginLeft: 2 },
  topSection: { flexShrink: 0 },
  categoriesBar: {
    height: 52,
    marginBottom: spacing.sm,
    justifyContent: 'center',
  },
  categoriesContent: {
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    minHeight: 44,
  },
  catChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 22,
    marginRight: 10,
    borderWidth: 1,
    minHeight: 40,
    justifyContent: 'center',
  },
  catChipPressed: { opacity: 0.85 },
  catChipText: { fontSize: 13, fontWeight: '600' },
  productGrid: { flex: 1 },
  productList: { padding: spacing.sm, paddingBottom: 100 },
  productListDesktop: { paddingBottom: spacing.lg },
  productCell: { paddingHorizontal: 4 },
  emptyProducts: { alignItems: 'center', paddingVertical: 48, paddingHorizontal: spacing.lg },
  emptyTitle: { fontSize: 16, fontWeight: '700', marginTop: 12 },
  emptySub: { fontSize: 13, marginTop: 4, textAlign: 'center' },
  modal: { flex: 1 },
  modalTitle: { fontSize: 20, fontWeight: '700' },
  discountOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  discountBox: { borderRadius: 16, padding: spacing.lg },
  discountActions: { flexDirection: 'row', gap: 12, marginTop: 8 },
});
