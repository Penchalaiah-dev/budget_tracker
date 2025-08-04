import React from 'react';
import { Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  ChartOptions
} from 'chart.js';
import { CategoryBreakdown } from '../../types';
import { formatCurrency } from '../../utils/helpers';

ChartJS.register(ArcElement, Tooltip, Legend);

interface CategoryBreakdownChartProps {
  data: CategoryBreakdown[];
  title?: string;
}

const CategoryBreakdownChart: React.FC<CategoryBreakdownChartProps> = ({ 
  data, 
  title = "Expense Breakdown" 
}) => {
  // Filter for expenses only and prepare chart data
  const expenseData = data.filter(item => item.type === 'expense');
  
  if (expenseData.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 bg-gray-50 rounded-lg">
        <p className="text-gray-500">No expense data available</p>
      </div>
    );
  }

  const chartData = {
    labels: expenseData.map(item => item.category_name || 'Unknown'),
    datasets: [
      {
        data: expenseData.map(item => item.total),
        backgroundColor: expenseData.map((item, index) => {
          if (item.category_color) {
            return item.category_color;
          }
          // Fallback colors
          const colors = [
            '#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', 
            '#8b5cf6', '#ec4899', '#14b8a6', '#f59e0b', '#10b981'
          ];
          return colors[index % colors.length];
        }),
        borderColor: '#ffffff',
        borderWidth: 2,
        hoverBorderWidth: 3,
      },
    ],
  };

  const options: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          padding: 20,
          usePointStyle: true,
          font: {
            size: 12,
          },
        },
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            const label = context.label || '';
            const value = context.parsed;
            const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0) as number;
            const percentage = ((value / total) * 100).toFixed(1);
            return `${label}: ${formatCurrency(value)} (${percentage}%)`;
          },
        },
      },
    },
    cutout: '60%',
  };

  return (
    <div className="h-80">
      <Doughnut data={chartData} options={options} />
    </div>
  );
};

export default CategoryBreakdownChart;