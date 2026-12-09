require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const MenuItem = require('./models/MenuItem');
const Voucher = require('./models/Voucher');
const Order = require('./models/Order');
const { menuItems, vouchers, defaultUsers } = require('./data/seedData');

async function runSeed() {
  await connectDB();

  await Promise.all([
    User.deleteMany({}),
    MenuItem.deleteMany({}),
    Voucher.deleteMany({}),
    Order.deleteMany({}),
  ]);

  const createdUsers = [];
  for (const userData of defaultUsers) {
    const user = await User.create(userData);
    createdUsers.push(user);
  }

  const createdMenu = await MenuItem.insertMany(menuItems);
  const createdVouchers = await Voucher.insertMany(vouchers);

  // Create one realistic sample active order for immediate Admin / Tracking preview
  const customer = createdUsers.find((u) => u.role === 'customer');
  const alfredoPasta = createdMenu.find((m) => m.name.includes('ALFREDO PASTA'));
  const tikkaPizza = createdMenu.find((m) => m.name.includes('CREAMY TIKKA'));

  if (customer && alfredoPasta && tikkaPizza) {
    await Order.create({
      orderNumber: 'QB-1001',
      user: customer._id,
      customerName: customer.name,
      deliveryType: 'delivery',
      deliveryAddress: customer.savedAddresses[0],
      phone: customer.phone,
      items: [
        {
          menuItem: alfredoPasta._id,
          name: alfredoPasta.name,
          optionName: alfredoPasta.options[0].name,
          price: alfredoPasta.options[0].price,
          quantity: 1,
          kitchenInstructions: 'Extra parmesan please',
        },
        {
          menuItem: tikkaPizza._id,
          name: tikkaPizza.name,
          optionName: tikkaPizza.options[1].name,
          price: tikkaPizza.options[1].price,
          quantity: 1,
          kitchenInstructions: '',
        },
      ],
      voucherCode: 'WELCOME200',
      discount: 200,
      deliveryFee: 150,
      totalAmount: 2150,
      paymentMethod: 'COD',
      status: 'Bake',
      statusHistory: [
        { status: 'Order Placed', timestamp: new Date(Date.now() - 12 * 60000) },
        { status: 'Prep', timestamp: new Date(Date.now() - 8 * 60000) },
        { status: 'Bake', timestamp: new Date(Date.now() - 3 * 60000) },
      ],
    });
  }

  return {
    users: createdUsers.length,
    menuItems: createdMenu.length,
    vouchers: createdVouchers.length,
  };
}

if (require.main === module) {
  runSeed()
    .then((summary) => {
      console.log('QuickBite database seeded successfully:', summary);
      return mongoose.disconnect();
    })
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Seed error:', err);
      process.exit(1);
    });
}

module.exports = { runSeed };
