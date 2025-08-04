import React, { useState } from 'react';
import { FutureExpense } from '../../types';
import { formatCurrency } from '../../utils/helpers';
import { ChevronDownIcon, ChevronUpIcon, PlusIcon } from '@heroicons/react/24/outline';

interface FutureExpensesPaneProps {
  futureExpenses: FutureExpense[];
  loading: boolean;
  onAddMonthlyContribution: (expenseId: number) => void;
}

const FutureExpensesPane: React.FC<FutureExpensesPaneProps> = ({
  futureExpenses,
  loading,
  onAddMonthlyContribution
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [expandedExpenses, setExpandedExpenses] = useState<number[]>([]);

  const toggleExpenseExpansion = (expenseId: number) => {
    setExpandedExpenses(prev => 
      prev.includes(expenseId) 
        ? prev.filter(id => id !== expenseId)
        : [...prev, expenseId]
    );
  };

  // Calculate total monthly contributions
  const totalMonthlyContributions = futureExpenses.reduce((sum, expense) => sum + expense.monthlyContribution, 0);

  const calculateProgress = (expense: FutureExpense) => {
    const percentage = (expense.contributedAmount / expense.totalAmount) * 100;
    return Math.min(Math.round(percentage), 100);
  };

  const calculateRemainingAmount = (expense: FutureExpense) => {
    return Math.max(expense.totalAmount - expense.contributedAmount, 0);
  };

  const calculateMonthsRemaining = (expense: FutureExpense) => {
    const remaining = calculateRemainingAmount(expense);
    if (remaining <= 0 || expense.monthlyContribution <= 0) return 0;
    return Math.ceil(remaining / expense.monthlyContribution);
  };

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      });
    } catch {
      return 'Invalid Date';
    }
  };

  const getProgressBarColor = (progress: number) => {
    if (progress >= 100) return 'bg-success-500';
    if (progress >= 75) return 'bg-blue-500';
    if (progress >= 50) return 'bg-yellow-500';
    if (progress >= 25) return 'bg-orange-500';
    return 'bg-red-500';
  };

  const isOverdue = (paymentDate: string) => {
    const today = new Date();
    const dueDate = new Date(paymentDate);
    return dueDate < today;
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
      {/* Header */}
      <div 
        className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex-1">
          <h3 className="text-lg font-medium text-gray-900">
            Future Expenses ({futureExpenses.length})
          </h3>
          <p className="text-sm text-gray-500 mt-1">
            Monthly Contributions: {formatCurrency(totalMonthlyContributions)}
          </p>
        </div>
        <div className="flex items-center">
          {isExpanded ? (
            <ChevronUpIcon className="h-5 w-5 text-gray-400" />
          ) : (
            <ChevronDownIcon className="h-5 w-5 text-gray-400" />
          )}
        </div>
      </div>

      {/* Collapsible Content */}
      {isExpanded && (
        <div className="border-t border-gray-200">
          {futureExpenses.length === 0 ? (
            <div className="p-6 text-center">
              <div className="text-gray-400 text-4xl mb-3">🎯</div>
              <h4 className="text-lg font-medium text-gray-900 mb-2">No future expenses</h4>
              <p className="text-gray-500">Create savings goals to track your future expenses.</p>
            </div>
          ) : (
            <>
              {/* Desktop Table View */}
              <div className="hidden md:block">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Goal
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Target Amount
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Progress
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Monthly Contribution
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Due Date
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {futureExpenses.map((expense) => {
                      const progress = calculateProgress(expense);
                      const remaining = calculateRemainingAmount(expense);
                      const monthsLeft = calculateMonthsRemaining(expense);
                      const overdue = isOverdue(expense.paymentDate);
                      
                      const isExpenseExpanded = expandedExpenses.includes(expense.id);
                      const hasLinkedTransactions = expense.linkedTransactions && expense.linkedTransactions.length > 0;
                      
                      return (
                        <React.Fragment key={expense.id}>
                          <tr className="hover:bg-gray-50">
                            <td className="px-6 py-4">
                              <div className="flex items-center">
                                {hasLinkedTransactions && (
                                  <button
                                    onClick={() => toggleExpenseExpansion(expense.id)}
                                    className="mr-2 p-1 hover:bg-gray-200 rounded"
                                  >
                                    {isExpenseExpanded ? (
                                      <ChevronUpIcon className="h-4 w-4 text-gray-500" />
                                    ) : (
                                      <ChevronDownIcon className="h-4 w-4 text-gray-500" />
                                    )}
                                  </button>
                                )}
                                <div>
                                  <div className="text-sm font-medium text-gray-900">
                                    {expense.name}
                                  </div>
                                  <div className="text-sm text-gray-500">
                                    {monthsLeft > 0 ? `${monthsLeft} months remaining` : 'Goal completed!'}
                                    {hasLinkedTransactions && (
                                      <span className="ml-2 text-xs text-primary-600">
                                        ({expense.linkedTransactions?.length || 0} contributions)
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              {formatCurrency(expense.totalAmount)}
                            </div>
                            <div className="text-sm text-gray-500">
                              Remaining: {formatCurrency(remaining)}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="w-full bg-gray-200 rounded-full h-2 mr-2">
                                <div 
                                  className={`h-2 rounded-full ${getProgressBarColor(progress)}`}
                                  style={{ width: `${progress}%` }}
                                ></div>
                              </div>
                              <span className="text-sm font-medium text-gray-900 min-w-0">
                                {progress}%
                              </span>
                            </div>
                            <div className="text-sm text-gray-500 mt-1">
                              {formatCurrency(expense.contributedAmount)} contributed
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">
                              {formatCurrency(expense.monthlyContribution)}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className={`text-sm ${overdue ? 'text-red-600 font-medium' : 'text-gray-900'}`}>
                              {formatDate(expense.paymentDate)}
                            </div>
                            {overdue && (
                              <div className="text-xs text-red-500">Overdue</div>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right">
                            <button
                              onClick={() => onAddMonthlyContribution(expense.id)}
                              disabled={loading || progress >= 100}
                              className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded-md text-primary-700 bg-primary-100 hover:bg-primary-200 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              <PlusIcon className="h-3 w-3 mr-1" />
                              Add Contribution
                            </button>
                          </td>
                          </tr>
                          
                          {/* Linked Transactions Row */}
                          {isExpenseExpanded && hasLinkedTransactions && (
                            <tr>
                              <td colSpan={6} className="px-6 py-4 bg-gray-50">
                                <div className="space-y-3">
                                  <h4 className="text-sm font-medium text-gray-900">
                                    Recent Contributions
                                  </h4>
                                  <div className="space-y-2">
                                    {expense.linkedTransactions!.slice(0, 5).map((transaction) => (
                                      <div key={transaction.id} className="flex items-center justify-between py-2 px-3 bg-white rounded border">
                                        <div className="flex items-center space-x-3">
                                          <div className="text-sm">
                                            <div className="font-medium text-gray-900">{transaction.name}</div>
                                            <div className="text-gray-500">
                                              {new Date(transaction.createdAt).toLocaleDateString()}
                                              {transaction.description && ` • ${transaction.description}`}
                                            </div>
                                          </div>
                                        </div>
                                        <div className="text-sm font-medium text-primary-600">
                                          {formatCurrency(transaction.amount)}
                                        </div>
                                      </div>
                                    ))}
                                    {expense.linkedTransactions!.length > 5 && (
                                      <div className="text-sm text-gray-500 text-center py-2">
                                        ... and {expense.linkedTransactions!.length - 5} more contributions
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card View */}
              <div className="md:hidden divide-y divide-gray-200">
                {futureExpenses.map((expense) => {
                  const progress = calculateProgress(expense);
                  const remaining = calculateRemainingAmount(expense);
                  const monthsLeft = calculateMonthsRemaining(expense);
                  const overdue = isOverdue(expense.paymentDate);
                  
                  return (
                    <div key={expense.id} className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-medium text-gray-900 mb-1">
                            {expense.name}
                          </h4>
                          <div className="flex items-center justify-between text-sm text-gray-500 mb-2">
                            <span>Target: {formatCurrency(expense.totalAmount)}</span>
                            <span className={overdue ? 'text-red-600 font-medium' : ''}>
                              Due: {formatDate(expense.paymentDate)}
                            </span>
                          </div>
                        </div>
                      </div>
                      
                      {/* Progress Bar */}
                      <div className="mb-3">
                        <div className="flex items-center justify-between text-sm mb-1">
                          <span className="text-gray-600">Progress</span>
                          <span className="font-medium">{progress}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full ${getProgressBarColor(progress)}`}
                            style={{ width: `${progress}%` }}
                          ></div>
                        </div>
                        <div className="flex items-center justify-between text-xs text-gray-500 mt-1">
                          <span>{formatCurrency(expense.contributedAmount)} contributed</span>
                          <span>{formatCurrency(remaining)} remaining</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="text-sm">
                          <div className="text-gray-600">Monthly: {formatCurrency(expense.monthlyContribution)}</div>
                          <div className="text-gray-500 text-xs">
                            {monthsLeft > 0 ? `${monthsLeft} months left` : 'Goal completed!'}
                          </div>
                        </div>
                        
                        <button
                          onClick={() => onAddMonthlyContribution(expense.id)}
                          disabled={loading || progress >= 100}
                          className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded-md text-primary-700 bg-primary-100 hover:bg-primary-200 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <PlusIcon className="h-3 w-3 mr-1" />
                          Add Contribution
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Summary */}
              {futureExpenses.length > 0 && (
                <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-900">
                      Total Monthly Contributions Required:
                    </span>
                    <span className="text-lg font-semibold text-primary-600">
                      {formatCurrency(totalMonthlyContributions)}
                    </span>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default FutureExpensesPane;