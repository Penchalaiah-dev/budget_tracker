-- Budget Tracker Database Schema

-- Date dimension table for time-based analytics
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

-- Categories for transactions
CREATE TABLE categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    type VARCHAR(20) NOT NULL CHECK (type IN ('expense', 'income', 'investment')),
    icon VARCHAR(50),
    color VARCHAR(7),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Users table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Main transactions table
CREATE TABLE transactions (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    date_key VARCHAR(8) REFERENCES date_dimension(date_key),
    type VARCHAR(20) NOT NULL CHECK (type IN ('expense', 'income', 'investment')),
    category_id INTEGER REFERENCES categories(id),
    name VARCHAR(200) NOT NULL,
    amount DECIMAL(12,2) NOT NULL,
    description TEXT,
    future_expenses_id INTEGER REFERENCES future_expenses(id) ON DELETE SET NULL,
    recurring_expenses_id INTEGER REFERENCES recurring_transactions(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Future expenses for planning
CREATE TABLE future_expenses (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(200) NOT NULL,
    total_amount DECIMAL(12,2) NOT NULL,
    start_date DATE NOT NULL,
    payment_date DATE NOT NULL,
    monthly_contribution DECIMAL(12,2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Recurring transactions
CREATE TABLE recurring_transactions (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(20) NOT NULL CHECK (type IN ('expense', 'income', 'investment')),
    category_id INTEGER REFERENCES categories(id),
    name VARCHAR(200) NOT NULL,
    amount DECIMAL(12,2) NOT NULL,
    day_of_month INTEGER NOT NULL CHECK (day_of_month BETWEEN 1 AND 31),
    payment_type VARCHAR(20) DEFAULT 'manual' CHECK (payment_type IN ('scheduled', 'manual')),
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for better performance
CREATE INDEX idx_transactions_user_date ON transactions(user_id, date_key);
CREATE INDEX idx_transactions_type ON transactions(type);
CREATE INDEX idx_transactions_category ON transactions(category_id);
CREATE INDEX idx_transactions_future_expenses ON transactions(future_expenses_id);
CREATE INDEX idx_transactions_recurring_expenses ON transactions(recurring_expenses_id);
CREATE INDEX idx_future_expenses_user ON future_expenses(user_id);
CREATE INDEX idx_recurring_transactions_user ON recurring_transactions(user_id);
CREATE INDEX idx_recurring_transactions_payment_type ON recurring_transactions(payment_type);
CREATE INDEX idx_date_dimension_year_month ON date_dimension(year, month);

-- Trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_transactions_updated_at BEFORE UPDATE ON transactions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Comments for documentation
COMMENT ON COLUMN transactions.future_expenses_id IS 'Foreign key reference to future_expenses table when transaction is created from a future expense goal';
COMMENT ON COLUMN transactions.recurring_expenses_id IS 'Foreign key reference to recurring_transactions table when transaction is created from a recurring transaction';
COMMENT ON COLUMN recurring_transactions.payment_type IS 'Type of payment: scheduled (automatic) or manual (user initiated)';
COMMENT ON TABLE future_expenses IS 'Future expenses table - contributed_amount is now calculated dynamically from transactions table';
COMMENT ON TABLE categories IS 'Categories for transactions including Future Goal for investment tracking';