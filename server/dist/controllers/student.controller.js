"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.upsertStudentProfileController = upsertStudentProfileController;
exports.getEligibilityJobsController = getEligibilityJobsController;
const Student_1 = require("../models/Student");
const Job_1 = require("../models/Job");
const User_1 = require("../models/User");
async function upsertStudentProfileController(req, res) {
    const auth = req.headers.authorization || '';
    const token = auth.startsWith('Bearer ') ? auth.substring(7) : undefined;
    // user is already in req.user by middleware; fallback fetch by token not necessary here in base impl
    const userId = req.user?._id;
    if (!userId)
        return res.status(401).json({ error: 'Unauthorized' });
    const payload = req.body;
    const user = await User_1.UserModel.findById(userId);
    if (!user)
        return res.status(401).json({ error: 'Unauthorized' });
    const updated = await Student_1.StudentModel.findOneAndUpdate({ user: user._id }, { $set: { ...payload } }, { new: true, upsert: true });
    return res.json({ student: updated });
}
async function getEligibilityJobsController(req, res) {
    const userId = req.user?._id;
    const student = await Student_1.StudentModel.findOne({ user: userId });
    if (!student)
        return res.json({ jobs: [] });
    const jobs = await Job_1.JobModel.find({ isActive: true, deadline: { $gte: new Date() } });
    const eligible = jobs.filter((job) => {
        const e = job.eligibility || {};
        if (e.minCGPA !== undefined && (student.cgpa ?? 0) < e.minCGPA)
            return false;
        if (e.maxBacklogs !== undefined && (student.backlogs ?? 0) > e.maxBacklogs)
            return false;
        if (e.allowedBranches && e.allowedBranches.length && student.branch && !e.allowedBranches.includes(student.branch))
            return false;
        if (e.allowedBatches && e.allowedBatches.length && student.batchYear && !e.allowedBatches.includes(student.batchYear))
            return false;
        return true;
    });
    return res.json({ jobs: eligible });
}
//# sourceMappingURL=student.controller.js.map