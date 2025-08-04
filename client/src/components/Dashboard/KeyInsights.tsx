import React from 'react';
import { CategoryBreakdown, DashboardSummary } from '../../types';
import { formatCurrency } from '../../utils/helpers';

interface KeyInsightsProps {
  summary: DashboardSummary;
  categoryBreakdown: CategoryBreakdown[];
}

const KeyInsights: React.FC<KeyInsightsProps> = ({ summary, categoryBreakdown }) => {
  // Calculate insights
  const topExpenseCategory = categoryBreakdown
    .filter(item => item.type === 'expense')
    .sort((a, b) => b.total - a.total)[0];

  const expenseCategories = categoryBreakdown.filter(item => item.type === 'expense');
  const totalExpenses = expenseCategories.reduce((sum, cat) => sum + cat.total, 0);

  const insights = [
    {
      title: 'Savings Rate',
      value: `${summary.savingsRate}%`,
      description: summary.savings >= 0 ? 'You\'re saving money this month!' : 'Consider reducing expenses',
      color: summary.savings >= 0 ? 'text-green-600' : 'text-red-600',
      bgColor: summary.savings >= 0 ? 'bg-green-50' : 'bg-red-50',
      icon: summary.savings >= 0 ? '📈' : '📉'
    },
    {
      title: 'Top Expense Category',
      value: topExpenseCategory?.category_name || 'N/A',
      description: topExpenseCategory ? 
        `${formatCurrency(topExpenseCategory.total)} (${((topExpenseCategory.total / totalExpenses) * 100).toFixed(1)}%)` : 
        'No expenses recorded',
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
      icon: topExpenseCategory?.category_icon || '💸'
    },
    {
      title: 'Daily Average Spending',
      value: formatCurrency(summary.totalExpenses / 30),
      description: `Based on monthly expenses of ${formatCurrency(summary.totalExpenses)}`,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      icon: '📅'
    },
    {
      title: 'Financial Health',
      value: getHealthScore(summary),
      description: getHealthDescription(summary),
      color: getHealthColor(summary),
      bgColor: getHealthBgColor(summary),
      icon: getHealthIcon(summary)
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {insights.map((insight, index) => (
        <div key={index} className={`p-4 rounded-lg border ${insight.bgColor}`}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-2xl">{insight.icon}</span>
            <div className="text-right">
              <div className={`text-lg font-semibold ${insight.color}`}>
                {insight.value}
              </div>
              <div className="text-xs text-gray-600 font-medium">
                {insight.title}
              </div>
            </div>
          </div>
          <p className="text-sm text-gray-600 mt-2">
            {insight.description}
          </p>
        </div>
      ))}
    </div>
  );
};

function getHealthScore(summary: DashboardSummary): string {
  const savingsRate = parseFloat(summary.savingsRate.toString());
  
  if (savingsRate >= 20) return 'Excellent';
  if (savingsRate >= 10) return 'Good';
  if (savingsRate >= 0) return 'Fair';
  return 'Poor';
}

function getHealthDescription(summary: DashboardSummary): string {
  const savingsRate = parseFloat(summary.savingsRate.toString());
  
  if (savingsRate >= 20) return 'Outstanding financial discipline!';
  if (savingsRate >= 10) return 'You\'re on the right track';
  if (savingsRate >= 0) return 'Room for improvement';
  return 'Consider budgeting strategies';
}

function getHealthColor(summary: DashboardSummary): string {
  const savingsRate = parseFloat(summary.savingsRate.toString());
  
  if (savingsRate >= 20) return 'text-green-600';
  if (savingsRate >= 10) return 'text-blue-600';
  if (savingsRate >= 0) return 'text-yellow-600';
  return 'text-red-600';
}

function getHealthBgColor(summary: DashboardSummary): string {
  const savingsRate = parseFloat(summary.savingsRate.toString());
  
  if (savingsRate >= 20) return 'bg-green-50';
  if (savingsRate >= 10) return 'bg-blue-50';
  if (savingsRate >= 0) return 'bg-yellow-50';
  return 'bg-red-50';
}

function getHealthIcon(summary: DashboardSummary): string {
  const savingsRate = parseFloat(summary.savingsRate.toString());
  
  if (savingsRate >= 20) return '🏆';
  if (savingsRate >= 10) return '✅';
  if (savingsRate >= 0) return '⚠️';
  return '🚨';
}

export default KeyInsights;