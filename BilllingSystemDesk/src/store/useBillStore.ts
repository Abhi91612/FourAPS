import { create } from 'zustand';
import { Bill, BillFilters } from '../types';
import { billRepository } from '../database/billRepository';
import { compareBillsByNewest } from '../utils/invoiceNumber';

interface BillState {
  bills: Bill[];
  filters: BillFilters;
  isLoading: boolean;
  loadBills: () => Promise<void>;
  saveBill: (bill: Bill) => Promise<void>;
  getBillById: (id: string) => Bill | undefined;
  setFilters: (filters: Partial<BillFilters>) => void;
  getFilteredBills: () => Bill[];
}

export const useBillStore = create<BillState>((set, get) => ({
  bills: [],
  filters: { search: '', status: 'all' },
  isLoading: false,

  loadBills: async () => {
    set({ isLoading: true });
    const bills = await billRepository.getAll();
    set({ bills, isLoading: false });
  },

  saveBill: async (bill) => {
    await billRepository.save(bill);
    const bills = await billRepository.getAll();
    set({ bills });
  },

  getBillById: (id) => get().bills.find((b) => b.id === id),

  setFilters: (partial) =>
    set((state) => ({ filters: { ...state.filters, ...partial } })),

  getFilteredBills: () => {
    const { bills, filters } = get();
    let result = [...bills];

    if (filters.status !== 'all') {
      result = result.filter((b) => b.status === filters.status);
    }

    if (filters.search.trim()) {
      const q = filters.search.toLowerCase();
      result = result.filter(
        (b) =>
          b.invoiceNumber.toLowerCase().includes(q) ||
          b.customerName?.toLowerCase().includes(q),
      );
    }

    if (filters.dateFrom) {
      result = result.filter((b) => b.createdAt >= filters.dateFrom!);
    }

    if (filters.dateTo) {
      result = result.filter((b) => b.createdAt <= filters.dateTo!);
    }

    return result.sort(compareBillsByNewest);
  },
}));
