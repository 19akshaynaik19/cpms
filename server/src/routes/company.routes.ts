import { Router } from 'express';
import { requireAuth } from '../middlewares/requireAuth';
import { requireRole } from '../middlewares/requireRole';
import { createJobController, listCompanyJobsController } from '../controllers/company.controller';

const router = Router();

router.post('/jobs', requireAuth, requireRole('company'), createJobController);
router.get('/jobs', requireAuth, requireRole('company'), listCompanyJobsController);

export default router;
