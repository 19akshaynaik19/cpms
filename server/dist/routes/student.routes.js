"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const requireAuth_1 = require("../middlewares/requireAuth");
const requireRole_1 = require("../middlewares/requireRole");
const student_controller_1 = require("../controllers/student.controller");
const router = (0, express_1.Router)();
router.get('/eligibility', requireAuth_1.requireAuth, (0, requireRole_1.requireRole)('student'), student_controller_1.getEligibilityJobsController);
router.post('/profile', requireAuth_1.requireAuth, (0, requireRole_1.requireRole)('student'), student_controller_1.upsertStudentProfileController);
exports.default = router;
//# sourceMappingURL=student.routes.js.map