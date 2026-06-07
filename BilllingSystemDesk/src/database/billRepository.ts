import { Bill, BillFilters } from '../types';
import { STORAGE_KEYS } from '../constants/storageKeys';
import { storage } from './storage';

/** Persist and query bill history offline */
export const billRepository = {
  async getAll(): Promise<Bill[]> {
    return (await storage.get<Bill[]>(STORAGE_KEYS.BILLS)) ?? [];
  },

  async save(bill: Bill): Promise<void> {
    const bills = await this.getAll();
    const index = bills.findIndex((b) => b.id === bill.id);
    if (index >= 0) {
      bills[index] = bill;
    } else {
      bills.unshift(bill);
    }
    await storage.set(STORAGE_KEYS.BILLS, bills);
  },

  async getById(id: string): Promise<Bill | undefined> {
    const bills = await this.getAll();
    return bills.find((b) => b.id === id);
  },

  async delete(id: string): Promise<void> {
    const bills = await this.getAll();
    await storage.set(
      STORAGE_KEYS.BILLS,
      bills.filter((b) => b.id !== id),
    );
  },

  async filter(filters: BillFilters): Promise<Bill[]> {
    let bills = await this.getAll();

    if (filters.status !== 'all') {
      bills = bills.filter((b) => b.status === filters.status);
    }

    if (filters.search.trim()) {
      const q = filters.search.toLowerCase();
      bills = bills.filter(
        (b) =>
          b.invoiceNumber.toLowerCase().includes(q) ||
          b.customerName?.toLowerCase().includes(q) ||
          b.cashierName.toLowerCase().includes(q),
      );
    }

    if (filters.dateFrom) {
      bills = bills.filter((b) => b.createdAt >= filters.dateFrom!);
    }

    if (filters.dateTo) {
      bills = bills.filter((b) => b.createdAt <= filters.dateTo!);
    }

    return bills;
  },
};
