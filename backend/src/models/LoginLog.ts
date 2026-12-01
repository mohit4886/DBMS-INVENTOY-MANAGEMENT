import mongoose, { Schema, Document } from 'mongoose';

export interface ILoginLog extends Document {
  userId?: mongoose.Types.ObjectId;
  email: string;
  employeeId: string;
  companyId?: mongoose.Types.ObjectId;
  status: 'SUCCESS' | 'BLOCKED_PENDING' | 'FAILED';
  ipAddress: string;
  userAgent: string;
  loginTime: Date;
}

const LoginLogSchema = new Schema<ILoginLog>({
  userId: { type: Schema.Types.ObjectId, ref: 'User' },
  email: String,
  employeeId: String,
  companyId: { type: Schema.Types.ObjectId, ref: 'Company' },
  status: { type: String, enum: ['SUCCESS', 'BLOCKED_PENDING', 'FAILED'], default: 'SUCCESS' },
  ipAddress: String,
  userAgent: String,
  loginTime: { type: Date, default: Date.now },
});

export default mongoose.model<ILoginLog>('LoginLog', LoginLogSchema);
