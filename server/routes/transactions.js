const express = require('express');
const pool = require('../config/database');
const { authenticateJWT } = require('../middleware/auth');
const { validate, schemas } = require('../middleware/validation');

const router = express.Router();

// Transform database row to match frontend interface
const transformTransaction = (row) => {
  return {
    id: row.id,
    userId: row.user_id,
    dateKey: row.date_key,
    type: row.type,
    categoryId: row.category_id,
    name: row.name,
    amount: parseFloat(row.amount),
    description: row.description,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    category_name: row.category_name,
    category_icon: row.category_icon,
    category_color: row.category_color,
    futureExpensesId: row.future_expenses_id,
    recurringExpensesId: row.recurring_expenses_id
  };
};

// Get all transactions for user
router.get('/', authenticateJWT, async (req, res, next) => {
  try {
    const { page = 1, limit = 50, type, categoryId, startDate, endDate, year, month } = req.query;
    const offset = (page - 1) * limit;
    
    let query = `
      SELECT t.*, c.name as category_name, c.icon as category_icon, c.color as category_color
      FROM transactions t
      LEFT JOIN categories c ON t.category_id = c.id
      WHERE t.user_id = $1 AND t.future_expenses_id IS NULL AND t.recurring_expenses_id IS NULL
    `;
    let params = [req.user.id];
    let paramCount = 1;
    
    if (type) {
      paramCount++;
      query += ` AND t.type = $${paramCount}`;
      params.push(type);
    }
    
    if (categoryId) {
      paramCount++;
      query += ` AND t.category_id = $${paramCount}`;
      params.push(categoryId);
    }
    
    if (startDate) {
      paramCount++;
      query += ` AND t.date_key >= $${paramCount}`;
      params.push(startDate.replace(/-/g, ''));
    }
    
    if (endDate) {
      paramCount++;
      query += ` AND t.date_key <= $${paramCount}`;
      params.push(endDate.replace(/-/g, ''));
    }
    
    // Add year and month filtering
    if (year && month) {
      const startDateKey = `${year}${month.toString().padStart(2, '0')}01`;
      const endDateKey = `${year}${month.toString().padStart(2, '0')}31`;
      paramCount++;
      query += ` AND t.date_key >= $${paramCount}`;
      params.push(startDateKey);
      paramCount++;
      query += ` AND t.date_key <= $${paramCount}`;
      params.push(endDateKey);
    } else if (year) {
      const startDateKey = `${year}0101`;
      const endDateKey = `${year}1231`;
      paramCount++;
      query += ` AND t.date_key >= $${paramCount}`;
      params.push(startDateKey);
      paramCount++;
      query += ` AND t.date_key <= $${paramCount}`;
      params.push(endDateKey);
    }
    
    query += ` ORDER BY t.date_key DESC, t.created_at DESC LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}`;
    params.push(limit, offset);
    
    const result = await pool.query(query, params);
    
    // Get total count for pagination
    let countQuery = 'SELECT COUNT(*) FROM transactions WHERE user_id = $1 AND future_expenses_id IS NULL AND recurring_expenses_id IS NULL';
    let countParams = [req.user.id];
    let countParamCount = 1;
    
    if (type) {
      countParamCount++;
      countQuery += ` AND type = $${countParamCount}`;
      countParams.push(type);
    }
    
    if (categoryId) {
      countParamCount++;
      countQuery += ` AND category_id = $${countParamCount}`;
      countParams.push(categoryId);
    }
    
    if (startDate) {
      countParamCount++;
      countQuery += ` AND date_key >= $${countParamCount}`;
      countParams.push(startDate.replace(/-/g, ''));
    }
    
    if (endDate) {
      countParamCount++;
      countQuery += ` AND date_key <= $${countParamCount}`;
      countParams.push(endDate.replace(/-/g, ''));
    }
    
    // Add year and month filtering to count query
    if (year && month) {
      const startDateKey = `${year}${month.toString().padStart(2, '0')}01`;
      const endDateKey = `${year}${month.toString().padStart(2, '0')}31`;
      countParamCount++;
      countQuery += ` AND date_key >= $${countParamCount}`;
      countParams.push(startDateKey);
      countParamCount++;
      countQuery += ` AND date_key <= $${countParamCount}`;
      countParams.push(endDateKey);
    } else if (year) {
      const startDateKey = `${year}0101`;
      const endDateKey = `${year}1231`;
      countParamCount++;
      countQuery += ` AND date_key >= $${countParamCount}`;
      countParams.push(startDateKey);
      countParamCount++;
      countQuery += ` AND date_key <= $${countParamCount}`;
      countParams.push(endDateKey);
    }
    
    const countResult = await pool.query(countQuery, countParams);
    const totalCount = parseInt(countResult.rows[0].count);
    
    res.json({
      transactions: result.rows.map(transformTransaction),
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: totalCount,
        pages: Math.ceil(totalCount / limit)
      }
    });
  } catch (error) {
    next(error);
  }
});

