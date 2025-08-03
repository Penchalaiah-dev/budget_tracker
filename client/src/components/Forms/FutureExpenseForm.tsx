import React, { useState, useEffect } from 'react';
import { CreateFutureExpenseData, FutureExpense } from '../../types';
import LoadingSpinner from '../Common/LoadingSpinner';

interface FutureExpenseFormProps {
  futureExpense?: FutureExpense | null;
  onSubmit: (data: CreateFutureExpenseData) => void;
  onCancel: () => void;
  loading?: boolean;
}

const FutureExpenseForm: React.FC<FutureExpenseFormProps> = ({
  futureExpense,
  onSubmit,
  onCancel,
  loading = false
}) => {
  const [formData, setFormData] = useState<CreateFutureExpenseData>({
    name: '',
    totalAmount: 0,
    startDate: new Date().toISOString().split('T')[0],
    paymentDate: '',
    monthlyContribution: 0
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [calculatedMonthly, setCalculatedMonthly] = useState<number>(0);

  useEffect(() => {
    if (futureExpense) {
      setFormData({
        name: futureExpense.name,
        totalAmount: futureExpense.totalAmount,
        startDate: futureExpense.startDate ? futureExpense.startDate.split('T')[0] : new Date().toISOString().split('T')[0],
        paymentDate: futureExpense.paymentDate ? futureExpense.paymentDate.split('T')[0] : '',
        monthlyContribution: futureExpense.monthlyContribution
      });
    }
  }, [futureExpense]);

  // Calculate monthly contribution when dates or amount change
  useEffect(() => {
    if (formData.startDate && formData.paymentDate && formData.totalAmount > 0) {
      const startDate = new Date(formData.startDate);
      const paymentDate = new Date(formData.paymentDate);
      
      if (paymentDate > startDate) {
        const monthsDiff = Math.ceil(
          (paymentDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24 * 30)
        );
        
        if (monthsDiff > 0) {
          const calculated = Math.ceil(formData.totalAmount / monthsDiff);
          setCalculatedMonthly(calculated);
          
          // Auto-set if not manually edited
          if (formData.monthlyContribution === 0) {
            setFormData(prev => ({ ...prev, monthlyContribution: calculated }));
          }
        }
      }
    }
  }, [formData.startDate, formData.paymentDate, formData.totalAmount, formData.monthlyContribution]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'totalAmount' || name === 'monthlyContribution' ? Number(value) : value
    }));

    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Goal name is required';
    }

    if (formData.totalAmount <= 0) {
      newErrors.totalAmount = 'Total amount must be greater than 0';
    }

    if (!formData.startDate) {
      newErrors.startDate = 'Start date is required';
    }

    if (!formData.paymentDate) {
      newErrors.paymentDate = 'Target date is required';
    }

    if (formData.startDate && formData.paymentDate) {
      const startDate = new Date(formData.startDate);
      const paymentDate = new Date(formData.paymentDate);
      
      if (paymentDate <= startDate) {
        newErrors.paymentDate = 'Target date must be after start date';
      }
    }

    if (formData.monthlyContribution <= 0) {
      newErrors.monthlyContribution = 'Monthly contribution must be greater than 0';
    }

    // Check if monthly contribution is sufficient
    if (formData.startDate && formData.paymentDate && formData.totalAmount > 0 && formData.monthlyContribution > 0) {
      const startDate = new Date(formData.startDate);
      const paymentDate = new Date(formData.paymentDate);
      const monthsDiff = Math.ceil((paymentDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24 * 30));
      const totalSavings = formData.monthlyContribution * monthsDiff;
      
      if (totalSavings < formData.totalAmount) {
        newErrors.monthlyContribution = `Monthly contribution too low. Need at least ₹${Math.ceil(formData.totalAmount / monthsDiff)} per month`;
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (validateForm()) {
      onSubmit(formData);
    }
  };

  const getMonthsDifference = () => {
    if (formData.startDate && formData.paymentDate) {
      const startDate = new Date(formData.startDate);
      const paymentDate = new Date(formData.paymentDate);
      const monthsDiff = Math.ceil((paymentDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24 * 30));
      return monthsDiff > 0 ? monthsDiff : 0;
    }
    return 0;
  };

  const getTotalSavings = () => {
    const months = getMonthsDifference();
    return months * formData.monthlyContribution;
  };

  const getProgressPreview = () => {
    const totalSavings = getTotalSavings();
    const progress = formData.totalAmount > 0 ? (totalSavings / formData.totalAmount) * 100 : 0;
    return Math.min(progress, 100);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Goal Name */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Goal Name
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            className={`input-field ${errors.name ? 'border-red-300' : ''}`}
            placeholder="e.g., New Car, Vacation, Emergency Fund"
            required
          />
          {errors.name && (
            <p className="mt-1 text-sm text-red-600">{errors.name}</p>
          )}
        </div>

        {/* Total Amount */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Total Amount (₹)
          </label>
          <input
            type="number"
            name="totalAmount"
            value={formData.totalAmount || ''}
            onChange={handleChange}
            min="0"
            step="1"
            className={`input-field ${errors.totalAmount ? 'border-red-300' : ''}`}
            placeholder="0"
            required
          />
          {errors.totalAmount && (
            <p className="mt-1 text-sm text-red-600">{errors.totalAmount}</p>
          )}
        </div>

        {/* Monthly Contribution */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Monthly Contribution (₹)
          </label>
          <input
            type="number"
            name="monthlyContribution"
            value={formData.monthlyContribution || ''}
            onChange={handleChange}
            min="0"
            step="1"
            className={`input-field ${errors.monthlyContribution ? 'border-red-300' : ''}`}
            placeholder="0"
            required
          />
          {calculatedMonthly > 0 && formData.monthlyContribution !== calculatedMonthly && (
            <p className="mt-1 text-sm text-blue-600">
              Suggested: ₹{calculatedMonthly.toLocaleString('en-IN')} per month
            </p>
          )}
          {errors.monthlyContribution && (
            <p className="mt-1 text-sm text-red-600">{errors.monthlyContribution}</p>
          )}
        </div>

        {/* Start Date */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Start Date
          </label>
          <input
            type="date"
            name="startDate"
            value={formData.startDate}
            onChange={handleChange}
            className={`input-field ${errors.startDate ? 'border-red-300' : ''}`}
            required
          />
          {errors.startDate && (
            <p className="mt-1 text-sm text-red-600">{errors.startDate}</p>
          )}
        </div>

        {/* Target Date */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Target Date
          </label>
          <input
            type="date"
            name="paymentDate"
            value={formData.paymentDate}
            onChange={handleChange}
            className={`input-field ${errors.paymentDate ? 'border-red-300' : ''}`}
            required
          />
          {errors.paymentDate && (
            <p className="mt-1 text-sm text-red-600">{errors.paymentDate}</p>
          )}
        </div>
      </div>

      {/* Goal Summary */}
      {formData.totalAmount > 0 && formData.monthlyContribution > 0 && getMonthsDifference() > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="text-sm font-medium text-blue-800 mb-3">Goal Summary</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div>
              <span className="text-blue-600 font-medium">Duration:</span>
              <p className="text-blue-800">{getMonthsDifference()} months</p>
            </div>
            <div>
              <span className="text-blue-600 font-medium">Total Savings:</span>
              <p className="text-blue-800">₹{getTotalSavings().toLocaleString('en-IN')}</p>
            </div>
            <div>
              <span className="text-blue-600 font-medium">Progress:</span>
              <p className="text-blue-800">{getProgressPreview().toFixed(1)}%</p>
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="mt-3">
            <div className="w-full bg-blue-200 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${getProgressPreview()}%` }}
              ></div>
            </div>
          </div>

          {getTotalSavings() > formData.totalAmount && (
            <p className="mt-2 text-sm text-green-700">
              ✓ You'll save ₹{(getTotalSavings() - formData.totalAmount).toLocaleString('en-IN')} extra!
            </p>
          )}
          {getTotalSavings() < formData.totalAmount && (
            <p className="mt-2 text-sm text-red-700">
              ⚠ You'll be short by ₹{(formData.totalAmount - getTotalSavings()).toLocaleString('en-IN')}
            </p>
          )}
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
        <button
          type="button"
          onClick={onCancel}
          className="btn-secondary"
          disabled={loading}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="btn-primary"
          disabled={loading}
        >
          {loading ? (
            <LoadingSpinner size="small" />
          ) : (
            futureExpense ? 'Update Goal' : 'Create Goal'
          )}
        </button>
      </div>
    </form>
  );
};

export default FutureExpenseForm;