const express = require('express');
const router = express.Router();
const {
  updateStatus,
  getIncomingRequests,
  acceptRide,
  rejectRide,
  startRide,
  completeRide,
  getTripHistory,
  getDriverDashboard
} = require('../controllers/driverController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('driver'));

router.get('/dashboard',          getDriverDashboard);
router.put('/status',             updateStatus);
router.get('/requests',           getIncomingRequests);
router.get('/trips',              getTripHistory);
router.put('/rides/:id/accept',   acceptRide);
router.put('/rides/:id/reject',   rejectRide);
router.put('/rides/:id/start',    startRide);
router.put('/rides/:id/complete', completeRide);

module.exports = router;
