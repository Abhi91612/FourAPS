import { Product } from '../types';
import { PRODUCT_CATALOG_VERSION, STORAGE_KEYS } from '../constants/storageKeys';
import { storage } from './storage';

export const productRepository = {
  async ensureCatalogMigration(): Promise<void> {
    const version = await storage.get<number>(STORAGE_KEYS.CATALOG_VERSION);
    if (version !== PRODUCT_CATALOG_VERSION) {
      await storage.set(STORAGE_KEYS.PRODUCTS, []);
      await storage.set(STORAGE_KEYS.CATALOG_VERSION, PRODUCT_CATALOG_VERSION);
    }
  },

  async getCustomProducts(): Promise<Product[]> {
    await this.ensureCatalogMigration();
    return (await storage.get<Product[]>(STORAGE_KEYS.PRODUCTS)) ?? [];
  },

  async saveCustomProducts(products: Product[]): Promise<void> {
    await storage.set(STORAGE_KEYS.PRODUCTS, products);
  },

  async add(product: Omit<Product, 'id'>): Promise<Product> {
    const products = await this.getCustomProducts();
    const newProduct: Product = {
      ...product,
      id: `p_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      isDefaultMenu: false,
    };
    await this.saveCustomProducts([...products, newProduct]);
    return newProduct;
  },

  async remove(id: string): Promise<void> {
    const products = await this.getCustomProducts();
    await this.saveCustomProducts(products.filter((p) => p.id !== id));
  },
};
