import { Request, Response } from 'express';
import { JobModel } from '../models/Job';
import { ApplicationModel } from '../models/Application';

export async function listActiveJobsController(_req: Request, res: Response) {
  const jobs = await JobModel.find({ isActive: true, deadline: { $gte: new Date() } }).populate('company');
  return res.json({ jobs });
}

export async function applyJobController(req: Request, res: Response) {
  const user = (req as any).user;
  const { jobId } = req.params as { jobId: string };

  await ApplicationModel.create({ job: jobId, student: user._id });
  return res.status(201).json({ success: true });
}
