const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { createTrip, getMyTrips, updateTrip, deleteTrip } = require('../controllers/tripController');

router.post('/', protect, createTrip);
router.get('/', protect, getMyTrips);
router.put('/:id', protect, updateTrip);
router.delete('/:id', protect, deleteTrip);

module.exports = router;
