import React, { useState, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../../hooks';
import { fetchCategories } from '../../store/slices/categorySlice';
import { CreateRecurringTransactionData, RecurringTransaction } from '../../types';
import LoadingSpinner from '../Common/LoadingSpinner';

interface RecurringTransactionFormProps {
  recurringTransaction?: RecurringTransaction | null;
  onSubmit: (data: CreateRecurringTransactionData) => void;
  onCancel: () => void;
  loading?: boolean;
}

const RecurringTransactionForm: React.FC<RecurringTransactionFormProps> = ({
  recurringTransaction,
  onSubmit,
  onCancel,
  loading = false
}) => {
  const dispatch = useAppDispatch();
  const { items: categories, loading: categoriesLoading } = useAppSelector((state) => state.categories);

  const [formData, setFormData] = useState<CreateRecurringTransactionData>({
    type: 'expense',
    categoryId: 0,
    name: '',
    amount: 0,
    dayOfMonth: 1,
    description: '',
    isActive: true
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    dispatch(fetchCategories(undefined));
  }, [dispatch]);

  useEffect(() => {
    if (recurringTransaction) {
      setFormData({
        type: recurringTransaction.type,
        categoryId: recurringTransaction.categoryId,
        name: recurringTransaction.name,
        amount: recurringTransaction.amount,
        dayOfMonth: recurringTransaction.dayOfMonth,
        description: recurringTransaction.description || '',
        isActive: recurringTransaction.isActive
      });
    }
  }, [recurringTransaction]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    
    let newValue: any = value;
    if (type === 'checkbox') {
      newValue = (e.target as HTMLInputElement).checked;
    } else if (name === 'amount' || name === 'categoryId' || name === 'dayOfMonth') {
      newValue = Number(value);
    }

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
      newErrors.name = 'Transaction name is required';
    }

    if (formData.amount <= 0) {
      newErrors.amount = 'Amount must be greater than 0';
    }

    if (!formData.categoryId) {
      newErrors.categoryId = 'Please select a category';
    }

    if (formData.dayOfMonth < 1 || formData.dayOfMonth > 31) {
      newErrors.dayOfMonth = 'Day of month must be between 1 and 31';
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

  const filteredCategories = categories.filter(cat => cat.type === formData.type);

  const getNextOccurrence = () => {
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();
    const currentDay = today.getDate();
    
    let nextMonth = currentMonth;
    let nextYear = currentYear;
    
    // If the day has already passed this month, move to next month
    if (currentDay >= formData.dayOfMonth) {
      nextMonth++;
      if (nextMonth > 11) {
        nextMonth = 0;
        nextYear++;
      }
    }
    
    // Handle end-of-month cases (e.g., day 31 in February)
    const daysInMonth = new Date(nextYear, nextMonth + 1, 0).getDate();
    const actualDay = Math.min(formData.dayOfMonth, daysInMonth);
    
    return new Date(nextYear, nextMonth, actualDay);
  };

  const formatNextOccurrence = () => {
    if (formData.dayOfMonth >= 1 && formData.dayOfMonth <= 31) {
      const nextDate = getNextOccurrence();
      return nextDate.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'long',
        year: 'numeric'
      });
    }
    return 'Invalid day';
  };

  if (categoriesLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <LoadingSpinner size="medium" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Transaction Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Transaction Type
          </label>
          <select
            name="type"
            value={formData.type}
            onChange={handleChange}
            className="input-field"
            required
          >
            <option value="expense">Expense</option>
            <option value="income">Income</option>
            <option value="investment">Investment</option>
          </select>
        </div>

        {/* Amount */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Amount (₹)
          </label>
          <input
            type="number"
            name="amount"
            value={formData.amount || ''}
            onChange={handleChange}
            min="0"
            step="0.01"
            className={`input-field ${errors.amount ? 'border-red-300' : ''}`}
            placeholder="0.00"
            required
          />
          {errors.amount && (
            <p className="mt-1 text-sm text-red-600">{errors.amount}</p>
          )}
        </div>

        {/* Transaction Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Transaction Name
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            className={`input-field ${errors.name ? 'border-red-300' : ''}`}
            placeholder="e.g., Salary, Rent, Netflix Subscription"
            required
          />
          {errors.name && (
            <p className="mt-1 text-sm text-red-600">{errors.name}</p>
          )}
        </div>

        {/* Category */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Category
          </label>
          <select
            name="categoryId"
            value={formData.categoryId}
            onChange={handleChange}
            className={`input-field ${errors.categoryId ? 'border-red-300' : ''}`}
            required
          >
            <option value="">Select a category</option>
            {filteredCategories.map(category => (
              <option key={category.id} value={category.id}>
                {category.icon} {category.name}
              </option>
            ))}
          </select>
          {errors.categoryId && (
            <p className="mt-1 text-sm text-red-600">{errors.categoryId}</p>
          )}
        </div>

        {/* Day of Month */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Day of Month
          </label>
          <select
            name="dayOfMonth"
            value={formData.dayOfMonth}
            onChange={handleChange}
            className={`input-field ${errors.dayOfMonth ? 'border-red-300' : ''}`}
            required
          >
            {Array.from({ length: 31 }, (_, i) => i + 1).map(day => (
              <option key={day} value={day}>
                {day}{day === 1 ? 'st' : day === 2 ? 'nd' : day === 3 ? 'rd' : 'th'} of each month
              </option>
            ))}
          </select>
          {errors.dayOfMonth && (
            <p className="mt-1 text-sm text-red-600">{errors.dayOfMonth}</p>
          )}
        </div>

        {/* Active Status */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Status
          </label>
          <div className="flex items-center">
            <input
              type="checkbox"
              name="isActive"
              checked={formData.isActive}
              onChange={handleChange}
              className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
            />
            <label className="ml-2 text-sm text-gray-700">
              Active (will be processed automatically)
            </label>
          </div>
        </div>
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Description (Optional)
        </label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          rows={3}
          className="input-field"
          placeholder="Enter additional details about this recurring transaction..."
        />
      </div>

      {/* Next Occurrence Preview */}
      {formData.dayOfMonth >= 1 && formData.dayOfMonth <= 31 && formData.isActive && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="text-sm font-medium text-blue-800 mb-2">Scheduling Information</h4>
          <div className="text-sm text-blue-700">
            <p className="mb-1">
              <span className="font-medium">Next occurrence:</span> {formatNextOccurrence()}
            </p>
            <p className="mb-1">
              <span className="font-medium">Frequency:</span> Monthly on the {formData.dayOfMonth}
              {formData.dayOfMonth === 1 ? 'st' : formData.dayOfMonth === 2 ? 'nd' : formData.dayOfMonth === 3 ? 'rd' : 'th'}
            </p>
            <p>
              <span className="font-medium">Amount:</span> {formData.type === 'income' ? '+' : '-'}₹{formData.amount.toLocaleString('en-IN')} per month
            </p>
          </div>
          
          {formData.dayOfMonth > 28 && (
            <div className="mt-3 p-2 bg-yellow-50 border border-yellow-200 rounded">
              <p className="text-xs text-yellow-700">
                <strong>Note:</strong> For months with fewer than {formData.dayOfMonth} days, 
                the transaction will occur on the last day of that month.
              </p>
            </div>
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
            recurringTransaction ? 'Update Recurring Transaction' : 'Create Recurring Transaction'
          )}
        </button>
      </div>
    </form>
  );
};

export default RecurringTransactionForm;