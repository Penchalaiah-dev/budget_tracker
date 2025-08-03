import React from 'react';
import { Transaction } from '../../types';
import { formatCurrency } from '../../utils/helpers';
import LoadingSpinner from '../Common/LoadingSpinner';
import { PencilIcon, TrashIcon } from '@heroicons/react/24/outline';

interface TransactionListProps {
  transactions: Transaction[];
  loading: boolean;
  onEdit: (transaction: Transaction) => void;
  onDelete: (transactionId: number) => void;
  error?: string | null;
}

const TransactionList: React.FC<TransactionListProps> = ({
  transactions,
  loading,
  onEdit,
  onDelete,
  error
}) => {
  const formatDate = (dateKey: string, transaction?: any) => {
    // Handle different date formats
    if (!dateKey || dateKey === 'null' || dateKey === 'undefined') {
      return 'No Date';
    }
    
    // If dateKey is in YYYYMMDD format (8 digits)
    if (dateKey.length === 8 && /^\d{8}$/.test(dateKey)) {
      const year = dateKey.slice(0, 4);
      const month = dateKey.slice(4, 6);
      const day = dateKey.slice(6, 8);
      
      // Validate the date components
      const yearNum = parseInt(year);
      const monthNum = parseInt(month);
      const dayNum = parseInt(day);
      
      if (yearNum >= 1900 && yearNum <= 2100 && 
          monthNum >= 1 && monthNum <= 12 && 
          dayNum >= 1 && dayNum <= 31) {
        
        try {
          const date = new Date(yearNum, monthNum - 1, dayNum);
          
          // Additional validation to ensure the date is valid
          if (date.getFullYear() === yearNum && 
              date.getMonth() === monthNum - 1 && 
              date.getDate() === dayNum) {
            return date.toLocaleDateString('en-IN', {
              day: '2-digit',
              month: 'short',
              year: 'numeric'
            });
          }
        } catch (error) {
          console.warn('Error formatting YYYYMMDD date:', dateKey, error);
        }
      }
    }
    
    // If dateKey is in ISO format (YYYY-MM-DD or similar)
    if (dateKey.includes('-') || dateKey.includes('/')) {
      try {
        const date = new Date(dateKey);
        if (!isNaN(date.getTime()) && date.getFullYear() > 1900 && date.getFullYear() < 2100) {
          return date.toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
          });
        }
      } catch (error) {
        console.warn('Error formatting ISO date:', dateKey, error);
      }
    }
    
    // Try parsing as timestamp (if it's a number)
    if (/^\d+$/.test(dateKey)) {
      try {
        const timestamp = parseInt(dateKey);
        const date = new Date(timestamp);
        if (!isNaN(date.getTime()) && date.getFullYear() > 1900 && date.getFullYear() < 2100) {
          return date.toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
          });
        }
      } catch (error) {
        console.warn('Error formatting timestamp:', dateKey, error);
      }
    }
    
    console.warn('Unable to format date:', dateKey);
    return 'Invalid Date';
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'income':
        return 'text-success-600 bg-success-50';
      case 'expense':
        return 'text-danger-600 bg-danger-50';
      case 'investment':
        return 'text-primary-600 bg-primary-50';
      default:
        return 'text-gray-600 bg-gray-50';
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

  if (transactions.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-400 text-6xl mb-4">💳</div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">No transactions found</h3>
        <p className="text-gray-500">Start by adding your first transaction.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
      {/* Desktop Table View */}
      <div className="hidden md:block">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Date
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Transaction
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Category
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Type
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
            {transactions.map((transaction) => (
              <tr key={transaction.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {formatDate(transaction.dateKey, transaction)}
                </td>
                <td className="px-6 py-4">
                  <div>
                    <div className="text-sm font-medium text-gray-900">
                      {transaction.name}
                    </div>
                    {transaction.description && (
                      <div className="text-sm text-gray-500 truncate max-w-xs">
                        {transaction.description}
                      </div>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    {transaction.category_icon && (
                      <span className="mr-2">{transaction.category_icon}</span>
                    )}
                    <span className="text-sm text-gray-900">
                      {transaction.category_name}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getTypeColor(transaction.type)}`}>
                    <span className="mr-1">{getTypeIcon(transaction.type)}</span>
                    {transaction.type}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  <span className={`text-sm font-medium ${transaction.type === 'income' ? 'text-success-600' : transaction.type === 'expense' ? 'text-danger-600' : 'text-primary-600'}`}>
                    {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <div className="flex items-center justify-end space-x-2">
                    <button
                      onClick={() => onEdit(transaction)}
                      className="text-primary-600 hover:text-primary-700 p-1"
                      title="Edit transaction"
                    >
                      <PencilIcon className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => onDelete(transaction.id)}
                      className="text-danger-600 hover:text-danger-700 p-1"
                      title="Delete transaction"
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Card View */}
      <div className="md:hidden divide-y divide-gray-200">
        {transactions.map((transaction) => (
          <div key={transaction.id} className="p-4">
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <div className="flex items-center mb-2">
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(transaction.type)} mr-2`}>
                    <span className="mr-1">{getTypeIcon(transaction.type)}</span>
                    {transaction.type}
                  </span>
                  <span className="text-xs text-gray-500">
                    {formatDate(transaction.dateKey)}
                  </span>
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
                  <span className={`text-lg font-semibold ${transaction.type === 'income' ? 'text-success-600' : transaction.type === 'expense' ? 'text-danger-600' : 'text-primary-600'}`}>
                    {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
                  </span>
                  
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => onEdit(transaction)}
                      className="text-primary-600 hover:text-primary-700 p-1"
                    >
                      <PencilIcon className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => onDelete(transaction.id)}
                      className="text-danger-600 hover:text-danger-700 p-1"
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TransactionList;