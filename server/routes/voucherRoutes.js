const express = require('express');
const Voucher = require('../models/Voucher');
const { protect, adminOnly } = require('../middleware/auth');
const { calculateVoucherDiscount } = require('../utils/voucherHelper');

const router = express.Router();

// POST /api/vouchers/validate (Public)
router.post('/validate', async (req, res) => {
  try {
    const { code, subtotal = 0 } = req.body;
    if (!code || !String(code).trim()) {
      return res.status(400).json({ message: 'Please enter a voucher code' });
    }

    const { voucher, discount } = await calculateVoucherDiscount(code, Number(subtotal) || 0);

    return res.json({
      valid: true,
      voucher: {
        _id: voucher._id,
        code: voucher.code,
        discountType: voucher.discountType,
        value: voucher.value,
        minOrder: voucher.minOrder,
      },
      discount,
    });
  } catch (error) {
    return res.status(error.statusCode || 400).json({
      valid: false,
      message: error.message || 'Invalid voucher code',
    });
  }
});

// GET /api/vouchers (Admin)
router.get('/', protect, adminOnly, async (_req, res) => {
  try {
    const vouchers = await Voucher.find().sort({ createdAt: -1 });
    return res.json(vouchers);
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch vouchers' });
  }
});

// POST /api/vouchers (Admin)
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const { code, discountType, value, minOrder, isActive } = req.body;
    if (!code || !discountType || value === undefined) {
      return res.status(400).json({ message: 'Code, discount type, and value are required' });
    }

    const normalizedCode = String(code).trim().toUpperCase();
    const existing = await Voucher.findOne({ code: normalizedCode });
    if (existing) {
      return res.status(400).json({ message: `Voucher "${normalizedCode}" already exists` });
    }

    const voucher = await Voucher.create({
      code: normalizedCode,
      discountType,
      value: Number(value),
      minOrder: Number(minOrder) || 0,
      isActive: isActive !== undefined ? Boolean(isActive) : true,
    });

    return res.status(201).json(voucher);
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Failed to create voucher' });
  }
});

// PATCH /api/vouchers/:id (Admin)
router.patch('/:id', protect, adminOnly, async (req, res) => {
  try {
    const updates = { ...req.body };
    if (updates.code) {
      updates.code = String(updates.code).trim().toUpperCase();
    }
    if (updates.value !== undefined) {
      updates.value = Number(updates.value);
    }
    if (updates.minOrder !== undefined) {
      updates.minOrder = Number(updates.minOrder);
    }

    const voucher = await Voucher.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!voucher) {
      return res.status(404).json({ message: 'Voucher not found' });
    }
    return res.json(voucher);
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Failed to update voucher' });
  }
});

// DELETE /api/vouchers/:id (Admin)
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const voucher = await Voucher.findByIdAndDelete(req.params.id);
    if (!voucher) {
      return res.status(404).json({ message: 'Voucher not found' });
    }
    return res.json({ message: 'Voucher deleted successfully', id: req.params.id });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to delete voucher' });
  }
});

module.exports = router;
