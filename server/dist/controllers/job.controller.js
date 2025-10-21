"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listActiveJobsController = listActiveJobsController;
exports.applyJobController = applyJobController;
const Job_1 = require("../models/Job");
const Application_1 = require("../models/Application");
async function listActiveJobsController(_req, res) {
    const jobs = await Job_1.JobModel.find({ isActive: true, deadline: { $gte: new Date() } }).populate('company');
    return res.json({ jobs });
}
async function applyJobController(req, res) {
    const user = req.user;
    const { jobId } = req.params;
    await Application_1.ApplicationModel.create({ job: jobId, student: user._id });
    return res.status(201).json({ success: true });
}
//# sourceMappingURL=job.controller.js.map