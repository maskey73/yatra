const express = require('express');
const router = express.Router();
const {
  getGuides,
  getGuide,
  updateAvailability
} = require('../controllers/guideController');
const { getOnlineGuides } = require('../controllers/bookingController');
const { protect, authorize } = require('../middleware/auth');

router.get('/online', getOnlineGuides);
router.get('/', getGuides);
router.get('/:id', getGuide);
router.put('/me/availability', protect, authorize('guide'), updateAvailability);

module.exports = router;
