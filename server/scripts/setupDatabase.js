require('dotenv').config();
const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

// Use individual database parameters to avoid connection string parsing issues
const poolConfig = {
  user: String(process.env.DB_USER || 'postgres'),
  host: String(process.env.DB_HOST || 'localhost'),
  database: String(process.env.DB_NAME || 'budget_tracker'),
  password: String(process.env.DB_PASSWORD || ''),
  port: parseInt(process.env.DB_PORT || '5432', 10),
};

console.log('Database configuration:', {
  user: poolConfig.user,
  host: poolConfig.host,
  database: poolConfig.database,
  password: poolConfig.password ? '***' + poolConfig.password.slice(-2) : '(empty)',
  passwordLength: poolConfig.password.length,
  port: poolConfig.port
});

console.log('Environment variables check:');
console.log('DB_PASSWORD exists:', !!process.env.DB_PASSWORD);
console.log('DB_PASSWORD length:', process.env.DB_PASSWORD ? process.env.DB_PASSWORD.length : 0);

const pool = new Pool(poolConfig);

async function setupDatabase() {
  try {
    console.log('Setting up database...');
    
    // Read and execute schema
    const schemaPath = path.join(__dirname, '../database/schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    
    await pool.query(schema);
    console.log('Database schema created successfully');
    
    // Populate date dimension for 5 years (current year ± 2)
    await populateDateDimension();
    console.log('Date dimension populated');
    
    // Insert default categories
    await insertDefaultCategories();
    console.log('Default categories inserted');
    
    console.log('Database setup completed successfully');
  } catch (error) {
    console.error('Error setting up database:', error);
    throw error;
  } finally {
    await pool.end();
  }
}

async function populateDateDimension() {
  const currentYear = new Date().getFullYear();
  const startYear = currentYear - 2;
  const endYear = currentYear + 2;
  
  for (let year = startYear; year <= endYear; year++) {
    for (let month = 1; month <= 12; month++) {
      const daysInMonth = new Date(year, month, 0).getDate();
      
      for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month - 1, day);
        const dateKey = `${year}${month.toString().padStart(2, '0')}${day.toString().padStart(2, '0')}`;
        const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                           'July', 'August', 'September', 'October', 'November', 'December'];
        
        const quarter = Math.ceil(month / 3);
        const isWeekend = date.getDay() === 0 || date.getDay() === 6;
        const isMonthEnd = day === daysInMonth;
        const isYearEnd = month === 12 && day === 31;
        
        await pool.query(`
          INSERT INTO date_dimension 
          (date_key, full_date, year, month, day, month_name, quarter, is_weekend, is_month_end, is_year_end)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
          ON CONFLICT (date_key) DO NOTHING
        `, [dateKey, date, year, month, day, monthNames[month-1], quarter, isWeekend, isMonthEnd, isYearEnd]);
      }
    }
  }
}

async function insertDefaultCategories() {
  const defaultCategories = [
    // Expense categories
    { name: 'Food & Dining', type: 'expense', icon: '🍽️', color: '#FF6B6B' },
    { name: 'Transportation', type: 'expense', icon: '🚗', color: '#4ECDC4' },
    { name: 'Shopping', type: 'expense', icon: '🛍️', color: '#45B7D1' },
    { name: 'Entertainment', type: 'expense', icon: '🎬', color: '#96CEB4' },
    { name: 'Bills & Utilities', type: 'expense', icon: '💡', color: '#FFEAA7' },
    { name: 'Healthcare', type: 'expense', icon: '🏥', color: '#DDA0DD' },
    { name: 'Education', type: 'expense', icon: '📚', color: '#98D8C8' },
    { name: 'Travel', type: 'expense', icon: '✈️', color: '#F7DC6F' },
    { name: 'Rent', type: 'expense', icon: '🏠', color: '#BB8FCE' },
    { name: 'Insurance', type: 'expense', icon: '🛡️', color: '#85C1E9' },
    
    // Income categories
    { name: 'Salary', type: 'income', icon: '💰', color: '#58D68D' },
    { name: 'Freelance', type: 'income', icon: '💻', color: '#5DADE2' },
    { name: 'Business', type: 'income', icon: '🏢', color: '#F8C471' },
    { name: 'Rental Income', type: 'income', icon: '🏘️', color: '#82E0AA' },
    { name: 'Investment Returns', type: 'income', icon: '📈', color: '#AED6F1' },
    { name: 'Bonus', type: 'income', icon: '🎁', color: '#F9E79F' },
    
    // Investment categories
    { name: 'Mutual Funds', type: 'investment', icon: '📊', color: '#AF7AC5' },
    { name: 'Fixed Deposits', type: 'investment', icon: '🏦', color: '#85C1E9' },
    { name: 'PPF', type: 'investment', icon: '🔐', color: '#58D68D' },
    { name: 'Stocks', type: 'investment', icon: '📈', color: '#FF7675' },
    { name: 'Gold', type: 'investment', icon: '🏆', color: '#FDCB6E' },
    { name: 'Real Estate', type: 'investment', icon: '🏘️', color: '#6C5CE7' },
    { name: 'Future Goal', type: 'investment', icon: '🎯', color: '#10B981' }
  ];
  
  for (const category of defaultCategories) {
    await pool.query(`
      INSERT INTO categories (name, type, icon, color)
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (name) DO NOTHING
    `, [category.name, category.type, category.icon, category.color]);
  }
}

if (require.main === module) {
  require('dotenv').config();
  setupDatabase().catch(console.error);
}

module.exports = { setupDatabase };