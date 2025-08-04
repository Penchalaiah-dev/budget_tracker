const express = require('express');
const pool = require('../config/database');
const { authenticateJWT } = require('../middleware/auth');
const { validate, schemas } = require('../middleware/validation');

const router = express.Router();

// Get all recurring transactions for user
router.get('/', authenticateJWT, async (req, res, next) => {
  try {
    const { year, month } = req.query;
    
    const result = await pool.query(`
      SELECT rt.*, c.name as category_name, c.icon as category_icon, c.color as category_color
      FROM recurring_transactions rt
      LEFT JOIN categories c ON rt.category_id = c.id
      WHERE rt.user_id = $1
      ORDER BY rt.day_of_month ASC
    `, [req.user.id]);

    // Get linked transactions for each recurring transaction
    // If year and month are provided, filter transactions to that specific month for accurate filtering in QuickAddRecurringTransaction
    let linkedTransactionsQuery = `
      SELECT t.*, c.name as category_name, c.icon as category_icon, c.color as category_color
      FROM transactions t
      LEFT JOIN categories c ON t.category_id = c.id
      WHERE t.user_id = $1 AND t.recurring_expenses_id IS NOT NULL
    `;
    
    let params = [req.user.id];
    
    if (year && month) {
      const startDateKey = `${year}${month.padStart(2, '0')}01`;
      const endDateKey = `${year}${month.padStart(2, '0')}31`;
      linkedTransactionsQuery += ` AND t.date_key >= $2 AND t.date_key <= $3`;
      params.push(startDateKey, endDateKey);
    }
    
    linkedTransactionsQuery += ` ORDER BY t.created_at DESC`;
    
    const linkedTransactionsResult = await pool.query(linkedTransactionsQuery, params);

    // Group linked transactions by recurring transaction ID
    const transactionsByRecurring = {};
    linkedTransactionsResult.rows.forEach(transaction => {
      if (!transactionsByRecurring[transaction.recurring_expenses_id]) {
        transactionsByRecurring[transaction.recurring_expenses_id] = [];
      }
      transactionsByRecurring[transaction.recurring_expenses_id].push({
        id: transaction.id,
        userId: transaction.user_id,
        dateKey: transaction.date_key,
        type: transaction.type,
        categoryId: transaction.category_id,
        name: transaction.name,
        amount: parseFloat(transaction.amount),
        description: transaction.description,
        createdAt: transaction.created_at,
        updatedAt: transaction.updated_at,
        category_name: transaction.category_name,
        category_icon: transaction.category_icon,
        category_color: transaction.category_color
      });
    });
    
    // Map database fields to frontend expected format
    const recurringTransactions = result.rows.map(row => ({
      id: row.id,
      userId: row.user_id,
      type: row.type,
      categoryId: row.category_id,
      name: row.name,
      amount: parseFloat(row.amount),
      dayOfMonth: row.day_of_month,
      paymentType: row.payment_type || 'manual',
      description: row.description,
      isActive: row.is_active,
      createdAt: row.created_at,
      category: {
        id: row.category_id,
        name: row.category_name,
        icon: row.category_icon,
        color: row.category_color
      },
      // Keep these for backward compatibility
      category_name: row.category_name,
      category_icon: row.category_icon,
      category_color: row.category_color,
      linkedTransactions: transactionsByRecurring[row.id] || []
    }));
    
    res.json({
      recurringTransactions
    });
  } catch (error) {
    next(error);
  }
});

// Create recurring transaction
router.post('/', authenticateJWT, validate(schemas.recurringTransaction), async (req, res, next) => {
  try {
    const { type, categoryId, name, amount, dayOfMonth, description, isActive = true } = req.body;
    
    const result = await pool.query(`
      INSERT INTO recurring_transactions (user_id, type, category_id, name, amount, day_of_month, description, is_active)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `, [req.user.id, type, categoryId, name, amount, dayOfMonth, description || null, isActive]);
    
    // Get recurring transaction with category info
    const recurringWithCategory = await pool.query(`
      SELECT rt.*, c.name as category_name, c.icon as category_icon, c.color as category_color
      FROM recurring_transactions rt
      LEFT JOIN categories c ON rt.category_id = c.id
      WHERE rt.id = $1
    `, [result.rows[0].id]);
    
    // Map database fields to frontend expected format
    const row = recurringWithCategory.rows[0];
    const mappedTransaction = {
      id: row.id,
      userId: row.user_id,
      type: row.type,
      categoryId: row.category_id,
      name: row.name,
      amount: parseFloat(row.amount),
      dayOfMonth: row.day_of_month,
      description: row.description,
      isActive: row.is_active,
      createdAt: row.created_at,
      category_name: row.category_name,
      category_icon: row.category_icon,
      category_color: row.category_color
    };
    
    res.status(201).json({
      message: 'Recurring transaction created successfully',
      recurringTransaction: mappedTransaction
    });
  } catch (error) {
    next(error);
  }
});

