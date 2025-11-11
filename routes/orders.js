const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Customer = require('../models/Customer');
const Food = require('../models/Food');

// Create new order
router.post('/', async (req, res) => {
  try {
    const { customerInfo, items } = req.body;

    // Create or find customer
    let customer = await Customer.findOne({ email: customerInfo.email });
    if (!customer) {
      customer = new Customer(customerInfo);
      await customer.save();
    } else {
      // Update customer info
      customer.name = customerInfo.name;
      customer.phone = customerInfo.phone;
      customer.address = customerInfo.address;
      await customer.save();
    }

    // Calculate total and validate items
    let totalAmount = 0;
    const orderItems = [];

    for (const item of items) {
      const food = await Food.findById(item.foodId);
      if (!food || !food.available) {
        return res.status(400).json({ error: `Food item ${item.foodId} not available` });
      }
      totalAmount += food.price * item.quantity;
      orderItems.push({
        foodId: food._id,
        name: food.name,
        quantity: item.quantity,
        price: food.price
      });
    }

    // Create order
    const order = new Order({
      customerId: customer._id,
      items: orderItems,
      totalAmount: totalAmount,
      deliveryAddress: customerInfo.address,
      phone: customerInfo.phone
    });

    await order.save();
    await order.populate('customerId');

    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all orders
router.get('/', async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('customerId')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get order by ID
router.get('/:id', async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('customerId')
      .populate('items.foodId');
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get orders by customer email
router.get('/customer/:email', async (req, res) => {
  try {
    const customer = await Customer.findOne({ email: req.params.email });
    if (!customer) {
      return res.json([]);
    }
    const orders = await Order.find({ customerId: customer._id })
      .populate('customerId')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update order status
router.patch('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('customerId');
    
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