// Get monthly transactions
router.get('/monthly/:year/:month', authenticateJWT, async (req, res, next) => {
  try {
    const { year, month } = req.params;
    const startDateKey = `${year}${month.padStart(2, '0')}01`;
    const endDateKey = `${year}${month.padStart(2, '0')}31`;
    
    const result = await pool.query(`
      SELECT t.*, c.name as category_name, c.icon as category_icon, c.color as category_color
      FROM transactions t
      LEFT JOIN categories c ON t.category_id = c.id
      WHERE t.user_id = $1 AND t.date_key >= $2 AND t.date_key <= $3
      ORDER BY t.date_key DESC, t.created_at DESC
    `, [req.user.id, startDateKey, endDateKey]);
    
    res.json({
      transactions: result.rows.map(transformTransaction)
    });
  } catch (error) {
    next(error);
  }
});

// Create transaction
router.post('/', authenticateJWT, validate(schemas.transaction), async (req, res, next) => {
  try {
    const { type, categoryId, name, amount, date, description } = req.body;
    const dateKey = new Date(date).toISOString().slice(0, 10).replace(/-/g, '');
    
    const result = await pool.query(`
      INSERT INTO transactions (user_id, date_key, type, category_id, name, amount, description)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `, [req.user.id, dateKey, type, categoryId, name, amount, description || null]);
    
    // Get transaction with category info
    const transactionWithCategory = await pool.query(`
      SELECT t.*, c.name as category_name, c.icon as category_icon, c.color as category_color
      FROM transactions t
      LEFT JOIN categories c ON t.category_id = c.id
      WHERE t.id = $1
    `, [result.rows[0].id]);
    
    res.status(201).json({
      message: 'Transaction created successfully',
      transaction: transformTransaction(transactionWithCategory.rows[0])
    });
  } catch (error) {
    next(error);
  }
});

// Update transaction
router.put('/:id', authenticateJWT, validate(schemas.transaction), async (req, res, next) => {
  try {
    const { id } = req.params;
    const { type, categoryId, name, amount, date, description } = req.body;
    const dateKey = new Date(date).toISOString().slice(0, 10).replace(/-/g, '');
    
    const result = await pool.query(`
      UPDATE transactions 
      SET type = $1, category_id = $2, name = $3, amount = $4, date_key = $5, description = $6, updated_at = CURRENT_TIMESTAMP
      WHERE id = $7 AND user_id = $8
      RETURNING *
    `, [type, categoryId, name, amount, dateKey, description || null, id, req.user.id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Transaction not found' });
    }
    
    // Get transaction with category info
    const transactionWithCategory = await pool.query(`
      SELECT t.*, c.name as category_name, c.icon as category_icon, c.color as category_color
      FROM transactions t
      LEFT JOIN categories c ON t.category_id = c.id
      WHERE t.id = $1
    `, [result.rows[0].id]);
    
    res.json({
      message: 'Transaction updated successfully',
      transaction: transformTransaction(transactionWithCategory.rows[0])
    });
  } catch (error) {
    next(error);
  }
});

// Delete transaction
router.delete('/:id', authenticateJWT, async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const result = await pool.query('DELETE FROM transactions WHERE id = $1 AND user_id = $2 RETURNING *', [id, req.user.id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Transaction not found' });
    }
    
    res.json({ message: 'Transaction deleted successfully' });
  } catch (error) {
    next(error);
  }
});

