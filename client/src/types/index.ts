export interface User {
  id: number;
  username: string;
  email: string;
  fullName: string;
}

export interface Category {
  id: number;
  name: string;
  type: 'expense' | 'income' | 'investment';
  icon?: string;
  color?: string;
  created_at: string;
}

export interface Transaction {
  id: number;
  userId: number;
  dateKey: string;
  type: 'expense' | 'income' | 'investment';
  categoryId: number;
  name: string;
  amount: number;
  description?: string;
  createdAt: string;
  updatedAt: string;
  category_name?: string;
  category_icon?: string;
  category_color?: string;
  futureExpensesId?: number;
  recurringExpensesId?: number;
}

export interface FutureExpense {
  id: number;
  userId: number;
  name: string;
  totalAmount: number;
  startDate: string;
  paymentDate: string;
  monthlyContribution: number;
  contributedAmount: number;
  createdAt: string;
  savedAmount?: number;
  progressPercentage?: number;
  remainingAmount?: number;
  monthsRemaining?: number;
  linkedTransactions?: Transaction[];
}

export interface RecurringTransaction {
  id: number;
  userId: number;
  type: 'expense' | 'income' | 'investment';
  categoryId: number;
  name: string;
  amount: number;
  dayOfMonth: number;
  paymentType: 'scheduled' | 'manual';
  description?: string;
  isActive: boolean;
  createdAt: string;
  category?: Category;
  category_name?: string;
  category_icon?: string;
  category_color?: string;
  isAddedToCurrentMonth?: boolean;
  linkedTransactions?: Transaction[];
}

export interface DashboardSummary {
  totalIncome: number;
  totalExpenses: number;
  totalInvestments: number;
  savings: number;
  savingsRate: string;
}

export interface CategoryBreakdown {
  category_name: string;
  category_icon?: string;
  category_color?: string;
  type: 'expense' | 'income' | 'investment';
  total: number;
}

export interface DailyTrend {
  date: string;
  expenses: number;
  income: number;
}

export interface BurnDownData {
  date: string;
  remainingBudget: number;
  spentAmount: number;
}

export interface MonthlyComparison {
  month: number;
  monthName: string;
  income: number;
  expenses: number;
  investments: number;
  savings: number;
}

export interface ApiResponse<T> {
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface TransactionFilters {
  year?: number;
  month?: number;
  type?: 'expense' | 'income' | 'investment';
  categoryId?: number;
  startDate?: string;
  endDate?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
  fullName: string;
}

export interface CreateTransactionData {
  type: 'expense' | 'income' | 'investment';
  categoryId: number;
  name: string;
  amount: number;
  date: string;
  description?: string;
}

export interface CreateCategoryData {
  name: string;
  type: 'expense' | 'income' | 'investment';
  icon?: string;
  color?: string;
}

export interface CreateFutureExpenseData {
  name: string;
  totalAmount: number;
  startDate: string;
  paymentDate: string;
  monthlyContribution: number;
  contributedAmount?: number;
}

export interface CreateRecurringTransactionData {
  type: 'expense' | 'income' | 'investment';
  categoryId: number;
  name: string;
  amount: number;
  dayOfMonth: number;
  paymentType?: 'scheduled' | 'manual';
  description?: string;
  isActive?: boolean;
}