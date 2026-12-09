const express = require('express');
const MenuItem = require('../models/MenuItem');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

function isValidImageSource(value) {
  if (!value || typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (/^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

// GET /api/menu
router.get('/', async (req, res) => {
  try {
    const { category, search, all } = req.query;
    const filter = {};

    if (all !== 'true') {
      filter.isAvailable = true;
    }

    if (category && category.toUpperCase() !== 'ALL') {
      filter.category = category.toUpperCase();
    }

    if (search && String(search).trim()) {
      const regex = new RegExp(String(search).trim(), 'i');
      filter.$or = [
        { name: regex },
        { description: regex },
        { category: regex },
        { subCategory: regex },
      ];
    }

    const items = await MenuItem.find(filter).sort({ category: 1, subCategory: 1, createdAt: 1 });
    return res.json(items);
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch menu items' });
  }
});

// GET /api/menu/:id
router.get('/:id', async (req, res) => {
  try {
    const item = await MenuItem.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Menu item not found' });
    }
    return res.json(item);
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch menu item' });
  }
});

// POST /api/menu (Admin)
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const {
      name,
      category,
      subCategory,
      description,
      image,
      basePrice,
      options,
      badges,
      isAvailable,
    } = req.body;

    if (!name || !category || !description || !image || basePrice === undefined) {
      return res.status(400).json({
        message: 'Name, category, description, image, and base price are required',
      });
    }

    if (!isValidImageSource(image)) {
      return res.status(400).json({
        message: 'Please provide a valid image URL or Base64 image data URI',
      });
    }

    const sanitizedOptions = Array.isArray(options)
      ? options
          .filter((opt) => opt && opt.name && opt.price !== undefined && opt.price !== '')
          .map((opt) => ({ name: String(opt.name).trim(), price: Number(opt.price) }))
      : [];

    const item = await MenuItem.create({
      name: String(name).trim(),
      category: String(category).trim().toUpperCase(),
      subCategory: subCategory ? String(subCategory).trim().toUpperCase() : '',
      description: String(description).trim(),
      image: String(image).trim(),
      basePrice: Number(basePrice),
      options: sanitizedOptions,
      badges: Array.isArray(badges) ? badges : [],
      isAvailable: isAvailable !== undefined ? Boolean(isAvailable) : true,
    });

    return res.status(201).json(item);
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Failed to create menu item' });
  }
});

// PUT /api/menu/:id (Admin full update)
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const updates = { ...req.body };
    if (updates.category) {
      updates.category = String(updates.category).trim().toUpperCase();
    }
    if (updates.subCategory !== undefined) {
      updates.subCategory = String(updates.subCategory).trim().toUpperCase();
    }
    if (updates.image !== undefined) {
      if (!isValidImageSource(updates.image)) {
        return res.status(400).json({
          message: 'Please provide a valid image URL or Base64 image data URI',
        });
      }
      updates.image = String(updates.image).trim();
    }
    if (updates.basePrice !== undefined) {
      updates.basePrice = Number(updates.basePrice);
    }
    if (Array.isArray(updates.options)) {
      updates.options = updates.options
        .filter((opt) => opt && opt.name && opt.price !== undefined && opt.price !== '')
        .map((opt) => ({ name: String(opt.name).trim(), price: Number(opt.price) }));
    }

    const item = await MenuItem.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!item) {
      return res.status(404).json({ message: 'Menu item not found' });
    }
    return res.json(item);
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Failed to update menu item' });
  }
});

// PATCH /api/menu/:id (Admin quick price edit / availability toggle)
router.patch('/:id', protect, adminOnly, async (req, res) => {
  try {
    const allowedFields = ['basePrice', 'options', 'isAvailable', 'badges', 'name'];
    const updates = {};

    for (const key of allowedFields) {
      if (req.body[key] !== undefined) {
        updates[key] = req.body[key];
      }
    }

    if (updates.image !== undefined) {
      if (!isValidImageSource(updates.image)) {
        return res.status(400).json({
          message: 'Please provide a valid image URL or Base64 image data URI',
        });
      }
      updates.image = String(updates.image).trim();
    }
    if (updates.basePrice !== undefined) {
      const price = Number(updates.basePrice);
      if (Number.isNaN(price) || price < 0) {
        return res.status(400).json({ message: 'Price must be a valid non-negative number' });
      }
      updates.basePrice = price;
    }

    const item = await MenuItem.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!item) {
      return res.status(404).json({ message: 'Menu item not found' });
    }
    return res.json(item);
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Failed to update menu item' });
  }
});

// DELETE /api/menu/:id (Admin)
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const item = await MenuItem.findByIdAndDelete(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Menu item not found' });
    }
    return res.json({ message: 'Menu item deleted successfully', id: req.params.id });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to delete menu item' });
  }
});

module.exports = router;
