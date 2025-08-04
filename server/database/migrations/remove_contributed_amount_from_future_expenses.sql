-- Migration: Remove contributed_amount column from future_expenses table
-- Update 9: Calculate contributed_amount dynamically from transactions table instead of storing it

-- Drop the check constraint first
ALTER TABLE future_expenses 
DROP CONSTRAINT IF EXISTS chk_contributed_amount_valid;

-- Drop the index
DROP INDEX IF EXISTS idx_future_expenses_contributed_amount;

-- Remove the contributed_amount column
ALTER TABLE future_expenses 
DROP COLUMN IF EXISTS contributed_amount;

-- Add comment for documentation
COMMENT ON TABLE future_expenses IS 'Future expenses table - contributed_amount is now calculated dynamically from transactions table';