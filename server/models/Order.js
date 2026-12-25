const mongoose = require('mongoose');

const ORDER_STAGES = [
  'Order Placed',
  'Prep',
  'Bake',
  'Quality Check',
  'Out for Delivery',
  'Delivered',
];

const ORDER_STATUSES = [...ORDER_STAGES, 'Cancelled'];

const orderItemSchema = new mongoose.Schema(
  {
    menuItem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'MenuItem',
      required: true,
    },
    name: { type: String, required: true },
    optionName: { type: String, default: 'Regular' },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    kitchenInstructions: { type: String, maxlength: 200, default: '' },
  },
  { _id: false }
);

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ORDER_STATUSES,
      required: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      unique: true,
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    customerName: {
      type: String,
      trim: true,
      default: 'Guest Customer',
    },
    deliveryType: {
      type: String,
      enum: ['delivery', 'pickup'],
      required: true,
      default: 'delivery',
    },
    deliveryAddress: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },
    items: {
      type: [orderItemSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'Order must contain at least one item',
      },
    },
    voucherCode: {
      type: String,
      uppercase: true,
      trim: true,
      default: null,
    },
    discount: {
      type: Number,
      default: 0,
      min: 0,
    },
    deliveryFee: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    paymentMethod: {
      type: String,
      enum: ['COD'],
      default: 'COD',
    },
    status: {
      type: String,
      enum: ORDER_STATUSES,
      default: 'Order Placed',
    },
    cancelReason: {
      type: String,
      trim: true,
      maxlength: 200,
      default: '',
    },
    cancelledBy: {
      type: String,
      enum: ['customer', 'admin', null],
      default: null,
    },
    statusHistory: [statusHistorySchema],
  },
  { timestamps: true }
);

const Order = mongoose.models.Order || mongoose.model('Order', orderSchema);
Order.ORDER_STAGES = ORDER_STAGES;
Order.ORDER_STATUSES = ORDER_STATUSES;

module.exports = Order;
