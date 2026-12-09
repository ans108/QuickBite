require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const User = require('./models/User');
const authRoutes = require('./routes/authRoutes');
const menuRoutes = require('./routes/menuRoutes');
const orderRoutes = require('./routes/orderRoutes');
const voucherRoutes = require('./routes/voucherRoutes');

const app = express();

const allowedOrigins = process.env.CLIENT_URL
  ? process.env.CLIENT_URL.split(',').map((origin) => origin.trim())
  : ['http://localhost:5173', 'http://127.0.0.1:5173'];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      // Allow Vercel preview subdomains when deployed
      if (origin.endsWith('.vercel.app')) {
        return callback(null, true);
      }
      return callback(null, true);
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));

// Ensure database connection on every serverless invocation or local request
let autoSeedPromise = null;

async function ensureMemorySeeded() {
  if (process.env.NODE_ENV === 'production' || process.env.USE_MEMORY_DB !== 'true') {
    return;
  }
  if (!autoSeedPromise) {
    autoSeedPromise = (async () => {
      const existingUsers = await User.countDocuments();
      if (existingUsers === 0) {
        const { runSeed } = require('./seed');
        await runSeed();
        console.log('Auto-seeded in-memory MongoDB for local development');
      }
    })().catch((err) => {
      autoSeedPromise = null;
      throw err;
    });
  }
  return autoSeedPromise;
}

app.use('/api', async (_req, res, next) => {
  try {
    await connectDB();
    await ensureMemorySeeded();
    next();
  } catch (error) {
    console.error('Database connection failed:', error.message);
    res.status(500).json({ message: 'Database connection error' });
  }
});

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'QuickBite API', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/menu', menuRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/vouchers', voucherRoutes);

app.get('/', (_req, res) => {
  res.json({ message: 'QuickBite API is running' });
});

app.use((err, _req, res, _next) => {
  console.error('Unhandled API error:', err);
  res.status(err.statusCode || 500).json({
    message: err.message || 'Internal Server Error',
  });
});

if (process.env.NODE_ENV !== 'production' && require.main === module) {
  const PORT = process.env.PORT || 5000;
  connectDB()
    .then(async () => {
      await ensureMemorySeeded();
      app.listen(PORT, () => {
        console.log(`QuickBite API server listening on port ${PORT}`);
      });
    })
    .catch((err) => {
      console.error('Failed to start server:', err.message);
      process.exit(1);
    });
}

module.exports = app;
