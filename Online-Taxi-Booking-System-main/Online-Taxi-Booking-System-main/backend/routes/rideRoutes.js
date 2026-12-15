const express = require('express');
const router = express.Router();
const {
  estimateFare,
  bookRide,
  getRideHistory,
  getRideById,
  cancelRide,
  rateRide
} = require('../controllers/rideController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.post('/estimate',    authorize('customer'), estimateFare);
router.post('/book',        authorize('customer'), bookRide);
router.get('/history',      authorize('customer'), getRideHistory);
router.get('/:id',          getRideById);
router.put('/:id/cancel',   authorize('customer'), cancelRide);
router.post('/:id/rate',    authorize('customer'), rateRide);

module.exports = router;
