const express = require('express');
const { body } = require('express-validator');
const {
  getSetupStatus,
  registerInitialAdmin,
  login,
  logout,
  getCurrentAdmin,
} = require('../controllers/authController');
const { requireAuth } = require('../middleware/auth');
const { authLimiter } = require('../middleware/security');
const { handleValidationErrors } = require('../middleware/validate');

const router = express.Router();

router.get('/setup-status', getSetupStatus);

router.post(
  '/register',
  authLimiter,
  [
    body('username')
      .trim()
      .isLength({ min: 3, max: 40 })
      .withMessage('Username must be between 3 and 40 characters.')
      .matches(/^[a-zA-Z0-9_.-]+$/)
      .withMessage('Username may only contain letters, numbers, underscores, dots, or hyphens.'),
    body('email').trim().isEmail().withMessage('Please provide a valid email address.'),
    body('password')
      .isLength({ min: 8, max: 128 })
      .withMessage('Password must be at least 8 characters long.'),
  ],
  handleValidationErrors,
  registerInitialAdmin
);

router.post(
  '/login',
  authLimiter,
  [
    body('identifier').trim().notEmpty().withMessage('Username or email is required.'),
    body('password').notEmpty().withMessage('Password is required.'),
  ],
  handleValidationErrors,
  login
);

router.post('/logout', logout);
router.get('/me', requireAuth, getCurrentAdmin);

module.exports = router;
