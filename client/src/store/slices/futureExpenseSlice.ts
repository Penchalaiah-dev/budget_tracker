import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/api';
import { FutureExpense, CreateFutureExpenseData } from '../../types';
import toast from 'react-hot-toast';

interface FutureExpenseState {
  items: FutureExpense[];
  loading: boolean;
  error: string | null;
}

const initialState: FutureExpenseState = {
  items: [],
  loading: false,
  error: null,
};

// Async thunks
export const fetchFutureExpenses = createAsyncThunk(
  'futureExpenses/fetchFutureExpenses',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/future-expenses');
      return response.data.futureExpenses;
    } catch (error: any) {
      const message = error.response?.data?.error || 'Failed to fetch future expenses';
      return rejectWithValue(message);
    }
  }
);

export const createFutureExpense = createAsyncThunk(
  'futureExpenses/createFutureExpense',
  async (expenseData: CreateFutureExpenseData, { rejectWithValue }) => {
    try {
      const response = await api.post('/future-expenses', expenseData);
      toast.success('Future expense created successfully!');
      return response.data.futureExpense;
    } catch (error: any) {
      const message = error.response?.data?.error || 'Failed to create future expense';
      return rejectWithValue(message);
    }
  }
);

export const updateFutureExpense = createAsyncThunk(
  'futureExpenses/updateFutureExpense',
  async ({ id, data }: { id: number; data: CreateFutureExpenseData }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/future-expenses/${id}`, data);
      toast.success('Future expense updated successfully!');
      return response.data.futureExpense;
    } catch (error: any) {
      const message = error.response?.data?.error || 'Failed to update future expense';
      return rejectWithValue(message);
    }
  }
);

export const deleteFutureExpense = createAsyncThunk(
  'futureExpenses/deleteFutureExpense',
  async (id: number, { rejectWithValue }) => {
    try {
      await api.delete(`/future-expenses/${id}`);
      toast.success('Future expense deleted successfully!');
      return id;
    } catch (error: any) {
      const message = error.response?.data?.error || 'Failed to delete future expense';
      return rejectWithValue(message);
    }
  }
);

const futureExpenseSlice = createSlice({
  name: 'futureExpenses',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch future expenses
      .addCase(fetchFutureExpenses.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchFutureExpenses.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
        state.error = null;
      })
      .addCase(fetchFutureExpenses.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // Create future expense
      .addCase(createFutureExpense.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createFutureExpense.fulfilled, (state, action) => {
        state.loading = false;
        state.items.push(action.payload);
        state.error = null;
      })
      .addCase(createFutureExpense.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // Update future expense
      .addCase(updateFutureExpense.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateFutureExpense.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.items.findIndex(item => item.id === action.payload.id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
        state.error = null;
      })
      .addCase(updateFutureExpense.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // Delete future expense
      .addCase(deleteFutureExpense.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteFutureExpense.fulfilled, (state, action) => {
        state.loading = false;
        state.items = state.items.filter(item => item.id !== action.payload);
        state.error = null;
      })
      .addCase(deleteFutureExpense.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError } = futureExpenseSlice.actions;
export default futureExpenseSlice.reducer;