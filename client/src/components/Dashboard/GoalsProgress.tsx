import React from 'react';
import { formatCurrency } from '../../utils/helpers';

interface GoalProgress {
  name: string;
  targetAmount: number;
  savedAmount: number;
  progressPercentage: number;
  monthlyContribution: number;
  paymentDate: string;
}

interface GoalsProgressProps {
  goals: GoalProgress[];
  loading?: boolean;
}

const GoalsProgress: React.FC<GoalsProgressProps> = ({ goals, loading }) => {
  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-gray-200 h-20 rounded-lg"></div>
        ))}
      </div>
    );
  }

  if (goals.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">No financial goals found.</p>
        <p className="text-sm text-gray-400 mt-1">
          Create future expenses to track your savings goals.
        </p>
      </div>
    );
  }

  const getProgressColor = (percentage: number) => {
    if (percentage >= 90) return 'bg-green-500';
    if (percentage >= 70) return 'bg-blue-500';
    if (percentage >= 50) return 'bg-yellow-500';
    if (percentage >= 25) return 'bg-orange-500';
    return 'bg-red-500';
  };

  const getStatusBadge = (percentage: number, paymentDate: string) => {
    const dueDate = new Date(paymentDate);
    const today = new Date();
    const daysRemaining = Math.ceil((dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    if (percentage >= 100) {
      return <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full">Completed</span>;
    }
    
    if (daysRemaining < 0) {
      return <span className="px-2 py-1 text-xs font-medium bg-red-100 text-red-800 rounded-full">Overdue</span>;
    }
    
    if (daysRemaining <= 30) {
      return <span className="px-2 py-1 text-xs font-medium bg-orange-100 text-orange-800 rounded-full">Due Soon</span>;
    }
    
    return <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">On Track</span>;
  };

  return (
    <div className="space-y-4">
      {goals.map((goal, index) => (
        <div key={index} className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between mb-3">
            <div className="flex-1">
              <h4 className="font-medium text-gray-900">{goal.name}</h4>
              <p className="text-sm text-gray-600">
                Target: {formatCurrency(goal.targetAmount)} • Due: {new Date(goal.paymentDate).toLocaleDateString()}
              </p>
            </div>
            {getStatusBadge(goal.progressPercentage, goal.paymentDate)}
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Progress</span>
              <span className="font-medium">{goal.progressPercentage.toFixed(1)}%</span>
            </div>
            
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div 
                className={`h-3 rounded-full transition-all duration-300 ${getProgressColor(goal.progressPercentage)}`}
                style={{ width: `${Math.min(goal.progressPercentage, 100)}%` }}
              />
            </div>

            <div className="flex justify-between text-sm text-gray-600">
              <span>Saved: {formatCurrency(goal.savedAmount)}</span>
              <span>Remaining: {formatCurrency(Math.max(0, goal.targetAmount - goal.savedAmount))}</span>
            </div>

            <div className="pt-2 border-t border-gray-100">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Monthly Contribution:</span>
                <span className="font-medium text-primary-600">
                  {formatCurrency(goal.monthlyContribution)}
                </span>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default GoalsProgress;