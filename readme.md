# YPD Budget Tracker - Technical Specification

## Project Overview
A comprehensive budget tracking web application for Indian financial year (April-March) with all amounts in Indian Rupees (₹).

## 🚀 Current Implementation Status

### ✅ **Completed Features (Release 0.2)**

#### **Core Transaction Management**
- ✅ **Monthly Transaction Tracker** with real-time summary calculations
- ✅ **Transaction CRUD Operations** (Create, Read, Update, Delete)
- ✅ **Advanced Filtering & Pagination** by date, type, category
- ✅ **Responsive Design** with mobile-optimized interface
- ✅ **Real-time Summary Cards** showing Income, Expenses, Investments, and Net Savings

#### **Enhanced Quick Add System**
- ✅ **Quick Add Selection Interface** - Multi-select from existing recurring transactions and future expenses
- ✅ **Collapsible Recurring Transactions Pane** with status tracking and summaries
- ✅ **Collapsible Future Expenses Pane** with progress bars and contribution tracking
- ✅ **Smart Date Formatting** with improved date display handling

#### **Future Expense Management (Savings Goals)**
- ✅ **Savings Goal Creation** with target amounts and deadlines
- ✅ **Monthly Contribution Tracking** with progress visualization
- ✅ **Contributed Amount Tracking** - Track existing savings towards goals
- ✅ **Progress Calculation** with visual progress bars and completion status
- ✅ **Overdue Detection** with visual indicators for missed deadlines

#### **Recurring Transaction Management**
- ✅ **Recurring Transaction Setup** with flexible scheduling
- ✅ **Payment Type Classification** - Manual vs Scheduled payments
- ✅ **Monthly Integration** - Add/remove recurring transactions to current month
- ✅ **Status Tracking** - Visual indicators for added/pending transactions
- ✅ **Bulk Operations** - Multi-select add to monthly tracker

#### **Database Schema Enhancements**
- ✅ **Enhanced Future Expenses** - Added `contributed_amount` column with constraints
- ✅ **Enhanced Recurring Transactions** - Added `payment_type` column (scheduled/manual)
- ✅ **Migration Scripts** ready for database updates
- ✅ **Data Validation** with proper constraints and indexes

#### **User Experience Improvements**
- ✅ **Improved Date Handling** - Supports both YYYYMMDD and ISO formats
- ✅ **Loading States** for all async operations
- ✅ **Error Handling** with user-friendly messages
- ✅ **Responsive Tables** with mobile card views
- ✅ **Accessibility Features** - ARIA labels and keyboard navigation
- ✅ **Visual Feedback** - Progress bars, status badges, and icons

### 🔧 **Technical Implementation**
- ✅ **TypeScript Compliance** - Full type safety across all components
- ✅ **Component Architecture** - Modular, reusable components
- ✅ **State Management** - Redux Toolkit integration ready
- ✅ **Form Validation** - Comprehensive client-side validation
- ✅ **Mobile Responsiveness** - Touch-friendly interfaces

## Technology Stack

### Frontend
- **Framework**: React 18+ with TypeScript
- **Styling**: Tailwind CSS
- **State Management**: Redux Toolkit
- **Routing**: React Router v6
- **UI Components**: Headless UI + Heroicons
- **Charts**: Chart.js with react-chartjs-2

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Authentication**: Passport.js with JWT
- **Validation**: Joi
- **Database**: PostgreSQL 14+

## Database Schema

### Core Tables

#### 1. date_dimension
```sql
CREATE TABLE date_dimension (
    date_key VARCHAR(8) PRIMARY KEY, -- YYYYMMDD format
    full_date DATE NOT NULL,
    year INTEGER NOT NULL,
    month INTEGER NOT NULL,
    day INTEGER NOT NULL,
    month_name VARCHAR(10) NOT NULL,
    quarter INTEGER NOT NULL,
    is_weekend BOOLEAN NOT NULL,
    is_month_end BOOLEAN NOT NULL,
    is_year_end BOOLEAN NOT NULL
);
```

