import React, { useState, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../hooks';
import { 
  fetchFutureExpenses, 
  createFutureExpense, 
  updateFutureExpense, 
  deleteFutureExpense 
} from '../store/slices/futureExpenseSlice';
import { FutureExpense, CreateFutureExpenseData } from '../types';
import { formatCurrency } from '../utils/helpers';
import { PlusIcon, ChartBarIcon, CalendarIcon, CurrencyRupeeIcon } from '@heroicons/react/24/outline';

import FutureExpenseForm from '../components/Forms/FutureExpenseForm';
import FutureExpenseList from '../components/Forms/FutureExpenseList';
import Modal from '../components/Common/Modal';
import ConfirmationModal from '../components/Common/ConfirmationModal';

const FutureExpensesPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { 
    items: futureExpenses, 
    loading, 
    error 
  } = useAppSelector((state) => state.futureExpenses);

  const [showForm, setShowForm] = useState(false);
  const [editingExpense, setEditingExpense] = useState<FutureExpense | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletingExpense, setDeletingExpense] = useState<FutureExpense | null>(null);

  // Load future expenses on component mount
  useEffect(() => {
    dispatch(fetchFutureExpenses(undefined));
  }, [dispatch]);

  // Calculate overall summary
  const summary = React.useMemo(() => {
    const totalGoalAmount = futureExpenses.reduce((sum, expense) => sum + expense.totalAmount, 0);
    const totalMonthlySavings = futureExpenses.reduce((sum, expense) => sum + expense.monthlyContribution, 0);
    
    let totalSavedAmount = 0;
    let completedGoals = 0;
    let overdueGoals = 0;
    
    futureExpenses.forEach(expense => {
      const startDate = new Date(expense.startDate);
      const paymentDate = new Date(expense.paymentDate);
      const currentDate = new Date();
      
      const totalMonths = Math.max(1, Math.ceil((paymentDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24 * 30)));
      const elapsedMonths = Math.max(0, Math.ceil((currentDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24 * 30)));
      const progressMonths = Math.min(elapsedMonths, totalMonths);
      
      const savedAmount = progressMonths * expense.monthlyContribution;
      const progressPercentage = Math.min(100, (savedAmount / expense.totalAmount) * 100);
      
      totalSavedAmount += savedAmount;
      
      if (progressPercentage >= 100) {
        completedGoals++;
      } else if (currentDate > paymentDate) {
        overdueGoals++;
      }
    });

    const averageProgress = futureExpenses.length > 0 
      ? (totalSavedAmount / totalGoalAmount) * 100 
      : 0;

    return {
      totalGoals: futureExpenses.length,
      totalGoalAmount,
      totalSavedAmount,
      totalMonthlySavings,
      completedGoals,
      overdueGoals,
      averageProgress: Math.min(averageProgress, 100)
    };
  }, [futureExpenses]);

  const handleAddGoal = () => {
    setEditingExpense(null);
    setShowForm(true);
  };

  const handleEditGoal = (expense: FutureExpense) => {
    setEditingExpense(expense);
    setShowForm(true);
  };

  const handleDeleteGoal = (expenseId: number) => {
    const expense = futureExpenses.find(e => e.id === expenseId);
    if (expense) {
      setDeletingExpense(expense);
      setShowDeleteModal(true);
    }
  };

  const handleFormSubmit = async (data: CreateFutureExpenseData) => {
    try {
      if (editingExpense) {
        await dispatch(updateFutureExpense({ id: editingExpense.id, data })).unwrap();
      } else {
        await dispatch(createFutureExpense(data)).unwrap();
      }
      setShowForm(false);
      setEditingExpense(null);
      // Refresh the list
      dispatch(fetchFutureExpenses(undefined));
    } catch (error) {
      // Error is handled by the slice
    }
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setEditingExpense(null);
  };

  const confirmDelete = async () => {
    if (deletingExpense) {
      try {
        await dispatch(deleteFutureExpense(deletingExpense.id)).unwrap();
        setShowDeleteModal(false);
        setDeletingExpense(null);
        // Refresh the list
        dispatch(fetchFutureExpenses(undefined));
      } catch (error) {
        // Error is handled by the slice
      }
    }
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
    setDeletingExpense(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b border-gray-200 pb-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Future Expenses</h1>
            <p className="text-sm text-gray-500">
              Plan and track your future expenses and savings goals
            </p>
          </div>
          <button
            onClick={handleAddGoal}
            className="btn-primary"
          >
            <PlusIcon className="h-4 w-4 mr-2" />
            Add Savings Goal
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
              <p className="text-sm font-medium text-gray-500">Total Goals</p>
              <p className="text-2xl font-semibold text-primary-600">
                {summary.totalGoals}
              </p>
              <p className="text-xs text-gray-500">
                {summary.completedGoals} completed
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
              <p className="text-sm font-medium text-gray-500">Target Amount</p>
              <p className="text-2xl font-semibold text-blue-600">
                {formatCurrency(summary.totalGoalAmount)}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-success-100 rounded-full flex items-center justify-center">
                <span className="text-success-600 text-lg">💰</span>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Amount Saved</p>
              <p className="text-2xl font-semibold text-success-600">
                {formatCurrency(summary.totalSavedAmount)}
              </p>
              <p className="text-xs text-gray-500">
                {summary.averageProgress.toFixed(1)}% of target
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                <CalendarIcon className="h-4 w-4 text-orange-600" />
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Monthly Savings</p>
              <p className="text-2xl font-semibold text-orange-600">
                {formatCurrency(summary.totalMonthlySavings)}
              </p>
              {summary.overdueGoals > 0 && (
                <p className="text-xs text-danger-600">
                  {summary.overdueGoals} overdue
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Progress Overview */}
      {summary.totalGoals > 0 && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">Overall Progress</h3>
            <span className="text-sm text-gray-500">
              {summary.averageProgress.toFixed(1)}% of all goals
            </span>
          </div>
          
          <div className="w-full bg-gray-200 rounded-full h-3 mb-4">
            <div 
              className="bg-gradient-to-r from-primary-500 to-success-500 h-3 rounded-full transition-all duration-500"
              style={{ width: `${summary.averageProgress}%` }}
            />
          </div>
          
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div className="text-center">
              <p className="text-gray-500">Saved</p>
              <p className="font-semibold text-success-600">
                {formatCurrency(summary.totalSavedAmount)}
              </p>
            </div>
            <div className="text-center">
              <p className="text-gray-500">Remaining</p>
              <p className="font-semibold text-gray-700">
                {formatCurrency(summary.totalGoalAmount - summary.totalSavedAmount)}
              </p>
            </div>
            <div className="text-center">
              <p className="text-gray-500">Monthly Commitment</p>
              <p className="font-semibold text-primary-600">
                {formatCurrency(summary.totalMonthlySavings)}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Goals List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium text-gray-900">
            Your Savings Goals {summary.totalGoals > 0 && `(${summary.totalGoals})`}
          </h2>
          
          {summary.totalGoals > 0 && (
            <div className="flex items-center space-x-4 text-sm text-gray-500">
              {summary.completedGoals > 0 && (
                <span className="text-success-600">
                  ✓ {summary.completedGoals} completed
                </span>
              )}
              {summary.overdueGoals > 0 && (
                <span className="text-danger-600">
                  ⚠ {summary.overdueGoals} overdue
                </span>
              )}
            </div>
          )}
        </div>

        <FutureExpenseList
          futureExpenses={futureExpenses}
          loading={loading}
          onEdit={handleEditGoal}
          onDelete={handleDeleteGoal}
          error={error}
        />
      </div>

      {/* Form Modal */}
      <Modal
        isOpen={showForm}
        onClose={handleFormCancel}
        title={editingExpense ? 'Edit Savings Goal' : 'Create New Savings Goal'}
        size="lg"
      >
        <FutureExpenseForm
          futureExpense={editingExpense}
          onSubmit={handleFormSubmit}
          onCancel={handleFormCancel}
          loading={loading}
        />
      </Modal>

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={showDeleteModal}
        title="Delete Savings Goal"
        message={`Are you sure you want to delete "${deletingExpense?.name}"? This action cannot be undone.`}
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

export default FutureExpensesPage;