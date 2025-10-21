import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface CompanyDocument extends Document {
  user: Types.ObjectId;
  name: string;
  logoUrl?: string;
  website?: string;
  hrName?: string;
  hrEmail?: string;
  verified: boolean;
}

const CompanySchema = new Schema<CompanyDocument>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    name: { type: String, required: true },
    logoUrl: String,
    website: String,
    hrName: String,
    hrEmail: String,
    verified: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const CompanyModel: Model<CompanyDocument> = mongoose.model<CompanyDocument>('Company', CompanySchema);
