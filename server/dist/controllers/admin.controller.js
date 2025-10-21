"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifyCompanyController = verifyCompanyController;
exports.listStatsController = listStatsController;
const Company_1 = require("../models/Company");
const Job_1 = require("../models/Job");
const Application_1 = require("../models/Application");
const Student_1 = require("../models/Student");
async function verifyCompanyController(req, res) {
    const { companyId } = req.params;
    const updated = await Company_1.CompanyModel.findByIdAndUpdate(companyId, { $set: { verified: true } }, { new: true });
    if (!updated)
        return res.status(404).json({ error: 'Company not found' });
    return res.json({ company: updated });
}
async function listStatsController(_req, res) {
    const totalStudents = await Student_1.StudentModel.countDocuments({});
    const totalJobs = await Job_1.JobModel.countDocuments({});
    const totalApplications = await Application_1.ApplicationModel.countDocuments({});
    const selectedCount = await Application_1.ApplicationModel.countDocuments({ status: 'selected' });
    return res.json({
        totalStudents,
        totalJobs,
        totalApplications,
        selectedCount,
    });
}
//# sourceMappingURL=admin.controller.js.map