import { Router } from 'express';
import { requireAuth } from '../middlewares/requireAuth';
import { requireRole } from '../middlewares/requireRole';
import { verifyCompanyController, listStatsController } from '../controllers/admin.controller';

const router = Router();

router.post('/companies/:companyId/verify', requireAuth, requireRole('admin'), verifyCompanyController);
router.get('/stats', requireAuth, requireRole('admin'), listStatsController);

export default router;
