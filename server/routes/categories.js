const express = require('express');
const pool = require('../config/database');
const { authenticateJWT } = require('../middleware/auth');
const { validate, schemas } = require('../middleware/validation');

const router = express.Router();

// Get all categories
router.get('/', authenticateJWT, async (req, res, next) => {
  try {
    const { type } = req.query;
    
    let query = 'SELECT * FROM categories';
    let params = [];
    
    if (type) {
      query += ' WHERE type = $1';
      params.push(type);
    }
    
    query += ' ORDER BY name';
    
    const result = await pool.query(query, params);
    
    res.json({
      categories: result.rows
    });
  } catch (error) {
    next(error);
  }
});

// Create category
router.post('/', authenticateJWT, validate(schemas.category), async (req, res, next) => {
  try {
    const { name, type, icon, color } = req.body;
    
    const result = await pool.query(
      'INSERT INTO categories (name, type, icon, color) VALUES ($1, $2, $3, $4) RETURNING *',
      [name, type, icon || null, color || null]
    );
    
    res.status(201).json({
      message: 'Category created successfully',
      category: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
});

// Update category
router.put('/:id', authenticateJWT, validate(schemas.category), async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, type, icon, color } = req.body;
    
    const result = await pool.query(
      'UPDATE categories SET name = $1, type = $2, icon = $3, color = $4 WHERE id = $5 RETURNING *',
      [name, type, icon || null, color || null, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Category not found' });
    }
    
    res.json({
      message: 'Category updated successfully',
      category: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
});

// Delete category
router.delete('/:id', authenticateJWT, async (req, res, next) => {
  try {
    const { id } = req.params;
    
    // Check if category is used in transactions
    const transactionCheck = await pool.query('SELECT COUNT(*) FROM transactions WHERE category_id = $1', [id]);
    
    if (parseInt(transactionCheck.rows[0].count) > 0) {
      return res.status(400).json({ 
        error: 'Cannot delete category that is used in transactions' 
      });
    }
    
    const result = await pool.query('DELETE FROM categories WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Category not found' });
    }
    
    res.json({ message: 'Category deleted successfully' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;