const express = require('express');
const User = require('../models/User');
const { protect, generateToken } = require('../middleware/auth');

const router = express.Router();

function formatUserResponse(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    savedAddresses: user.savedAddresses || [],
  };
}

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(400).json({ message: 'An account with this email already exists' });
    }

    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      password,
      phone: phone ? String(phone).trim() : '',
      role: 'customer',
    });

    const token = generateToken(user._id);
    return res.status(201).json({ token, user: formatUserResponse(user) });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Registration failed' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select('+password');

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = generateToken(user._id);
    return res.json({ token, user: formatUserResponse(user) });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Login failed' });
  }
});

// GET /api/auth/me
router.get('/me', protect, async (req, res) => {
  return res.json({ user: formatUserResponse(req.user) });
});

// POST /api/auth/addresses
router.post('/addresses', protect, async (req, res) => {
  try {
    const { label, address, street, area, floor, lat, lng } = req.body;
    if (!address || !String(address).trim()) {
      return res.status(400).json({ message: 'Address is required' });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.savedAddresses.push({
      label: ['Home', 'Office', 'Other'].includes(label) ? label : 'Home',
      address: String(address).trim(),
      street: street ? String(street).trim() : '',
      area: area ? String(area).trim() : '',
      floor: floor ? String(floor).trim() : '',
      lat: typeof lat === 'number' ? lat : 31.5204,
      lng: typeof lng === 'number' ? lng : 74.3587,
    });

    await user.save();
    return res.status(201).json({ savedAddresses: user.savedAddresses });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to save address' });
  }
});

// DELETE /api/auth/addresses/:addressId
router.delete('/addresses/:addressId', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.savedAddresses = user.savedAddresses.filter(
      (addr) => String(addr._id) !== String(req.params.addressId)
    );
    await user.save();
    return res.json({ savedAddresses: user.savedAddresses });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to remove address' });
  }
});

module.exports = router;
