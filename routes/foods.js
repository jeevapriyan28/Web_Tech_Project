const express = require('express');
const router = express.Router();
const Food = require('../models/Food');

// Get all food items
router.get('/', async (req, res) => {
  try {
    const foods = await Food.find({ available: true }).sort({ createdAt: -1 });
    res.json(foods);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get food by ID
router.get('/:id', async (req, res) => {
  try {
    const food = await Food.findById(req.params.id);
    if (!food) {
      return res.status(404).json({ error: 'Food item not found' });
    }
    res.json(food);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get foods by category
router.get('/category/:category', async (req, res) => {
  try {
    const foods = await Food.find({ 
      category: req.params.category,
      available: true 
    });
    res.json(foods);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

