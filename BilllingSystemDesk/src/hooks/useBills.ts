import { useEffect } from 'react';
import { useBillStore } from '../store/useBillStore';

/** Hook to load and refresh bill history */
export const useBills = (autoLoad = true) => {
  const { bills, isLoading, loadBills, getFilteredBills, filters, setFilters } =
    useBillStore();

  useEffect(() => {
    if (autoLoad) {
      loadBills();
    }
  }, [autoLoad, loadBills]);

  return {
    bills: getFilteredBills(),
    allBills: bills,
    isLoading,
    filters,
    setFilters,
    refresh: loadBills,
  };
};
