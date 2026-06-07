import { create } from 'zustand';
import { Product } from '../types';
import { DEFAULT_MENU_PRODUCTS } from '../constants/defaultMenu';
import { productRepository } from '../database/productRepository';
import { getBillingProducts as mergeBillingProducts, sortCategories } from '../utils/productCatalog';

interface ProductState {
  customProducts: Product[];
  isLoaded: boolean;
  loadProducts: () => Promise<void>;
  addProduct: (name: string, price: number) => Promise<void>;
  removeProduct: (id: string) => Promise<void>;
  getBillingProducts: (showDefaultMenu: boolean) => Product[];
  getCategories: (showDefaultMenu: boolean) => string[];
}

export const useProductStore = create<ProductState>((set, get) => ({
  customProducts: [],
  isLoaded: false,

  loadProducts: async () => {
    const customProducts = await productRepository.getCustomProducts();
    set({ customProducts, isLoaded: true });
  },

  addProduct: async (name, price) => {
    const trimmed = name.trim();
    if (!trimmed || price <= 0) return;

    const newProduct = await productRepository.add({
      name: trimmed,
      price,
      category: 'General',
      icon: 'package-variant',
    });
    set((state) => ({ customProducts: [...state.customProducts, newProduct] }));
  },

  removeProduct: async (id) => {
    await productRepository.remove(id);
    set((state) => ({
      customProducts: state.customProducts.filter((p) => p.id !== id),
    }));
  },

  getBillingProducts: (showDefaultMenu) =>
    mergeBillingProducts(DEFAULT_MENU_PRODUCTS, get().customProducts, showDefaultMenu),

  getCategories: (showDefaultMenu) => {
    const products = get().getBillingProducts(showDefaultMenu);
    const categories = Array.from(new Set(products.map((p) => p.category)));
    return sortCategories(categories);
  },
}));
