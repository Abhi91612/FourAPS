/** Lightweight multi-language strings */
export const translations: Record<string, Record<string, string>> = {
  en: {
    home: 'Home',
    billing: 'Billing',
    history: 'History',
    settings: 'Settings',
    printBill: 'Print Bill',
    downloadHistory: 'Download History',
    subtotal: 'Subtotal',
    discount: 'Discount',
    tax: 'Tax',
    grandTotal: 'Grand Total',
    success: 'Success',
    failed: 'Failed',
    searchBills: 'Search bills...',
    thankYou: 'Thank you for your purchase!',
  },
  hi: {
    home: 'होम',
    billing: 'बिलिंग',
    history: 'इतिहास',
    settings: 'सेटिंग्स',
    printBill: 'बिल प्रिंट करें',
    downloadHistory: 'इतिहास डाउनलोड',
    subtotal: 'उप-योग',
    discount: 'छूट',
    tax: 'कर',
    grandTotal: 'कुल योग',
    success: 'सफल',
    failed: 'विफल',
    searchBills: 'बिल खोजें...',
    thankYou: 'खरीदारी के लिए धन्यवाद!',
  },
};

export const t = (key: string, lang = 'en'): string =>
  translations[lang]?.[key] ?? translations.en[key] ?? key;
