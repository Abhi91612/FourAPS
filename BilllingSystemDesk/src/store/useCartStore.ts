import { create } from 'zustand';
import { Bill, CartItem, PaymentMethod } from '../types';
import { calculateBillingTotals, billLineItemsToCartItems } from '../utils/calculations';

interface CartState {
  items: CartItem[];
  customerName: string;
  paymentMethod: PaymentMethod;
  overallDiscountPercent: number;
  overallDiscountFlat: number;
  editingBillId: string | null;
  addItem: (item: Omit<CartItem, 'quantity' | 'discountPercent' | 'discountFlat'>) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  updateItemDiscount: (
    productId: string,
    discountPercent: number,
    discountFlat: number,
  ) => void;
  setCustomerName: (name: string) => void;
  setPaymentMethod: (method: PaymentMethod) => void;
  setOverallDiscountPercent: (percent: number) => void;
  setOverallDiscountFlat: (flat: number) => void;
  loadFromBill: (bill: Bill) => void;
  clearCart: () => void;
  getTotals: (taxRate: number, taxEnabled: boolean) => ReturnType<typeof calculateBillingTotals>;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  customerName: '',
  paymentMethod: 'cash',
  overallDiscountPercent: 0,
  overallDiscountFlat: 0,
  editingBillId: null,

  addItem: (item) => {
    set((state) => {
      const existing = state.items.find((i) => i.productId === item.productId);
      if (existing) {
        return {
          items: state.items.map((i) =>
            i.productId === item.productId
              ? { ...i, quantity: i.quantity + 1 }
              : i,
          ),
        };
      }
      return {
        items: [
          ...state.items,
          { ...item, quantity: 1, discountPercent: 0, discountFlat: 0 },
        ],
      };
    });
  },

  removeItem: (productId) =>
    set((state) => ({
      items: state.items.filter((i) => i.productId !== productId),
    })),

  updateQuantity: (productId, quantity) => {
    if (quantity <= 0) {
      get().removeItem(productId);
      return;
    }
    set((state) => ({
      items: state.items.map((i) =>
        i.productId === productId ? { ...i, quantity } : i,
      ),
    }));
  },

  updateItemDiscount: (productId, discountPercent, discountFlat) =>
    set((state) => ({
      items: state.items.map((i) =>
        i.productId === productId ? { ...i, discountPercent, discountFlat } : i,
      ),
    })),

  setCustomerName: (name) => set({ customerName: name }),
  setPaymentMethod: (method) => set({ paymentMethod: method }),
  setOverallDiscountPercent: (percent) => set({ overallDiscountPercent: percent }),
  setOverallDiscountFlat: (flat) => set({ overallDiscountFlat: flat }),

  loadFromBill: (bill) =>
    set({
      items: billLineItemsToCartItems(bill.items),
      customerName: bill.customerName ?? '',
      paymentMethod: bill.paymentMethod,
      overallDiscountPercent: bill.overallDiscountPercent,
      overallDiscountFlat: bill.overallDiscountFlat,
      editingBillId: bill.id,
    }),

  clearCart: () =>
    set({
      items: [],
      customerName: '',
      paymentMethod: 'cash',
      overallDiscountPercent: 0,
      overallDiscountFlat: 0,
      editingBillId: null,
    }),

  getTotals: (taxRate, taxEnabled) => {
    const { items, overallDiscountPercent, overallDiscountFlat } = get();
    return calculateBillingTotals(
      items,
      overallDiscountPercent,
      overallDiscountFlat,
      taxRate,
      taxEnabled,
    );
  },
}));
