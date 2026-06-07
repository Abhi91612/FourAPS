/** Generate unique IDs without crypto polyfill (RN-safe) */
export const generateId = (): string =>
  `bill-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
