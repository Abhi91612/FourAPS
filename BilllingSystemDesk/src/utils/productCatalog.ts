import { PortionSize, Product } from '../types';
import { formatCurrency } from './formatters';

export const MENU_CATEGORY_ORDER = [
  'ROTI',
  'PARATHA',
  'MAIN COURSE',
  'SOUP',
  'SPL. TANDOORI CHAAP',
  'SPL. TANDOORI',
  'SPL. NOODLES',
  'RAITA',
  'CHINESE RICE',
  'INDIAN RICE',
  'CHINESE',
  'SPL. MOMOS',
  'THALIS & COMBOS',
  'General',
] as const;

const CATEGORY_ICONS: Record<string, string> = {
  ROTI: 'bread-slice',
  PARATHA: 'food-variant',
  'MAIN COURSE': 'pot-steam',
  SOUP: 'bowl-mix',
  'SPL. TANDOORI CHAAP': 'food-drumstick',
  'SPL. TANDOORI': 'grill',
  'SPL. NOODLES': 'noodles',
  RAITA: 'bowl',
  'CHINESE RICE': 'rice',
  'INDIAN RICE': 'rice',
  CHINESE: 'food-takeout-box',
  'SPL. MOMOS': 'dumpling',
  'THALIS & COMBOS': 'silverware-fork-knife',
  General: 'package-variant',
};

export function getCategoryIcon(category: string): string {
  return CATEGORY_ICONS[category] ?? 'food';
}

export function needsPortionPicker(product: Product): boolean {
  const { portionPrices } = product;
  return portionPrices?.half != null && portionPrices?.full != null;
}

export function resolveProductPrice(product: Product, portion?: PortionSize): number {
  if (product.portionPrices) {
    if (portion === 'half' && product.portionPrices.half != null) {
      return product.portionPrices.half;
    }
    if (portion === 'full' && product.portionPrices.full != null) {
      return product.portionPrices.full;
    }
    return product.portionPrices.full ?? product.portionPrices.half ?? product.price;
  }
  return product.price;
}

export function getPortionLabel(portion: PortionSize): string {
  return portion === 'half' ? 'Half' : 'Full';
}

export function getCartLineId(productId: string, portion?: PortionSize): string {
  return portion ? `${productId}:${portion}` : productId;
}

export function getDisplayName(product: Product, portion?: PortionSize): string {
  if (!portion || !product.portionPrices) return product.name;
  return `${product.name} (${getPortionLabel(portion)})`;
}

export function formatProductPrice(
  product: Product,
  currencySymbol: string,
): string {
  if (product.portionPrices?.half != null && product.portionPrices?.full != null) {
    return `${formatCurrency(product.portionPrices.half, currencySymbol)} / ${formatCurrency(product.portionPrices.full, currencySymbol)}`;
  }
  if (product.portionPrices?.full != null && product.portionPrices.half == null) {
    return formatCurrency(product.portionPrices.full, currencySymbol);
  }
  return formatCurrency(product.price, currencySymbol);
}

export function getBillingProducts(
  defaultMenu: Product[],
  customProducts: Product[],
  showDefaultMenu: boolean,
): Product[] {
  const visibleDefault = showDefaultMenu ? defaultMenu : [];
  return [...visibleDefault, ...customProducts];
}

export function sortCategories(categories: string[]): string[] {
  const orderSet = new Set<string>(MENU_CATEGORY_ORDER);
  const ordered = MENU_CATEGORY_ORDER.filter((c) => categories.includes(c));
  const rest = categories.filter((c) => !orderSet.has(c));
  return ['All', ...ordered, ...rest.sort()];
}
