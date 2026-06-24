import express from 'express';
import { authenticate } from '../middleware/auth.js';
import pool from '../config/db.js';

const router = express.Router();

router.use(authenticate);

// @route   GET /api/requests
// @desc    Get all requests (Admin sees all, normal user sees their own)
// @access  Protected
router.get('/', async (req, res) => {
  try {
    let requests;
    if (req.user.role === 'admin') {
      [requests] = await pool.query('SELECT * FROM blood_requests');
    } else {
      [requests] = await pool.query('SELECT * FROM blood_requests WHERE requester_id = ?', [req.user.id]);
    }
    res.json(requests);
  } catch (error) {
    console.error('[Get Requests Error]', error);
    res.status(500).json({ message: 'Error retrieving blood requests', error: error.message });
  }
});

// @route   GET /api/requests/:id
// @desc    Get single request by ID
// @access  Protected
router.get('/:id', async (req, res) => {
  const requestId = parseInt(req.params.id, 10);

  try {
    const [requests] = await pool.query('SELECT * FROM blood_requests WHERE id = ?', [requestId]);
    const request = requests && requests[0];

    if (!request) {
      return res.status(404).json({ message: 'Blood request not found' });
    }

    // Normal users can only see their own requests unless they are admin
    if (req.user.role !== 'admin' && request.requester_id !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to view this request' });
    }

    res.json(request);
  } catch (error) {
    console.error('[Get Single Request Error]', error);
    res.status(500).json({ message: 'Error retrieving blood request details', error: error.message });
  }
});

// @route   POST /api/requests
// @desc    Create a new blood request
// @access  Protected
router.post('/', async (req, res) => {
  const { patient_name, blood_group, hospital_name, contact_number, urgency_level, notes } = req.body;

  if (!patient_name || !blood_group || !hospital_name || !contact_number || !urgency_level) {
    return res.status(400).json({ message: 'Please provide all required fields' });
  }

  try {
    const [result] = await pool.query(
      'INSERT INTO blood_requests (requester_id, patient_name, blood_group, hospital_name, contact_number, urgency_level, status, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [
        req.user.id,
        patient_name,
        blood_group,
        hospital_name,
        contact_number,
        urgency_level,
        'pending',
        notes || ''
      ]
    );

    const newRequestId = result.insertId;
    const [newRequestRows] = await pool.query('SELECT * FROM blood_requests WHERE id = ?', [newRequestId]);

    res.status(201).json({
      message: 'Blood request submitted successfully',
      request: newRequestRows && newRequestRows[0]
    });
  } catch (error) {
    console.error('[Create Request Error]', error);
    res.status(500).json({ message: 'Error submitting blood request', error: error.message });
  }
});

// @route   PUT /api/requests/:id
// @desc    Update a blood request (owner or admin only)
// @access  Protected
router.put('/:id', async (req, res) => {
  const requestId = parseInt(req.params.id, 10);
  const { patient_name, blood_group, hospital_name, contact_number, urgency_level, notes } = req.body;

  try {
    const [requests] = await pool.query('SELECT * FROM blood_requests WHERE id = ?', [requestId]);
    const request = requests && requests[0];

    if (!request) {
      return res.status(404).json({ message: 'Blood request not found' });
    }

    // Authorisation check
    if (request.requester_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this blood request' });
    }

    await pool.query(
      'UPDATE blood_requests SET patient_name = ?, blood_group = ?, hospital_name = ?, contact_number = ?, urgency_level = ?, notes = ? WHERE id = ?',
      [
        patient_name || request.patient_name,
        blood_group || request.blood_group,
        hospital_name || request.hospital_name,
        contact_number || request.contact_number,
        urgency_level || request.urgency_level,
        notes !== undefined ? notes : request.notes,
        requestId
      ]
    );

    const [updatedRows] = await pool.query('SELECT * FROM blood_requests WHERE id = ?', [requestId]);

    res.json({
      message: 'Blood request updated successfully',
      request: updatedRows && updatedRows[0]
    });
  } catch (error) {
    console.error('[Update Request Error]', error);
    res.status(500).json({ message: 'Error updating blood request', error: error.message });
  }
});

// @route   PATCH /api/requests/:id/status
// @desc    Update only the request status (admin only)
// @access  Protected/Admin
router.patch('/:id/status', async (req, res) => {
  const requestId = parseInt(req.params.id, 10);
  const { status } = req.body;

  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied. Administrators only.' });
  }

  if (!status || !['pending', 'fulfilled', 'cancelled'].includes(status)) {
    return res.status(400).json({ message: 'Invalid status value' });
  }

  try {
    const [requests] = await pool.query('SELECT * FROM blood_requests WHERE id = ?', [requestId]);
    if (!requests || requests.length === 0) {
      return res.status(404).json({ message: 'Blood request not found' });
    }

    await pool.query('UPDATE blood_requests SET status = ? WHERE id = ?', [status, requestId]);
    const [updatedRows] = await pool.query('SELECT * FROM blood_requests WHERE id = ?', [requestId]);

    res.json({
      message: 'Blood request status updated successfully',
      request: updatedRows && updatedRows[0]
    });
  } catch (error) {
    console.error('[Update Status Error]', error);
    res.status(500).json({ message: 'Error updating status', error: error.message });
  }
});

// @route   DELETE /api/requests/:id
// @desc    Delete a request (admin only)
// @access  Protected/Admin
router.delete('/:id', async (req, res) => {
  const requestId = parseInt(req.params.id, 10);

  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied. Administrators only.' });
  }

  try {
    const [requests] = await pool.query('SELECT * FROM blood_requests WHERE id = ?', [requestId]);
    if (!requests || requests.length === 0) {
      return res.status(404).json({ message: 'Blood request not found' });
    }

    await pool.query('DELETE FROM blood_requests WHERE id = ?', [requestId]);
    res.json({ message: 'Blood request deleted successfully' });
  } catch (error) {
    console.error('[Delete Request Error]', error);
    res.status(500).json({ message: 'Error deleting blood request', error: error.message });
  }
});

export default router;