// Update recurring transaction
router.put('/:id', authenticateJWT, validate(schemas.recurringTransaction), async (req, res, next) => {
  try {
    const { id } = req.params;
    const { type, categoryId, name, amount, dayOfMonth, description, isActive } = req.body;
    
    const result = await pool.query(`
      UPDATE recurring_transactions 
      SET type = $1, category_id = $2, name = $3, amount = $4, day_of_month = $5, description = $6, is_active = $7
      WHERE id = $8 AND user_id = $9
      RETURNING *
    `, [type, categoryId, name, amount, dayOfMonth, description || null, isActive, id, req.user.id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Recurring transaction not found' });
    }
    
    // Get recurring transaction with category info
    const recurringWithCategory = await pool.query(`
      SELECT rt.*, c.name as category_name, c.icon as category_icon, c.color as category_color
      FROM recurring_transactions rt
      LEFT JOIN categories c ON rt.category_id = c.id
      WHERE rt.id = $1
    `, [result.rows[0].id]);
    
    // Map database fields to frontend expected format
    const row = recurringWithCategory.rows[0];
    const mappedTransaction = {
      id: row.id,
      userId: row.user_id,
      type: row.type,
      categoryId: row.category_id,
      name: row.name,
      amount: parseFloat(row.amount),
      dayOfMonth: row.day_of_month,
      description: row.description,
      isActive: row.is_active,
      createdAt: row.created_at,
      category_name: row.category_name,
      category_icon: row.category_icon,
      category_color: row.category_color
    };
    
    res.json({
      message: 'Recurring transaction updated successfully',
      recurringTransaction: mappedTransaction
    });
  } catch (error) {
    next(error);
  }
});

// Delete recurring transaction
router.delete('/:id', authenticateJWT, async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const result = await pool.query('DELETE FROM recurring_transactions WHERE id = $1 AND user_id = $2 RETURNING *', [id, req.user.id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Recurring transaction not found' });
    }
    
    res.json({ message: 'Recurring transaction deleted successfully' });
  } catch (error) {
    next(error);
  }
});

// Toggle recurring transaction active status
router.patch('/:id/toggle', authenticateJWT, async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const result = await pool.query(`
      UPDATE recurring_transactions 
      SET is_active = NOT is_active
      WHERE id = $1 AND user_id = $2
      RETURNING *
    `, [id, req.user.id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Recurring transaction not found' });
    }
    
    // Map database fields to frontend expected format
    const row = result.rows[0];
    const mappedTransaction = {
      id: row.id,
      userId: row.user_id,
      type: row.type,
      categoryId: row.category_id,
      name: row.name,
      amount: parseFloat(row.amount),
      dayOfMonth: row.day_of_month,
      description: row.description,
      isActive: row.is_active,
      createdAt: row.created_at
    };
    
    res.json({
      message: 'Recurring transaction status toggled successfully',
      recurringTransaction: mappedTransaction
    });
  } catch (error) {
    next(error);
  }
});

// Get recurring transactions with linked transactions for selected month
router.get('/getLinkedTransactions', authenticateJWT, async (req, res, next) => {
  try {
    const { year, month, type, categoryId } = req.query;
    
    if (!year || !month) {
      return res.status(400).json({ error: 'Year and month are required' });
    }
    
    const startDateKey = `${year}${month.padStart(2, '0')}01`;
    const endDateKey = `${year}${month.padStart(2, '0')}31`;
    
    // Build the linked transactions filter query
    let linkedTransactionsQuery = `
      SELECT t.*, c.name as category_name, c.icon as category_icon, c.color as category_color,
             rt.id as recurring_id, rt.name as recurring_name, rt.type as recurring_type,
             rt.amount as recurring_amount, rt.day_of_month, rt.description as recurring_description,
             rt.is_active, rt.created_at as recurring_created_at,
             rc.name as recurring_category_name, rc.icon as recurring_category_icon, rc.color as recurring_category_color
      FROM transactions t
      INNER JOIN recurring_transactions rt ON t.recurring_expenses_id = rt.id
      LEFT JOIN categories c ON t.category_id = c.id
      LEFT JOIN categories rc ON rt.category_id = rc.id
      WHERE t.user_id = $1 AND t.date_key >= $2 AND t.date_key <= $3
    `;
    
    let params = [req.user.id, startDateKey, endDateKey];
    let paramCount = 3;
    
    // Apply filters to linked transactions only
    if (type) {
      paramCount++;
      linkedTransactionsQuery += ` AND t.type = $${paramCount}`;
      params.push(type);
    }
    
    if (categoryId) {
      paramCount++;
      linkedTransactionsQuery += ` AND t.category_id = $${paramCount}`;
      params.push(categoryId);
    }
    
    linkedTransactionsQuery += ` ORDER BY t.date_key DESC, t.created_at DESC`;
    
    const result = await pool.query(linkedTransactionsQuery, params);
    
    // Group transactions by recurring transaction ID
    const recurringTransactionsMap = {};
    
    result.rows.forEach(row => {
      const recurringId = row.recurring_id;
      
      if (!recurringTransactionsMap[recurringId]) {
        recurringTransactionsMap[recurringId] = {
          id: row.recurring_id,
          userId: req.user.id,
          type: row.recurring_type,
          categoryId: row.category_id,
          name: row.recurring_name,
          amount: parseFloat(row.recurring_amount),
          dayOfMonth: row.day_of_month,
          paymentType: 'manual',
          description: row.recurring_description,
          isActive: row.is_active,
          createdAt: row.recurring_created_at,
          category: {
            id: row.category_id,
            name: row.recurring_category_name,
            icon: row.recurring_category_icon,
            color: row.recurring_category_color
          },
          // Keep for backward compatibility
          category_name: row.recurring_category_name,
          category_icon: row.recurring_category_icon,
          category_color: row.recurring_category_color,
          linkedTransactions: []
        };
      }
      
      // Add the linked transaction
      recurringTransactionsMap[recurringId].linkedTransactions.push({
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
        category_color: row.category_color
      });
    });
    
    const recurringTransactions = Object.values(recurringTransactionsMap);
    
    res.json({
      recurringTransactions
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;