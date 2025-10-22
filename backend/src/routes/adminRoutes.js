const express = require('express');
const router = express.Router();
const {
  getAllStudents,
  getAllCompanies,
  verifyCompany,
  getAnalytics,
  generatePlacementReport,
  deleteUser,
  broadcastNotification
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

// All routes require admin authentication
router.use(protect);
router.use(authorize('admin'));

router.get('/students', getAllStudents);
router.get('/companies', getAllCompanies);
router.put('/companies/:id/verify', verifyCompany);
router.get('/analytics', getAnalytics);
router.get('/reports/placement', generatePlacementReport);
router.delete('/users/:id', deleteUser);
router.post('/broadcast', broadcastNotification);

module.exports = router;
