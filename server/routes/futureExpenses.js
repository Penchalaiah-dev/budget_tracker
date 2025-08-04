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
    const { year, month } = req.query;
    
    // Get future expenses with calculated contributed_amount from transactions
    const result = await pool.query(`
      SELECT fe.*, 
             COALESCE(SUM(CASE 
               WHEN t.id IS NOT NULL AND t.date_key >= to_char(fe.start_date, 'YYYYMMDD') 
                    AND t.date_key <= CASE 
                      WHEN fe.payment_date < CURRENT_DATE THEN to_char(fe.payment_date, 'YYYYMMDD')
                      ELSE to_char(CURRENT_DATE, 'YYYYMMDD')
                    END
               THEN t.amount 
               ELSE 0 
             END), 0) as contributed_amount
      FROM future_expenses fe
      LEFT JOIN transactions t ON t.future_expenses_id = fe.id AND t.user_id = fe.user_id
      WHERE fe.user_id = $1 
      GROUP BY fe.id
      ORDER BY fe.payment_date ASC
    `, [req.user.id]);

    // Get linked transactions for each future expense
    // If year and month are provided, filter transactions to that specific month for accurate filtering in QuickAddFutureExpense
    let linkedTransactionsQuery = `
      SELECT t.*, c.name as category_name, c.icon as category_icon, c.color as category_color
      FROM transactions t
      LEFT JOIN categories c ON t.category_id = c.id
      WHERE t.user_id = $1 AND t.future_expenses_id IS NOT NULL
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
      RETURNING *, 0 as contributed_amount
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
    
    // Update and calculate contributed_amount dynamically
    const result = await pool.query(`
      SELECT fe.*, 
             COALESCE(SUM(CASE 
               WHEN t.id IS NOT NULL AND t.date_key >= to_char(fe.start_date, 'YYYYMMDD') 
                    AND t.date_key <= CASE 
                      WHEN fe.payment_date < CURRENT_DATE THEN to_char(fe.payment_date, 'YYYYMMDD')
                      ELSE to_char(CURRENT_DATE, 'YYYYMMDD')
                    END
               THEN t.amount 
               ELSE 0 
             END), 0) as contributed_amount
      FROM (
        UPDATE future_expenses 
        SET name = $1, total_amount = $2, start_date = $3, payment_date = $4, monthly_contribution = $5
        WHERE id = $6 AND user_id = $7
        RETURNING *
      ) fe
      LEFT JOIN transactions t ON t.future_expenses_id = fe.id AND t.user_id = fe.user_id
      GROUP BY fe.id, fe.user_id, fe.name, fe.total_amount, fe.start_date, fe.payment_date, fe.monthly_contribution, fe.created_at, fe.updated_at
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

// Get future expenses with linked transactions for selected month
router.get('/getLinkedTransactions', authenticateJWT, async (req, res, next) => {
  try {
    const { year, month, type, categoryId } = req.query;
    
    if (!year || !month) {
      return res.status(400).json({ error: 'Year and month are required' });
    }
    
    const startDateKey = `${year}${month.padStart(2, '0')}01`;
    const endDateKey = `${year}${month.padStart(2, '0')}31`;
    
    // Build the linked transactions filter query with dynamic contributed_amount calculation
    let linkedTransactionsQuery = `
      SELECT t.*, c.name as category_name, c.icon as category_icon, c.color as category_color,
             fe.id as future_expense_id, fe.name as future_expense_name, fe.total_amount, fe.start_date,
             fe.payment_date, fe.monthly_contribution, fe.created_at as future_expense_created_at,
             COALESCE(contrib.contributed_amount, 0) as contributed_amount
      FROM transactions t
      INNER JOIN future_expenses fe ON t.future_expenses_id = fe.id
      LEFT JOIN categories c ON t.category_id = c.id
      LEFT JOIN (
        SELECT t2.future_expenses_id,
               SUM(CASE 
                 WHEN t2.date_key >= to_char(fe2.start_date, 'YYYYMMDD') 
                      AND t2.date_key <= CASE 
                        WHEN fe2.payment_date < CURRENT_DATE THEN to_char(fe2.payment_date, 'YYYYMMDD')
                        ELSE to_char(CURRENT_DATE, 'YYYYMMDD')
                      END
                 THEN t2.amount 
                 ELSE 0 
               END) as contributed_amount
        FROM transactions t2
        INNER JOIN future_expenses fe2 ON t2.future_expenses_id = fe2.id
        WHERE t2.user_id = $1
        GROUP BY t2.future_expenses_id
      ) contrib ON contrib.future_expenses_id = fe.id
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
    
    // Group transactions by future expense ID
    const futureExpensesMap = {};
    
    result.rows.forEach(row => {
      const futureExpenseId = row.future_expense_id;
      
      if (!futureExpensesMap[futureExpenseId]) {
        // Calculate progress for this expense
        const startDate = new Date(row.start_date);
        const paymentDate = new Date(row.payment_date);
        const currentDate = new Date();
        
        const totalMonths = Math.max(1, Math.ceil((paymentDate - startDate) / (1000 * 60 * 60 * 24 * 30)));
        const elapsedMonths = Math.max(0, Math.ceil((currentDate - startDate) / (1000 * 60 * 60 * 24 * 30)));
        const progressMonths = Math.min(elapsedMonths, totalMonths);
        
        const savedAmount = progressMonths * row.monthly_contribution;
        const progressPercentage = Math.min(100, (savedAmount / row.total_amount) * 100);
        
        futureExpensesMap[futureExpenseId] = {
          id: row.future_expense_id,
          userId: req.user.id,
          name: row.future_expense_name,
          totalAmount: parseFloat(row.total_amount),
          startDate: row.start_date,
          paymentDate: row.payment_date,
          monthlyContribution: parseFloat(row.monthly_contribution),
          contributedAmount: parseFloat(row.contributed_amount || 0),
          createdAt: row.future_expense_created_at,
          // Calculated fields
          savedAmount,
          progressPercentage: Math.round(progressPercentage * 100) / 100,
          remainingAmount: Math.max(0, row.total_amount - savedAmount),
          monthsRemaining: Math.max(0, totalMonths - progressMonths),
          linkedTransactions: []
        };
      }
      
      // Add the linked transaction
      futureExpensesMap[futureExpenseId].linkedTransactions.push({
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
    
    const futureExpenses = Object.values(futureExpensesMap);
    
    res.json({
      futureExpenses
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;