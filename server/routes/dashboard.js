const express = require('express');
const pool = require('../config/database');
const { authenticateJWT } = require('../middleware/auth');

const router = express.Router();

// Get dashboard summary for a specific month
router.get('/summary/:year/:month', authenticateJWT, async (req, res, next) => {
  try {
    const { year, month } = req.params;
    const startDateKey = `${year}${month.padStart(2, '0')}01`;
    const endDateKey = `${year}${month.padStart(2, '0')}31`;
    
    // Get monthly totals by type
    const totalsResult = await pool.query(`
      SELECT 
        type,
        SUM(amount) as total
      FROM transactions 
      WHERE user_id = $1 AND date_key >= $2 AND date_key <= $3
      GROUP BY type
    `, [req.user.id, startDateKey, endDateKey]);
    
    const totals = {
      income: 0,
      expenses: 0,
      investments: 0
    };
    
    totalsResult.rows.forEach(row => {
      if (row.type === 'income') totals.income = parseFloat(row.total);
      if (row.type === 'expense') totals.expenses = parseFloat(row.total);
      if (row.type === 'investment') totals.investments = parseFloat(row.total);
    });
    
    // Calculate savings
    const savings = totals.income - totals.expenses - totals.investments;
    
    // Get category-wise breakdown
    const categoryBreakdown = await pool.query(`
      SELECT 
        c.name as category_name,
        c.icon as category_icon,
        c.color as category_color,
        t.type,
        SUM(t.amount) as total
      FROM transactions t
      LEFT JOIN categories c ON t.category_id = c.id
      WHERE t.user_id = $1 AND t.date_key >= $2 AND t.date_key <= $3
      GROUP BY c.id, c.name, c.icon, c.color, t.type
      ORDER BY total DESC
    `, [req.user.id, startDateKey, endDateKey]);
    
    // Get daily spending trend
    const dailyTrend = await pool.query(`
      SELECT 
        date_key,
        SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as expenses,
        SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as income
      FROM transactions 
      WHERE user_id = $1 AND date_key >= $2 AND date_key <= $3
      GROUP BY date_key
      ORDER BY date_key
    `, [req.user.id, startDateKey, endDateKey]);
    
    res.json({
      summary: {
        totalIncome: totals.income,
        totalExpenses: totals.expenses,
        totalInvestments: totals.investments,
        savings,
        savingsRate: totals.income > 0 ? ((savings / totals.income) * 100).toFixed(2) : 0
      },
      categoryBreakdown: categoryBreakdown.rows,
      dailyTrend: dailyTrend.rows.map(row => ({
        date: row.date_key,
        expenses: parseFloat(row.expenses),
        income: parseFloat(row.income)
      }))
    });
  } catch (error) {
    next(error);
  }
});

// Get burn-down chart data
router.get('/burn-down/:year/:month', authenticateJWT, async (req, res, next) => {
  try {
    const { year, month } = req.params;
    const startDateKey = `${year}${month.padStart(2, '0')}01`;
    const endDateKey = `${year}${month.padStart(2, '0')}31`;
    
    // Get monthly income
    const incomeResult = await pool.query(`
      SELECT COALESCE(SUM(amount), 0) as total_income
      FROM transactions 
      WHERE user_id = $1 AND type = 'income' AND date_key >= $2 AND date_key <= $3
    `, [req.user.id, startDateKey, endDateKey]);
    
    const totalIncome = parseFloat(incomeResult.rows[0].total_income);
    
    // Get cumulative expenses by day
    const expensesResult = await pool.query(`
      SELECT 
        date_key,
        SUM(amount) OVER (ORDER BY date_key) as cumulative_expenses
      FROM transactions 
      WHERE user_id = $1 AND type = 'expense' AND date_key >= $2 AND date_key <= $3
      ORDER BY date_key
    `, [req.user.id, startDateKey, endDateKey]);
    
    const burnDownData = expensesResult.rows.map(row => ({
      date: row.date_key,
      remainingBudget: Math.max(0, totalIncome - parseFloat(row.cumulative_expenses)),
      spentAmount: parseFloat(row.cumulative_expenses)
    }));
    
    res.json({
      totalIncome,
      burnDownData
    });
  } catch (error) {
    next(error);
  }
});

// Get monthly comparison data for the year
router.get('/monthly-comparison/:year', authenticateJWT, async (req, res, next) => {
  try {
    const { year } = req.params;
    
    const result = await pool.query(`
      SELECT 
        dd.month,
        dd.month_name,
        SUM(CASE WHEN t.type = 'income' THEN t.amount ELSE 0 END) as income,
        SUM(CASE WHEN t.type = 'expense' THEN t.amount ELSE 0 END) as expenses,
        SUM(CASE WHEN t.type = 'investment' THEN t.amount ELSE 0 END) as investments
      FROM date_dimension dd
      LEFT JOIN transactions t ON dd.date_key = t.date_key AND t.user_id = $1
      WHERE dd.year = $2
      GROUP BY dd.month, dd.month_name
      ORDER BY dd.month
    `, [req.user.id, year]);
    
    const monthlyData = result.rows.map(row => ({
      month: parseInt(row.month),
      monthName: row.month_name,
      income: parseFloat(row.income) || 0,
      expenses: parseFloat(row.expenses) || 0,
      investments: parseFloat(row.investments) || 0,
      savings: (parseFloat(row.income) || 0) - (parseFloat(row.expenses) || 0) - (parseFloat(row.investments) || 0)
    }));
    
    res.json({
      monthlyComparison: monthlyData
    });
  } catch (error) {
    next(error);
  }
});

// Get financial goals progress
router.get('/goals-progress', authenticateJWT, async (req, res, next) => {
  try {
    // Get future expenses progress
    const futureExpensesResult = await pool.query(`
      SELECT 
        name,
        total_amount,
        start_date,
        payment_date,
        monthly_contribution
      FROM future_expenses 
      WHERE user_id = $1
      ORDER BY payment_date ASC
    `, [req.user.id]);
    
    const goalsProgress = futureExpensesResult.rows.map(expense => {
      const startDate = new Date(expense.start_date);
      const paymentDate = new Date(expense.payment_date);
      const currentDate = new Date();
      
      const totalMonths = Math.max(1, Math.ceil((paymentDate - startDate) / (1000 * 60 * 60 * 24 * 30)));
      const elapsedMonths = Math.max(0, Math.ceil((currentDate - startDate) / (1000 * 60 * 60 * 24 * 30)));
      const progressMonths = Math.min(elapsedMonths, totalMonths);
      
      const savedAmount = progressMonths * expense.monthly_contribution;
      const progressPercentage = Math.min(100, (savedAmount / expense.total_amount) * 100);
      
      return {
        name: expense.name,
        targetAmount: parseFloat(expense.total_amount),
        savedAmount,
        progressPercentage: Math.round(progressPercentage * 100) / 100,
        monthlyContribution: parseFloat(expense.monthly_contribution),
        paymentDate: expense.payment_date
      };
    });
    
    res.json({
      goalsProgress
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;