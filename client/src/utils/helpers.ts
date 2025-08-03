import { format, parseISO } from 'date-fns';

export const formatCurrency = (amount: number): string => {
  const safeAmount = isNaN(amount) || !isFinite(amount) ? 0 : amount;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(safeAmount);
};

export const formatDate = (date: string | Date): string => {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return format(dateObj, 'dd MMM yyyy');
};

export const formatDateKey = (dateKey: string): string => {
  const year = dateKey.substring(0, 4);
  const month = dateKey.substring(4, 6);
  const day = dateKey.substring(6, 8);
  return format(new Date(parseInt(year), parseInt(month) - 1, parseInt(day)), 'dd MMM yyyy');
};

export const getDateKey = (date: string | Date): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return format(dateObj, 'yyyyMMdd');
};

export const getCurrentFinancialYear = (): { start: Date; end: Date; year: string } => {
  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth() + 1; // getMonth() returns 0-11
  
  let fyStartYear, fyEndYear;
  
  if (currentMonth >= 4) {
    // April to March of next year
    fyStartYear = currentYear;
    fyEndYear = currentYear + 1;
  } else {
    // January to March of current year
    fyStartYear = currentYear - 1;
    fyEndYear = currentYear;
  }
  
  return {
    start: new Date(fyStartYear, 3, 1), // April 1st
    end: new Date(fyEndYear, 2, 31), // March 31st
    year: `${fyStartYear}-${fyEndYear.toString().substring(2)}`
  };
};

export const getMonthName = (month: number): string => {
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  return months[month - 1] || '';
};

export const getTransactionTypeColor = (type: 'expense' | 'income' | 'investment'): string => {
  switch (type) {
    case 'income':
      return 'text-success-600';
    case 'expense':
      return 'text-danger-600';
    case 'investment':
      return 'text-primary-600';
    default:
      return 'text-gray-600';
  }
};

export const getTransactionTypeIcon = (type: 'expense' | 'income' | 'investment'): string => {
  switch (type) {
    case 'income':
      return '↗️';
    case 'expense':
      return '↘️';
    case 'investment':
      return '📈';
    default:
      return '💰';
  }
};

export const calculateSavingsRate = (income: number, expenses: number, investments: number): number => {
  const safeIncome = isNaN(income) || !isFinite(income) ? 0 : income;
  const safeExpenses = isNaN(expenses) || !isFinite(expenses) ? 0 : expenses;
  const safeInvestments = isNaN(investments) || !isFinite(investments) ? 0 : investments;
  
  if (safeIncome <= 0) return 0;
  const savings = safeIncome - safeExpenses - safeInvestments;
  const rate = (savings / safeIncome) * 100;
  return isNaN(rate) || !isFinite(rate) ? 0 : Math.round(rate * 100) / 100; // Round to 2 decimal places
};

export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const isValidAmount = (amount: string | number): boolean => {
  const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
  return !isNaN(numAmount) && numAmount > 0;
};

export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};

export const classNames = (...classes: (string | undefined | null | boolean)[]): string => {
  return classes.filter(Boolean).join(' ');
};