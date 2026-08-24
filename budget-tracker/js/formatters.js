// Indian Currency & Date Utilities

/**
 * Format number into Indian Rupee format (e.g. ₹1,25,000.00 or ₹1.25 L)
 */
export const formatINR = (amount, compact = false) => {
  if (isNaN(amount) || amount === null || amount === undefined) {
    return '₹0';
  }

  const num = Number(amount);

  if (compact) {
    const absNum = Math.abs(num);
    const sign = num < 0 ? '-' : '';
    if (absNum >= 10000000) {
      return `${sign}₹${(absNum / 10000000).toFixed(2)} Cr`;
    }
    if (absNum >= 100000) {
      return `${sign}₹${(absNum / 100000).toFixed(2)} L`;
    }
    if (absNum >= 1000) {
      return `${sign}₹${(absNum / 1000).toFixed(1)} K`;
    }
  }

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
    minimumFractionDigits: 0
  }).format(num);
};

/**
 * Format a Date object or ISO string to Indian readable date (e.g. 24 Aug 2026)
 */
export const formatDateIN = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  }).format(date);
};

/**
 * Format Month Key (YYYY-MM) to readable month title (e.g. August 2026)
 */
export const formatMonthYear = (monthKey) => {
  if (!monthKey) return '';
  const [year, month] = monthKey.split('-');
  const date = new Date(parseInt(year, 10), parseInt(month, 10) - 1, 1);
  return new Intl.DateTimeFormat('en-IN', {
    month: 'long',
    year: 'numeric'
  }).format(date);
};

/**
 * Current Month Key in YYYY-MM
 */
export const getCurrentMonthKey = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
};

/**
 * Generate a unique ID
 */
export const uid = () => {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 8);
};
