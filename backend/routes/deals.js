const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { v4: uuidv4 } = require('uuid');
const auth = require('../middleware/auth');

// Create Deal
router.post('/', auth, async (req, res) => {
  try {
    const { title, description, amount, client_name, status } = req.body;

    if (!title || !client_name) {
      return res.status(400).json({ message: 'Title and client name are required' });
    }

    const id = uuidv4();
    const dealStatus = status || 'Pending';

    const result = await pool.query(
      `INSERT INTO deals (id, title, description, amount, client_name, status, user_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [id, title, description, amount, client_name, dealStatus, req.user.id]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get All Deals
router.get('/', auth, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM deals WHERE user_id = $1 ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get Single Deal
router.get('/:id', auth, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM deals WHERE id = $1 AND user_id = $2',
      [req.params.id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Deal not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Update Deal
router.put('/:id', auth, async (req, res) => {
  try {
    const { title, description, amount, client_name, status } = req.body;

    const result = await pool.query(
      `UPDATE deals 
       SET title = $1, description = $2, amount = $3, 
           client_name = $4, status = $5, updated_at = NOW()
       WHERE id = $6 AND user_id = $7 RETURNING *`,
      [title, description, amount, client_name, status, req.params.id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Deal not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Delete Deal
router.delete('/:id', auth, async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM deals WHERE id = $1 AND user_id = $2 RETURNING *',
      [req.params.id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Deal not found' });
    }

    res.json({ message: 'Deal deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;