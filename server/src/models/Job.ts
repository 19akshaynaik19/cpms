import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface JobEligibility {
  minCGPA?: number;
  maxBacklogs?: number;
  allowedBranches?: string[];
  allowedBatches?: number[];
}

export interface JobDocument extends Document {
  company: Types.ObjectId;
  title: string;
  description: string;
  packageLPA?: number;
  eligibility: JobEligibility;
  selectionProcess: string[];
  deadline?: Date;
  isActive: boolean;
}

const EligibilitySchema = new Schema<JobEligibility>({
  minCGPA: { type: Number, min: 0, max: 10 },
  maxBacklogs: { type: Number, min: 0 },
  allowedBranches: { type: [String], default: [] },
  allowedBatches: { type: [Number], default: [] },
});

const JobSchema = new Schema<JobDocument>(
  {
    company: { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    packageLPA: { type: Number },
    eligibility: { type: EligibilitySchema, default: () => ({}) },
    selectionProcess: { type: [String], default: [] },
    deadline: { type: Date },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const JobModel: Model<JobDocument> = mongoose.model<JobDocument>('Job', JobSchema);
