import React from 'react';
import { RecurringTransaction } from '../../types';
import RecurringTransactionCard from './RecurringTransactionCard';
import LoadingSpinner from '../Common/LoadingSpinner';

interface RecurringTransactionListProps {
  recurringTransactions: RecurringTransaction[];
  loading: boolean;
  onEdit: (recurringTransaction: RecurringTransaction) => void;
  onDelete: (recurringTransactionId: number) => void;
  onToggle: (recurringTransactionId: number) => void;
  error?: string | null;
}

const RecurringTransactionList: React.FC<RecurringTransactionListProps> = ({
  recurringTransactions,
  loading,
  onEdit,
  onDelete,
  onToggle,
  error
}) => {
  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-md bg-red-50 p-4">
        <div className="text-sm text-red-700">{error}</div>
      </div>
    );
  }

  if (recurringTransactions.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-400 text-6xl mb-4">🔄</div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">No recurring transactions yet</h3>
        <p className="text-gray-500">
          Set up automatic transactions for your regular income, expenses, and investments.
        </p>
      </div>
    );
  }

  // Sort recurring transactions by status and next occurrence
  const sortedTransactions = [...recurringTransactions].sort((a, b) => {
    // Active transactions come first
    if (a.isActive && !b.isActive) return -1;
    if (!a.isActive && b.isActive) return 1;
    
    // Within the same status, sort by day of month (earlier in month comes first)
    return a.dayOfMonth - b.dayOfMonth;
  });

  // Group transactions by type
  const groupedTransactions = sortedTransactions.reduce((acc, transaction) => {
    if (!acc[transaction.type]) {
      acc[transaction.type] = [];
    }
    acc[transaction.type].push(transaction);
    return acc;
  }, {} as Record<string, RecurringTransaction[]>);

  const typeOrder = ['income', 'expense', 'investment'];
  const typeLabels = {
    income: { label: 'Income', icon: '💰', color: 'text-success-600' },
    expense: { label: 'Expenses', icon: '💸', color: 'text-danger-600' },
    investment: { label: 'Investments', icon: '📈', color: 'text-primary-600' }
  };

  return (
    <div className="space-y-8">
      {typeOrder.map(type => {
        const transactions = groupedTransactions[type] || [];
        if (transactions.length === 0) return null;

        const typeInfo = typeLabels[type as keyof typeof typeLabels];
        const activeCount = transactions.filter(t => t.isActive).length;
        const totalAmount = transactions
          .filter(t => t.isActive)
          .reduce((sum, t) => sum + t.amount, 0);

        return (
          <div key={type} className="space-y-4">
            {/* Section Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <span className="text-2xl mr-3">{typeInfo.icon}</span>
                <div>
                  <h3 className={`text-lg font-semibold ${typeInfo.color}`}>
                    {typeInfo.label} ({transactions.length})
                  </h3>
                  <p className="text-sm text-gray-500">
                    {activeCount} active • Monthly total: ₹{totalAmount.toLocaleString('en-IN')}
                  </p>
                </div>
              </div>
              
              <div className="text-right">
                <p className="text-sm text-gray-500">Annual impact</p>
                <p className={`text-lg font-semibold ${typeInfo.color}`}>
                  {type === 'income' ? '+' : '-'}₹{(totalAmount * 12).toLocaleString('en-IN')}
                </p>
              </div>
            </div>

            {/* Transaction Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {transactions.map((transaction) => (
                <div key={transaction.id} className="relative">
                  <RecurringTransactionCard
                    recurringTransaction={transaction}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    onToggle={onToggle}
                  />
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default RecurringTransactionList;