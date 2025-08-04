import React, { useState, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../hooks';
import { 
  fetchRecurringTransactions, 
  createRecurringTransaction, 
  updateRecurringTransaction, 
  deleteRecurringTransaction,
  toggleRecurringTransaction
} from '../store/slices/recurringTransactionSlice';
import { RecurringTransaction, CreateRecurringTransactionData } from '../types';
import { formatCurrency } from '../utils/helpers';
import { 
  PlusIcon, 
  ChartBarIcon, 
  CalendarIcon, 
  CurrencyRupeeIcon,
  PlayIcon,
  PauseIcon
} from '@heroicons/react/24/outline';

import RecurringTransactionForm from '../components/Forms/RecurringTransactionForm';
import RecurringTransactionList from '../components/Forms/RecurringTransactionList';
import Modal from '../components/Common/Modal';
import ConfirmationModal from '../components/Common/ConfirmationModal';

const RecurringTransactionsPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { 
    items: recurringTransactions, 
    loading, 
    error 
  } = useAppSelector((state) => state.recurringTransactions);

  const [showForm, setShowForm] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<RecurringTransaction | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletingTransaction, setDeletingTransaction] = useState<RecurringTransaction | null>(null);

  // Load recurring transactions on component mount
  useEffect(() => {
    dispatch(fetchRecurringTransactions(undefined));
  }, [dispatch]);

  // Calculate summary statistics
  const summary = React.useMemo(() => {
    const activeTransactions = recurringTransactions.filter(t => t.isActive);
    const inactiveTransactions = recurringTransactions.filter(t => !t.isActive);
    
    const monthlyIncome = activeTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const monthlyExpenses = activeTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const monthlyInvestments = activeTransactions
      .filter(t => t.type === 'investment')
      .reduce((sum, t) => sum + t.amount, 0);

    const netMonthlyFlow = monthlyIncome - monthlyExpenses - monthlyInvestments;

    // Calculate next occurring transactions (within next 7 days)
    const today = new Date();
    const upcomingTransactions = activeTransactions.filter(transaction => {
      const currentMonth = today.getMonth();
      const currentYear = today.getFullYear();
      const currentDay = today.getDate();
      
      let nextMonth = currentMonth;
      let nextYear = currentYear;
      
      if (currentDay >= transaction.dayOfMonth) {
        nextMonth++;
        if (nextMonth > 11) {
          nextMonth = 0;
          nextYear++;
        }
      }
      
      const daysInMonth = new Date(nextYear, nextMonth + 1, 0).getDate();
      const actualDay = Math.min(transaction.dayOfMonth, daysInMonth);
      const nextDate = new Date(nextYear, nextMonth, actualDay);
      
      const diffTime = nextDate.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      return diffDays <= 7;
    });

    return {
      totalTransactions: recurringTransactions.length,
      activeTransactions: activeTransactions.length,
      inactiveTransactions: inactiveTransactions.length,
      monthlyIncome,
      monthlyExpenses,
      monthlyInvestments,
      netMonthlyFlow,
      upcomingCount: upcomingTransactions.length,
      upcomingTransactions
    };
  }, [recurringTransactions]);

  const handleAddTransaction = () => {
    setEditingTransaction(null);
    setShowForm(true);
  };

  const handleEditTransaction = (transaction: RecurringTransaction) => {
    setEditingTransaction(transaction);
    setShowForm(true);
  };

  const handleDeleteTransaction = (transactionId: number) => {
    const transaction = recurringTransactions.find(t => t.id === transactionId);
    if (transaction) {
      setDeletingTransaction(transaction);
      setShowDeleteModal(true);
    }
  };

  const handleToggleTransaction = async (transactionId: number) => {
    try {
      await dispatch(toggleRecurringTransaction(transactionId)).unwrap();
      // Refresh the list
      dispatch(fetchRecurringTransactions(undefined));
    } catch (error) {
      // Error is handled by the slice
    }
  };

  const handleFormSubmit = async (data: CreateRecurringTransactionData) => {
    try {
      if (editingTransaction) {
        await dispatch(updateRecurringTransaction({ id: editingTransaction.id, data })).unwrap();
      } else {
        await dispatch(createRecurringTransaction(data)).unwrap();
      }
      setShowForm(false);
      setEditingTransaction(null);
      // Refresh the list
      dispatch(fetchRecurringTransactions(undefined));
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
        await dispatch(deleteRecurringTransaction(deletingTransaction.id)).unwrap();
        setShowDeleteModal(false);
        setDeletingTransaction(null);
        // Refresh the list
        dispatch(fetchRecurringTransactions(undefined));
      } catch (error) {
        // Error is handled by the slice
      }
    }
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
    setDeletingTransaction(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b border-gray-200 pb-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Recurring Transactions</h1>
            <p className="text-sm text-gray-500">
              Manage your recurring income, expenses, and investments
            </p>
          </div>
          <button
            onClick={handleAddTransaction}
            className="btn-primary"
          >
            <PlusIcon className="h-4 w-4 mr-2" />
            Add Recurring Transaction
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                <ChartBarIcon className="h-4 w-4 text-primary-600" />
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Transactions</p>
              <p className="text-2xl font-semibold text-primary-600">
                {summary.totalTransactions}
              </p>
              <p className="text-xs text-gray-500">
                {summary.activeTransactions} active • {summary.inactiveTransactions} paused
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-success-100 rounded-full flex items-center justify-center">
                <span className="text-success-600 text-lg">↗️</span>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Monthly Income</p>
              <p className="text-2xl font-semibold text-success-600">
                {formatCurrency(summary.monthlyIncome)}
              </p>
              <p className="text-xs text-gray-500">
                Annual: {formatCurrency(summary.monthlyIncome * 12)}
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
              <p className="text-sm font-medium text-gray-500">Monthly Expenses</p>
              <p className="text-2xl font-semibold text-danger-600">
                {formatCurrency(summary.monthlyExpenses)}
              </p>
              <p className="text-xs text-gray-500">
                Annual: {formatCurrency(summary.monthlyExpenses * 12)}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <CurrencyRupeeIcon className="h-4 w-4 text-blue-600" />
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Net Flow</p>
              <p className={`text-2xl font-semibold ${
                summary.netMonthlyFlow >= 0 ? 'text-success-600' : 'text-danger-600'
              }`}>
                {summary.netMonthlyFlow >= 0 ? '+' : ''}{formatCurrency(summary.netMonthlyFlow)}
              </p>
              <p className="text-xs text-gray-500">per month</p>
            </div>
          </div>
        </div>
      </div>

      {/* Upcoming Transactions */}
      {summary.upcomingCount > 0 && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center">
              <CalendarIcon className="h-5 w-5 text-orange-600 mr-2" />
              <h3 className="text-lg font-medium text-gray-900">
                Upcoming Transactions ({summary.upcomingCount})
              </h3>
            </div>
            <span className="text-sm text-gray-500">Next 7 days</span>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {summary.upcomingTransactions.slice(0, 6).map((transaction) => {
              // Calculate days until next occurrence
              const today = new Date();
              const currentMonth = today.getMonth();
              const currentYear = today.getFullYear();
              const currentDay = today.getDate();
              
              let nextMonth = currentMonth;
              let nextYear = currentYear;
              
              if (currentDay >= transaction.dayOfMonth) {
                nextMonth++;
                if (nextMonth > 11) {
                  nextMonth = 0;
                  nextYear++;
                }
              }
              
              const daysInMonth = new Date(nextYear, nextMonth + 1, 0).getDate();
              const actualDay = Math.min(transaction.dayOfMonth, daysInMonth);
              const nextDate = new Date(nextYear, nextMonth, actualDay);
              
              const diffTime = nextDate.getTime() - today.getTime();
              const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
              
              const dayText = diffDays === 0 ? 'Today' : diffDays === 1 ? 'Tomorrow' : `${diffDays} days`;
              
              return (
                <div key={transaction.id} className="bg-gray-50 rounded-lg p-3 border">
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                      transaction.type === 'income' 
                        ? 'bg-success-100 text-success-700'
                        : transaction.type === 'expense'
                          ? 'bg-danger-100 text-danger-700'
                          : 'bg-primary-100 text-primary-700'
                    }`}>
                      {transaction.type}
                    </span>
                    <span className={`text-xs font-medium ${
                      diffDays === 0 ? 'text-orange-600' : 'text-gray-600'
                    }`}>
                      {dayText}
                    </span>
                  </div>
                  <h4 className="font-medium text-gray-900 text-sm mb-1 truncate">
                    {transaction.name}
                  </h4>
                  <p className={`text-lg font-semibold ${
                    transaction.type === 'income' 
                      ? 'text-success-600'
                      : transaction.type === 'expense'
                        ? 'text-danger-600'
                        : 'text-primary-600'
                  }`}>
                    {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Net Flow Projection */}
      {summary.totalTransactions > 0 && (
        <div className="card">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Monthly Cash Flow Projection</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-center">
            <div className="p-4 bg-success-50 rounded-lg">
              <p className="text-sm text-success-600 font-medium">Income</p>
              <p className="text-2xl font-bold text-success-700">
                +{formatCurrency(summary.monthlyIncome)}
              </p>
            </div>
            
            <div className="p-4 bg-danger-50 rounded-lg">
              <p className="text-sm text-danger-600 font-medium">Expenses</p>
              <p className="text-2xl font-bold text-danger-700">
                -{formatCurrency(summary.monthlyExpenses)}
              </p>
            </div>
            
            <div className="p-4 bg-primary-50 rounded-lg">
              <p className="text-sm text-primary-600 font-medium">Investments</p>
              <p className="text-2xl font-bold text-primary-700">
                -{formatCurrency(summary.monthlyInvestments)}
              </p>
            </div>
            
            <div className={`p-4 rounded-lg ${
              summary.netMonthlyFlow >= 0 
                ? 'bg-success-50' 
                : 'bg-danger-50'
            }`}>
              <p className={`text-sm font-medium ${
                summary.netMonthlyFlow >= 0 
                  ? 'text-success-600' 
                  : 'text-danger-600'
              }`}>
                Net Flow
              </p>
              <p className={`text-2xl font-bold ${
                summary.netMonthlyFlow >= 0 
                  ? 'text-success-700' 
                  : 'text-danger-700'
              }`}>
                {summary.netMonthlyFlow >= 0 ? '+' : ''}{formatCurrency(summary.netMonthlyFlow)}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Transactions List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium text-gray-900">
            Your Recurring Transactions {summary.totalTransactions > 0 && `(${summary.totalTransactions})`}
          </h2>
          
          {summary.totalTransactions > 0 && (
            <div className="flex items-center space-x-4 text-sm text-gray-500">
              <span className="flex items-center">
                <PlayIcon className="h-3 w-3 text-success-600 mr-1" />
                {summary.activeTransactions} active
              </span>
              {summary.inactiveTransactions > 0 && (
                <span className="flex items-center">
                  <PauseIcon className="h-3 w-3 text-gray-600 mr-1" />
                  {summary.inactiveTransactions} paused
                </span>
              )}
            </div>
          )}
        </div>

        <RecurringTransactionList
          recurringTransactions={recurringTransactions}
          loading={loading}
          onEdit={handleEditTransaction}
          onDelete={handleDeleteTransaction}
          onToggle={handleToggleTransaction}
          error={error}
        />
      </div>

      {/* Form Modal */}
      <Modal
        isOpen={showForm}
        onClose={handleFormCancel}
        title={editingTransaction ? 'Edit Recurring Transaction' : 'Create Recurring Transaction'}
        size="lg"
      >
        <RecurringTransactionForm
          recurringTransaction={editingTransaction}
          onSubmit={handleFormSubmit}
          onCancel={handleFormCancel}
          loading={loading}
        />
      </Modal>

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={showDeleteModal}
        title="Delete Recurring Transaction"
        message={`Are you sure you want to delete "${deletingTransaction?.name}"? This will stop all future automatic transactions.`}
        confirmLabel="Delete"
        cancelLabel="Cancel"
        onConfirm={confirmDelete}
        onCancel={cancelDelete}
        loading={loading}
        variant="danger"
      />
    </div>
  );
};

export default RecurringTransactionsPage;