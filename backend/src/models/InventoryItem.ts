import mongoose, { Schema, Document } from 'mongoose';

export interface IInventoryItem extends Document {
  companyId: mongoose.Types.ObjectId;
  name: string;
  sku: string;
  category: string;
  unitPrice: number;
  quantity: number;
  lowStockThreshold: number;
  autoOrderQuantity: number;
  supplierEmail: string;
  updatedAt: Date;
}

const InventorySchema = new Schema<IInventoryItem>({
  companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true },
  name: { type: String, required: true },
  sku: { type: String, required: true },
  category: { type: String, default: 'General' },
  unitPrice: { type: Number, default: 0 },
  quantity: { type: Number, required: true, default: 0 },
  lowStockThreshold: { type: Number, default: 10 },
  autoOrderQuantity: { type: Number, default: 50 },
  supplierEmail: { type: String, required: true },
  updatedAt: { type: Date, default: Date.now },
});

export const InventoryItem = mongoose.model<IInventoryItem>('InventoryItem', InventorySchema);

export interface IOrder extends Document {
  companyId: mongoose.Types.ObjectId;
  itemId: mongoose.Types.ObjectId;
  itemName: string;
  sku: string;
  quantityOrdered: number;
  orderType: 'MANUAL' | 'AUTOMATED';
  triggeredBy: string;
  status: 'PENDING' | 'COMPLETED';
  createdAt: Date;
}

const OrderSchema = new Schema<IOrder>({
  companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true },
  itemId: { type: Schema.Types.ObjectId, ref: 'InventoryItem', required: true },
  itemName: String,
  sku: String,
  quantityOrdered: { type: Number, required: true },
  orderType: { type: String, enum: ['MANUAL', 'AUTOMATED'], required: true },
  triggeredBy: { type: String, default: 'System' },
  status: { type: String, enum: ['PENDING', 'COMPLETED'], default: 'PENDING' },
  createdAt: { type: Date, default: Date.now },
});

export const Order = mongoose.model<IOrder>('Order', OrderSchema);

export interface IStockAudit extends Document {
  companyId: mongoose.Types.ObjectId;
  itemName: string;
  sku: string;
  action: string;
  delta: number;
  newQuantity: number;
  performedBy: string;
  createdAt: Date;
}

const StockAuditSchema = new Schema<IStockAudit>({
  companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true },
  itemName: String,
  sku: String,
  action: String,
  delta: Number,
  newQuantity: Number,
  performedBy: String,
  createdAt: { type: Date, default: Date.now },
});

export const StockAudit = mongoose.model<IStockAudit>('StockAudit', StockAuditSchema);
