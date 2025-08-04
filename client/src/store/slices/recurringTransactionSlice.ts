import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/api';
import { RecurringTransaction, CreateRecurringTransactionData, TransactionFilters } from '../../types';
import toast from 'react-hot-toast';

interface RecurringTransactionState {
  items: RecurringTransaction[];
  loading: boolean;
  error: string | null;
}

const initialState: RecurringTransactionState = {
  items: [],
  loading: false,
  error: null,
};

// Async thunks
export const fetchRecurringTransactions = createAsyncThunk(
  'recurringTransactions/fetchRecurringTransactions',
  async (filters: TransactionFilters | undefined, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams();
      if (filters?.year) params.append('year', filters.year.toString());
      if (filters?.month) params.append('month', filters.month.toString());
      if (filters?.type) params.append('type', filters.type);
      if (filters?.categoryId) params.append('categoryId', filters.categoryId.toString());
      
      const queryString = params.toString();
      const url = queryString ? `/recurring-transactions?${queryString}` : '/recurring-transactions';
      
      const response = await api.get(url);
      return response.data.recurringTransactions;
    } catch (error: any) {
      const message = error.response?.data?.error || 'Failed to fetch recurring transactions';
      return rejectWithValue(message);
    }
  }
);

export const createRecurringTransaction = createAsyncThunk(
  'recurringTransactions/createRecurringTransaction',
  async (transactionData: CreateRecurringTransactionData, { rejectWithValue }) => {
    try {
      const response = await api.post('/recurring-transactions', transactionData);
      toast.success('Recurring transaction created successfully!');
      return response.data.recurringTransaction;
    } catch (error: any) {
      const message = error.response?.data?.error || 'Failed to create recurring transaction';
      return rejectWithValue(message);
    }
  }
);

export const updateRecurringTransaction = createAsyncThunk(
  'recurringTransactions/updateRecurringTransaction',
  async ({ id, data }: { id: number; data: CreateRecurringTransactionData }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/recurring-transactions/${id}`, data);
      toast.success('Recurring transaction updated successfully!');
      return response.data.recurringTransaction;
    } catch (error: any) {
      const message = error.response?.data?.error || 'Failed to update recurring transaction';
      return rejectWithValue(message);
    }
  }
);

export const deleteRecurringTransaction = createAsyncThunk(
  'recurringTransactions/deleteRecurringTransaction',
  async (id: number, { rejectWithValue }) => {
    try {
      await api.delete(`/recurring-transactions/${id}`);
      toast.success('Recurring transaction deleted successfully!');
      return id;
    } catch (error: any) {
      const message = error.response?.data?.error || 'Failed to delete recurring transaction';
      return rejectWithValue(message);
    }
  }
);

export const toggleRecurringTransaction = createAsyncThunk(
  'recurringTransactions/toggleRecurringTransaction',
  async (id: number, { rejectWithValue }) => {
    try {
      const response = await api.patch(`/recurring-transactions/${id}/toggle`);
      toast.success('Recurring transaction status toggled!');
      return response.data.recurringTransaction;
    } catch (error: any) {
      const message = error.response?.data?.error || 'Failed to toggle recurring transaction';
      return rejectWithValue(message);
    }
  }
);

export const fetchRecurringTransactionsWithLinked = createAsyncThunk(
  'recurringTransactions/fetchRecurringTransactionsWithLinked',
  async (filters: TransactionFilters, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams();
      if (filters.year) params.append('year', filters.year.toString());
      if (filters.month) params.append('month', filters.month.toString());
      if (filters.type) params.append('type', filters.type);
      if (filters.categoryId) params.append('categoryId', filters.categoryId.toString());
      
      const queryString = params.toString();
      const url = `/recurring-transactions/getLinkedTransactions?${queryString}`;
      
      const response = await api.get(url);
      return response.data.recurringTransactions;
    } catch (error: any) {
      const message = error.response?.data?.error || 'Failed to fetch recurring transactions with linked transactions';
      return rejectWithValue(message);
    }
  }
);

const recurringTransactionSlice = createSlice({
  name: 'recurringTransactions',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch recurring transactions
      .addCase(fetchRecurringTransactions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRecurringTransactions.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
        state.error = null;
      })
      .addCase(fetchRecurringTransactions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // Create recurring transaction
      .addCase(createRecurringTransaction.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createRecurringTransaction.fulfilled, (state, action) => {
        state.loading = false;
        state.items.push(action.payload);
        state.error = null;
      })
      .addCase(createRecurringTransaction.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // Update recurring transaction
      .addCase(updateRecurringTransaction.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateRecurringTransaction.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.items.findIndex(item => item.id === action.payload.id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
        state.error = null;
      })
      .addCase(updateRecurringTransaction.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // Delete recurring transaction
      .addCase(deleteRecurringTransaction.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteRecurringTransaction.fulfilled, (state, action) => {
        state.loading = false;
        state.items = state.items.filter(item => item.id !== action.payload);
        state.error = null;
      })
      .addCase(deleteRecurringTransaction.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // Toggle recurring transaction
      .addCase(toggleRecurringTransaction.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(toggleRecurringTransaction.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.items.findIndex(item => item.id === action.payload.id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
        state.error = null;
      })
      .addCase(toggleRecurringTransaction.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // Fetch recurring transactions with linked transactions
      .addCase(fetchRecurringTransactionsWithLinked.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRecurringTransactionsWithLinked.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
        state.error = null;
      })
      .addCase(fetchRecurringTransactionsWithLinked.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError } = recurringTransactionSlice.actions;
export default recurringTransactionSlice.reducer;