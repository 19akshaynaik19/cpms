import { Router } from 'express';
import { requireAuth } from '../middlewares/requireAuth';
import { requireRole } from '../middlewares/requireRole';
import { listActiveJobsController, applyJobController } from '../controllers/job.controller';

const router = Router();

router.get('/', requireAuth, listActiveJobsController);
router.post('/:jobId/apply', requireAuth, requireRole('student'), applyJobController);

export default router;
