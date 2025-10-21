import { Router } from 'express';
import { requireAuth } from '../middlewares/requireAuth';
import { requireRole } from '../middlewares/requireRole';
import { upsertStudentProfileController, getEligibilityJobsController } from '../controllers/student.controller';

const router = Router();

router.get('/eligibility', requireAuth, requireRole('student'), getEligibilityJobsController);
router.post('/profile', requireAuth, requireRole('student'), upsertStudentProfileController);

export default router;
