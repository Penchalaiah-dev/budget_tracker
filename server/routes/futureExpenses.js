const express = require('express');
const pool = require('../config/database');
const { authenticateJWT } = require('../middleware/auth');
const { validate, schemas } = require('../middleware/validation');

const router = express.Router();

// Transform database row to match frontend interface
const transformFutureExpense = (row) => {
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    totalAmount: parseFloat(row.total_amount),
    startDate: row.start_date,
    paymentDate: row.payment_date,
    monthlyContribution: parseFloat(row.monthly_contribution),
    contributedAmount: parseFloat(row.contributed_amount || 0),
    createdAt: row.created_at,
    // These are calculated fields that might be added by the mapping function
    savedAmount: row.savedAmount,
    progressPercentage: row.progressPercentage,
    remainingAmount: row.remainingAmount,
    monthsRemaining: row.monthsRemaining,
    linkedTransactions: row.linkedTransactions
  };
};

// Get all future expenses for user
router.get('/', authenticateJWT, async (req, res, next) => {
  try {
    const result = await pool.query(`
      SELECT * FROM future_expenses 
      WHERE user_id = $1 
      ORDER BY payment_date ASC
    `, [req.user.id]);

    // Get linked transactions for each future expense
    const linkedTransactionsResult = await pool.query(`
      SELECT t.*, c.name as category_name, c.icon as category_icon, c.color as category_color
      FROM transactions t
      LEFT JOIN categories c ON t.category_id = c.id
      WHERE t.user_id = $1 AND t.future_expenses_id IS NOT NULL
      ORDER BY t.created_at DESC
    `, [req.user.id]);
    
    // Group linked transactions by future expense ID
    const transactionsByExpense = {};
    linkedTransactionsResult.rows.forEach(transaction => {
      if (!transactionsByExpense[transaction.future_expenses_id]) {
        transactionsByExpense[transaction.future_expenses_id] = [];
      }
      transactionsByExpense[transaction.future_expenses_id].push({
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

    // Calculate progress for each expense
    const futureExpenses = result.rows.map(expense => {
      const startDate = new Date(expense.start_date);
      const paymentDate = new Date(expense.payment_date);
      const currentDate = new Date();
      
      const totalMonths = Math.max(1, Math.ceil((paymentDate - startDate) / (1000 * 60 * 60 * 24 * 30)));
      const elapsedMonths = Math.max(0, Math.ceil((currentDate - startDate) / (1000 * 60 * 60 * 24 * 30)));
      const progressMonths = Math.min(elapsedMonths, totalMonths);
      
      const savedAmount = progressMonths * expense.monthly_contribution;
      const progressPercentage = Math.min(100, (savedAmount / expense.total_amount) * 100);
      
      const expenseWithProgress = {
        ...expense,
        savedAmount,
        progressPercentage: Math.round(progressPercentage * 100) / 100,
        remainingAmount: Math.max(0, expense.total_amount - savedAmount),
        monthsRemaining: Math.max(0, totalMonths - progressMonths),
        linkedTransactions: transactionsByExpense[expense.id] || []
      };
      
      return transformFutureExpense(expenseWithProgress);
    });
    
    res.json({
      futureExpenses
    });
  } catch (error) {
    next(error);
  }
});

// Create future expense
router.post('/', authenticateJWT, validate(schemas.futureExpense), async (req, res, next) => {
  try {
    const { name, totalAmount, startDate, paymentDate, monthlyContribution } = req.body;
    
    const result = await pool.query(`
      INSERT INTO future_expenses (user_id, name, total_amount, start_date, payment_date, monthly_contribution)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `, [req.user.id, name, totalAmount, startDate, paymentDate, monthlyContribution]);
    
    res.status(201).json({
      message: 'Future expense created successfully',
      futureExpense: transformFutureExpense(result.rows[0])
    });
  } catch (error) {
    next(error);
  }
});

// Update future expense
router.put('/:id', authenticateJWT, validate(schemas.futureExpense), async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, totalAmount, startDate, paymentDate, monthlyContribution } = req.body;
    
    const result = await pool.query(`
      UPDATE future_expenses 
      SET name = $1, total_amount = $2, start_date = $3, payment_date = $4, monthly_contribution = $5
      WHERE id = $6 AND user_id = $7
      RETURNING *
    `, [name, totalAmount, startDate, paymentDate, monthlyContribution, id, req.user.id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Future expense not found' });
    }
    
    res.json({
      message: 'Future expense updated successfully',
      futureExpense: transformFutureExpense(result.rows[0])
    });
  } catch (error) {
    next(error);
  }
});

// Delete future expense
router.delete('/:id', authenticateJWT, async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const result = await pool.query('DELETE FROM future_expenses WHERE id = $1 AND user_id = $2 RETURNING *', [id, req.user.id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Future expense not found' });
    }
    
    res.json({ message: 'Future expense deleted successfully' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;