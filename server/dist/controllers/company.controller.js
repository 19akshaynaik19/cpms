"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createJobController = createJobController;
exports.listCompanyJobsController = listCompanyJobsController;
const Company_1 = require("../models/Company");
const Job_1 = require("../models/Job");
async function createJobController(req, res) {
    const user = req.user;
    const company = await Company_1.CompanyModel.findOne({ user: user._id });
    if (!company || !company.verified)
        return res.status(403).json({ error: 'Company not verified' });
    const { title, description, packageLPA, eligibility, selectionProcess, deadline } = req.body;
    const job = await Job_1.JobModel.create({
        company: company._id,
        title,
        description,
        packageLPA,
        eligibility,
        selectionProcess,
        deadline,
    });
    return res.status(201).json({ job });
}
async function listCompanyJobsController(req, res) {
    const user = req.user;
    const company = await Company_1.CompanyModel.findOne({ user: user._id });
    if (!company)
        return res.json({ jobs: [] });
    const jobs = await Job_1.JobModel.find({ company: company._id });
    return res.json({ jobs });
}
//# sourceMappingURL=company.controller.js.map