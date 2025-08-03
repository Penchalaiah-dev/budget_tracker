import React from 'react';
import { FutureExpense } from '../../types';
import { formatCurrency } from '../../utils/helpers';
import { PencilIcon, TrashIcon, CalendarIcon, CurrencyRupeeIcon } from '@heroicons/react/24/outline';
import ProgressBar from '../Common/ProgressBar';

interface FutureExpenseCardProps {
  futureExpense: FutureExpense;
  onEdit: (futureExpense: FutureExpense) => void;
  onDelete: (futureExpenseId: number) => void;
}

const FutureExpenseCard: React.FC<FutureExpenseCardProps> = ({
  futureExpense,
  onEdit,
  onDelete
}) => {
  // Calculate progress data
  const calculateProgress = () => {
    if (!futureExpense.startDate || !futureExpense.paymentDate) {
      return {
        savedAmount: 0,
        progressPercentage: 0,
        remainingAmount: futureExpense.totalAmount,
        monthsRemaining: 0,
        totalMonths: 0,
        isCompleted: false,
        isOverdue: false
      };
    }
    
    const startDate = new Date(futureExpense.startDate);
    const paymentDate = new Date(futureExpense.paymentDate);
    const currentDate = new Date();
    
    const totalMonths = Math.max(1, Math.ceil((paymentDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24 * 30)));
    const elapsedMonths = Math.max(0, Math.ceil((currentDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24 * 30)));
    const progressMonths = Math.min(elapsedMonths, totalMonths);
    
    const savedAmount = progressMonths * futureExpense.monthlyContribution;
    const progressPercentage = Math.min(100, (savedAmount / futureExpense.totalAmount) * 100);
    const remainingAmount = Math.max(0, futureExpense.totalAmount - savedAmount);
    const monthsRemaining = Math.max(0, totalMonths - progressMonths);
    
    return {
      savedAmount,
      progressPercentage,
      remainingAmount,
      monthsRemaining,
      totalMonths,
      isCompleted: progressPercentage >= 100,
      isOverdue: currentDate > paymentDate && progressPercentage < 100
    };
  };

  const progress = calculateProgress();

  const formatDate = (dateStr: string) => {
    if (!dateStr) {
      return 'Invalid Date';
    }
    
    try {
      return new Date(dateStr).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      });
    } catch (error) {
      return 'Invalid Date';
    }
  };

  const getStatusColor = () => {
    if (progress.isCompleted) return 'success';
    if (progress.isOverdue) return 'danger';
    if (progress.progressPercentage >= 75) return 'success';
    if (progress.progressPercentage >= 50) return 'warning';
    return 'primary';
  };

  const getStatusText = () => {
    if (progress.isCompleted) return 'Goal Achieved! 🎉';
    if (progress.isOverdue) return 'Overdue ⚠️';
    if (progress.monthsRemaining === 0) return 'Due this month';
    return `${progress.monthsRemaining} months remaining`;
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow p-6">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-semibold text-gray-900 truncate">
            {futureExpense.name}
          </h3>
          <p className="text-sm text-gray-500 mt-1">
            {getStatusText()}
          </p>
        </div>
        <div className="flex items-center space-x-2 ml-4">
          <button
            onClick={() => onEdit(futureExpense)}
            className="text-primary-600 hover:text-primary-700 p-1"
            title="Edit goal"
          >
            <PencilIcon className="h-4 w-4" />
          </button>
          <button
            onClick={() => onDelete(futureExpense.id)}
            className="text-danger-600 hover:text-danger-700 p-1"
            title="Delete goal"
          >
            <TrashIcon className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Progress Section */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">Progress</span>
          <span className="text-sm text-gray-500">
            {progress.progressPercentage.toFixed(1)}%
          </span>
        </div>
        
        <ProgressBar
          progress={progress.progressPercentage}
          color={getStatusColor()}
          size="md"
          animated
        />
        
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>₹{progress.savedAmount.toLocaleString('en-IN')}</span>
          <span>₹{futureExpense.totalAmount.toLocaleString('en-IN')}</span>
        </div>
      </div>

      {/* Amount Details */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="text-center p-3 bg-gray-50 rounded-lg">
          <div className="flex items-center justify-center mb-1">
            <CurrencyRupeeIcon className="h-4 w-4 text-gray-400 mr-1" />
            <span className="text-xs text-gray-500">Saved</span>
          </div>
          <p className="text-lg font-semibold text-success-600">
            {formatCurrency(progress.savedAmount)}
          </p>
        </div>
        
        <div className="text-center p-3 bg-gray-50 rounded-lg">
          <div className="flex items-center justify-center mb-1">
            <CurrencyRupeeIcon className="h-4 w-4 text-gray-400 mr-1" />
            <span className="text-xs text-gray-500">Remaining</span>
          </div>
          <p className="text-lg font-semibold text-gray-700">
            {formatCurrency(progress.remainingAmount)}
          </p>
        </div>
      </div>

      {/* Timeline */}
      <div className="border-t border-gray-200 pt-4">
        <div className="grid grid-cols-3 gap-4 text-sm">
          <div>
            <div className="flex items-center text-gray-500 mb-1">
              <CalendarIcon className="h-3 w-3 mr-1" />
              <span className="text-xs">Start</span>
            </div>
            <p className="text-gray-900 font-medium">
              {formatDate(futureExpense.startDate)}
            </p>
          </div>
          
          <div>
            <div className="flex items-center text-gray-500 mb-1">
              <CurrencyRupeeIcon className="h-3 w-3 mr-1" />
              <span className="text-xs">Monthly</span>
            </div>
            <p className="text-gray-900 font-medium">
              {formatCurrency(futureExpense.monthlyContribution)}
            </p>
          </div>
          
          <div>
            <div className="flex items-center text-gray-500 mb-1">
              <CalendarIcon className="h-3 w-3 mr-1" />
              <span className="text-xs">Target</span>
            </div>
            <p className="text-gray-900 font-medium">
              {formatDate(futureExpense.paymentDate)}
            </p>
          </div>
        </div>
      </div>

      {/* Status Badge */}
      {(progress.isCompleted || progress.isOverdue) && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            progress.isCompleted 
              ? 'bg-success-100 text-success-800' 
              : 'bg-danger-100 text-danger-800'
          }`}>
            {progress.isCompleted ? '✓ Goal Achieved' : '⚠ Behind Schedule'}
          </span>
        </div>
      )}
    </div>
  );
};

export default FutureExpenseCard;