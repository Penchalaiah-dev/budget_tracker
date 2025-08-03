const pool = require('../config/database');

async function processFutureExpenseContributions() {
  try {
    console.log('Processing future expense contributions...');
    
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth() + 1;
    const currentDay = currentDate.getDate();
    
    // Get all future expenses that should have contributions this month
    const futureExpensesResult = await pool.query(`
      SELECT * FROM future_expenses 
      WHERE start_date <= CURRENT_DATE AND payment_date > CURRENT_DATE
    `);
    
    let processedCount = 0;
    
    for (const expense of futureExpensesResult.rows) {
      // Check if contribution already exists for current month
      const dateKey = `${currentYear}${currentMonth.toString().padStart(2, '0')}01`;
      const contributionName = `Future Expense: ${expense.name}`;
      
      const existingResult = await pool.query(`
        SELECT id FROM transactions 
        WHERE user_id = $1 AND date_key >= $2 AND date_key <= $3 AND name = $4
      `, [
        expense.user_id, 
        `${currentYear}${currentMonth.toString().padStart(2, '0')}01`,
        `${currentYear}${currentMonth.toString().padStart(2, '0')}31`,
        contributionName
      ]);
      
      if (existingResult.rows.length > 0) {
        console.log(`Future expense contribution already exists for ${expense.name}`);
        continue;
      }
      
      // Find or create investment category for future expenses
      let categoryResult = await pool.query(`
        SELECT id FROM categories WHERE name = 'Future Expenses' AND type = 'investment'
      `);
      
      let categoryId;
      if (categoryResult.rows.length === 0) {
        const newCategoryResult = await pool.query(`
          INSERT INTO categories (name, type, icon, color) 
          VALUES ('Future Expenses', 'investment', '🎯', '#9B59B6')
          RETURNING id
        `);
        categoryId = newCategoryResult.rows[0].id;
      } else {
        categoryId = categoryResult.rows[0].id;
      }
      
      // Create the contribution transaction
      await pool.query(`
        INSERT INTO transactions (user_id, date_key, type, category_id, name, amount, description)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
      `, [
        expense.user_id,
        dateKey,
        'investment',
        categoryId,
        contributionName,
        expense.monthly_contribution,
        `Monthly contribution for ${expense.name}. Target: ₹${expense.total_amount} by ${expense.payment_date}`
      ]);
      
      processedCount++;
      console.log(`Created future expense contribution: ${expense.name} for user ${expense.user_id}`);
    }
    
    console.log(`Processed ${processedCount} future expense contributions`);
    return processedCount;
  } catch (error) {
    console.error('Error processing future expense contributions:', error);
    throw error;
  }
}

module.exports = {
  processFutureExpenseContributions
};