#### 2. categories
```sql
CREATE TABLE categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    type VARCHAR(20) NOT NULL CHECK (type IN ('expense', 'income', 'investment')),
    icon VARCHAR(50),
    color VARCHAR(7),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### 3. users
```sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### 4. transactions
```sql
CREATE TABLE transactions (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    date_key VARCHAR(8) REFERENCES date_dimension(date_key),
    type VARCHAR(20) NOT NULL CHECK (type IN ('expense', 'income', 'investment')),
    category_id INTEGER REFERENCES categories(id),
    name VARCHAR(200) NOT NULL,
    amount DECIMAL(12,2) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### 5. future_expenses (Enhanced in Release 0.2)
```sql
CREATE TABLE future_expenses (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(200) NOT NULL,
    total_amount DECIMAL(12,2) NOT NULL,
    start_date DATE NOT NULL,
    payment_date DATE NOT NULL,
    monthly_contribution DECIMAL(12,2) NOT NULL,
    contributed_amount DECIMAL(12,2) DEFAULT 0.00, -- NEW: Track existing contributions
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    -- Constraints
    CONSTRAINT chk_contributed_amount_valid 
        CHECK (contributed_amount >= 0 AND contributed_amount <= total_amount)
);
```

#### 6. recurring_transactions (Enhanced in Release 0.2)
```sql
CREATE TABLE recurring_transactions (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(20) NOT NULL CHECK (type IN ('expense', 'income', 'investment')),
    category_id INTEGER REFERENCES categories(id),
    name VARCHAR(200) NOT NULL,
    amount DECIMAL(12,2) NOT NULL,
    day_of_month INTEGER NOT NULL CHECK (day_of_month BETWEEN 1 AND 31),
    payment_type VARCHAR(20) DEFAULT 'manual' CHECK (payment_type IN ('scheduled', 'manual')), -- NEW
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## API Endpoints

### Authentication
```
POST /api/auth/register
POST /api/auth/login
POST /api/auth/logout
POST /api/auth/reset-password
```

### Transactions
```
GET    /api/transactions
POST   /api/transactions
PUT    /api/transactions/:id
DELETE /api/transactions/:id
GET    /api/transactions/monthly/:year/:month
```

### Categories
```
GET    /api/categories
POST   /api/categories
PUT    /api/categories/:id
DELETE /api/categories/:id
```

### Future Expenses
```
GET    /api/future-expenses
POST   /api/future-expenses
PUT    /api/future-expenses/:id
DELETE /api/future-expenses/:id
POST   /api/future-expenses/:id/contribute  // NEW: Add monthly contribution
```

### Recurring Transactions
```
GET    /api/recurring-transactions
POST   /api/recurring-transactions
PUT    /api/recurring-transactions/:id
DELETE /api/recurring-transactions/:id
POST   /api/recurring-transactions/:id/add-to-month     // NEW: Add to current month
DELETE /api/recurring-transactions/:id/remove-from-month // NEW: Remove from current month
```

### Quick Add (New in Release 0.2)
```
POST   /api/transactions/quick-add-selection
// Body: {
//   recurring_transaction_ids: number[];
//   future_expense_ids: number[];
//   month: number;
//   year: number;
// }
```

### Dashboard
```
GET /api/dashboard/summary/:year/:month
GET /api/dashboard/burn-down/:year/:month
GET /api/dashboard/monthly-comparison/:year
```

## Frontend Component Structure

### Layout Components
```
App/
├── Layout/
│   ├── Header.tsx
│   ├── Sidebar.tsx
│   ├── Footer.tsx
│   └── MainLayout.tsx
├── Auth/
│   ├── LoginForm.tsx
│   ├── RegisterForm.tsx
│   └── ResetPasswordForm.tsx
└── Common/
    ├── LoadingSpinner.tsx
    ├── ErrorBoundary.tsx
    └── Modal.tsx
```

### Feature Components (Updated Release 0.2)
```
Features/
├── Dashboard/
│   ├── DashboardPage.tsx
│   ├── SummaryCards.tsx
│   ├── BurnDownChart.tsx
│   └── MonthlyComparisonChart.tsx
├── MonthlyTracker/
│   ├── MonthlyTrackerPage.tsx               // ✅ Enhanced with new panes
│   ├── TransactionList.tsx                  // ✅ Fixed date formatting
│   ├── TransactionForm.tsx
│   ├── TransactionFilters.tsx
│   ├── QuickAddSelection.tsx                // ✅ NEW: Multi-select interface
│   ├── RecurringTransactionsPane.tsx        // ✅ NEW: Collapsible pane
│   └── FutureExpensesPane.tsx               // ✅ NEW: Collapsible pane
├── FutureExpenses/
│   ├── FutureExpensesPage.tsx
│   ├── FutureExpenseList.tsx
│   ├── FutureExpenseForm.tsx
│   └── QuickAddFutureExpense.tsx            // ✅ Enhanced with contributed_amount
├── RecurringTransactions/
│   ├── RecurringTransactionsPage.tsx
│   ├── RecurringTransactionList.tsx
│   ├── RecurringTransactionForm.tsx
│   └── QuickAddRecurringTransaction.tsx     // ✅ Enhanced with payment_type
└── Forms/                                   // ✅ Shared form components
    ├── TransactionForm.tsx
    ├── TransactionList.tsx
    ├── TransactionFilters.tsx
    ├── QuickAddSelection.tsx
    ├── QuickAddFutureExpense.tsx
    ├── QuickAddRecurringTransaction.tsx
    ├── RecurringTransactionsPane.tsx
    └── FutureExpensesPane.tsx
```

## Redux Store Structure

```typescript
interface RootState {
  auth: {
    user: User | null;
    isAuthenticated: boolean;
    loading: boolean;
    error: string | null;
  };
  transactions: {
    items: Transaction[];
    loading: boolean;
    error: string | null;
    filters: {
      year: number;
      month: number;
      type: string;
      category: number;
    };
  };
  categories: {
    items: Category[];
    loading: boolean;
    error: string | null;
  };
  futureExpenses: {
    items: FutureExpense[];
    loading: boolean;
    error: string | null;
  };
  recurringTransactions: {
    items: RecurringTransaction[];
    loading: boolean;
    error: string | null;
  };
  dashboard: {
    summary: DashboardSummary;
    burnDownData: ChartData;
    monthlyComparisonData: ChartData;
    loading: boolean;
    error: string | null;
  };
}
```

## Data Models

### Transaction
```typescript
interface Transaction {
  id: number;
  userId: number;
  dateKey: string; // YYYYMMDD
  type: 'expense' | 'income' | 'investment';
  categoryId: number;
  name: string;
  amount: number;
  description?: string;
  createdAt: string;
  updatedAt: string;
  category?: Category;
}
```

### Category
```typescript
interface Category {
  id: number;
  name: string;
  type: 'expense' | 'income' | 'investment';
  icon?: string;
  color?: string;
}
```

### FutureExpense (Enhanced in Release 0.2)
```typescript
interface FutureExpense {
  id: number;
  userId: number;
  name: string;
  totalAmount: number;
  startDate: string;
  paymentDate: string;
  monthlyContribution: number;
  contributedAmount: number;        // ✅ NEW: Track existing contributions
  createdAt: string;
  // Computed properties
  savedAmount?: number;
  progressPercentage?: number;
  remainingAmount?: number;
  monthsRemaining?: number;
}
```

### RecurringTransaction (Enhanced in Release 0.2)
```typescript
interface RecurringTransaction {
  id: number;
  userId: number;
  type: 'expense' | 'income' | 'investment';
  categoryId: number;
  name: string;
  amount: number;
  dayOfMonth: number;
  paymentType: 'scheduled' | 'manual';  // ✅ NEW: Payment classification
  description?: string;
  isActive: boolean;
  createdAt: string;
  category_name?: string;
  category_icon?: string;
  category_color?: string;
  isAddedToCurrentMonth?: boolean;      // ✅ NEW: Monthly tracking status
}
```

## 🎯 **Release 0.2 Key Enhancements**

### **Quick Add System Overhaul**
- **Before**: Separate modals for creating new recurring transactions and future expenses
- **After**: Unified selection interface for existing items with multi-select capability
- **Benefit**: Faster workflow, better user experience, reduced complexity

### **Enhanced Data Tracking**
- **Future Expenses**: Now track existing contributions towards goals
- **Recurring Transactions**: Classify as manual vs scheduled payments
- **Monthly Integration**: Visual status tracking for what's been added to current month

### **Improved User Interface**
- **Collapsible Panes**: Organized view with summaries and detailed breakdown
- **Progress Visualization**: Progress bars for savings goals with completion status  
- **Smart Date Handling**: Robust date formatting supporting multiple formats
- **Mobile Optimization**: Touch-friendly interfaces with responsive design

### **Database Enhancements**
- **Migration-Ready**: Scripts prepared for database schema updates
- **Data Integrity**: Proper constraints and validation rules
- **Performance**: Optimized indexes for better query performance

## 🚧 **Next Steps (Pending Backend Integration)**
- [ ] **API Implementation**: Backend endpoints for new features
- [ ] **Redux Integration**: Connect components to data stores
- [ ] **Real Data**: Replace mock data with actual API calls
- [ ] **User Authentication**: Connect to auth system
- [ ] **Testing**: Unit and integration tests for new components

## Implementation Requirements

### 1. Authentication System
- JWT-based authentication
- Session management with refresh tokens
- Password reset functionality
- User registration with email verification

### 2. Dashboard Features
- **Summary Cards**: Total income, expenses, savings, investments
- **Burn Down Chart**: Monthly income visualization with year/month filters
- **Monthly Comparison**: Income vs expenses comparison chart
- **Real-time Updates**: Auto-refresh data every 5 minutes

### 3. Monthly Budget Tracker
- **Transaction List**: Paginated list with sorting and filtering
- **Add Transaction**: Modal form for new transactions
- **Edit Transaction**: Inline editing capability
- **Rolling Total**: Real-time calculation of running balance
- **Responsive Design**: Mobile-first approach with collapsible sidebar

### 4. Future Expense Tracker
- **Expense List**: All future expenses with progress tracking
- **Monthly Contribution Calculator**: Automatic calculation based on timeline
- **Progress Visualization**: Visual progress bars and charts
- **Payment Reminders**: Notification system for upcoming payments

### 5. Recurring Transactions
- **Recurring List**: All active recurring transactions
- **Auto-Processing**: Server-side processing on startup
- **Manual Override**: Ability to skip or modify recurring transactions
- **Bulk Operations**: Enable/disable multiple recurring transactions

### 6. Server Startup Tasks
```javascript
// On server startup
async function initializeServer() {
  // 1. Check and add recurring transactions for current month
  await processRecurringTransactions();
  
  // 2. Check and add future expense contributions
  await processFutureExpenseContributions();
  
  // 3. Validate date dimension data
  await validateDateDimension();
}
```

## Development Setup

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- npm or yarn

### Installation
```bash
# Clone repository
git clone <repository-url>
cd budget_tracker

# Install dependencies
npm install

# Setup environment variables
cp .env.example .env

# Setup database
npm run db:setup

# Start development server
npm run dev
```

### Environment Variables
```env
# Database
DATABASE_URL=postgresql://username:password@localhost:5432/budget_tracker

# JWT
JWT_SECRET=your-jwt-secret
JWT_EXPIRES_IN=24h

# Server
PORT=3000
NODE_ENV=development

# Email (for password reset)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

## Testing Strategy
- **Unit Tests**: Jest for component and utility testing
- **Integration Tests**: Supertest for API endpoint testing
- **E2E Tests**: Playwright for full user journey testing
- **Database Tests**: Separate test database with fixtures

## Deployment
- **Frontend**: Vercel or Netlify
- **Backend**: Railway or Heroku
- **Database**: Supabase or Railway PostgreSQL
- **CI/CD**: GitHub Actions with automated testing and deployment

## Performance Considerations
- **Database Indexing**: Proper indexes on frequently queried columns
- **Caching**: Redis for session storage and API response caching
- **Pagination**: Implement cursor-based pagination for large datasets
- **Lazy Loading**: Code splitting and dynamic imports for better initial load time
- **Image Optimization**: WebP format and responsive images

## Security Measures
- **Input Validation**: Server-side validation for all inputs
- **SQL Injection Prevention**: Parameterized queries
- **XSS Protection**: Content Security Policy headers
- **CSRF Protection**: CSRF tokens for state-changing operations
- **Rate Limiting**: API rate limiting to prevent abuse
- **HTTPS**: SSL/TLS encryption for all communications

