-- Migration: Add Future Goal category for investment transactions
-- This migration adds a new category for future expense goal transactions

-- Insert Future Goal category if it doesn't exist
INSERT INTO categories (name, type, icon, color)
SELECT 'Future Goal', 'investment', '🎯', '#10B981'
WHERE NOT EXISTS (
    SELECT 1 FROM categories WHERE name = 'Future Goal' AND type = 'investment'
);

-- Add comment for documentation
COMMENT ON TABLE categories IS 'Categories for transactions including Future Goal for investment tracking';