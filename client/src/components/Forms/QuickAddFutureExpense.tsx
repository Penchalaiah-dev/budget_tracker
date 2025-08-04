import React, { useState } from 'react';
import { FutureExpense } from '../../types';
import { formatCurrency } from '../../utils/helpers';
import LoadingSpinner from '../Common/LoadingSpinner';

interface QuickAddFutureExpenseProps {
  futureExpenses: FutureExpense[];
  loading: boolean;
  onSubmit: (selectedIds: number[]) => void;
  onCancel: () => void;
}

const QuickAddFutureExpense: React.FC<QuickAddFutureExpenseProps> = ({
  futureExpenses,
  loading,
  onSubmit,
  onCancel,
}) => {
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const handleToggleSelection = (id: number) => {
    setSelectedIds(prev => 
      prev.includes(id) 
        ? prev.filter(selectedId => selectedId !== id)
        : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedIds.length === futureExpenses.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(futureExpenses.map(expense => expense.id));
    }
  };

  const handleSubmit = () => {
    onSubmit(selectedIds);
  };

  const calculateMonthlyContribution = (expense: FutureExpense) => {
    const startDate = new Date(expense.startDate);
    const paymentDate = new Date(expense.paymentDate);
    const monthsDiff = Math.ceil((paymentDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24 * 30));
    return expense.totalAmount / Math.max(1, monthsDiff);
  };

  const getProgressPercentage = (expense: FutureExpense) => {
    const contributed = expense.contributedAmount || 0;
    return (contributed / expense.totalAmount) * 100;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-600">
          Select future expenses to add monthly contributions to your current transactions
        </p>
        {futureExpenses.length > 0 && (
          <button
            onClick={handleSelectAll}
            className="text-sm text-primary-600 hover:text-primary-700"
          >
            {selectedIds.length === futureExpenses.length ? 'Deselect All' : 'Select All'}
          </button>
        )}
      </div>

      {futureExpenses.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-gray-500">No future expenses found.</p>
          <p className="text-sm text-gray-400 mt-1">
            Create future expenses first to add monthly contributions.
          </p>
        </div>
      ) : (
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {futureExpenses.map((expense) => {
            const isSelected = selectedIds.includes(expense.id);
            const monthlyContribution = calculateMonthlyContribution(expense);
            const progressPercentage = getProgressPercentage(expense);
            const remainingAmount = expense.totalAmount - (expense.contributedAmount || 0);

            return (
              <div
                key={expense.id}
                className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                  isSelected
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => handleToggleSelection(expense.id)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3">
                    <div className="mt-1">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleToggleSelection(expense.id)}
                        className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                      />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{expense.name}</h4>
                      <div className="mt-2 space-y-1">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Target Amount:</span>
                          <span className="font-medium">{formatCurrency(expense.totalAmount)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Contributed:</span>
                          <span className="font-medium text-success-600">
                            {formatCurrency(expense.contributedAmount || 0)}
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Remaining:</span>
                          <span className="font-medium text-orange-600">
                            {formatCurrency(remainingAmount)}
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Monthly Contribution:</span>
                          <span className="font-medium text-primary-600">
                            {formatCurrency(monthlyContribution)}
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Payment Date:</span>
                          <span className="font-medium">
                            {new Date(expense.paymentDate).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      
                      {/* Progress Bar */}
                      <div className="mt-3">
                        <div className="flex justify-between text-xs text-gray-600 mb-1">
                          <span>Progress</span>
                          <span>{progressPercentage.toFixed(1)}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-primary-600 h-2 rounded-full transition-all"
                            style={{ width: `${Math.min(progressPercentage, 100)}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="flex items-center justify-between pt-4 border-t border-gray-200">
        <div className="text-sm text-gray-600">
          {selectedIds.length} of {futureExpenses.length} future expenses selected
        </div>
        <div className="flex space-x-3">
          <button
            onClick={onCancel}
            className="btn-secondary"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={selectedIds.length === 0}
            className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Add Monthly Contributions ({selectedIds.length})
          </button>
        </div>
      </div>
    </div>
  );
};

export default QuickAddFutureExpense;