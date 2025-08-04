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
import { fetchRecurringTransactions } from '../store/slices/recurringTransactionSlice';
import { fetchFutureExpenses } from '../store/slices/futureExpenseSlice';
import { Transaction, CreateTransactionData, TransactionFilters } from '../types';
import { formatCurrency } from '../utils/helpers';
import { PlusIcon, AdjustmentsHorizontalIcon } from '@heroicons/react/24/outline';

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

  // Load recurring transactions and future expenses on component mount
  useEffect(() => {
    dispatch(fetchRecurringTransactions());
    dispatch(fetchFutureExpenses());
  }, [dispatch]);

  // Calculate summary from current transactions
  const summary = React.useMemo(() => {
    const safeAmount = (amount: any): number => {
      const num = Number(amount);
      return isNaN(num) || !isFinite(num) ? 0 : num;
    };

    const income = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + safeAmount(t.amount), 0);
    
    const expenses = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + safeAmount(t.amount), 0);
    
    const investments = transactions
      .filter(t => t.type === 'investment')
      .reduce((sum, t) => sum + safeAmount(t.amount), 0);

    const savings = income - expenses - investments;

    return { income, expenses, investments, savings };
  }, [transactions]);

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
      dispatch(fetchFutureExpenses());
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

  const handleAddMonthlyContribution = async (expenseId: number) => {
    try {
      // TODO: Implement API call to add monthly contribution for future expense
      console.log('Add monthly contribution for expense:', expenseId);
      // Refresh transactions list
      dispatch(fetchTransactions({ page: currentPage, limit: 20, filters }));
    } catch (error) {
      console.error('Failed to add monthly contribution:', error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b border-gray-200 pb-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Monthly Tracker</h1>
            <p className="text-sm text-gray-500">
              Track and manage your monthly transactions
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={handleAddTransaction}
              className="btn-primary"
            >
              <PlusIcon className="h-4 w-4 mr-2" />
              Add Transaction
            </button>
            
            <button
              onClick={() => setShowFutureGoalSelection(true)}
              className="btn-secondary mr-2"
            >
              Select Future Goal
            </button>
            
            <button
              onClick={() => setShowRecurringSelection(true)}
              className="btn-secondary"
            >
              Select Recurring
            </button>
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

      {/* Recurring Transactions Pane */}
      <RecurringTransactionsPane
        recurringTransactions={recurringTransactions}
        loading={recurringLoading}
        onAddToMonth={handleAddToMonth}
        onRemoveFromMonth={handleRemoveFromMonth}
      />

      {/* Future Expenses Pane */}
      <FutureExpensesPane
        futureExpenses={futureExpenses}
        loading={futureExpensesLoading}
        onAddMonthlyContribution={handleAddMonthlyContribution}
      />

      {/* Filters */}
      {showFilters && (
        <TransactionFiltersComponent
          filters={filters}
          onFiltersChange={handleFiltersChange}
          onClear={handleClearFilters}
        />
      )}

      {/* Transaction List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium text-gray-900">
            Transactions {pagination && `(${pagination.total} total)`}
          </h2>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-md transition-colors"
            title="Toggle Filters"
          >
            <AdjustmentsHorizontalIcon className="h-5 w-5" />
          </button>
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
          futureExpenses={futureExpenses}
          loading={futureExpensesLoading}
          onSubmit={handleFutureGoalSelection}
          onCancel={() => setShowFutureGoalSelection(false)}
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
          recurringTransactions={recurringTransactions}
          loading={recurringLoading}
          onSubmit={handleRecurringSelection}
          onCancel={() => setShowRecurringSelection(false)}
        />
      </Modal>
    </div>
  );
};

export default MonthlyTrackerPage;