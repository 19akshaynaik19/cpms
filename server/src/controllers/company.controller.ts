import { Request, Response } from 'express';
import { CompanyModel } from '../models/Company';
import { JobModel } from '../models/Job';

export async function createJobController(req: Request, res: Response) {
  const user = (req as any).user;
  const company = await CompanyModel.findOne({ user: user._id });
  if (!company || !company.verified) return res.status(403).json({ error: 'Company not verified' });

  const { title, description, packageLPA, eligibility, selectionProcess, deadline } = req.body as any;
  const job = await JobModel.create({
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

export async function listCompanyJobsController(req: Request, res: Response) {
  const user = (req as any).user;
  const company = await CompanyModel.findOne({ user: user._id });
  if (!company) return res.json({ jobs: [] });
  const jobs = await JobModel.find({ company: company._id });
  return res.json({ jobs });
}
