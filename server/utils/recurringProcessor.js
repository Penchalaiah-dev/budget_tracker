const pool = require('../config/database');

async function processRecurringTransactions() {
  try {
    console.log('Processing recurring transactions...');
    
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth() + 1;
    const currentDay = currentDate.getDate();
    
    // Get all active recurring transactions
    const recurringResult = await pool.query(`
      SELECT rt.*, c.name as category_name
      FROM recurring_transactions rt
      LEFT JOIN categories c ON rt.category_id = c.id
      WHERE rt.is_active = true
    `);
    
    let processedCount = 0;
    
    for (const recurring of recurringResult.rows) {
      // Check if we should process this recurring transaction
      const shouldProcess = recurring.day_of_month <= currentDay;
      
      if (!shouldProcess) continue;
      
      // Check if already processed for current month
      const dateKey = `${currentYear}${currentMonth.toString().padStart(2, '0')}${recurring.day_of_month.toString().padStart(2, '0')}`;
      
      const existingResult = await pool.query(`
        SELECT id FROM transactions 
        WHERE user_id = $1 AND date_key = $2 AND name = $3 AND amount = $4
      `, [recurring.user_id, dateKey, recurring.name, recurring.amount]);
      
      if (existingResult.rows.length > 0) {
        console.log(`Recurring transaction already exists for ${recurring.name} on ${dateKey}`);
        continue;
      }
      
      // Create the transaction
      await pool.query(`
        INSERT INTO transactions (user_id, date_key, type, category_id, name, amount, description)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
      `, [
        recurring.user_id,
        dateKey,
        recurring.type,
        recurring.category_id,
        recurring.name,
        recurring.amount,
        recurring.description ? `${recurring.description} (Auto-generated from recurring)` : 'Auto-generated from recurring transaction'
      ]);
      
      processedCount++;
      console.log(`Created recurring transaction: ${recurring.name} for user ${recurring.user_id}`);
    }
    
    console.log(`Processed ${processedCount} recurring transactions`);
    return processedCount;
  } catch (error) {
    console.error('Error processing recurring transactions:', error);
    throw error;
  }
}

module.exports = {
  processRecurringTransactions
};