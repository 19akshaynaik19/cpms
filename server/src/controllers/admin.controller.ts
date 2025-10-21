import { Request, Response } from 'express';
import { CompanyModel } from '../models/Company';
import { JobModel } from '../models/Job';
import { ApplicationModel } from '../models/Application';
import { StudentModel } from '../models/Student';

export async function verifyCompanyController(req: Request, res: Response) {
  const { companyId } = req.params as { companyId: string };
  const updated = await CompanyModel.findByIdAndUpdate(companyId, { $set: { verified: true } }, { new: true });
  if (!updated) return res.status(404).json({ error: 'Company not found' });
  return res.json({ company: updated });
}

export async function listStatsController(_req: Request, res: Response) {
  const totalStudents = await StudentModel.countDocuments({});
  const totalJobs = await JobModel.countDocuments({});
  const totalApplications = await ApplicationModel.countDocuments({});
  const selectedCount = await ApplicationModel.countDocuments({ status: 'selected' });

  return res.json({
    totalStudents,
    totalJobs,
    totalApplications,
    selectedCount,
  });
}
