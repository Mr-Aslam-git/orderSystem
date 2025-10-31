const express = require('express');
const router = express.Router();
const Order = require('../models/Order');

// POST /orders - Create a new order
router.post('/', async (req, res) => {
  try {
    const { customerName, orderItems, totalAmount } = req.body;

    // 1. Validate required fields
    if (!customerName || !orderItems || !Array.isArray(orderItems) || orderItems.length === 0) {
      return res.status(400).json({ message: 'Missing required fields or invalid order items' });
    }

    // 2. Validate each order item
    for (const item of orderItems) {
      if (!item.productId || item.quantity == null || item.price == null || item.quantity <= 0 || item.price <= 0) {
        return res.status(400).json({ message: 'Invalid order item details' });
      }
    }

    // 3. Calculate total
    const calculatedTotal = orderItems.reduce(
      (sum, item) => sum + item.quantity * item.price,
      0
    );

    // 4. Optional: check if client-sent total matches calculated total
    if (totalAmount != null && Number(totalAmount) !== calculatedTotal) {
      return res.status(400).json({ message: 'Total amount mismatch' });
    }

    // 5. Create and save order
    const newOrder = new Order({
      customerName,
      orderItems,
      totalAmount: calculatedTotal
    });

    await newOrder.save();

    res.status(201).json({ message: '✅ Order created successfully', order: newOrder });
  } catch (error) {
    console.error(error);
    // if Mongoose validation error, send readable message:
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    res.status(500).json({ message: '❌ Internal Server Error' });
  }
});

module.exports = router;
