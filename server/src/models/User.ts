import mongoose, { Schema, Document, Model } from 'mongoose';

export type UserRole = 'student' | 'company' | 'admin' | 'coordinator';

export interface TwoFactor {
  enabled: boolean;
  secret?: string;
}

export interface UserDocument extends Document {
  email: string;
  passwordHash: string;
  role: UserRole;
  name: string;
  isVerified: boolean;
  twoFactor: TwoFactor;
}

const TwoFactorSchema = new Schema<TwoFactor>({
  enabled: { type: Boolean, default: false },
  secret: { type: String },
});

const UserSchema = new Schema<UserDocument>(
  {
    email: { type: String, required: true, unique: true, index: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['student', 'company', 'admin', 'coordinator'], required: true },
    name: { type: String, required: true },
    isVerified: { type: Boolean, default: false },
    twoFactor: { type: TwoFactorSchema, default: () => ({ enabled: false }) },
  },
  { timestamps: true }
);

export const UserModel: Model<UserDocument> = mongoose.model<UserDocument>('User', UserSchema);
