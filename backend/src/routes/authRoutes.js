const express = require('express');
const router = express.Router();
const {
  register,
  login,
  getMe,
  updateProfile,
  logout,
  getUserStats,
  getAllUsers,
  verifyUser,
  suspendUser,
  adminUpdateUser,
  revokeGuideAccess,
  adminResetPassword,
  requestPasswordReset,
  getPasswordResetRequests,
  forgotPassword,
  resetPassword,
  verifyEmail,
  resendVerification
} = require('../controllers/authController');
const { protect, authorize } = require('../middleware/auth');

// Public routes
router.post('/register', register);
router.post('/login', login);
router.post('/logout', logout);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password/:token', resetPassword);
router.get('/verify-email/:token', verifyEmail);
router.post('/resend-verification', resendVerification);

// Protected routes
router.get('/me', protect, getMe);
router.put('/me', protect, updateProfile);
router.post('/request-password-reset', protect, requestPasswordReset);

// Admin routes
router.get('/users/stats', protect, authorize('admin'), getUserStats);
router.get('/users', protect, authorize('admin'), getAllUsers);
router.patch('/users/:id/verify', protect, authorize('admin'), verifyUser);
router.patch('/users/:id/suspend', protect, authorize('admin'), suspendUser);
router.put('/users/:id/admin-update', protect, authorize('admin'), adminUpdateUser);
router.patch('/users/:id/revoke', protect, authorize('admin'), revokeGuideAccess);
router.patch('/users/:id/reset-password', protect, authorize('admin'), adminResetPassword);
router.get('/password-reset-requests', protect, authorize('admin'), getPasswordResetRequests);

module.exports = router;
