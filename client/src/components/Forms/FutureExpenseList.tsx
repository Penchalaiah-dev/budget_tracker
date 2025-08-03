import React from 'react';
import { FutureExpense } from '../../types';
import FutureExpenseCard from './FutureExpenseCard';
import LoadingSpinner from '../Common/LoadingSpinner';

interface FutureExpenseListProps {
  futureExpenses: FutureExpense[];
  loading: boolean;
  onEdit: (futureExpense: FutureExpense) => void;
  onDelete: (futureExpenseId: number) => void;
  error?: string | null;
}

const FutureExpenseList: React.FC<FutureExpenseListProps> = ({
  futureExpenses,
  loading,
  onEdit,
  onDelete,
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

  if (futureExpenses.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-400 text-6xl mb-4">🎯</div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">No savings goals yet</h3>
        <p className="text-gray-500">Start by creating your first savings goal to track your progress.</p>
      </div>
    );
  }

  // Sort future expenses by progress status and target date
  const sortedExpenses = [...futureExpenses].sort((a, b) => {
    const aProgress = calculateProgress(a);
    const bProgress = calculateProgress(b);
    
    // Completed goals go to the end
    if (aProgress.isCompleted && !bProgress.isCompleted) return 1;
    if (!aProgress.isCompleted && bProgress.isCompleted) return -1;
    
    // Overdue goals come first
    if (aProgress.isOverdue && !bProgress.isOverdue) return -1;
    if (!aProgress.isOverdue && bProgress.isOverdue) return 1;
    
    // Sort by target date (earliest first)
    return new Date(a.paymentDate).getTime() - new Date(b.paymentDate).getTime();
  });

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {sortedExpenses.map((futureExpense) => (
        <FutureExpenseCard
          key={futureExpense.id}
          futureExpense={futureExpense}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
};

// Helper function to calculate progress (duplicated from FutureExpenseCard for sorting)
const calculateProgress = (futureExpense: FutureExpense) => {
  if (!futureExpense.startDate || !futureExpense.paymentDate) {
    return {
      savedAmount: 0,
      progressPercentage: 0,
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
  
  return {
    savedAmount,
    progressPercentage,
    isCompleted: progressPercentage >= 100,
    isOverdue: currentDate > paymentDate && progressPercentage < 100
  };
};

export default FutureExpenseList;