import { Router } from 'express';
import { registerController, loginController, meController, enable2FAController, verify2FAController } from '../controllers/auth.controller';
import { requireAuth } from '../middlewares/requireAuth';

const router = Router();

router.post('/register', registerController);
router.post('/login', loginController);
router.get('/me', requireAuth, meController);
router.post('/2fa/enable', requireAuth, enable2FAController);
router.post('/2fa/verify', requireAuth, verify2FAController);

export default router;
