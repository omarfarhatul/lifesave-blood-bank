import express from 'express';
import { authenticate } from '../middleware/auth.js';
import pool from '../config/db.js';

const router = express.Router();

// @route   GET /api/reviews
// @desc    Get all reviews/testimonials
// @access  Public
router.get('/', async (req, res) => {
  try {
    const [reviews] = await pool.query('SELECT * FROM reviews ORDER BY id DESC');
    res.json(reviews || []);
  } catch (error) {
    console.error('[Get Reviews Error]', error);
    res.status(500).json({ message: 'Error retrieving reviews', error: error.message });
  }
});

// @route   POST /api/reviews
// @desc    Add a new review / rating
// @access  Protected
router.post('/', authenticate, async (req, res) => {
  const { rating, comment } = req.body;

  if (rating === undefined || rating === null) {
    return res.status(400).json({ message: 'Rating is required' });
  }

  const numericRating = parseInt(rating, 10);
  if (isNaN(numericRating) || numericRating < 1 || numericRating > 5) {
    return res.status(400).json({ message: 'Rating must be an integer between 1 and 5' });
  }

  if (!comment || !comment.trim()) {
    return res.status(400).json({ message: 'Review comment cannot be empty' });
  }

  try {
    // Get user's current name to persist with review
    const [users] = await pool.query('SELECT name FROM users WHERE id = ?', [req.user.id]);
    const user = users && users[0];
    const userName = user ? user.name : 'Anonymous Donor';

    const [result] = await pool.query(
      'INSERT INTO reviews (user_id, user_name, rating, comment) VALUES (?, ?, ?, ?)',
      [req.user.id, userName, numericRating, comment.trim()]
    );

    const newReviewId = result.insertId;
    const [newReviews] = await pool.query('SELECT * FROM reviews WHERE id = ?', [newReviewId]);

    res.status(201).json({
      message: 'Review submitted successfully',
      review: newReviews && newReviews[0]
    });
  } catch (error) {
    console.error('[Add Review Error]', error);
    res.status(500).json({ message: 'Error submitting review', error: error.message });
  }
});

export default router;
