const express = require('express');
const mongoose = require('mongoose');
const Order = require('../models/Order');
const MenuItem = require('../models/MenuItem');
const { protect, adminOnly } = require('../middleware/auth');
const { calculateVoucherDiscount } = require('../utils/voucherHelper');

const router = express.Router();

const DELIVERY_FEE_PKR = 150;
const CANCELLABLE_STAGES = ['Order Placed', 'Prep'];

function buildOrderLookupQuery(rawId) {
  const param = String(rawId || '').trim();
  return mongoose.Types.ObjectId.isValid(param)
    ? { $or: [{ _id: param }, { orderNumber: param.toUpperCase() }] }
    : { orderNumber: param.toUpperCase() };
}

async function generateOrderNumber() {
  const count = await Order.countDocuments();
  let candidate = `QB-${1001 + count}`;
  let exists = await Order.exists({ orderNumber: candidate });
  let offset = 1;
  while (exists) {
    candidate = `QB-${1001 + count + offset}`;
    exists = await Order.exists({ orderNumber: candidate });
    offset += 1;
  }
  return candidate;
}

// POST /api/orders (Authenticated Customer Checkout)
router.post('/', protect, async (req, res) => {
  try {
    const {
      deliveryType = 'delivery',
      deliveryAddress,
      phone,
      customerName,
      items,
      voucherCode,
    } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Your cart is empty' });
    }

    if (!phone || !String(phone).trim()) {
      return res.status(400).json({ message: 'Phone number is required to place an order' });
    }

    if (!deliveryAddress) {
      return res.status(400).json({ message: 'Delivery address or pickup branch is required' });
    }

    const menuIds = items.map((i) => i.menuItem).filter(Boolean);
    const dbItems = await MenuItem.find({ _id: { $in: menuIds } });
    const dbItemMap = new Map(dbItems.map((doc) => [String(doc._id), doc]));

    const verifiedItems = [];
    let subtotal = 0;

    for (const cartItem of items) {
      const dbMenu = dbItemMap.get(String(cartItem.menuItem));
      if (!dbMenu) {
        return res.status(400).json({ message: `Menu item not found: ${cartItem.name || 'Unknown'}` });
      }
      if (!dbMenu.isAvailable) {
        return res.status(400).json({ message: `${dbMenu.name} is currently unavailable` });
      }

      const quantity = Math.max(1, Number(cartItem.quantity) || 1);
      let unitPrice = dbMenu.basePrice;
      let optionName = cartItem.optionName || 'Regular';

      if (Array.isArray(dbMenu.options) && dbMenu.options.length > 0) {
        const matchedOption =
          dbMenu.options.find((opt) => opt.name === cartItem.optionName) || dbMenu.options[0];
        unitPrice = matchedOption.price;
        optionName = matchedOption.name;
      }

      subtotal += unitPrice * quantity;

      verifiedItems.push({
        menuItem: dbMenu._id,
        name: dbMenu.name,
        optionName,
        price: unitPrice,
        quantity,
        kitchenInstructions: cartItem.kitchenInstructions
          ? String(cartItem.kitchenInstructions).slice(0, 200)
          : '',
      });
    }

    let discount = 0;
    let appliedCode = null;
    if (voucherCode && String(voucherCode).trim()) {
      const voucherResult = await calculateVoucherDiscount(voucherCode, subtotal);
      discount = voucherResult.discount;
      appliedCode = voucherResult.voucher.code;
    }

    const deliveryFee = deliveryType === 'delivery' ? DELIVERY_FEE_PKR : 0;
    const totalAmount = Math.max(0, subtotal - discount + deliveryFee);
    const orderNumber = await generateOrderNumber();

    const order = await Order.create({
      orderNumber,
      user: req.user._id,
      customerName: customerName
        ? String(customerName).trim()
        : req.user.name || 'Customer',
      deliveryType,
      deliveryAddress,
      phone: String(phone).trim(),
      items: verifiedItems,
      voucherCode: appliedCode,
      discount,
      deliveryFee,
      totalAmount,
      paymentMethod: 'COD',
      status: 'Order Placed',
      statusHistory: [{ status: 'Order Placed', timestamp: new Date() }],
    });

    return res.status(201).json(order);
  } catch (error) {
    return res
      .status(error.statusCode || 500)
      .json({ message: error.message || 'Failed to place order' });
  }
});

