import dayjs from 'dayjs';
import { Bill, DailySalesSummary } from '../types';

/** Compute daily sales analytics from bill history */
export const getDailySalesSummary = (bills: Bill[]): DailySalesSummary[] => {
  const map = new Map<string, DailySalesSummary>();

  bills.forEach((bill) => {
    const date = dayjs(bill.createdAt).format('YYYY-MM-DD');
    const existing = map.get(date) ?? {
      date,
      totalSales: 0,
      billCount: 0,
      successCount: 0,
      failedCount: 0,
    };

    existing.billCount += 1;
    if (bill.status === 'success') {
      existing.successCount += 1;
      existing.totalSales += bill.grandTotal;
    } else {
      existing.failedCount += 1;
    }

    map.set(date, existing);
  });

  return Array.from(map.values()).sort((a, b) => b.date.localeCompare(a.date));
};

export const getTodayStats = (bills: Bill[]) => {
  const today = dayjs().format('YYYY-MM-DD');
  const todayBills = bills.filter(
    (b) => dayjs(b.createdAt).format('YYYY-MM-DD') === today && b.status === 'success',
  );
  return {
    count: todayBills.length,
    revenue: todayBills.reduce((s, b) => s + b.grandTotal, 0),
  };
};

export const getWeeklyChartData = (bills: Bill[], days = 7) => {
  const labels: string[] = [];
  const data: number[] = [];

  for (let i = days - 1; i >= 0; i--) {
    const date = dayjs().subtract(i, 'day');
    labels.push(date.format('ddd'));
    const dayTotal = bills
      .filter(
        (b) =>
          dayjs(b.createdAt).format('YYYY-MM-DD') === date.format('YYYY-MM-DD') &&
          b.status === 'success',
      )
      .reduce((s, b) => s + b.grandTotal, 0);
    data.push(dayTotal);
  }

  return { labels, data };
};
