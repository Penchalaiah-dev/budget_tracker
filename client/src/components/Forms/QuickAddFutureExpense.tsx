import React, { useState, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../../hooks';
import { fetchCategories } from '../../store/slices/categorySlice';
import { CreateFutureExpenseData, CreateTransactionData } from '../../types';
import { createFutureExpense } from '../../store/slices/futureExpenseSlice';
import { createTransaction } from '../../store/slices/transactionSlice';
import LoadingSpinner from '../Common/LoadingSpinner';

interface QuickAddFutureExpenseProps {
  onSubmit: () => void;
  onCancel: () => void;
  loading?: boolean;
}

const QuickAddFutureExpense: React.FC<QuickAddFutureExpenseProps> = ({
  onSubmit,
  onCancel,
  loading = false
}) => {
  const dispatch = useAppDispatch();
  const { items: categories, loading: categoriesLoading } = useAppSelector((state) => state.categories);

  const [formData, setFormData] = useState<CreateFutureExpenseData>({
    name: '',
    totalAmount: 0,
    startDate: new Date().toISOString().split('T')[0],
    paymentDate: '',
    monthlyContribution: 0,
    contributedAmount: 0
  });

  const [addToMonth, setAddToMonth] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    dispatch(fetchCategories('investment'));
  }, [dispatch]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type } = e.target;
    const newValue = type === 'checkbox' ? (e.target as HTMLInputElement).checked : 
                     name === 'totalAmount' || name === 'monthlyContribution' || name === 'contributedAmount' ? Number(value) : value;

    setFormData(prev => ({
      ...prev,
      [name]: newValue
    }));

    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Savings goal name is required';
    }

    if (formData.totalAmount <= 0) {
      newErrors.totalAmount = 'Target amount must be greater than 0';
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

    if ((formData.contributedAmount || 0) < 0) {
      newErrors.contributedAmount = 'Contributed amount cannot be negative';
    }

    if ((formData.contributedAmount || 0) > formData.totalAmount) {
      newErrors.contributedAmount = 'Contributed amount cannot exceed target amount';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      // Create the future expense
      await dispatch(createFutureExpense(formData)).unwrap();

      // If user wants to add to current month, create a transaction
      if (addToMonth) {
        const investmentCategory = categories.find(cat => 
          cat.type === 'investment' && 
          (cat.name.toLowerCase().includes('savings') || cat.name.toLowerCase().includes('goal'))
        );

        const transactionData: CreateTransactionData = {
          type: 'investment',
          categoryId: investmentCategory?.id || categories.find(cat => cat.type === 'investment')?.id || 0,
          name: `${formData.name} - Monthly Contribution`,
          amount: formData.monthlyContribution,
          date: new Date().toISOString().split('T')[0],
          description: `Monthly contribution towards ${formData.name} savings goal`
        };

        if (transactionData.categoryId > 0) {
          await dispatch(createTransaction(transactionData)).unwrap();
        }
      }

      onSubmit();
    } catch (error) {
      // Error handling is done by the slices
    }
  };

  // Calculate suggested monthly contribution
  const getSuggestedContribution = () => {
    if (formData.startDate && formData.paymentDate && formData.totalAmount > 0) {
      const startDate = new Date(formData.startDate);
      const paymentDate = new Date(formData.paymentDate);
      const monthsDiff = Math.ceil((paymentDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24 * 30));
      
      if (monthsDiff > 0) {
        return Math.ceil(formData.totalAmount / monthsDiff);
      }
    }
    return 0;
  };

  const suggestedAmount = getSuggestedContribution();

  if (categoriesLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <LoadingSpinner size="medium" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Goal Name */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Savings Goal Name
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Target Amount */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Target Amount (₹)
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Already Contributed Amount */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Already Contributed (₹)
          </label>
          <input
            type="number"
            name="contributedAmount"
            value={formData.contributedAmount || ''}
            onChange={handleChange}
            min="0"
            step="1"
            className={`input-field ${errors.contributedAmount ? 'border-red-300' : ''}`}
            placeholder="0"
          />
          <p className="mt-1 text-xs text-gray-500">
            Amount you've already saved towards this goal
          </p>
          {errors.contributedAmount && (
            <p className="mt-1 text-sm text-red-600">{errors.contributedAmount}</p>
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
          {suggestedAmount > 0 && formData.monthlyContribution !== suggestedAmount && (
            <p className="mt-1 text-sm text-blue-600">
              Suggested: ₹{suggestedAmount.toLocaleString('en-IN')} per month
            </p>
          )}
          {errors.monthlyContribution && (
            <p className="mt-1 text-sm text-red-600">{errors.monthlyContribution}</p>
          )}
        </div>
      </div>

      {/* Add to Current Month Option */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-center">
          <input
            type="checkbox"
            id="addToMonth"
            checked={addToMonth}
            onChange={(e) => setAddToMonth(e.target.checked)}
            className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
          />
          <label htmlFor="addToMonth" className="ml-2 text-sm text-blue-800">
            Add this month's contribution (₹{formData.monthlyContribution.toLocaleString('en-IN')}) to Monthly Tracker
          </label>
        </div>
        <p className="text-xs text-blue-600 mt-1 ml-6">
          This will create both a savings goal and add the monthly contribution as an investment transaction
        </p>
      </div>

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
            'Create Savings Goal'
          )}
        </button>
      </div>
    </form>
  );
};

export default QuickAddFutureExpense;