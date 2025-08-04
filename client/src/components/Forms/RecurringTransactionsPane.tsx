import React, { useState } from 'react';
import { RecurringTransaction } from '../../types';
import { formatCurrency } from '../../utils/helpers';
import { ChevronDownIcon, ChevronUpIcon, MinusIcon } from '@heroicons/react/24/outline';

interface RecurringTransactionsPaneProps {
  recurringTransactions: RecurringTransaction[];
  loading: boolean;
  onAddToMonth: (transactionId: number) => void;
  onRemoveFromMonth: (transactionId: number) => void;
}

const RecurringTransactionsPane: React.FC<RecurringTransactionsPaneProps> = ({
  recurringTransactions,
  loading,
  onAddToMonth,
  onRemoveFromMonth
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [expandedTransactions, setExpandedTransactions] = useState<number[]>([]);

  const toggleTransactionExpansion = (transactionId: number) => {
    setExpandedTransactions(prev => 
      prev.includes(transactionId) 
        ? prev.filter(id => id !== transactionId)
        : [...prev, transactionId]
    );
  };

  // Calculate totals for transactions added to current month
  const addedTransactions = recurringTransactions.filter(t => t.isAddedToCurrentMonth);
  const totalIncome = addedTransactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
  const totalExpenses = addedTransactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);
  const totalInvestments = addedTransactions
    .filter(t => t.type === 'investment')
    .reduce((sum, t) => sum + t.amount, 0);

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

  const getPaymentTypeLabel = (paymentType: string) => {
    return paymentType === 'scheduled' ? 'Scheduled' : 'Manual';
  };

  const getPaymentTypeBadge = (paymentType: string) => {
    const isScheduled = paymentType === 'scheduled';
    return (
      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
        isScheduled 
          ? 'bg-blue-100 text-blue-800' 
          : 'bg-gray-100 text-gray-800'
      }`}>
        {getPaymentTypeLabel(paymentType)}
      </span>
    );
  };

  const formatSummary = () => {
    const parts = [];
    if (totalIncome > 0) parts.push(`Income: ${formatCurrency(totalIncome)}`);
    if (totalExpenses > 0) parts.push(`Expenses: ${formatCurrency(totalExpenses)}`);
    if (totalInvestments > 0) parts.push(`Investments: ${formatCurrency(totalInvestments)}`);
    
    return parts.length > 0 ? parts.join(', ') : 'No transactions added';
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
            Added Recurring Transactions ({addedTransactions.length})
          </h3>
          <p className="text-sm text-gray-500 mt-1">
            {formatSummary()}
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
          {addedTransactions.length === 0 ? (
            <div className="p-6 text-center">
              <div className="text-gray-400 text-4xl mb-3">🔄</div>
              <h4 className="text-lg font-medium text-gray-900 mb-2">No recurring transactions added</h4>
              <p className="text-gray-500">Add recurring transactions to this month to see them here.</p>
            </div>
          ) : (
            <>
              {/* Desktop Table View */}
              <div className="hidden md:block">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Transaction
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Type
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Payment Type
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Amount
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {addedTransactions.map((transaction) => {
                      const isTransactionExpanded = expandedTransactions.includes(transaction.id);
                      const hasLinkedTransactions = transaction.linkedTransactions && transaction.linkedTransactions.length > 0;
                      
                      return (
                        <React.Fragment key={transaction.id}>
                          <tr className="hover:bg-gray-50">
                            <td className="px-6 py-4">
                              <div className="flex items-center">
                                {hasLinkedTransactions && (
                                  <button
                                    onClick={() => toggleTransactionExpansion(transaction.id)}
                                    className="mr-2 p-1 hover:bg-gray-200 rounded"
                                  >
                                    {isTransactionExpanded ? (
                                      <ChevronUpIcon className="h-4 w-4 text-gray-500" />
                                    ) : (
                                      <ChevronDownIcon className="h-4 w-4 text-gray-500" />
                                    )}
                                  </button>
                                )}
                                <div>
                                  <div className="text-sm font-medium text-gray-900">
                                    {transaction.name}
                                  </div>
                                  {transaction.description && (
                                    <div className="text-sm text-gray-500 truncate max-w-xs">
                                      {transaction.description}
                                    </div>
                                  )}
                                  <div className="flex items-center mt-1">
                                    {transaction.category_icon && (
                                      <span className="mr-1 text-sm">{transaction.category_icon}</span>
                                    )}
                                    <span className="text-xs text-gray-500">
                                      {transaction.category_name}
                                    </span>
                                    {hasLinkedTransactions && (
                                      <span className="ml-2 text-xs text-primary-600">
                                        ({transaction.linkedTransactions?.length || 0} payments)
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            transaction.type === 'income' ? 'bg-success-100 text-success-800' :
                            transaction.type === 'expense' ? 'bg-danger-100 text-danger-800' :
                            'bg-primary-100 text-primary-800'
                          }`}>
                            <span className="mr-1">{getTypeIcon(transaction.type)}</span>
                            {transaction.type}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {getPaymentTypeBadge(transaction.paymentType)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right">
                          <span className={`text-sm font-medium ${getTypeColor(transaction.type)}`}>
                            {formatCurrency(transaction.amount)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right">
                          <button
                            onClick={() => onRemoveFromMonth(transaction.id)}
                            disabled={loading}
                            className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded-md text-red-700 bg-red-100 hover:bg-red-200 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <MinusIcon className="h-3 w-3 mr-1" />
                            Remove
                          </button>
                        </td>
                          </tr>
                          
                          {/* Linked Transactions Row */}
                          {isTransactionExpanded && hasLinkedTransactions && (
                            <tr>
                              <td colSpan={5} className="px-6 py-4 bg-gray-50">
                                <div className="space-y-3">
                                  <h4 className="text-sm font-medium text-gray-900">
                                    Recent Payments
                                  </h4>
                                  <div className="space-y-2">
                                    {transaction.linkedTransactions!.slice(0, 5).map((linkedTransaction) => (
                                      <div key={linkedTransaction.id} className="flex items-center justify-between py-2 px-3 bg-white rounded border">
                                        <div className="flex items-center space-x-3">
                                          <div className="text-sm">
                                            <div className="font-medium text-gray-900">{linkedTransaction.name}</div>
                                            <div className="text-gray-500">
                                              {new Date(linkedTransaction.createdAt).toLocaleDateString()}
                                              {linkedTransaction.description && ` • ${linkedTransaction.description}`}
                                            </div>
                                          </div>
                                        </div>
                                        <div className={`text-sm font-medium ${getTypeColor(linkedTransaction.type)}`}>
                                          {formatCurrency(linkedTransaction.amount)}
                                        </div>
                                      </div>
                                    ))}
                                    {transaction.linkedTransactions!.length > 5 && (
                                      <div className="text-sm text-gray-500 text-center py-2">
                                        ... and {transaction.linkedTransactions!.length - 5} more payments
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
                {addedTransactions.map((transaction) => (
                  <div key={transaction.id} className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center mb-2">
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                            transaction.type === 'income' ? 'bg-success-100 text-success-800' :
                            transaction.type === 'expense' ? 'bg-danger-100 text-danger-800' :
                            'bg-primary-100 text-primary-800'
                          } mr-2`}>
                            <span className="mr-1">{getTypeIcon(transaction.type)}</span>
                            {transaction.type}
                          </span>
                          {getPaymentTypeBadge(transaction.paymentType)}
                        </div>
                        
                        <h4 className="text-sm font-medium text-gray-900 mb-1">
                          {transaction.name}
                        </h4>
                        
                        <div className="flex items-center text-sm text-gray-500 mb-2">
                          {transaction.category_icon && (
                            <span className="mr-1">{transaction.category_icon}</span>
                          )}
                          <span>{transaction.category_name}</span>
                        </div>
                        
                        {transaction.description && (
                          <p className="text-sm text-gray-500 mb-2 line-clamp-2">
                            {transaction.description}
                          </p>
                        )}
                        
                        <div className="flex items-center justify-between">
                          <span className={`text-lg font-semibold ${getTypeColor(transaction.type)}`}>
                            {formatCurrency(transaction.amount)}
                          </span>
                          
                          <button
                            onClick={() => onRemoveFromMonth(transaction.id)}
                            disabled={loading}
                            className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded-md text-red-700 bg-red-100 hover:bg-red-200 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <MinusIcon className="h-3 w-3 mr-1" />
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Summary Row */}
              {addedTransactions.length > 0 && (
                <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-900">Totals:</span>
                    <div className="flex space-x-4 text-sm">
                      {totalIncome > 0 && (
                        <span className="text-success-600 font-medium">
                          Income: {formatCurrency(totalIncome)}
                        </span>
                      )}
                      {totalExpenses > 0 && (
                        <span className="text-danger-600 font-medium">
                          Expenses: {formatCurrency(totalExpenses)}
                        </span>
                      )}
                      {totalInvestments > 0 && (
                        <span className="text-primary-600 font-medium">
                          Investments: {formatCurrency(totalInvestments)}
                        </span>
                      )}
                    </div>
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

export default RecurringTransactionsPane;