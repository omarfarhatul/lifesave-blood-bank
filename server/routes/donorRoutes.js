import express from 'express';
import { authenticate, isAdmin } from '../middleware/auth.js';
import pool from '../config/db.js';

const router = express.Router();

// @route   GET /api/donors/public-search
// @desc    Public unauthenticated search for donors by blood group and/or location
// @access  Public
router.get('/public-search', async (req, res) => {
  const { blood_group, location } = req.query;

  try {
    const [allDonors] = await pool.query('SELECT * FROM donors');
    let results = [...allDonors];

    // Filter by availability by default for public safety search
    results = results.filter(d => d.is_available === true || d.is_available === 1 || d.is_available === '1');

    if (blood_group) {
      results = results.filter(d => d.blood_group === blood_group);
    }
    
    if (location) {
      const q = location.toLowerCase();
      results = results.filter(d => d.address.toLowerCase().includes(q));
    }

    res.json(results);
  } catch (error) {
    console.error('[Public Search Donors Error]', error);
    res.status(500).json({ message: 'Error searching public donors', error: error.message });
  }
});

// Apply authentication middleware to all subsequent donor routes
router.use(authenticate);

// @route   GET /api/donors/search
// @desc    Search donors by name, blood_group, and/or address/location
// @access  Protected
router.get('/search', async (req, res) => {
  const { name, blood_group, location } = req.query;

  try {
    const [allDonors] = await pool.query('SELECT * FROM donors');
    let results = [...allDonors];

    if (blood_group) {
      results = results.filter(d => d.blood_group === blood_group);
    }
    if (name) {
      const q = name.toLowerCase();
      results = results.filter(d => d.name.toLowerCase().includes(q));
    }
    if (location) {
      const q = location.toLowerCase();
      results = results.filter(d => d.address.toLowerCase().includes(q));
    }

    res.json(results);
  } catch (error) {
    console.error('[Search Donors Error]', error);
    res.status(500).json({ message: 'Error searching donors', error: error.message });
  }
});

// @route   GET /api/donors
// @desc    Get all donors (with optional blood_group filter)
// @access  Protected
router.get('/', async (req, res) => {
  const { blood_group } = req.query;

  try {
    let queryStr = 'SELECT * FROM donors';
    let params = [];

    if (blood_group) {
      queryStr += ' WHERE blood_group = ?';
      params.push(blood_group);
    }

    // Run query through database adapter (which works for MySQL and JSON fallback)
    const [donors] = await pool.query(queryStr, params);
    res.json(donors);
  } catch (error) {
    console.error('[Get Donors Error]', error);
    res.status(500).json({ message: 'Error fetching donors', error: error.message });
  }
});

// @route   GET /api/donors/:id
// @desc    Get single donor by ID
// @access  Protected
router.get('/:id', async (req, res) => {
  const donorId = parseInt(req.params.id, 10);

  try {
    const [donors] = await pool.query('SELECT * FROM donors WHERE id = ?', [donorId]);
    const donor = donors && donors[0];

    if (!donor) {
      return res.status(404).json({ message: 'Donor not found' });
    }

    res.json(donor);
  } catch (error) {
    console.error('[Get Single Donor Error]', error);
    res.status(500).json({ message: 'Error fetching donor details', error: error.message });
  }
});

// @route   POST /api/donors
// @desc    Add a new blood donor
// @access  Protected
router.post('/', async (req, res) => {
  const { name, blood_group, age, phone, email, address, last_donation_date, is_available } = req.body;

  // Validate required inputs
  if (!name || !blood_group || !age || !phone || !email || !address) {
    return res.status(400).json({ message: 'Please provide all required fields' });
  }

  try {
    // If user is adding, register with their user_id. If admin is adding, they can optionally pass user_id or default to their own.
    const userId = req.body.user_id || req.user.id;

    const [result] = await pool.query(
      'INSERT INTO donors (user_id, name, blood_group, age, phone, email, address, last_donation_date, is_available) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [
        userId,
        name,
        blood_group,
        parseInt(age, 10),
        phone,
        email,
        address,
        last_donation_date || null,
        is_available !== undefined ? is_available : true
      ]
    );

    const newDonorId = result.insertId;
    const [newDonorRows] = await pool.query('SELECT * FROM donors WHERE id = ?', [newDonorId]);

    res.status(201).json({
      message: 'Donor added successfully',
      donor: newDonorRows && newDonorRows[0]
    });
  } catch (error) {
    console.error('[Add Donor Error]', error);
    res.status(500).json({ message: 'Error adding new donor', error: error.message });
  }
});

// @route   PUT /api/donors/:id
// @desc    Update donor information (owner or admin only)
// @access  Protected
router.put('/:id', async (req, res) => {
  const donorId = parseInt(req.params.id, 10);
  const { name, blood_group, age, phone, email, address, last_donation_date, is_available } = req.body;

  try {
    // Fetch donor to verify ownership or admin permissions
    const [donors] = await pool.query('SELECT * FROM donors WHERE id = ?', [donorId]);
    const donor = donors && donors[0];

    if (!donor) {
      return res.status(404).json({ message: 'Donor not found' });
    }

    // Authorization check: User must be either the owner or an admin
    if (donor.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this donor profile' });
    }

    await pool.query(
      'UPDATE donors SET name = ?, blood_group = ?, age = ?, phone = ?, email = ?, address = ?, last_donation_date = ?, is_available = ? WHERE id = ?',
      [
        name || donor.name,
        blood_group || donor.blood_group,
        age ? parseInt(age, 10) : donor.age,
        phone || donor.phone,
        email || donor.email,
        address || donor.address,
        last_donation_date !== undefined ? last_donation_date : donor.last_donation_date,
        is_available !== undefined ? is_available : donor.is_available,
        donorId
      ]
    );

    const [updatedRows] = await pool.query('SELECT * FROM donors WHERE id = ?', [donorId]);

    res.json({
      message: 'Donor profile updated successfully',
      donor: updatedRows && updatedRows[0]
    });
  } catch (error) {
    console.error('[Update Donor Error]', error);
    res.status(500).json({ message: 'Error updating donor profile', error: error.message });
  }
});

// @route   DELETE /api/donors/:id
// @desc    Delete a donor profile (admin only)
// @access  Protected/Admin
router.delete('/:id', async (req, res) => {
  const donorId = parseInt(req.params.id, 10);

  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied. Administrators only.' });
  }

  try {
    const [donors] = await pool.query('SELECT * FROM donors WHERE id = ?', [donorId]);
    if (!donors || donors.length === 0) {
      return res.status(404).json({ message: 'Donor not found' });
    }

    await pool.query('DELETE FROM donors WHERE id = ?', [donorId]);
    res.json({ message: 'Donor deleted successfully' });
  } catch (error) {
    console.error('[Delete Donor Error]', error);
    res.status(500).json({ message: 'Error deleting donor profile', error: error.message });
  }
});

export default router;
