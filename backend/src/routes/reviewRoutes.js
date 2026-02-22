const express = require('express');
const router = express.Router();
const {
  createReview,
  getGuideReviews,
  markHelpful,
  respondToReview
} = require('../controllers/reviewController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, createReview);
router.get('/guide/:guideId', getGuideReviews);
router.put('/:id/helpful', protect, markHelpful);
router.post('/:id/response', protect, authorize('guide'), respondToReview);

module.exports = router;