// GET /api/orders/my-orders (Authenticated user)
router.get('/my-orders', protect, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    return res.json(orders);
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch your orders' });
  }
});

// GET /api/orders/stats (Admin Dashboard Metrics)
router.get('/stats', protect, adminOnly, async (_req, res) => {
  try {
    const [revenueResult, totalOrders, activeOrders, totalMenuItems] = await Promise.all([
      Order.aggregate([
        { $match: { status: { $ne: 'Cancelled' } } },
        { $group: { _id: null, totalRevenue: { $sum: '$totalAmount' } } },
      ]),
      Order.countDocuments(),
      Order.countDocuments({ status: { $nin: ['Delivered', 'Cancelled'] } }),
      MenuItem.countDocuments(),
    ]);

    const totalRevenue = revenueResult[0]?.totalRevenue || 0;
    return res.json({
      totalRevenue,
      totalOrders,
      activeOrders,
      totalMenuItems,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch dashboard stats' });
  }
});

// GET /api/orders (Admin all orders with status filter)
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const { status } = req.query;
    const filter = {};

    if (status && status !== 'All') {
      if (status === 'Active') {
        filter.status = { $nin: ['Delivered', 'Cancelled'] };
      } else {
        filter.status = status;
      }
    }

    const orders = await Order.find(filter)
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 });

    return res.json(orders);
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch orders' });
  }
});

// GET /api/orders/:id (Live Order Tracker by Mongo _id or QB-XXXX orderNumber)
router.get('/:id', async (req, res) => {
  try {
    const order = await Order.findOne(buildOrderLookupQuery(req.params.id)).populate(
      'user',
      'name email phone'
    );
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    return res.json(order);
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch order' });
  }
});

// PATCH /api/orders/:id/cancel (Authenticated Customer/Owner self-service cancellation)
router.patch('/:id/cancel', protect, async (req, res) => {
  try {
    const order = await Order.findOne(buildOrderLookupQuery(req.params.id));

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    const isOwner = order.user && String(order.user) === String(req.user._id);
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'You are not authorized to cancel this order' });
    }

    if (order.status === 'Cancelled') {
      return res.status(400).json({ message: 'This order is already cancelled' });
    }

    if (!CANCELLABLE_STAGES.includes(order.status)) {
      return res.status(400).json({
        message:
          'Order cannot be cancelled online once baking has started. Please contact QuickBite support at 0300-1112233.',
      });
    }

    const rawReason = req.body?.reason;
    order.status = 'Cancelled';
    order.cancelReason =
      rawReason && String(rawReason).trim()
        ? String(rawReason).trim().slice(0, 200)
        : 'Cancelled by customer';
    order.cancelledBy = isAdmin ? 'admin' : 'customer';
    order.statusHistory.push({ status: 'Cancelled', timestamp: new Date() });
    await order.save();

    await order.populate('user', 'name email phone');
    return res.json(order);
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to cancel order' });
  }
});

// PATCH /api/orders/:id/status (Admin: advance stage or set specific status)
router.patch('/:id/status', protect, adminOnly, async (req, res) => {
  try {
    const { action, status, reason } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    let nextStatus = status;

    if (action === 'advance') {
      const currentIdx = Order.ORDER_STAGES.indexOf(order.status);
      if (currentIdx === -1) {
        return res.status(400).json({
          message: `Cannot advance order from status "${order.status}"`,
        });
      }
      if (currentIdx >= Order.ORDER_STAGES.length - 1) {
        return res.status(400).json({ message: 'Order is already Delivered' });
      }
      nextStatus = Order.ORDER_STAGES[currentIdx + 1];
    }

    if (!nextStatus || !Order.ORDER_STATUSES.includes(nextStatus)) {
      return res.status(400).json({ message: 'Invalid order status' });
    }

    if (order.status !== nextStatus) {
      order.status = nextStatus;
      if (nextStatus === 'Cancelled') {
        order.cancelledBy = 'admin';
        order.cancelReason =
          reason && String(reason).trim()
            ? String(reason).trim().slice(0, 200)
            : order.cancelReason || 'Cancelled by admin';
      } else {
        order.cancelledBy = null;
        order.cancelReason = '';
      }
      order.statusHistory.push({ status: nextStatus, timestamp: new Date() });
      await order.save();
    }

    await order.populate('user', 'name email phone');
    return res.json(order);
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to update order status' });
  }
});

module.exports = router;
