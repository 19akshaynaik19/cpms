import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export type DriveMode = 'online' | 'offline';

export interface DriveDocument extends Document {
  job: Types.ObjectId;
  dateTime: Date;
  venue?: string;
  mode: DriveMode;
  rounds: string[];
  shortlistedStudents: Types.ObjectId[];
}

const DriveSchema = new Schema<DriveDocument>(
  {
    job: { type: Schema.Types.ObjectId, ref: 'Job', required: true, index: true },
    dateTime: { type: Date, required: true },
    venue: String,
    mode: { type: String, enum: ['online', 'offline'], default: 'online' },
    rounds: { type: [String], default: [] },
    shortlistedStudents: { type: [Schema.Types.ObjectId], ref: 'Student', default: [] },
  },
  { timestamps: true }
);

export const DriveModel: Model<DriveDocument> = mongoose.model<DriveDocument>('Drive', DriveSchema);
