-- Migration: Add contributed_amount column to future_expenses table
-- This migration adds tracking of contributed amounts towards future expenses

-- Add new column to future_expenses table
ALTER TABLE future_expenses 
ADD COLUMN contributed_amount DECIMAL(12,2) DEFAULT 0.00;

-- Update existing records to set contributed_amount to 0
UPDATE future_expenses SET contributed_amount = 0.00 WHERE contributed_amount IS NULL;

-- Add check constraint to ensure contributed_amount is not negative and not greater than total_amount
ALTER TABLE future_expenses 
ADD CONSTRAINT chk_contributed_amount_valid 
CHECK (contributed_amount >= 0 AND contributed_amount <= total_amount);

-- Add index for better query performance
CREATE INDEX idx_future_expenses_contributed_amount ON future_expenses(contributed_amount);

-- Add comment for documentation
COMMENT ON COLUMN future_expenses.contributed_amount IS 'Amount already contributed towards this future expense goal';