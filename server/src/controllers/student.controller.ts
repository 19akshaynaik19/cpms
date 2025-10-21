import { Request, Response } from 'express';
import { StudentModel } from '../models/Student';
import { JobModel } from '../models/Job';
import { UserModel } from '../models/User';

export async function upsertStudentProfileController(req: Request, res: Response) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.substring(7) : undefined;
  // user is already in req.user by middleware; fallback fetch by token not necessary here in base impl
  const userId = (req as any).user?._id;
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  const payload = req.body as Partial<{
    phone: string;
    linkedin: string;
    github: string;
    cgpa: number;
    backlogs: number;
    branch: string;
    semester: number;
    batchYear: number;
    skills: string[];
    certifications: string[];
    projects: string[];
    achievements: string[];
  }>;

  const user = await UserModel.findById(userId);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });

  const updated = await StudentModel.findOneAndUpdate(
    { user: user._id },
    { $set: { ...payload } },
    { new: true, upsert: true }
  );

  return res.json({ student: updated });
}

export async function getEligibilityJobsController(req: Request, res: Response) {
  const userId = (req as any).user?._id;
  const student = await StudentModel.findOne({ user: userId });
  if (!student) return res.json({ jobs: [] });

  const jobs = await JobModel.find({ isActive: true, deadline: { $gte: new Date() } });
  const eligible = jobs.filter((job) => {
    const e = job.eligibility || {};
    if (e.minCGPA !== undefined && (student.cgpa ?? 0) < e.minCGPA) return false;
    if (e.maxBacklogs !== undefined && (student.backlogs ?? 0) > e.maxBacklogs) return false;
    if (e.allowedBranches && e.allowedBranches.length && student.branch && !e.allowedBranches.includes(student.branch)) return false;
    if (e.allowedBatches && e.allowedBatches.length && student.batchYear && !e.allowedBatches.includes(student.batchYear)) return false;
    return true;
  });

  return res.json({ jobs: eligible });
}
