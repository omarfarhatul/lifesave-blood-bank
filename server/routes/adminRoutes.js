import express from 'express';
import { authenticate, isAdmin } from '../middleware/auth.js';
import pool from '../config/db.js';

const router = express.Router();

// Apply admin protection to all routes in this file
router.use(authenticate, isAdmin);

// @route   GET /api/admin/users
// @desc    Get all registered users
// @access  Protected/Admin
router.get('/users', async (req, res) => {
  try {
    const [users] = await pool.query('SELECT id, name, email, role, created_at FROM users');
    res.json(users);
  } catch (error) {
    console.error('[Admin Get Users Error]', error);
    res.status(500).json({ message: 'Error retrieving users list', error: error.message });
  }
});

// @route   PUT /api/admin/users/:id/role
// @desc    Update a user's role (user ↔ admin)
// @access  Protected/Admin
router.put('/users/:id/role', async (req, res) => {
  const targetUserId = parseInt(req.params.id, 10);
  const { role } = req.body;

  if (!role || !['admin', 'user'].includes(role)) {
    return res.status(400).json({ message: 'Invalid role. Role must be admin or user.' });
  }

  // Prevent admin from changing their own role (accidental lockout)
  if (targetUserId === req.user.id) {
    return res.status(400).json({ message: 'You cannot change your own admin role' });
  }

  try {
    const [users] = await pool.query('SELECT * FROM users WHERE id = ?', [targetUserId]);
    if (!users || users.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    await pool.query('UPDATE users SET role = ? WHERE id = ?', [role, targetUserId]);
    const [updatedUsers] = await pool.query('SELECT id, name, email, role, created_at FROM users WHERE id = ?', [targetUserId]);

    res.json({
      message: 'User role updated successfully',
      user: updatedUsers && updatedRows[0] || { id: targetUserId, role }
    });
  } catch (error) {
    console.error('[Admin Update Role Error]', error);
    res.status(500).json({ message: 'Error updating user role', error: error.message });
  }
});

// @route   DELETE /api/admin/users/:id
// @desc    Delete a user
// @access  Protected/Admin
router.delete('/users/:id', async (req, res) => {
  const targetUserId = parseInt(req.params.id, 10);

  // Prevent admin from deleting themselves
  if (targetUserId === req.user.id) {
    return res.status(400).json({ message: 'You cannot delete your own admin account' });
  }

  try {
    const [users] = await pool.query('SELECT * FROM users WHERE id = ?', [targetUserId]);
    if (!users || users.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    await pool.query('DELETE FROM users WHERE id = ?', [targetUserId]);
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('[Admin Delete User Error]', error);
    res.status(500).json({ message: 'Error deleting user account', error: error.message });
  }
});

// @route   GET /api/admin/stats
// @desc    Retrieve dashboard statistics
// @access  Protected/Admin
router.get('/stats', async (req, res) => {
  try {
    // Retrieve lists
    const [donors] = await pool.query('SELECT * FROM donors');
    const [requests] = await pool.query('SELECT * FROM blood_requests');
    const [donations] = await pool.query('SELECT * FROM donations');
    const [users] = await pool.query('SELECT id FROM users');

    const totalDonors = donors ? donors.length : 0;
    const totalRequests = requests ? requests.length : 0;
    const pendingRequests = requests ? requests.filter(r => r.status === 'pending').length : 0;
    const totalDonations = donations ? donations.length : 0;
    const totalUsers = users ? users.length : 0;

    // Calculate blood group count from donors
    const counts = {};
    const groups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
    groups.forEach(g => { counts[g] = 0; });

    if (donors) {
      donors.forEach(d => {
        if (counts[d.blood_group] !== undefined) {
          counts[d.blood_group]++;
        }
      });
    }

    const bloodGroupStats = Object.keys(counts).map(bg => ({
      blood_group: bg,
      count: counts[bg]
    }));

    res.json({
      totalDonors,
      totalRequests,
      pendingRequests,
      totalDonations,
      totalUsers,
      bloodGroupStats
    });
  } catch (error) {
    console.error('[Admin Get Stats Error]', error);
    res.status(500).json({ message: 'Error compiling statistics dashboard', error: error.message });
  }
});

export default router;
