import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import api from '../../utils/api';
import { Transaction, CreateTransactionData, TransactionFilters, PaginationInfo } from '../../types';
import toast from 'react-hot-toast';

interface TransactionState {
  items: Transaction[];
  loading: boolean;
  error: string | null;
  pagination: PaginationInfo | null;
  filters: TransactionFilters;
}

const initialState: TransactionState = {
  items: [],
  loading: false,
  error: null,
  pagination: null,
  filters: {},
};

// Async thunks
export const fetchTransactions = createAsyncThunk(
  'transactions/fetchTransactions',
  async (params: { page?: number; limit?: number; filters?: TransactionFilters }, { rejectWithValue }) => {
    try {
      const queryParams = new URLSearchParams();
      
      if (params.page) queryParams.append('page', params.page.toString());
      if (params.limit) queryParams.append('limit', params.limit.toString());
      if (params.filters?.year) queryParams.append('year', params.filters.year.toString());
      if (params.filters?.month) queryParams.append('month', params.filters.month.toString());
      if (params.filters?.type) queryParams.append('type', params.filters.type);
      if (params.filters?.categoryId) queryParams.append('categoryId', params.filters.categoryId.toString());
      if (params.filters?.startDate) queryParams.append('startDate', params.filters.startDate);
      if (params.filters?.endDate) queryParams.append('endDate', params.filters.endDate);
      
      const response = await api.get(`/transactions?${queryParams.toString()}`);
      return response.data;
    } catch (error: any) {
      const message = error.response?.data?.error || 'Failed to fetch transactions';
      return rejectWithValue(message);
    }
  }
);

export const fetchMonthlyTransactions = createAsyncThunk(
  'transactions/fetchMonthlyTransactions',
  async ({ year, month }: { year: number; month: number }, { rejectWithValue }) => {
    try {
      const response = await api.get(`/transactions/monthly/${year}/${month}`);
      return response.data.transactions;
    } catch (error: any) {
      const message = error.response?.data?.error || 'Failed to fetch monthly transactions';
      return rejectWithValue(message);
    }
  }
);

export const createTransaction = createAsyncThunk(
  'transactions/createTransaction',
  async (transactionData: CreateTransactionData, { rejectWithValue }) => {
    try {
      const response = await api.post('/transactions', transactionData);
      toast.success('Transaction created successfully!');
      return response.data.transaction;
    } catch (error: any) {
      const message = error.response?.data?.error || 'Failed to create transaction';
      return rejectWithValue(message);
    }
  }
);

export const updateTransaction = createAsyncThunk(
  'transactions/updateTransaction',
  async ({ id, data }: { id: number; data: CreateTransactionData }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/transactions/${id}`, data);
      toast.success('Transaction updated successfully!');
      return response.data.transaction;
    } catch (error: any) {
      const message = error.response?.data?.error || 'Failed to update transaction';
      return rejectWithValue(message);
    }
  }
);

export const deleteTransaction = createAsyncThunk(
  'transactions/deleteTransaction',
  async (id: number, { rejectWithValue }) => {
    try {
      await api.delete(`/transactions/${id}`);
      toast.success('Transaction deleted successfully!');
      return id;
    } catch (error: any) {
      const message = error.response?.data?.error || 'Failed to delete transaction';
      return rejectWithValue(message);
    }
  }
);

const transactionSlice = createSlice({
  name: 'transactions',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setFilters: (state, action: PayloadAction<TransactionFilters>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = {};
    },
    clearTransactions: (state) => {
      state.items = [];
      state.pagination = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch transactions
      .addCase(fetchTransactions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTransactions.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.transactions;
        state.pagination = action.payload.pagination;
        state.error = null;
      })
      .addCase(fetchTransactions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // Fetch monthly transactions
      .addCase(fetchMonthlyTransactions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMonthlyTransactions.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
        state.error = null;
      })
      .addCase(fetchMonthlyTransactions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // Create transaction
      .addCase(createTransaction.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createTransaction.fulfilled, (state, action) => {
        state.loading = false;
        state.items.unshift(action.payload);
        state.error = null;
      })
      .addCase(createTransaction.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // Update transaction
      .addCase(updateTransaction.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateTransaction.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.items.findIndex(item => item.id === action.payload.id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
        state.error = null;
      })
      .addCase(updateTransaction.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // Delete transaction
      .addCase(deleteTransaction.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteTransaction.fulfilled, (state, action) => {
        state.loading = false;
        state.items = state.items.filter(item => item.id !== action.payload);
        state.error = null;
      })
      .addCase(deleteTransaction.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, setFilters, clearFilters, clearTransactions } = transactionSlice.actions;
export default transactionSlice.reducer;