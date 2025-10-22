const express = require('express');
const router = express.Router();
const {
  getProfile,
  updateProfile,
  uploadResume,
  addSkill,
  addCertification,
  addProject,
  getEligibleJobs,
  getDashboard
} = require('../controllers/studentController');
const { protect, authorize } = require('../middleware/auth');

// All routes require authentication and student role
router.use(protect);
router.use(authorize('student'));

router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.post('/resume', uploadResume);
router.post('/skills', addSkill);
router.post('/certifications', addCertification);
router.post('/projects', addProject);
router.get('/eligible-jobs', getEligibleJobs);
router.get('/dashboard', getDashboard);

module.exports = router;
