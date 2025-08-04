import React, { useState, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../hooks';
import { 
  fetchTransactions, 
  createTransaction, 
  updateTransaction, 
  deleteTransaction,
  setFilters,
  clearFilters
} from '../store/slices/transactionSlice';
import { fetchRecurringTransactions, fetchRecurringTransactionsWithLinked } from '../store/slices/recurringTransactionSlice';
import { fetchFutureExpenses, fetchFutureExpensesWithLinked } from '../store/slices/futureExpenseSlice';
import { Transaction, CreateTransactionData, TransactionFilters } from '../types';
import { formatCurrency } from '../utils/helpers';
import { PlusIcon, AdjustmentsHorizontalIcon, ChevronDownIcon } from '@heroicons/react/24/outline';

import TransactionForm from '../components/Forms/TransactionForm';
import TransactionList from '../components/Forms/TransactionList';
import TransactionFiltersComponent from '../components/Forms/TransactionFilters';
import QuickAddFutureExpense from '../components/Forms/QuickAddFutureExpense';
import QuickAddRecurringTransaction from '../components/Forms/QuickAddRecurringTransaction';
import RecurringTransactionsPane from '../components/Forms/RecurringTransactionsPane';
import FutureExpensesPane from '../components/Forms/FutureExpensesPane';
import Modal from '../components/Common/Modal';
import ConfirmationModal from '../components/Common/ConfirmationModal';

const MonthlyTrackerPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { 
    items: transactions, 
    loading, 
    error, 
    pagination,
    filters 
  } = useAppSelector((state) => state.transactions);

  const { 
    items: recurringTransactions, 
    loading: recurringLoading 
  } = useAppSelector((state) => state.recurringTransactions);

  // Store for unfiltered recurring transactions (for QuickAdd modal)
  const [allRecurringTransactions, setAllRecurringTransactions] = useState<any[]>([]);
  const [loadingAllRecurring, setLoadingAllRecurring] = useState(false);

  // Store for unfiltered future expenses (for QuickAdd modal)
  const [allFutureExpenses, setAllFutureExpenses] = useState<any[]>([]);
  const [loadingAllFutureExpenses, setLoadingAllFutureExpenses] = useState(false);

  // Fetch all recurring transactions (unfiltered) for QuickAdd modal
  const fetchAllRecurringTransactions = async () => {
    setLoadingAllRecurring(true);
    try {
      const response = await fetch('/api/recurring-transactions', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch all recurring transactions');
      }

      const result = await response.json();
      setAllRecurringTransactions(result.recurringTransactions || []);
    } catch (error) {
      console.error('Failed to fetch all recurring transactions:', error);
      setAllRecurringTransactions([]);
    } finally {
      setLoadingAllRecurring(false);
    }
  };

  // Fetch all future expenses (unfiltered) for QuickAdd modal
  const fetchAllFutureExpenses = async () => {
    setLoadingAllFutureExpenses(true);
    try {
      const response = await fetch('/api/future-expenses', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch all future expenses');
      }

      const result = await response.json();
      setAllFutureExpenses(result.futureExpenses || []);
    } catch (error) {
      console.error('Failed to fetch all future expenses:', error);
      setAllFutureExpenses([]);
    } finally {
      setLoadingAllFutureExpenses(false);
    }
  };

  const { 
    items: futureExpenses, 
    loading: futureExpensesLoading 
  } = useAppSelector((state) => state.futureExpenses);

  const [showForm, setShowForm] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletingTransaction, setDeletingTransaction] = useState<Transaction | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  
  // Quick add selection modals
  const [showFutureGoalSelection, setShowFutureGoalSelection] = useState(false);
  const [showRecurringSelection, setShowRecurringSelection] = useState(false);
  
  // Filter visibility
  const [showFilters, setShowFilters] = useState(false);
  
  // Add Transaction dropdown visibility
  const [showAddDropdown, setShowAddDropdown] = useState(false);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (showAddDropdown && !target.closest('.add-transaction-dropdown')) {
        setShowAddDropdown(false);
      }
    };

    if (showAddDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }
  }, [showAddDropdown]);

  // Set default filters to current month
  useEffect(() => {
    const today = new Date();
    const defaultFilters = {
      year: today.getFullYear(),
      month: today.getMonth() + 1
    };
    
    // Only set default filters if no filters are currently active
    if (Object.keys(filters).length === 0) {
      dispatch(setFilters(defaultFilters));
    }
  }, [dispatch, filters]);

  // Load transactions on component mount and when filters change
  useEffect(() => {
    dispatch(fetchTransactions({ 
      page: currentPage, 
      limit: 20, 
      filters 
    }));
  }, [dispatch, currentPage, filters]);

  // Load recurring transactions and future expenses when filters change
  useEffect(() => {
    // Check if we have year and month filters to use the new linked APIs
    if (filters.year && filters.month) {
      // Use getLinkedTransactions endpoints that include linked transactions for the filtered period
      dispatch(fetchRecurringTransactionsWithLinked(filters));
      dispatch(fetchFutureExpensesWithLinked(filters));
    } else {
      // Fallback to old APIs for backward compatibility
      dispatch(fetchRecurringTransactions(filters));
      dispatch(fetchFutureExpenses(filters));
    }
  }, [dispatch, filters]);

  // Calculate summary from current transactions, recurring transactions, and future expenses
  const summary = React.useMemo(() => {
    const safeAmount = (amount: any): number => {
      const num = Number(amount);
      return isNaN(num) || !isFinite(num) ? 0 : num;
    };

    // Calculate from direct transactions
    const transactionIncome = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + safeAmount(t.amount), 0);
    
    const transactionExpenses = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + safeAmount(t.amount), 0);
    
    const transactionInvestments = transactions
      .filter(t => t.type === 'investment')
      .reduce((sum, t) => sum + safeAmount(t.amount), 0);

    // Calculate from recurring transactions (linked transactions for selected month)
    const recurringIncome = recurringTransactions
      .filter(rt => rt.linkedTransactions && rt.linkedTransactions.length > 0)
      .reduce((sum, rt) => {
        const linkedIncome = rt.linkedTransactions!
          .filter(t => t.type === 'income')
          .reduce((tSum, t) => tSum + safeAmount(t.amount), 0);
        return sum + linkedIncome;
      }, 0);

    const recurringExpenses = recurringTransactions
      .filter(rt => rt.linkedTransactions && rt.linkedTransactions.length > 0)
      .reduce((sum, rt) => {
        const linkedExpenses = rt.linkedTransactions!
          .filter(t => t.type === 'expense')
          .reduce((tSum, t) => tSum + safeAmount(t.amount), 0);
        return sum + linkedExpenses;
      }, 0);

    const recurringInvestments = recurringTransactions
      .filter(rt => rt.linkedTransactions && rt.linkedTransactions.length > 0)
      .reduce((sum, rt) => {
        const linkedInvestments = rt.linkedTransactions!
          .filter(t => t.type === 'investment')
          .reduce((tSum, t) => tSum + safeAmount(t.amount), 0);
        return sum + linkedInvestments;
      }, 0);

    // Calculate from future expenses (linked transactions for selected month)
    const futureExpenseIncome = futureExpenses
      .filter(fe => fe.linkedTransactions && fe.linkedTransactions.length > 0)
      .reduce((sum, fe) => {
        const linkedIncome = fe.linkedTransactions!
          .filter(t => t.type === 'income')
          .reduce((tSum, t) => tSum + safeAmount(t.amount), 0);
        return sum + linkedIncome;
      }, 0);

    const futureExpenseExpenses = futureExpenses
      .filter(fe => fe.linkedTransactions && fe.linkedTransactions.length > 0)
      .reduce((sum, fe) => {
        const linkedExpenses = fe.linkedTransactions!
          .filter(t => t.type === 'expense')
          .reduce((tSum, t) => tSum + safeAmount(t.amount), 0);
        return sum + linkedExpenses;
      }, 0);

    const futureExpenseInvestments = futureExpenses
      .filter(fe => fe.linkedTransactions && fe.linkedTransactions.length > 0)
      .reduce((sum, fe) => {
        const linkedInvestments = fe.linkedTransactions!
          .filter(t => t.type === 'investment')
          .reduce((tSum, t) => tSum + safeAmount(t.amount), 0);
        return sum + linkedInvestments;
      }, 0);

    // Total calculations as per Update 4 requirements
    const income = transactionIncome + recurringIncome + futureExpenseIncome;
    const expenses = transactionExpenses + recurringExpenses + futureExpenseExpenses;
    const investments = transactionInvestments + recurringInvestments + futureExpenseInvestments;
    const savings = income - expenses - investments;

    return { income, expenses, investments, savings };
  }, [transactions, recurringTransactions, futureExpenses]);

  const handleAddTransaction = () => {
    setEditingTransaction(null);
    setShowForm(true);
  };

  const handleEditTransaction = (transaction: Transaction) => {
    setEditingTransaction(transaction);
    setShowForm(true);
  };

  const handleDeleteTransaction = (transactionId: number) => {
    const transaction = transactions.find(t => t.id === transactionId);
    if (transaction) {
      setDeletingTransaction(transaction);
      setShowDeleteModal(true);
    }
  };

  const handleFormSubmit = async (data: CreateTransactionData) => {
    try {
      if (editingTransaction) {
        await dispatch(updateTransaction({ id: editingTransaction.id, data })).unwrap();
      } else {
        await dispatch(createTransaction(data)).unwrap();
      }
      setShowForm(false);
      setEditingTransaction(null);
      // Refresh the list
      dispatch(fetchTransactions({ page: currentPage, limit: 20, filters }));
      
      // Refresh recurring transactions and future expenses data if needed
      if (filters.year && filters.month) {
        dispatch(fetchRecurringTransactionsWithLinked(filters));
        dispatch(fetchFutureExpensesWithLinked(filters));
      }
    } catch (error) {
      // Error is handled by the slice
    }
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setEditingTransaction(null);
  };

  const confirmDelete = async () => {
    if (deletingTransaction) {
      try {
        await dispatch(deleteTransaction(deletingTransaction.id)).unwrap();
        setShowDeleteModal(false);
        setDeletingTransaction(null);
        // Refresh the list
        dispatch(fetchTransactions({ page: currentPage, limit: 20, filters }));
      } catch (error) {
        // Error is handled by the slice
      }
    }
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
    setDeletingTransaction(null);
  };

  const handleFiltersChange = (newFilters: TransactionFilters) => {
    dispatch(setFilters(newFilters));
    setCurrentPage(1); // Reset to first page when filters change
  };

  const handleClearFilters = () => {
    dispatch(clearFilters());
    setCurrentPage(1);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  // Quick add handlers
  const handleFutureGoalSelection = async (selectedFutureExpenses: number[]) => {
    try {
      const response = await fetch('/api/transactions/bulk-future-goals', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
        },
        body: JSON.stringify({ futureExpenseIds: selectedFutureExpenses }),
      });

      if (!response.ok) {
        throw new Error('Failed to add future goal contributions');
      }

      const result = await response.json();
      console.log(result.message);
      
      setShowFutureGoalSelection(false);
      // Refresh transactions list and future expenses
      dispatch(fetchTransactions({ page: currentPage, limit: 20, filters }));
      if (filters.year && filters.month) {
        dispatch(fetchFutureExpensesWithLinked(filters));
      } else {
        dispatch(fetchFutureExpenses(filters));
      }
    } catch (error) {
      console.error('Failed to add selected future goals:', error);
    }
  };

  const handleRecurringSelection = async (selectedRecurring: number[]) => {
    try {
      const response = await fetch('/api/transactions/bulk-recurring', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
        },
        body: JSON.stringify({ recurringTransactionIds: selectedRecurring }),
      });

      if (!response.ok) {
        throw new Error('Failed to add recurring transactions');
      }

      const result = await response.json();
      console.log(result.message);
      
      setShowRecurringSelection(false);
      // Refresh transactions list
      dispatch(fetchTransactions({ page: currentPage, limit: 20, filters }));
    } catch (error) {
      console.error('Failed to add selected recurring transactions:', error);
    }
  };

  const handleAddToMonth = async (transactionId: number) => {
    try {
      // TODO: Implement API call to add recurring transaction to current month
      console.log('Add recurring transaction to month:', transactionId);
      // Refresh transactions list
      dispatch(fetchTransactions({ page: currentPage, limit: 20, filters }));
    } catch (error) {
      console.error('Failed to add transaction to month:', error);
    }
  };

  const handleRemoveFromMonth = async (transactionId: number) => {
    try {
      // TODO: Implement API call to remove recurring transaction from current month
      console.log('Remove recurring transaction from month:', transactionId);
      // Refresh transactions list
      dispatch(fetchTransactions({ page: currentPage, limit: 20, filters }));
    } catch (error) {
      console.error('Failed to remove transaction from month:', error);
    }
  };

  const handleEditRecurringTransaction = (transaction: Transaction) => {
    setEditingTransaction(transaction);
    setShowForm(true);
  };

  const handleDeleteRecurringTransaction = async (transactionId: number) => {
    try {
      await dispatch(deleteTransaction(transactionId)).unwrap();
      // Refresh recurring transactions data
      if (filters.year && filters.month) {
        dispatch(fetchRecurringTransactionsWithLinked(filters));
      }
    } catch (error) {
      console.error('Failed to delete recurring transaction:', error);
    }
  };

  const handleUpdateRecurringTransaction = async (transactionId: number, newAmount: number) => {
    try {
      // TODO: Implement API call to update recurring transaction amount for current month
      console.log('Update recurring transaction:', transactionId, 'to amount:', newAmount);
      // Refresh transactions list
      dispatch(fetchTransactions({ page: currentPage, limit: 20, filters }));
    } catch (error) {
      console.error('Failed to update recurring transaction:', error);
    }
  };


  const handleEditFutureExpenseTransaction = (transaction: Transaction) => {
    setEditingTransaction(transaction);
    setShowForm(true);
  };

  const handleDeleteFutureExpenseTransaction = async (transactionId: number) => {
    try {
      await dispatch(deleteTransaction(transactionId)).unwrap();
      // Refresh future expenses data
      if (filters.year && filters.month) {
        dispatch(fetchFutureExpensesWithLinked(filters));
      }
    } catch (error) {
      console.error('Failed to delete future expense transaction:', error);
    }
  };

  const handleRemoveMonthlyContribution = async (transactionId: number) => {
    try {
      // TODO: Implement API call to remove monthly contribution for future expense
      console.log('Remove monthly contribution transaction:', transactionId);
      // Refresh data
      dispatch(fetchTransactions({ page: currentPage, limit: 20, filters }));
      if (filters.year && filters.month) {
        dispatch(fetchFutureExpensesWithLinked(filters));
      } else {
        dispatch(fetchFutureExpenses(filters));
      }
    } catch (error) {
      console.error('Failed to remove monthly contribution:', error);
    }
  };

  const handleUpdateMonthlyContribution = async (transactionId: number, newAmount: number) => {
    try {
      // TODO: Implement API call to update monthly contribution amount
      console.log('Update monthly contribution transaction:', transactionId, 'to amount:', newAmount);
      // Refresh data
      dispatch(fetchTransactions({ page: currentPage, limit: 20, filters }));
      if (filters.year && filters.month) {
        dispatch(fetchFutureExpensesWithLinked(filters));
      } else {
        dispatch(fetchFutureExpenses(filters));
      }
    } catch (error) {
      console.error('Failed to update monthly contribution:', error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b border-gray-200 pb-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center space-x-3">
              <h1 className="text-2xl font-bold text-gray-900">Monthly Tracker</h1>
              {filters.year && filters.month && (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-primary-100 text-primary-800">
                  {new Date(filters.year, filters.month - 1).toLocaleDateString('en-US', { 
                    month: 'long', 
                    year: 'numeric' 
                  })}
                </span>
              )}
            </div>
            <p className="text-sm text-gray-500">
              Track and manage your monthly transactions
            </p>
          </div>
          <div className="flex items-center space-x-3">
            {/* Filters Button */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-md transition-colors"
              title="Toggle Filters"
            >
              <AdjustmentsHorizontalIcon className="h-5 w-5" />
            </button>
            
            {/* Combined Add Transaction Dropdown */}
            <div className="relative add-transaction-dropdown">
              <button
                onClick={() => setShowAddDropdown(!showAddDropdown)}
                className="btn-primary flex items-center"
              >
                <PlusIcon className="h-4 w-4 mr-2" />
                Add Transaction
                <ChevronDownIcon className="h-4 w-4 ml-2" />
              </button>
              
              {showAddDropdown && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-md shadow-lg border border-gray-200 z-50">
                  <div className="py-1">
                    <button
                      onClick={() => {
                        handleAddTransaction();
                        setShowAddDropdown(false);
                      }}
                      className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      <PlusIcon className="h-4 w-4 mr-3" />
                      Add Transaction
                    </button>
                    <button
                      onClick={() => {
                        fetchAllRecurringTransactions();
                        setShowRecurringSelection(true);
                        setShowAddDropdown(false);
                      }}
                      className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      <span className="mr-3">🔄</span>
                      Select Recurring
                    </button>
                    <button
                      onClick={() => {
                        fetchAllFutureExpenses();
                        setShowFutureGoalSelection(true);
                        setShowAddDropdown(false);
                      }}
                      className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      <span className="mr-3">🎯</span>
                      Select Future Goal
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-success-100 rounded-full flex items-center justify-center">
                <span className="text-success-600 text-lg">↗️</span>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Income</p>
              <p className="text-2xl font-semibold text-success-600">
                {formatCurrency(summary.income)}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-danger-100 rounded-full flex items-center justify-center">
                <span className="text-danger-600 text-lg">↘️</span>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Expenses</p>
              <p className="text-2xl font-semibold text-danger-600">
                {formatCurrency(summary.expenses)}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                <span className="text-primary-600 text-lg">📈</span>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Investments</p>
              <p className="text-2xl font-semibold text-primary-600">
                {formatCurrency(summary.investments)}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                <span className="text-gray-600 text-lg">💰</span>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Net Savings</p>
              <p className={`text-2xl font-semibold ${
                summary.savings >= 0 ? 'text-success-600' : 'text-danger-600'
              }`}>
                {formatCurrency(summary.savings)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      {showFilters && (
        <TransactionFiltersComponent
          filters={filters}
          onFiltersChange={handleFiltersChange}
          onClear={handleClearFilters}
        />
      )}

      {/* Recurring Transactions Pane */}
      <RecurringTransactionsPane
        recurringTransactions={recurringTransactions}
        loading={recurringLoading}
        onAddToMonth={handleAddToMonth}
        onRemoveFromMonth={handleRemoveFromMonth}
        onUpdateTransaction={handleUpdateRecurringTransaction}
        onEditTransaction={handleEditRecurringTransaction}
        onDeleteTransaction={handleDeleteRecurringTransaction}
      />

      {/* Future Expenses Pane */}
      <FutureExpensesPane
        futureExpenses={futureExpenses}
        loading={futureExpensesLoading}
        onRemoveMonthlyContribution={handleRemoveMonthlyContribution}
        onUpdateMonthlyContribution={handleUpdateMonthlyContribution}
        onEditTransaction={handleEditFutureExpenseTransaction}
        onDeleteTransaction={handleDeleteFutureExpenseTransaction}
      />

      {/* Transaction List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium text-gray-900">
            Transactions {pagination && `(${pagination.total} total)`}
          </h2>
        </div>

        <TransactionList
          transactions={transactions}
          loading={loading}
          onEdit={handleEditTransaction}
          onDelete={handleDeleteTransaction}
          error={error}
        />

        {/* Pagination */}
        {pagination && pagination.pages > 1 && (
          <div className="flex items-center justify-between border-t border-gray-200 bg-white px-4 py-3 sm:px-6">
            <div className="flex flex-1 justify-between sm:hidden">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="relative inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === (pagination?.pages || 1)}
                className="relative ml-3 inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
            <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-gray-700">
                  Showing{' '}
                  <span className="font-medium">
                    {Math.min((currentPage - 1) * 20 + 1, pagination?.total || 0)}
                  </span>{' '}
                  to{' '}
                  <span className="font-medium">
                    {Math.min(currentPage * 20, pagination?.total || 0)}
                  </span>{' '}
                  of{' '}
                  <span className="font-medium">{pagination?.total || 0}</span> results
                </p>
              </div>
              <div>
                <nav className="isolate inline-flex -space-x-px rounded-md shadow-sm" aria-label="Pagination">
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="relative inline-flex items-center rounded-l-md px-2 py-2 text-gray-400 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20 focus:outline-offset-0 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>
                  {Array.from({ length: pagination?.pages || 0 }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      onClick={() => handlePageChange(page)}
                      className={`relative inline-flex items-center px-4 py-2 text-sm font-semibold ${
                        page === currentPage
                          ? 'z-10 bg-primary-600 text-white focus:z-20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600'
                          : 'text-gray-900 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20 focus:outline-offset-0'
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === (pagination?.pages || 1)}
                    className="relative inline-flex items-center rounded-r-md px-2 py-2 text-gray-400 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20 focus:outline-offset-0 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </nav>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Transaction Form Modal */}
      <Modal
        isOpen={showForm}
        onClose={handleFormCancel}
        title={editingTransaction ? 'Edit Transaction' : 'Add New Transaction'}
        size="lg"
      >
        <TransactionForm
          transaction={editingTransaction}
          onSubmit={handleFormSubmit}
          onCancel={handleFormCancel}
          loading={loading}
        />
      </Modal>

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={showDeleteModal}
        title="Delete Transaction"
        message={`Are you sure you want to delete "${deletingTransaction?.name}"? This action cannot be undone.`}
        confirmLabel="Delete"
        cancelLabel="Cancel"
        onConfirm={confirmDelete}
        onCancel={cancelDelete}
        loading={loading}
        variant="danger"
      />

      {/* Future Goal Selection Modal */}
      <Modal
        isOpen={showFutureGoalSelection}
        onClose={() => setShowFutureGoalSelection(false)}
        title="Select Future Goal"
        size="xl"
      >
        <QuickAddFutureExpense
          futureExpenses={allFutureExpenses}
          loading={loadingAllFutureExpenses}
          onSubmit={handleFutureGoalSelection}
          onCancel={() => setShowFutureGoalSelection(false)}
          currentYear={filters.year}
          currentMonth={filters.month}
        />
      </Modal>

      {/* Recurring Selection Modal */}
      <Modal
        isOpen={showRecurringSelection}
        onClose={() => setShowRecurringSelection(false)}
        title="Select Recurring"
        size="xl"
      >
        <QuickAddRecurringTransaction
          recurringTransactions={allRecurringTransactions}
          loading={loadingAllRecurring}
          onSubmit={handleRecurringSelection}
          onCancel={() => setShowRecurringSelection(false)}
          currentYear={filters.year}
          currentMonth={filters.month}
        />
      </Modal>
    </div>
  );
};

export default MonthlyTrackerPage;