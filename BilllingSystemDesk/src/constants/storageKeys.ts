/** AsyncStorage keys for offline-first persistence */
export const STORAGE_KEYS = {
  BILLS: '@billingsystem/bills',
  SETTINGS: '@billingsystem/settings',
  COMPANY: '@billingsystem/company',
  INVOICE_COUNTER: '@billingsystem/invoice_counter',
  PRODUCTS: '@billingsystem/products',
  CATALOG_VERSION: '@billingsystem/catalog_version',
} as const;

/** Bump when default/custom product storage shape changes */
export const PRODUCT_CATALOG_VERSION = 2;
