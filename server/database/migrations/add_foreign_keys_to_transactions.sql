-- Migration: Add foreign key columns to transactions table
-- This migration adds foreign key references to future_expenses and recurring_transactions tables

-- Add new foreign key columns to transactions table
ALTER TABLE transactions 
ADD COLUMN future_expenses_id INTEGER REFERENCES future_expenses(id) ON DELETE SET NULL,
ADD COLUMN recurring_expenses_id INTEGER REFERENCES recurring_transactions(id) ON DELETE SET NULL;

-- Add indexes for better query performance
CREATE INDEX idx_transactions_future_expenses ON transactions(future_expenses_id);
CREATE INDEX idx_transactions_recurring_expenses ON transactions(recurring_expenses_id);

-- Add comments for documentation
COMMENT ON COLUMN transactions.future_expenses_id IS 'Foreign key reference to future_expenses table when transaction is created from a future expense goal';
COMMENT ON COLUMN transactions.recurring_expenses_id IS 'Foreign key reference to recurring_transactions table when transaction is created from a recurring transaction';

-- Add constraint to ensure only one foreign key is set at a time (optional business rule)
-- ALTER TABLE transactions 
-- ADD CONSTRAINT chk_single_source 
-- CHECK ((future_expenses_id IS NULL OR recurring_expenses_id IS NULL));