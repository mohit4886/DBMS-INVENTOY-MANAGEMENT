import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  employeeId: string;
  department: string;
  phone: string;
  role: 'SUPER_ADMIN' | 'COMPANY_ADMIN' | 'EMPLOYEE';
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  companyId?: mongoose.Types.ObjectId;
  darkMode: boolean;
  createdAt: Date;
}

const UserSchema = new Schema<IUser>({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  employeeId: { type: String, required: true },
  department: { type: String, default: 'Operations' },
  phone: { type: String, default: '' },
  role: { type: String, enum: ['SUPER_ADMIN', 'COMPANY_ADMIN', 'EMPLOYEE'], default: 'EMPLOYEE' },
  status: { type: String, enum: ['PENDING', 'APPROVED', 'REJECTED'], default: 'PENDING' },
  companyId: { type: Schema.Types.ObjectId, ref: 'Company' },
  darkMode: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model<IUser>('User', UserSchema);
