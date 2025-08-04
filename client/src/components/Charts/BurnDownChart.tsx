import React from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  ChartOptions
} from 'chart.js';
import { BurnDownData } from '../../types';
import { formatCurrency } from '../../utils/helpers';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface BurnDownChartProps {
  data: BurnDownData[];
  totalIncome: number;
  title?: string;
}

const BurnDownChart: React.FC<BurnDownChartProps> = ({ 
  data, 
  totalIncome,
  title = "Budget Burn-Down" 
}) => {
  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 bg-gray-50 rounded-lg">
        <p className="text-gray-500">No burn-down data available</p>
      </div>
    );
  }

  // Sort data by date and format labels
  const sortedData = [...data].sort((a, b) => a.date.localeCompare(b.date));
  
  const labels = sortedData.map(item => {
    const dateStr = item.date;
    const month = dateStr.substring(4, 6);
    const day = dateStr.substring(6, 8);
    return `${month}/${day}`;
  });

  // Create ideal burn-down line (linear spending)
  const daysInMonth = sortedData.length;
  const dailyBudget = totalIncome / Math.max(daysInMonth, 1);
  const idealBurnDown = sortedData.map((_, index) => {
    return Math.max(0, totalIncome - (dailyBudget * (index + 1)));
  });

  const chartData = {
    labels,
    datasets: [
      {
        label: 'Ideal Budget',
        data: idealBurnDown,
        borderColor: '#94a3b8',
        backgroundColor: 'rgba(148, 163, 184, 0.1)',
        borderWidth: 2,
        borderDash: [5, 5],
        fill: false,
        tension: 0,
        pointRadius: 0,
        pointHoverRadius: 4,
      },
      {
        label: 'Remaining Budget',
        data: sortedData.map(item => item.remainingBudget),
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.2)',
        borderWidth: 3,
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#3b82f6',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
      },
    ],
  };

  const options: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index' as const,
      intersect: false,
    },
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          usePointStyle: true,
          padding: 20,
        },
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            return `${context.dataset.label}: ${formatCurrency(context.parsed.y)}`;
          },
          afterBody: function(tooltipItems) {
            const dataIndex = tooltipItems[0].dataIndex;
            const spentAmount = sortedData[dataIndex].spentAmount;
            return [`Spent: ${formatCurrency(spentAmount)}`];
          },
        },
      },
    },
    scales: {
      x: {
        display: true,
        title: {
          display: true,
          text: 'Date',
        },
        grid: {
          display: false,
        },
      },
      y: {
        display: true,
        title: {
          display: true,
          text: 'Budget Remaining',
        },
        beginAtZero: true,
        max: totalIncome * 1.1, // Add some padding at the top
        ticks: {
          callback: function(value) {
            return formatCurrency(Number(value));
          },
        },
      },
    },
  };

  return (
    <div className="h-80">
      <Line data={chartData} options={options} />
    </div>
  );
};

export default BurnDownChart;