"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_controller_1 = require("../controllers/auth.controller");
const requireAuth_1 = require("../middlewares/requireAuth");
const router = (0, express_1.Router)();
router.post('/register', auth_controller_1.registerController);
router.post('/login', auth_controller_1.loginController);
router.get('/me', requireAuth_1.requireAuth, auth_controller_1.meController);
router.post('/2fa/enable', requireAuth_1.requireAuth, auth_controller_1.enable2FAController);
router.post('/2fa/verify', requireAuth_1.requireAuth, auth_controller_1.verify2FAController);
exports.default = router;
//# sourceMappingURL=auth.routes.js.map