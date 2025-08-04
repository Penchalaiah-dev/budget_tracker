import React, { useState } from 'react';
import { RecurringTransaction } from '../../types';
import { formatCurrency } from '../../utils/helpers';
import LoadingSpinner from '../Common/LoadingSpinner';

interface QuickAddRecurringTransactionProps {
  recurringTransactions: RecurringTransaction[];
  loading: boolean;
  onSubmit: (selectedIds: number[]) => void;
  onCancel: () => void;
  currentYear?: number;
  currentMonth?: number;
}

const QuickAddRecurringTransaction: React.FC<QuickAddRecurringTransactionProps> = ({
  recurringTransactions,
  loading,
  onSubmit,
  onCancel,
  currentYear,
  currentMonth,
}) => {
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  // Filter out recurring transactions that already have transactions for the current month
  const availableTransactions = recurringTransactions.filter(transaction => {
    // If no current year/month provided, show all transactions
    if (!currentYear || !currentMonth) {
      return true;
    }

    // Check if transaction has linked transactions for the selected month
    if (!transaction.linkedTransactions || transaction.linkedTransactions.length === 0) {
      return true; // No linked transactions, so available for selection
    }

    // Check if any linked transaction is from the current month using dateKey
    const hasCurrentMonthTransaction = transaction.linkedTransactions.some(linkedTransaction => {
      if (linkedTransaction.dateKey) {
        // dateKey format is YYYYMMDD
        const year = parseInt(linkedTransaction.dateKey.substring(0, 4));
        const month = parseInt(linkedTransaction.dateKey.substring(4, 6));
        return year === currentYear && month === currentMonth;
      }
      // Fallback to createdAt if dateKey is not available
      const transactionDate = new Date(linkedTransaction.createdAt);
      return transactionDate.getFullYear() === currentYear && 
             transactionDate.getMonth() + 1 === currentMonth;
    });

    return !hasCurrentMonthTransaction; // Only show if no transaction for current month
  });

  const handleToggleSelection = (id: number) => {
    setSelectedIds(prev => 
      prev.includes(id) 
        ? prev.filter(selectedId => selectedId !== id)
        : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedIds.length === availableTransactions.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(availableTransactions.map(transaction => transaction.id));
    }
  };

  const handleSubmit = () => {
    onSubmit(selectedIds);
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'income':
        return 'text-success-600 bg-success-100';
      case 'expense':
        return 'text-danger-600 bg-danger-100';
      case 'investment':
        return 'text-primary-600 bg-primary-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getTypeLabel = (type: string) => {
    return type.charAt(0).toUpperCase() + type.slice(1);
  };

  const getNextOccurrence = (dayOfMonth: number) => {
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();
    const currentDay = today.getDate();
    
    let nextMonth = currentMonth;
    let nextYear = currentYear;
    
    // If the day has already passed this month, move to next month
    if (currentDay >= dayOfMonth) {
      nextMonth++;
      if (nextMonth > 11) {
        nextMonth = 0;
        nextYear++;
      }
    }
    
    // Handle end-of-month cases (e.g., day 31 in February)
    const daysInMonth = new Date(nextYear, nextMonth + 1, 0).getDate();
    const actualDay = Math.min(dayOfMonth, daysInMonth);
    
    return new Date(nextYear, nextMonth, actualDay);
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
          Select recurring transactions to add to your current month
        </p>
        {availableTransactions.length > 0 && (
          <button
            onClick={handleSelectAll}
            className="text-sm text-primary-600 hover:text-primary-700"
          >
            {selectedIds.length === availableTransactions.length ? 'Deselect All' : 'Select All'}
          </button>
        )}
      </div>

      {availableTransactions.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-gray-500">
            {recurringTransactions.length === 0 
              ? "No recurring transactions found." 
              : "All recurring transactions have already been added for this month."
            }
          </p>
          <p className="text-sm text-gray-400 mt-1">
            {recurringTransactions.length === 0 
              ? "Create recurring transactions first to add them to monthly tracker."
              : "Recurring transactions can only be added once per month."
            }
          </p>
        </div>
      ) : (
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {availableTransactions.map((transaction) => {
            const isSelected = selectedIds.includes(transaction.id);
            const nextOccurrence = getNextOccurrence(transaction.dayOfMonth);
            const hasPassedThisMonth = new Date().getDate() >= transaction.dayOfMonth;

            return (
              <div
                key={transaction.id}
                className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                  isSelected
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => handleToggleSelection(transaction.id)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3">
                    <div className="mt-1">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleToggleSelection(transaction.id)}
                        className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                      />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium text-gray-900">{transaction.name}</h4>
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${getTypeColor(transaction.type)}`}>
                            {getTypeLabel(transaction.type)}
                          </span>
                          <span className="font-semibold text-gray-900">
                            {formatCurrency(transaction.amount)}
                          </span>
                        </div>
                      </div>
                      
                      <div className="mt-2 space-y-1">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Category:</span>
                          <span className="font-medium">
                            {transaction.category?.icon || transaction.category_icon} {transaction.category?.name || transaction.category_name}
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Recurring Day:</span>
                          <span className="font-medium">
                            {transaction.dayOfMonth}
                            {transaction.dayOfMonth === 1 ? 'st' : 
                             transaction.dayOfMonth === 2 ? 'nd' : 
                             transaction.dayOfMonth === 3 ? 'rd' : 'th'} of each month
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Payment Type:</span>
                          <span className="font-medium capitalize">
                            {transaction.paymentType || 'Manual'}
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Status:</span>
                          <span className={`font-medium ${hasPassedThisMonth ? 'text-orange-600' : 'text-gray-500'}`}>
                            {hasPassedThisMonth ? 'Due this month' : 'Upcoming'}
                          </span>
                        </div>
                        {!hasPassedThisMonth && (
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Next Occurrence:</span>
                            <span className="font-medium text-blue-600">
                              {nextOccurrence.toLocaleDateString()}
                            </span>
                          </div>
                        )}
                        {transaction.description && (
                          <div className="mt-2">
                            <p className="text-sm text-gray-600">{transaction.description}</p>
                          </div>
                        )}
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
          {selectedIds.length} of {availableTransactions.length} available recurring transactions selected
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
            Add to Month ({selectedIds.length})
          </button>
        </div>
      </div>
    </div>
  );
};

export default QuickAddRecurringTransaction;