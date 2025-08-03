-- Migration: Add payment_type column to recurring_transactions table
-- This migration adds payment type classification for recurring transactions

-- Add payment_type column to recurring_transactions table
ALTER TABLE recurring_transactions 
ADD COLUMN payment_type VARCHAR(20) DEFAULT 'manual' CHECK (payment_type IN ('scheduled', 'manual'));

-- Update existing records to set payment_type to manual
UPDATE recurring_transactions SET payment_type = 'manual' WHERE payment_type IS NULL;

-- Add index for better query performance
CREATE INDEX idx_recurring_transactions_payment_type ON recurring_transactions(payment_type);

-- Add comment for documentation
COMMENT ON COLUMN recurring_transactions.payment_type IS 'Type of payment: scheduled (automatic) or manual (user initiated)';