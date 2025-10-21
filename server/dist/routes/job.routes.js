"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const requireAuth_1 = require("../middlewares/requireAuth");
const requireRole_1 = require("../middlewares/requireRole");
const job_controller_1 = require("../controllers/job.controller");
const router = (0, express_1.Router)();
router.get('/', requireAuth_1.requireAuth, job_controller_1.listActiveJobsController);
router.post('/:jobId/apply', requireAuth_1.requireAuth, (0, requireRole_1.requireRole)('student'), job_controller_1.applyJobController);
exports.default = router;
//# sourceMappingURL=job.routes.js.map