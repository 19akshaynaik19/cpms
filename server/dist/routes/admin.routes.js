"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const requireAuth_1 = require("../middlewares/requireAuth");
const requireRole_1 = require("../middlewares/requireRole");
const admin_controller_1 = require("../controllers/admin.controller");
const router = (0, express_1.Router)();
router.post('/companies/:companyId/verify', requireAuth_1.requireAuth, (0, requireRole_1.requireRole)('admin'), admin_controller_1.verifyCompanyController);
router.get('/stats', requireAuth_1.requireAuth, (0, requireRole_1.requireRole)('admin'), admin_controller_1.listStatsController);
exports.default = router;
//# sourceMappingURL=admin.routes.js.map