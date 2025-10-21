import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface StudentDocument extends Document {
  user: Types.ObjectId;
  phone?: string;
  linkedin?: string;
  github?: string;
  cgpa?: number;
  backlogs?: number;
  branch?: string;
  semester?: number;
  batchYear?: number;
  skills: string[];
  certifications: string[];
  projects: string[];
  achievements: string[];
}

const StudentSchema = new Schema<StudentDocument>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    phone: String,
    linkedin: String,
    github: String,
    cgpa: { type: Number, min: 0, max: 10 },
    backlogs: { type: Number, min: 0, default: 0 },
    branch: String,
    semester: { type: Number, min: 1, max: 12 },
    batchYear: Number,
    skills: { type: [String], default: [] },
    certifications: { type: [String], default: [] },
    projects: { type: [String], default: [] },
    achievements: { type: [String], default: [] },
  },
  { timestamps: true }
);

export const StudentModel: Model<StudentDocument> = mongoose.model<StudentDocument>('Student', StudentSchema);
