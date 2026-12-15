const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getUsers,
  getDrivers,
  blockUser,
  unblockUser,
  getPricing,
  updatePricing,
  getReports,
  getAllRides
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin'));

router.get('/stats',              getDashboardStats);
router.get('/users',              getUsers);
router.get('/drivers',            getDrivers);
router.get('/rides',              getAllRides);
router.put('/users/:id/block',    blockUser);
router.put('/users/:id/unblock',  unblockUser);
router.get('/pricing',            getPricing);
router.put('/pricing',            updatePricing);
router.get('/reports',            getReports);

module.exports = router;
