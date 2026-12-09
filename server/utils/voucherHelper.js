const Voucher = require('../models/Voucher');

/**
 * Validates a voucher code against an order subtotal and computes the Rs. discount.
 */
async function calculateVoucherDiscount(rawCode, subtotal) {
  if (!rawCode || !String(rawCode).trim()) {
    return { voucher: null, discount: 0 };
  }

  const code = String(rawCode).trim().toUpperCase();
  const voucher = await Voucher.findOne({ code });

  if (!voucher) {
    const err = new Error(`Voucher "${code}" was not found`);
    err.statusCode = 404;
    throw err;
  }

  if (!voucher.isActive) {
    const err = new Error(`Voucher "${code}" is currently inactive`);
    err.statusCode = 400;
    throw err;
  }

  if (subtotal < voucher.minOrder) {
    const err = new Error(
      `Minimum order of Rs. ${voucher.minOrder.toLocaleString()} required for ${code}`
    );
    err.statusCode = 400;
    throw err;
  }

  let discount =
    voucher.discountType === 'percent'
      ? Math.round((subtotal * voucher.value) / 100)
      : Math.round(voucher.value);

  discount = Math.max(0, Math.min(discount, subtotal));
  return { voucher, discount };
}

module.exports = { calculateVoucherDiscount };
