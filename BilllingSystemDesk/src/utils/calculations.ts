import { CartItem, BillLineItem, BillingTotals } from '../types';

/** Calculate line-level amounts for a cart item */
export const calculateLineItem = (item: CartItem): BillLineItem => {
  const lineSubtotal = item.price * item.quantity;
  const percentDiscount = (lineSubtotal * item.discountPercent) / 100;
  const lineDiscount = percentDiscount + item.discountFlat;
  const lineTotal = Math.max(0, lineSubtotal - lineDiscount);

  return {
    productId: item.productId,
    name: item.name,
    price: item.price,
    quantity: item.quantity,
    discountPercent: item.discountPercent,
    discountFlat: item.discountFlat,
    lineSubtotal,
    lineDiscount,
    lineTotal,
  };
};

/** Aggregate cart totals with optional overall discount and tax */
export const calculateBillingTotals = (
  items: CartItem[],
  overallDiscountPercent: number,
  overallDiscountFlat: number,
  taxRate: number,
  taxEnabled: boolean,
): BillingTotals => {
  const lineItems = items.map(calculateLineItem);
  const subtotal = lineItems.reduce((sum, li) => sum + li.lineSubtotal, 0);
  const itemDiscount = lineItems.reduce((sum, li) => sum + li.lineDiscount, 0);
  const afterItemDiscount = subtotal - itemDiscount;
  const overallDiscount =
    (afterItemDiscount * overallDiscountPercent) / 100 + overallDiscountFlat;
  const totalDiscount = itemDiscount + overallDiscount;
  const taxableAmount = Math.max(0, afterItemDiscount - overallDiscount);
  const tax = taxEnabled ? (taxableAmount * taxRate) / 100 : 0;
  const grandTotal = taxableAmount + tax;

  return {
    subtotal,
    itemDiscount,
    overallDiscount,
    totalDiscount,
    tax,
    grandTotal,
  };
};

/** Convert bill line items back to cart items (for editing) */
export const billLineItemsToCartItems = (items: BillLineItem[]): CartItem[] =>
  items.map((item) => ({
    productId: item.productId,
    name: item.name,
    price: item.price,
    quantity: item.quantity,
    discountPercent: item.discountPercent,
    discountFlat: item.discountFlat,
  }));

/** Convert cart items to bill line items */
export const cartToBillItems = (items: CartItem[]): BillLineItem[] =>
  items.map(calculateLineItem);
