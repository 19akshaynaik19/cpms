"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const requireAuth_1 = require("../middlewares/requireAuth");
const requireRole_1 = require("../middlewares/requireRole");
const company_controller_1 = require("../controllers/company.controller");
const router = (0, express_1.Router)();
router.post('/jobs', requireAuth_1.requireAuth, (0, requireRole_1.requireRole)('company'), company_controller_1.createJobController);
router.get('/jobs', requireAuth_1.requireAuth, (0, requireRole_1.requireRole)('company'), company_controller_1.listCompanyJobsController);
exports.default = router;
//# sourceMappingURL=company.routes.js.map