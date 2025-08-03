import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/api';
import { 
  DashboardSummary, 
  CategoryBreakdown, 
  DailyTrend, 
  BurnDownData, 
  MonthlyComparison 
} from '../../types';

interface DashboardState {
  summary: DashboardSummary | null;
  categoryBreakdown: CategoryBreakdown[];
  dailyTrend: DailyTrend[];
  burnDownData: BurnDownData[];
  monthlyComparison: MonthlyComparison[];
  goalsProgress: any[];
  loading: boolean;
  error: string | null;
}

const initialState: DashboardState = {
  summary: null,
  categoryBreakdown: [],
  dailyTrend: [],
  burnDownData: [],
  monthlyComparison: [],
  goalsProgress: [],
  loading: false,
  error: null,
};

// Async thunks
export const fetchDashboardSummary = createAsyncThunk(
  'dashboard/fetchDashboardSummary',
  async ({ year, month }: { year: number; month: number }, { rejectWithValue }) => {
    try {
      const response = await api.get(`/dashboard/summary/${year}/${month}`);
      return response.data;
    } catch (error: any) {
      const message = error.response?.data?.error || 'Failed to fetch dashboard summary';
      return rejectWithValue(message);
    }
  }
);

export const fetchBurnDownData = createAsyncThunk(
  'dashboard/fetchBurnDownData',
  async ({ year, month }: { year: number; month: number }, { rejectWithValue }) => {
    try {
      const response = await api.get(`/dashboard/burn-down/${year}/${month}`);
      return response.data;
    } catch (error: any) {
      const message = error.response?.data?.error || 'Failed to fetch burn-down data';
      return rejectWithValue(message);
    }
  }
);

export const fetchMonthlyComparison = createAsyncThunk(
  'dashboard/fetchMonthlyComparison',
  async (year: number, { rejectWithValue }) => {
    try {
      const response = await api.get(`/dashboard/monthly-comparison/${year}`);
      return response.data.monthlyComparison;
    } catch (error: any) {
      const message = error.response?.data?.error || 'Failed to fetch monthly comparison data';
      return rejectWithValue(message);
    }
  }
);

export const fetchGoalsProgress = createAsyncThunk(
  'dashboard/fetchGoalsProgress',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/dashboard/goals-progress');
      return response.data.goalsProgress;
    } catch (error: any) {
      const message = error.response?.data?.error || 'Failed to fetch goals progress';
      return rejectWithValue(message);
    }
  }
);

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearDashboardData: (state) => {
      state.summary = null;
      state.categoryBreakdown = [];
      state.dailyTrend = [];
      state.burnDownData = [];
      state.monthlyComparison = [];
      state.goalsProgress = [];
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch dashboard summary
      .addCase(fetchDashboardSummary.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDashboardSummary.fulfilled, (state, action) => {
        state.loading = false;
        state.summary = action.payload.summary;
        state.categoryBreakdown = action.payload.categoryBreakdown;
        state.dailyTrend = action.payload.dailyTrend;
        state.error = null;
      })
      .addCase(fetchDashboardSummary.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // Fetch burn-down data
      .addCase(fetchBurnDownData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBurnDownData.fulfilled, (state, action) => {
        state.loading = false;
        state.burnDownData = action.payload.burnDownData;
        state.error = null;
      })
      .addCase(fetchBurnDownData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // Fetch monthly comparison
      .addCase(fetchMonthlyComparison.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMonthlyComparison.fulfilled, (state, action) => {
        state.loading = false;
        state.monthlyComparison = action.payload;
        state.error = null;
      })
      .addCase(fetchMonthlyComparison.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // Fetch goals progress
      .addCase(fetchGoalsProgress.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchGoalsProgress.fulfilled, (state, action) => {
        state.loading = false;
        state.goalsProgress = action.payload;
        state.error = null;
      })
      .addCase(fetchGoalsProgress.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, clearDashboardData } = dashboardSlice.actions;
export default dashboardSlice.reducer;