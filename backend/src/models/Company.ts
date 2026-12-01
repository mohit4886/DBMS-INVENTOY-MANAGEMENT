import mongoose, { Schema, Document } from 'mongoose';

export interface ICompany extends Document {
  name: string;
  companyCode: string;
  plan: 'FREE' | 'PAID';
  industry?: string;
  gstOrTaxId?: string;
  defaultLowStockThreshold: number;
  autoOrderEnabled: boolean;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  createdAt: Date;
}

const CompanySchema = new Schema<ICompany>({
  name: { type: String, required: true },
  companyCode: { type: String, required: true, unique: true },
  plan: { type: String, enum: ['FREE', 'PAID'], default: 'FREE' },
  industry: { type: String, default: 'Logistics & Supply Chain' },
  gstOrTaxId: { type: String, default: '' },
  defaultLowStockThreshold: { type: Number, default: 10 },
  autoOrderEnabled: { type: Boolean, default: true },
  razorpayOrderId: String,
  razorpayPaymentId: String,
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model<ICompany>('Company', CompanySchema);
