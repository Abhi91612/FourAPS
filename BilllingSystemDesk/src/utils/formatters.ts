import dayjs from 'dayjs';

export const formatCurrency = (amount: number, symbol = '₹'): string =>
  `${symbol}${amount.toFixed(2)}`;

export const formatDate = (date: string | Date, format = 'DD MMM YYYY'): string =>
  dayjs(date).format(format);

export const formatDateTime = (date: string | Date): string =>
  dayjs(date).format('DD MMM YYYY, hh:mm A');

export const formatTime = (date: string | Date): string =>
  dayjs(date).format('hh:mm A');

/** Receipt-style date DD/MM/YYYY */
export const formatReceiptDate = (date: string | Date): string =>
  dayjs(date).format('DD/MM/YYYY');

/** Receipt-style 24h time HH:mm */
export const formatReceiptTime = (date: string | Date): string =>
  dayjs(date).format('HH:mm');

export const getTodayKey = (): string => dayjs().format('YYYY-MM-DD');
