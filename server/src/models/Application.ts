import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export type ApplicationStatus = 'applied' | 'shortlisted' | 'rejected' | 'selected';

export interface ApplicationDocument extends Document {
  job: Types.ObjectId;
  student: Types.ObjectId;
  status: ApplicationStatus;
}

const ApplicationSchema = new Schema<ApplicationDocument>(
  {
    job: { type: Schema.Types.ObjectId, ref: 'Job', required: true, index: true },
    student: { type: Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
    status: { type: String, enum: ['applied', 'shortlisted', 'rejected', 'selected'], default: 'applied' },
  },
  { timestamps: true }
);

ApplicationSchema.index({ job: 1, student: 1 }, { unique: true });

export const ApplicationModel: Model<ApplicationDocument> = mongoose.model<ApplicationDocument>('Application', ApplicationSchema);
