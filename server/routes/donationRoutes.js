import express from 'express';
import { authenticate } from '../middleware/auth.js';
import pool from '../config/db.js';

const router = express.Router();

router.use(authenticate);

// @route   GET /api/donations
// @desc    Get all donations (admin sees all, users see donations for their own donors)
// @access  Protected
router.get('/', async (req, res) => {
  try {
    const [allDonations] = await pool.query('SELECT * FROM donations');
    
    if (req.user.role === 'admin') {
      return res.json(allDonations);
    }

    // Normal users see donations belonging to their own registered donor profiles
    const [userDonors] = await pool.query('SELECT id FROM donors WHERE user_id = ?', [req.user.id]);
    const donorIds = userDonors.map(d => d.id);
    
    const userDonations = allDonations.filter(d => donorIds.includes(d.donor_id));
    res.json(userDonations);
  } catch (error) {
    console.error('[Get Donations Error]', error);
    res.status(500).json({ message: 'Error retrieving donation history', error: error.message });
  }
});

// @route   POST /api/donations
// @desc    Record a new blood donation
// @access  Protected
router.post('/', async (req, res) => {
  const { donor_id, request_id, donation_date, blood_group, units, hospital, notes } = req.body;

  if (!donor_id || !donation_date || !blood_group || !units || !hospital) {
    return res.status(400).json({ message: 'Please provide all required fields' });
  }

  try {
    // Verify donor ownership if not admin
    if (req.user.role !== 'admin') {
      const [donors] = await pool.query('SELECT user_id FROM donors WHERE id = ?', [donor_id]);
      const donor = donors && donors[0];
      if (!donor || donor.user_id !== req.user.id) {
        return res.status(403).json({ message: 'Not authorized to log donations for this donor' });
      }
    }

    const [result] = await pool.query(
      'INSERT INTO donations (donor_id, request_id, donation_date, blood_group, units, hospital, notes) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [
        parseInt(donor_id, 10),
        request_id ? parseInt(request_id, 10) : null,
        donation_date,
        blood_group,
        parseFloat(units),
        hospital,
        notes || ''
      ]
    );

    // Update donor's last_donation_date to this donation_date
    await pool.query('UPDATE donors SET last_donation_date = ? WHERE id = ?', [donation_date, donor_id]);

    const newDonationId = result.insertId;
    const [newRows] = await pool.query('SELECT * FROM donations WHERE id = ?', [newDonationId]);

    res.status(201).json({
      message: 'Donation recorded successfully',
      donation: newRows && newRows[0]
    });
  } catch (error) {
    console.error('[Create Donation Error]', error);
    res.status(500).json({ message: 'Error recording donation', error: error.message });
  }
});

// @route   PUT /api/donations/:id
// @desc    Update a donation record
// @access  Protected
router.put('/:id', async (req, res) => {
  const donationId = parseInt(req.params.id, 10);
  const { donor_id, request_id, donation_date, blood_group, units, hospital, notes } = req.body;

  try {
    const [donations] = await pool.query('SELECT * FROM donations WHERE id = ?', [donationId]);
    const donation = donations && donations[0];

    if (!donation) {
      return res.status(404).json({ message: 'Donation record not found' });
    }

    // Verify ownership if not admin
    if (req.user.role !== 'admin') {
      const [donors] = await pool.query('SELECT user_id FROM donors WHERE id = ?', [donation.donor_id]);
      const donor = donors && donors[0];
      if (!donor || donor.user_id !== req.user.id) {
        return res.status(403).json({ message: 'Not authorized to update this donation record' });
      }
    }

    await pool.query(
      'UPDATE donations SET donor_id = ?, request_id = ?, donation_date = ?, blood_group = ?, units = ?, hospital = ?, notes = ? WHERE id = ?',
      [
        donor_id ? parseInt(donor_id, 10) : donation.donor_id,
        request_id !== undefined ? (request_id ? parseInt(request_id, 10) : null) : donation.request_id,
        donation_date || donation.donation_date,
        blood_group || donation.blood_group,
        units ? parseFloat(units) : donation.units,
        hospital || donation.hospital,
        notes !== undefined ? notes : donation.notes,
        donationId
      ]
    );

    const [updatedRows] = await pool.query('SELECT * FROM donations WHERE id = ?', [donationId]);

    res.json({
      message: 'Donation record updated successfully',
      donation: updatedRows && updatedRows[0]
    });
  } catch (error) {
    console.error('[Update Donation Error]', error);
    res.status(500).json({ message: 'Error updating donation record', error: error.message });
  }
});

// @route   DELETE /api/donations/:id
// @desc    Delete a donation record (admin only)
// @access  Protected/Admin
router.delete('/:id', async (req, res) => {
  const donationId = parseInt(req.params.id, 10);

  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied. Administrators only.' });
  }

  try {
    const [donations] = await pool.query('SELECT * FROM donations WHERE id = ?', [donationId]);
    if (!donations || donations.length === 0) {
      return res.status(404).json({ message: 'Donation record not found' });
    }

    await pool.query('DELETE FROM donations WHERE id = ?', [donationId]);
    res.json({ message: 'Donation record deleted successfully' });
  } catch (error) {
    console.error('[Delete Donation Error]', error);
    res.status(500).json({ message: 'Error deleting donation record', error: error.message });
  }
});

export default router;
