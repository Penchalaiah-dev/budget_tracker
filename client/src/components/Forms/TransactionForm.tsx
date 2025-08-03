import React, { useState, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../../hooks';
import { fetchCategories } from '../../store/slices/categorySlice';
import { CreateTransactionData, Transaction } from '../../types';
import LoadingSpinner from '../Common/LoadingSpinner';

interface TransactionFormProps {
  transaction?: Transaction | null;
  onSubmit: (data: CreateTransactionData) => void;
  onCancel: () => void;
  loading?: boolean;
}

const TransactionForm: React.FC<TransactionFormProps> = ({
  transaction,
  onSubmit,
  onCancel,
  loading = false
}) => {
  const dispatch = useAppDispatch();
  const { items: categories, loading: categoriesLoading } = useAppSelector((state) => state.categories);

  const [formData, setFormData] = useState<CreateTransactionData>({
    type: 'expense',
    categoryId: 0,
    name: '',
    amount: 0,
    date: new Date().toISOString().split('T')[0],
    description: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    dispatch(fetchCategories(undefined));
  }, [dispatch]);

  useEffect(() => {
    if (transaction) {
      // Convert dateKey (YYYYMMDD) to date format (YYYY-MM-DD)
      const dateStr = transaction.dateKey;
      let formattedDate = new Date().toISOString().split('T')[0]; // Default to today
      
      if (dateStr && dateStr.length === 8 && /^\d{8}$/.test(dateStr)) {
        const year = dateStr.slice(0, 4);
        const month = dateStr.slice(4, 6);
        const day = dateStr.slice(6, 8);
        
        // Validate the date components
        const yearNum = parseInt(year);
        const monthNum = parseInt(month);
        const dayNum = parseInt(day);
        
        if (yearNum >= 1900 && yearNum <= 2100 && 
            monthNum >= 1 && monthNum <= 12 && 
            dayNum >= 1 && dayNum <= 31) {
          // Create a date object to further validate
          const testDate = new Date(yearNum, monthNum - 1, dayNum);
          if (testDate.getFullYear() === yearNum && 
              testDate.getMonth() === monthNum - 1 && 
              testDate.getDate() === dayNum) {
            formattedDate = `${year}-${month}-${day}`;
          }
        }
      }
      
      setFormData({
        type: transaction.type,
        categoryId: transaction.categoryId,
        name: transaction.name,
        amount: transaction.amount,
        date: formattedDate,
        description: transaction.description || ''
      });
    }
  }, [transaction]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'amount' || name === 'categoryId' ? Number(value) : value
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

    if (!formData.date) {
      newErrors.date = 'Date is required';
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
            placeholder="Enter transaction name"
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

        {/* Date */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Date
          </label>
          <input
            type="date"
            name="date"
            value={formData.date}
            onChange={handleChange}
            className={`input-field ${errors.date ? 'border-red-300' : ''}`}
            required
          />
          {errors.date && (
            <p className="mt-1 text-sm text-red-600">{errors.date}</p>
          )}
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
          placeholder="Enter transaction description..."
        />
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
            transaction ? 'Update Transaction' : 'Add Transaction'
          )}
        </button>
      </div>
    </form>
  );
};

export default TransactionForm;