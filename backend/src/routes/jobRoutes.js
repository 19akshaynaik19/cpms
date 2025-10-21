const express = require('express');
const router = express.Router();
const {
  createJob,
  getJobs,
  getJob,
  applyForJob,
  updateJob,
  deleteJob,
  getApplicants
} = require('../controllers/jobController');
const { protect, authorize } = require('../middleware/auth');

router.route('/')
  .get(getJobs)
  .post(protect, authorize('company', 'admin'), createJob);

router.route('/:id')
  .get(getJob)
  .put(protect, authorize('company', 'admin'), updateJob)
  .delete(protect, authorize('company', 'admin'), deleteJob);

router.post('/:id/apply', protect, authorize('student'), applyForJob);
router.get('/:id/applicants', protect, authorize('company', 'admin'), getApplicants);

module.exports = router;
