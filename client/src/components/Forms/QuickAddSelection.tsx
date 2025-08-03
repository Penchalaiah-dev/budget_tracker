import React, { useState } from 'react';
import { RecurringTransaction, FutureExpense } from '../../types';
import { formatCurrency } from '../../utils/helpers';
import { CheckIcon } from '@heroicons/react/24/outline';

interface QuickAddSelectionProps {
  recurringTransactions: RecurringTransaction[];
  futureExpenses: FutureExpense[];
  loading: boolean;
  onSubmit: (selectedRecurring: number[], selectedFutureExpenses: number[]) => void;
  onCancel: () => void;
}

const QuickAddSelection: React.FC<QuickAddSelectionProps> = ({
  recurringTransactions,
  futureExpenses,
  loading,
  onSubmit,
  onCancel
}) => {
  const [selectedRecurring, setSelectedRecurring] = useState<number[]>([]);
  const [selectedFutureExpenses, setSelectedFutureExpenses] = useState<number[]>([]);

  // Filter out recurring transactions already added to current month
  const availableRecurring = recurringTransactions.filter(t => !t.isAddedToCurrentMonth);

  const handleRecurringToggle = (transactionId: number) => {
    setSelectedRecurring(prev => 
      prev.includes(transactionId)
        ? prev.filter(id => id !== transactionId)
        : [...prev, transactionId]
    );
  };

  const handleFutureExpenseToggle = (expenseId: number) => {
    setSelectedFutureExpenses(prev => 
      prev.includes(expenseId)
        ? prev.filter(id => id !== expenseId)
        : [...prev, expenseId]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(selectedRecurring, selectedFutureExpenses);
  };

  const calculateTotalAmount = () => {
    const recurringTotal = availableRecurring
      .filter(t => selectedRecurring.includes(t.id))
      .reduce((sum, t) => sum + t.amount, 0);
    
    const futureExpenseTotal = futureExpenses
      .filter(e => selectedFutureExpenses.includes(e.id))
      .reduce((sum, e) => sum + e.monthlyContribution, 0);
    
    return recurringTotal + futureExpenseTotal;
  };

  const getTypeColor = (type: string) => {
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

  const getTypeIcon = (type: string) => {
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

  const getPaymentTypeBadge = (paymentType: string) => {
    const isScheduled = paymentType === 'scheduled';
    return (
      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
        isScheduled 
          ? 'bg-blue-100 text-blue-800' 
          : 'bg-gray-100 text-gray-800'
      }`}>
        {isScheduled ? 'Scheduled' : 'Manual'}
      </span>
    );
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Recurring Transactions Section */}
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          Select Recurring Transactions ({selectedRecurring.length} selected)
        </h3>
        
        {availableRecurring.length === 0 ? (
          <div className="text-center py-8 bg-gray-50 rounded-lg">
            <div className="text-gray-400 text-4xl mb-3">🔄</div>
            <p className="text-gray-500">No available recurring transactions to add</p>
          </div>
        ) : (
          <div className="space-y-2 max-h-64 overflow-y-auto border border-gray-200 rounded-lg">
            {availableRecurring.map((transaction) => (
              <div
                key={transaction.id}
                className={`flex items-center p-3 cursor-pointer hover:bg-gray-50 ${
                  selectedRecurring.includes(transaction.id) ? 'bg-blue-50 border-blue-200' : ''
                }`}
                onClick={() => handleRecurringToggle(transaction.id)}
              >
                <div className="flex items-center mr-3">
                  <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                    selectedRecurring.includes(transaction.id)
                      ? 'bg-blue-600 border-blue-600'
                      : 'border-gray-300'
                  }`}>
                    {selectedRecurring.includes(transaction.id) && (
                      <CheckIcon className="w-3 h-3 text-white" />
                    )}
                  </div>
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                        transaction.type === 'income' ? 'bg-success-100 text-success-800' :
                        transaction.type === 'expense' ? 'bg-danger-100 text-danger-800' :
                        'bg-primary-100 text-primary-800'
                      }`}>
                        <span className="mr-1">{getTypeIcon(transaction.type)}</span>
                        {transaction.type}
                      </span>
                      {getPaymentTypeBadge(transaction.paymentType)}
                    </div>
                    <span className={`font-medium ${getTypeColor(transaction.type)}`}>
                      {formatCurrency(transaction.amount)}
                    </span>
                  </div>
                  
                  <div className="mt-1">
                    <div className="text-sm font-medium text-gray-900">
                      {transaction.name}
                    </div>
                    <div className="flex items-center text-sm text-gray-500">
                      {transaction.category_icon && (
                        <span className="mr-1">{transaction.category_icon}</span>
                      )}
                      <span>{transaction.category_name}</span>
                      {transaction.description && (
                        <span className="ml-2 text-gray-400">• {transaction.description}</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Future Expenses Section */}
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          Select Future Expense Contributions ({selectedFutureExpenses.length} selected)
        </h3>
        
        {futureExpenses.length === 0 ? (
          <div className="text-center py-8 bg-gray-50 rounded-lg">
            <div className="text-gray-400 text-4xl mb-3">🎯</div>
            <p className="text-gray-500">No future expenses available</p>
          </div>
        ) : (
          <div className="space-y-2 max-h-64 overflow-y-auto border border-gray-200 rounded-lg">
            {futureExpenses.map((expense) => {
              const progress = (expense.contributedAmount / expense.totalAmount) * 100;
              const isCompleted = progress >= 100;
              
              return (
                <div
                  key={expense.id}
                  className={`flex items-center p-3 cursor-pointer hover:bg-gray-50 ${
                    selectedFutureExpenses.includes(expense.id) ? 'bg-blue-50 border-blue-200' : ''
                  } ${isCompleted ? 'opacity-50' : ''}`}
                  onClick={() => !isCompleted && handleFutureExpenseToggle(expense.id)}
                >
                  <div className="flex items-center mr-3">
                    <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                      selectedFutureExpenses.includes(expense.id)
                        ? 'bg-blue-600 border-blue-600'
                        : 'border-gray-300'
                    } ${isCompleted ? 'opacity-50' : ''}`}>
                      {selectedFutureExpenses.includes(expense.id) && (
                        <CheckIcon className="w-3 h-3 text-white" />
                      )}
                    </div>
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <div className="text-sm font-medium text-gray-900">
                        {expense.name}
                        {isCompleted && (
                          <span className="ml-2 inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-success-100 text-success-800">
                            Completed
                          </span>
                        )}
                      </div>
                      <span className="font-medium text-primary-600">
                        {formatCurrency(expense.monthlyContribution)}
                      </span>
                    </div>
                    
                    <div className="mt-1">
                      <div className="flex items-center justify-between text-sm text-gray-500">
                        <span>Target: {formatCurrency(expense.totalAmount)}</span>
                        <span>{Math.round(progress)}% complete</span>
                      </div>
                      <div className="mt-1 w-full bg-gray-200 rounded-full h-1">
                        <div 
                          className="bg-primary-600 h-1 rounded-full"
                          style={{ width: `${Math.min(progress, 100)}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Summary */}
      {(selectedRecurring.length > 0 || selectedFutureExpenses.length > 0) && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-medium text-blue-900">
                Total Amount to Add: {formatCurrency(calculateTotalAmount())}
              </div>
              <div className="text-sm text-blue-700">
                {selectedRecurring.length} recurring transactions, {selectedFutureExpenses.length} contributions
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex items-center justify-end space-x-3 pt-4 border-t border-gray-200">
        <button
          type="button"
          onClick={onCancel}
          className="btn-secondary"
          disabled={loading}
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading || (selectedRecurring.length === 0 && selectedFutureExpenses.length === 0)}
          className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Adding...' : 'Add Selected'}
        </button>
      </div>
    </form>
  );
};

export default QuickAddSelection;