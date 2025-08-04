import React, { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../hooks';
import { 
  fetchDashboardSummary, 
  fetchBurnDownData, 
  fetchMonthlyComparison, 
  fetchGoalsProgress 
} from '../store/slices/dashboardSlice';
import { getCurrentFinancialYear, formatCurrency } from '../utils/helpers';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import CategoryBreakdownChart from '../components/Charts/CategoryBreakdownChart';
import MonthlyTrendChart from '../components/Charts/MonthlyTrendChart';
import BurnDownChart from '../components/Charts/BurnDownChart';
import MonthlyComparisonChart from '../components/Charts/MonthlyComparisonChart';
import GoalsProgress from '../components/Dashboard/GoalsProgress';
import KeyInsights from '../components/Dashboard/KeyInsights';

const DashboardPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { 
    summary, 
    categoryBreakdown, 
    dailyTrend, 
    burnDownData, 
    monthlyComparison, 
    goalsProgress, 
    loading, 
    error 
  } = useAppSelector((state) => state.dashboard);
  
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const currentDate = new Date();
    return currentDate.getMonth() + 1;
  });
  
  const [selectedYear, setSelectedYear] = useState(() => {
    const currentDate = new Date();
    return currentDate.getFullYear();
  });

  useEffect(() => {
    dispatch(fetchDashboardSummary({ year: selectedYear, month: selectedMonth }));
    dispatch(fetchBurnDownData({ year: selectedYear, month: selectedMonth }));
  }, [dispatch, selectedYear, selectedMonth]);

  useEffect(() => {
    dispatch(fetchMonthlyComparison(selectedYear));
    dispatch(fetchGoalsProgress());
  }, [dispatch, selectedYear]);

  const financialYear = getCurrentFinancialYear();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b border-gray-200 pb-4">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500">
          Financial Year: {financialYear.year} • Current Month: {new Date(selectedYear, selectedMonth - 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
        </p>
      </div>

      {/* Month/Year Selector */}
      <div className="flex gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Month
          </label>
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
            className="input-field w-32"
          >
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i + 1} value={i + 1}>
                {new Date(2024, i).toLocaleDateString('en-US', { month: 'long' })}
              </option>
            ))}
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Year
          </label>
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
            className="input-field w-24"
          >
            {Array.from({ length: 5 }, (_, i) => {
              const year = new Date().getFullYear() - 2 + i;
              return (
                <option key={year} value={year}>
                  {year}
                </option>
              );
            })}
          </select>
        </div>
      </div>

      {error && (
        <div className="rounded-md bg-red-50 p-4">
          <div className="text-sm text-red-700">{error}</div>
        </div>
      )}

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="card">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-success-100 rounded-full flex items-center justify-center">
                  <span className="text-success-600 text-lg">↗️</span>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Total Income</p>
                <p className="text-2xl font-semibold text-success-600">
                  {formatCurrency(summary.totalIncome)}
                </p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-danger-100 rounded-full flex items-center justify-center">
                  <span className="text-danger-600 text-lg">↘️</span>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Total Expenses</p>
                <p className="text-2xl font-semibold text-danger-600">
                  {formatCurrency(summary.totalExpenses)}
                </p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                  <span className="text-primary-600 text-lg">📈</span>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Investments</p>
                <p className="text-2xl font-semibold text-primary-600">
                  {formatCurrency(summary.totalInvestments)}
                </p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                  <span className="text-gray-600 text-lg">💰</span>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Savings</p>
                <p className={`text-2xl font-semibold ${
                  summary.savings >= 0 ? 'text-success-600' : 'text-danger-600'
                }`}>
                  {formatCurrency(summary.savings)}
                </p>
                <p className="text-xs text-gray-500">
                  Rate: {summary.savingsRate}%
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Key Insights */}
      {summary && categoryBreakdown.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-900">Key Insights</h2>
          <KeyInsights summary={summary} categoryBreakdown={categoryBreakdown} />
        </div>
      )}

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Expense Breakdown</h3>
          <CategoryBreakdownChart data={categoryBreakdown} />
        </div>

        <div className="card">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Daily Trend</h3>
          <MonthlyTrendChart data={dailyTrend} />
        </div>
      </div>

      {/* Budget Burn-Down Chart */}
      <div className="card">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Budget Burn-Down</h3>
        <BurnDownChart 
          data={burnDownData} 
          totalIncome={summary?.totalIncome || 0}
        />
      </div>

      {/* Goals Progress */}
      <div className="card">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Financial Goals Progress</h3>
        <GoalsProgress goals={goalsProgress} loading={loading} />
      </div>

      {/* Monthly Comparison */}
      <div className="card">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Year Overview - {selectedYear}</h3>
        <MonthlyComparisonChart data={monthlyComparison} />
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button 
            onClick={() => window.location.href = '/monthly-tracker'}
            className="btn-primary text-center flex items-center justify-center"
          >
            <span className="mr-2">📊</span>
            Monthly Tracker
          </button>
          <button 
            onClick={() => window.location.href = '/future-expenses'}
            className="btn-secondary text-center flex items-center justify-center"
          >
            <span className="mr-2">🎯</span>
            Future Goals
          </button>
          <button 
            onClick={() => window.location.href = '/recurring-transactions'}
            className="btn-secondary text-center flex items-center justify-center"
          >
            <span className="mr-2">🔄</span>
            Recurring
          </button>
          <button 
            onClick={() => window.location.href = '/categories'}
            className="btn-secondary text-center flex items-center justify-center"
          >
            <span className="mr-2">🏷️</span>
            Categories
          </button>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;