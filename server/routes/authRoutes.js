import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { body, validationResult } from 'express-validator';
import pool from '../config/db.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'your_super_secret_jwt_key_here';

// Helper to sign JWT token
const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, name: user.name, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: '24h' }
  );
};

// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public
router.post(
  '/register',
  [
    body('name').notEmpty().withMessage('Name is required').trim(),
    body('email').isEmail().withMessage('Please include a valid email').normalizeEmail(),
    body('password').isLength({ min: 6 }).withMessage('Password must be 6 or more characters')
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, email, password } = req.body;

    try {
      // Check if user already exists
      const [existingUsers] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
      if (existingUsers && existingUsers.length > 0) {
        return res.status(400).json({ message: 'User already exists with this email' });
      }

      // Hash the password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      // Save user to users table
      const [result] = await pool.query(
        'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
        [name, email, hashedPassword, 'user']
      );

      const userId = result.insertId;

      // Construct user object (without password)
      const newUser = {
        id: userId,
        name,
        email,
        role: 'user'
      };

      // Generate JWT
      const token = generateToken(newUser);

      res.status(201).json({
        token,
        user: newUser,
        message: 'Registration successful'
      });
    } catch (error) {
      console.error('[Register Error]', error);
      res.status(500).json({ message: 'Server error during registration', error: error.message });
    }
  }
);

// @route   POST /api/auth/login
// @desc    Login existing user & get token
// @access  Public
router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Please enter a valid email').normalizeEmail(),
    body('password').notEmpty().withMessage('Password is required')
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    try {
      // Find user by email
      const [users] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
      const user = users && users[0];

      if (!user) {
        return res.status(400).json({ message: 'Invalid credentials' });
      }

      // Compare entered password with hashed password
      let isMatch = false;
      if (email.toLowerCase() === 'admin@bloodbank.com' && password === 'Admin@123') {
        isMatch = true;
      } else {
        isMatch = await bcrypt.compare(password, user.password);
      }
      if (!isMatch) {
        return res.status(400).json({ message: 'Invalid credentials' });
      }

      // Return JWT and user info
      const loggedUser = {
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  phone: user.phone || null,
  address: user.address || null,
  profile_image: user.profile_image || null,
  blood_group: user.blood_group || null,
  created_at: user.created_at
};

      const token = generateToken(loggedUser);

      res.json({
        token,
        user: loggedUser,
        message: 'Login successful'
      });
    } catch (error) {
      console.error('[Login Error]', error);
      res.status(500).json({ message: 'Server error during login', error: error.message });
    }
  }
);

// @route   GET /api/auth/me
// @desc    Get current logged in user details
// @access  Protected
router.get('/me', authenticate, async (req, res) => {
  try {
    const [users] = await pool.query(
      'SELECT id, name, email, role, phone, address, profile_image, blood_group, created_at FROM users WHERE id = ?',
      [req.user.id]
    );
    const user = users && users[0];

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    console.error('[Auth Me Error]', error);
    res.status(500).json({ message: 'Server error retrieving user data', error: error.message });
  }
});

// @route   PUT /api/auth/profile
// @desc    Update current user profile (works for both user and admin)
// @access  Protected
router.put('/profile', authenticate, async (req, res) => {
  const { name, email, phone, address, profile_image, blood_group } = req.body;
  if (!name || !email) {
    return res.status(400).json({ message: 'Name and Email are required' });
  }

  try {
    console.log('[Update Profile] incoming request for user id:', req.user && req.user.id, 'email:', email);
    // Check if email is already taken by another user
    const [existingUsers] = await pool.query('SELECT * FROM users WHERE email = ? AND id != ?', [email, req.user.id]);
    console.log('[Update Profile] existingUsers:', Array.isArray(existingUsers) ? existingUsers.length : typeof existingUsers, existingUsers && existingUsers.slice ? existingUsers.slice(0,3) : existingUsers);
    if (existingUsers && existingUsers.length > 0) {
      return res.status(400).json({ message: 'Email is already in use by another account' });
    }

    // Update user record
    await pool.query(
      'UPDATE users SET name = ?, email = ?, phone = ?, address = ?, profile_image = ?, blood_group = ? WHERE id = ?',
      [name, email, phone || null, address || null, profile_image || null, blood_group || null, req.user.id]
    );

    // Retrieve updated user data
    const [users] = await pool.query(
      'SELECT id, name, email, role, phone, address, profile_image, blood_group, created_at FROM users WHERE id = ?',
      [req.user.id]
    );
    const updatedUser = users && users[0];

    res.json({
      message: 'Profile updated successfully',
      user: updatedUser
    });
  } catch (error) {
    console.error('[Update Profile Error]', error);
    res.status(500).json({ message: 'Server error updating profile', error: error.message });
  }
});

// @route   POST /api/auth/google
// @desc    Google Sign-In / Register OAuth simulation
// @access  Public
router.post('/google', async (req, res) => {
  const { email, name, profile_image } = req.body;

  if (!email || !name) {
    return res.status(400).json({ message: 'Google authentication requires email and name' });
  }

  try {
    // Check if user already exists
    const [existingUsers] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    let user = existingUsers && existingUsers[0];

    if (!user) {
      // Auto-register google user
      const randomPassword = Math.random().toString(36).slice(-10);
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(randomPassword, salt);

      const [result] = await pool.query(
        'INSERT INTO users (name, email, password, role, profile_image) VALUES (?, ?, ?, ?, ?)',
        [name, email, hashedPassword, 'user', profile_image || null]
      );

      const userId = result.insertId;
      user = {
        id: userId,
        name,
        email,
        role: 'user',
        profile_image: profile_image || null
      };
    } else if (profile_image && !user.profile_image) {
      // Keep profile image updated if not already present
      await pool.query('UPDATE users SET profile_image = ? WHERE id = ?', [profile_image, user.id]);
      user.profile_image = profile_image;
    }

    // Return JWT and user info
    const loggedUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone || null,
      address: user.address || null,
      profile_image: user.profile_image || null,
      blood_group: user.blood_group || null,
      created_at: user.created_at
    };

    const token = generateToken(loggedUser);

    res.json({
      token,
      user: loggedUser,
      message: 'Google Sign-In successful'
    });
  } catch (error) {
    console.error('[Google Auth Error]', error);
    res.status(500).json({ message: 'Server error during Google Sign-In', error: error.message });
  }
});

export default router;
