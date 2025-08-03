import React, { useState, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../../hooks';
import { fetchCategories } from '../../store/slices/categorySlice';
import { CreateRecurringTransactionData, CreateTransactionData } from '../../types';
import { createRecurringTransaction } from '../../store/slices/recurringTransactionSlice';
import { createTransaction } from '../../store/slices/transactionSlice';
import LoadingSpinner from '../Common/LoadingSpinner';

interface QuickAddRecurringTransactionProps {
  onSubmit: () => void;
  onCancel: () => void;
  loading?: boolean;
}

const QuickAddRecurringTransaction: React.FC<QuickAddRecurringTransactionProps> = ({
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
    dayOfMonth: new Date().getDate(),
    paymentType: 'manual',
    description: '',
    isActive: true
  });

  const [addToMonth, setAddToMonth] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    dispatch(fetchCategories(undefined));
  }, [dispatch]);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      // Create the recurring transaction
      await dispatch(createRecurringTransaction(formData)).unwrap();

      // If user wants to add to current month and today's date has passed the recurring date, add the transaction
      if (addToMonth) {
        const today = new Date();
        const currentDay = today.getDate();
        
        // Only add if the recurring day has already passed this month or is today
        if (currentDay >= formData.dayOfMonth) {
          const transactionData: CreateTransactionData = {
            type: formData.type,
            categoryId: formData.categoryId,
            name: formData.name,
            amount: formData.amount,
            date: new Date().toISOString().split('T')[0],
            description: formData.description ? 
              `${formData.description} (Recurring transaction)` : 
              'Recurring transaction'
          };

          await dispatch(createTransaction(transactionData)).unwrap();
        }
      }

      onSubmit();
    } catch (error) {
      // Error handling is done by the slices
    }
  };

  const filteredCategories = categories.filter(cat => cat.type === formData.type);

  const shouldAddToMonth = () => {
    const today = new Date();
    const currentDay = today.getDate();
    return currentDay >= formData.dayOfMonth;
  };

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

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
                {day}{day === 1 ? 'st' : day === 2 ? 'nd' : day === 3 ? 'rd' : 'th'}
              </option>
            ))}
          </select>
          {errors.dayOfMonth && (
            <p className="mt-1 text-sm text-red-600">{errors.dayOfMonth}</p>
          )}
        </div>

        {/* Payment Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Payment Type
          </label>
          <select
            name="paymentType"
            value={formData.paymentType}
            onChange={handleChange}
            className="input-field"
            required
          >
            <option value="manual">Manual Payment</option>
            <option value="scheduled">Scheduled Payment</option>
          </select>
          <p className="mt-1 text-xs text-gray-500">
            {formData.paymentType === 'scheduled' ? 
              'Automatically deducted (e.g., auto-pay, salary)' : 
              'You initiate the payment manually'
            }
          </p>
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
          rows={2}
          className="input-field"
          placeholder="Additional details..."
        />
      </div>

      {/* Add to Current Month Option */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start">
          <input
            type="checkbox"
            id="addToMonth"
            checked={addToMonth}
            onChange={(e) => setAddToMonth(e.target.checked)}
            className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded mt-0.5"
          />
          <div className="ml-2">
            <label htmlFor="addToMonth" className="text-sm text-blue-800 font-medium">
              {shouldAddToMonth() ? 
                `Add to this month (${formData.dayOfMonth}${formData.dayOfMonth === 1 ? 'st' : formData.dayOfMonth === 2 ? 'nd' : formData.dayOfMonth === 3 ? 'rd' : 'th'} has passed)` :
                `Add to this month when ${formData.dayOfMonth}${formData.dayOfMonth === 1 ? 'st' : formData.dayOfMonth === 2 ? 'nd' : formData.dayOfMonth === 3 ? 'rd' : 'th'} arrives`
              }
            </label>
            <p className="text-xs text-blue-600 mt-1">
              {shouldAddToMonth() ? 
                `This will create the recurring transaction and add ₹${formData.amount.toLocaleString('en-IN')} to this month's tracker` :
                `Next occurrence: ${getNextOccurrence().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}`
              }
            </p>
          </div>
        </div>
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
            'Create Recurring Transaction'
          )}
        </button>
      </div>
    </form>
  );
};

export default QuickAddRecurringTransaction;