import React from 'react';
import { RecurringTransaction } from '../../types';
import { formatCurrency } from '../../utils/helpers';
import { 
  PencilIcon, 
  TrashIcon, 
  CalendarIcon, 
  CurrencyRupeeIcon,
  PlayIcon,
  PauseIcon
} from '@heroicons/react/24/outline';

interface RecurringTransactionCardProps {
  recurringTransaction: RecurringTransaction;
  onEdit: (recurringTransaction: RecurringTransaction) => void;
  onDelete: (recurringTransactionId: number) => void;
  onToggle: (recurringTransactionId: number) => void;
}

const RecurringTransactionCard: React.FC<RecurringTransactionCardProps> = ({
  recurringTransaction,
  onEdit,
  onDelete,
  onToggle
}) => {
  // Calculate next occurrence
  const getNextOccurrence = () => {
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();
    const currentDay = today.getDate();
    
    let nextMonth = currentMonth;
    let nextYear = currentYear;
    
    // If the day has already passed this month, move to next month
    if (currentDay >= recurringTransaction.dayOfMonth) {
      nextMonth++;
      if (nextMonth > 11) {
        nextMonth = 0;
        nextYear++;
      }
    }
    
    // Handle end-of-month cases (e.g., day 31 in February)
    const daysInMonth = new Date(nextYear, nextMonth + 1, 0).getDate();
    const actualDay = Math.min(recurringTransaction.dayOfMonth, daysInMonth);
    
    return new Date(nextYear, nextMonth, actualDay);
  };

  const formatNextOccurrence = () => {
    if (!recurringTransaction.isActive) {
      return 'Paused';
    }
    
    const nextDate = getNextOccurrence();
    const today = new Date();
    const diffTime = nextDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      return 'Today';
    } else if (diffDays === 1) {
      return 'Tomorrow';
    } else if (diffDays <= 7) {
      return `In ${diffDays} days`;
    } else {
      return nextDate.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      });
    }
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

  const getStatusColor = () => {
    if (!recurringTransaction.isActive) {
      return 'text-gray-500 bg-gray-100';
    }
    
    const nextDate = getNextOccurrence();
    const today = new Date();
    const diffTime = nextDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      return 'text-warning-600 bg-warning-100';
    } else if (diffDays <= 3) {
      return 'text-blue-600 bg-blue-100';
    } else {
      return 'text-success-600 bg-success-100';
    }
  };

  const getDayOrdinal = (day: number) => {
    if (day === 1) return '1st';
    if (day === 2) return '2nd';
    if (day === 3) return '3rd';
    return `${day}th`;
  };

  return (
    <div className={`relative bg-white rounded-lg border-2 shadow-sm hover:shadow-md transition-all p-6 ${
      recurringTransaction.isActive 
        ? 'border-gray-200 hover:border-primary-300' 
        : 'border-gray-100 bg-gray-50'
    }`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center mb-2">
            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(recurringTransaction.type)} mr-2`}>
              <span className="mr-1">{getTypeIcon(recurringTransaction.type)}</span>
              {recurringTransaction.type}
            </span>
            
            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor()}`}>
              {recurringTransaction.isActive ? '🟢 Active' : '⏸️ Paused'}
            </span>
          </div>
          
          <h3 className={`text-lg font-semibold truncate ${
            recurringTransaction.isActive ? 'text-gray-900' : 'text-gray-500'
          }`}>
            {recurringTransaction.name}
          </h3>
          
          {recurringTransaction.description && (
            <p className={`text-sm mt-1 line-clamp-2 ${
              recurringTransaction.isActive ? 'text-gray-600' : 'text-gray-400'
            }`}>
              {recurringTransaction.description}
            </p>
          )}
        </div>
        
        <div className="flex items-center space-x-2 ml-4">
          <button
            onClick={() => onToggle(recurringTransaction.id)}
            className={`p-2 rounded-full ${
              recurringTransaction.isActive 
                ? 'text-warning-600 hover:text-warning-700 hover:bg-warning-50' 
                : 'text-success-600 hover:text-success-700 hover:bg-success-50'
            }`}
            title={recurringTransaction.isActive ? 'Pause transaction' : 'Resume transaction'}
          >
            {recurringTransaction.isActive ? (
              <PauseIcon className="h-4 w-4" />
            ) : (
              <PlayIcon className="h-4 w-4" />
            )}
          </button>
          <button
            onClick={() => onEdit(recurringTransaction)}
            className="text-primary-600 hover:text-primary-700 p-2 rounded-full hover:bg-primary-50"
            title="Edit transaction"
          >
            <PencilIcon className="h-4 w-4" />
          </button>
          <button
            onClick={() => onDelete(recurringTransaction.id)}
            className="text-danger-600 hover:text-danger-700 p-2 rounded-full hover:bg-danger-50"
            title="Delete transaction"
          >
            <TrashIcon className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Amount */}
      <div className="mb-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-gray-500">Monthly Amount</span>
          <span className={`text-2xl font-bold ${
            recurringTransaction.type === 'income' 
              ? 'text-success-600' 
              : recurringTransaction.type === 'expense' 
                ? 'text-danger-600' 
                : 'text-primary-600'
          }`}>
            {recurringTransaction.type === 'income' ? '+' : '-'}{formatCurrency(recurringTransaction.amount)}
          </span>
        </div>
      </div>

      {/* Category and Schedule Info */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="text-center p-3 bg-gray-50 rounded-lg">
          <div className="flex items-center justify-center mb-1">
            {recurringTransaction.category_icon && (
              <span className="mr-1">{recurringTransaction.category_icon}</span>
            )}
            <span className="text-xs text-gray-500">Category</span>
          </div>
          <p className="text-sm font-medium text-gray-900">
            {recurringTransaction.category_name}
          </p>
        </div>
        
        <div className="text-center p-3 bg-gray-50 rounded-lg">
          <div className="flex items-center justify-center mb-1">
            <CalendarIcon className="h-3 w-3 text-gray-400 mr-1" />
            <span className="text-xs text-gray-500">Schedule</span>
          </div>
          <p className="text-sm font-medium text-gray-900">
            {getDayOrdinal(recurringTransaction.dayOfMonth)} monthly
          </p>
        </div>
      </div>

      {/* Next Occurrence */}
      <div className="border-t border-gray-200 pt-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <CalendarIcon className="h-4 w-4 text-gray-400 mr-2" />
            <span className="text-sm text-gray-500">Next occurrence:</span>
          </div>
          <span className={`text-sm font-medium ${
            recurringTransaction.isActive ? 'text-gray-900' : 'text-gray-500'
          }`}>
            {formatNextOccurrence()}
          </span>
        </div>
        
        {/* Annual impact */}
        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center">
            <CurrencyRupeeIcon className="h-4 w-4 text-gray-400 mr-2" />
            <span className="text-sm text-gray-500">Annual impact:</span>
          </div>
          <span className={`text-sm font-medium ${
            recurringTransaction.type === 'income' 
              ? 'text-success-600' 
              : recurringTransaction.type === 'expense' 
                ? 'text-danger-600' 
                : 'text-primary-600'
          }`}>
            {recurringTransaction.type === 'income' ? '+' : '-'}{formatCurrency(recurringTransaction.amount * 12)}
          </span>
        </div>
      </div>

      {/* Inactive Overlay */}
      {!recurringTransaction.isActive && (
        <div className="absolute inset-0 bg-gray-100 bg-opacity-50 rounded-lg flex items-center justify-center">
          <div className="bg-white px-3 py-1 rounded-full border shadow-sm">
            <span className="text-sm font-medium text-gray-600">⏸️ Paused</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default RecurringTransactionCard;