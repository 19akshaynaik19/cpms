import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export type NotificationAudience = 'student' | 'company' | 'admin' | 'all';

export interface NotificationDocument extends Document {
  audience: NotificationAudience;
  user?: Types.ObjectId;
  title: string;
  message: string;
  readBy: Types.ObjectId[];
}

const NotificationSchema = new Schema<NotificationDocument>(
  {
    audience: { type: String, enum: ['student', 'company', 'admin', 'all'], default: 'all' },
    user: { type: Schema.Types.ObjectId, ref: 'User' },
    title: { type: String, required: true },
    message: { type: String, required: true },
    readBy: { type: [Schema.Types.ObjectId], ref: 'User', default: [] },
  },
  { timestamps: true }
);

export const NotificationModel: Model<NotificationDocument> = mongoose.model<NotificationDocument>('Notification', NotificationSchema);