// Bulk add future expense contributions
router.post('/bulk-future-goals', authenticateJWT, async (req, res, next) => {
  try {
    const { futureExpenseIds } = req.body;
    
    if (!futureExpenseIds || !Array.isArray(futureExpenseIds) || futureExpenseIds.length === 0) {
      return res.status(400).json({ error: 'futureExpenseIds array is required' });
    }

    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');
      
      // Get Future Goal category or create it
      let futureGoalCategory = await client.query(
        'SELECT id FROM categories WHERE name = $1 AND type = $2',
        ['Future Goal', 'investment']
      );
      
      if (futureGoalCategory.rows.length === 0) {
        futureGoalCategory = await client.query(
          'INSERT INTO categories (name, type, icon, color) VALUES ($1, $2, $3, $4) RETURNING id',
          ['Future Goal', 'investment', '🎯', '#10B981']
        );
      }
      
      const categoryId = futureGoalCategory.rows[0].id;
      const today = new Date().toISOString().split('T')[0];
      const currentDateKey = today.replace(/-/g, '');
      
      // Get future expenses details
      const futureExpenses = await client.query(
        'SELECT * FROM future_expenses WHERE id = ANY($1) AND user_id = $2',
        [futureExpenseIds, req.user.id]
      );
      
      const createdTransactions = [];
      
      for (const expense of futureExpenses.rows) {
        // Calculate monthly contribution
        const startDate = new Date(expense.start_date);
        const paymentDate = new Date(expense.payment_date);
        const monthsDiff = Math.ceil((paymentDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24 * 30));
        const monthlyContribution = expense.total_amount / Math.max(1, monthsDiff);
        
        // Create transaction
        const transactionResult = await client.query(`
          INSERT INTO transactions (user_id, date_key, type, category_id, name, amount, description, future_expenses_id)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
          RETURNING *
        `, [
          req.user.id,
          currentDateKey,
          'investment',
          categoryId,
          expense.name,
          monthlyContribution,
          `Monthly contribution towards ${expense.name} future goal`,
          expense.id
        ]);
        
        // Note: contributed_amount is now calculated dynamically in future_expenses API
        
        createdTransactions.push(transformTransaction(transactionResult.rows[0]));
      }
      
      await client.query('COMMIT');
      
      res.json({ 
        message: `Successfully added ${createdTransactions.length} future goal contributions`,
        transactions: createdTransactions
      });
      
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
    
  } catch (error) {
    next(error);
  }
});

// Bulk add recurring transactions
router.post('/bulk-recurring', authenticateJWT, async (req, res, next) => {
  try {
    const { recurringTransactionIds } = req.body;
    
    if (!recurringTransactionIds || !Array.isArray(recurringTransactionIds) || recurringTransactionIds.length === 0) {
      return res.status(400).json({ error: 'recurringTransactionIds array is required' });
    }

    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');
      
      const today = new Date().toISOString().split('T')[0];
      const currentDateKey = today.replace(/-/g, '');
      
      // Get recurring transactions details
      const recurringTransactions = await client.query(
        'SELECT * FROM recurring_transactions WHERE id = ANY($1) AND user_id = $2 AND is_active = true',
        [recurringTransactionIds, req.user.id]
      );
      
      const createdTransactions = [];
      
      for (const recurring of recurringTransactions.rows) {
        // Create transaction
        const transactionResult = await client.query(`
          INSERT INTO transactions (user_id, date_key, type, category_id, name, amount, description, recurring_expenses_id)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
          RETURNING *
        `, [
          req.user.id,
          currentDateKey,
          recurring.type,
          recurring.category_id,
          recurring.name,
          recurring.amount,
          recurring.description ? `${recurring.description} (Recurring)` : 'Recurring transaction',
          recurring.id
        ]);
        
        createdTransactions.push(transformTransaction(transactionResult.rows[0]));
      }
      
      await client.query('COMMIT');
      
      res.json({ 
        message: `Successfully added ${createdTransactions.length} recurring transactions`,
        transactions: createdTransactions
      });
      
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
    
  } catch (error) {
    next(error);
  }
});

module.exports = router;