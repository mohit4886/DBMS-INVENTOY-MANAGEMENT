import express from 'express';
import { authenticate, requirePaidPlan, AuthRequest } from '../middleware/auth';
import { InventoryItem, Order, StockAudit } from '../models/InventoryItem';
import Company from '../models/Company';

const router = express.Router();

router.get('/', authenticate, async (req: AuthRequest, res) => {
  const filter = req.user?.role === 'SUPER_ADMIN' ? {} : { companyId: req.user?.companyId };
  const [items, orders, audits] = await Promise.all([
    InventoryItem.find(filter).sort({ updatedAt: -1 }),
    Order.find(filter).sort({ createdAt: -1 }),
    StockAudit.find(filter).sort({ createdAt: -1 }).limit(50),
  ]);
  res.json({ items, orders, audits });
});

router.post('/', authenticate, requirePaidPlan, async (req: AuthRequest, res) => {
  const companyId = req.body.companyId || req.user?.companyId;
  const item = await InventoryItem.create({ ...req.body, companyId });

  await StockAudit.create({
    companyId,
    itemName: item.name,
    sku: item.sku,
    action: 'CREATED_SKU',
    delta: item.quantity,
    newQuantity: item.quantity,
    performedBy: `${req.user?.name} (${req.user?.employeeId})`,
  });

  res.status(201).json(item);
});

router.put('/:id', authenticate, requirePaidPlan, async (req: AuthRequest, res) => {
  const { quantity, autoOrderQuantity, lowStockThreshold, name, sku, category, unitPrice, supplierEmail } = req.body;
  const item = await InventoryItem.findById(req.params.id);
  if (!item) return res.status(404).json({ message: 'Item not found' });

  const oldQty = item.quantity;
  if (name !== undefined) item.name = name;
  if (sku !== undefined) item.sku = sku;
  if (category !== undefined) item.category = category;
  if (unitPrice !== undefined) item.unitPrice = Number(unitPrice);
  if (supplierEmail !== undefined) item.supplierEmail = supplierEmail;
  if (quantity !== undefined) item.quantity = Number(quantity);
  if (autoOrderQuantity !== undefined) item.autoOrderQuantity = Number(autoOrderQuantity);
  if (lowStockThreshold !== undefined) item.lowStockThreshold = Number(lowStockThreshold);
  item.updatedAt = new Date();

  await item.save();

  if (quantity !== undefined && oldQty !== item.quantity) {
    await StockAudit.create({
      companyId: item.companyId,
      itemName: item.name,
      sku: item.sku,
      action: item.quantity > oldQty ? 'STOCK_IN' : 'STOCK_OUT',
      delta: item.quantity - oldQty,
      newQuantity: item.quantity,
      performedBy: `${req.user?.name} (${req.user?.employeeId})`,
    });
  }

  let autoOrderTriggered = false;
  const company = await Company.findById(item.companyId);

  if (item.quantity === 0 && item.autoOrderQuantity > 0 && (company?.autoOrderEnabled ?? true)) {
    await Order.create({
      companyId: item.companyId,
      itemId: item._id,
      itemName: item.name,
      sku: item.sku,
      quantityOrdered: item.autoOrderQuantity,
      orderType: 'AUTOMATED',
      triggeredBy: `Auto-Trigger (${req.user?.employeeId})`,
      status: 'PENDING',
    });
    autoOrderTriggered = true;
  }

  res.json({ item, autoOrderTriggered });
});

router.delete('/:id', authenticate, requirePaidPlan, async (req: AuthRequest, res) => {
  const item = await InventoryItem.findByIdAndDelete(req.params.id);
  if (item) {
    await StockAudit.create({
      companyId: item.companyId,
      itemName: item.name,
      sku: item.sku,
      action: 'DELETED_SKU',
      delta: -item.quantity,
      newQuantity: 0,
      performedBy: `${req.user?.name} (${req.user?.employeeId})`,
    });
  }
  res.json({ message: 'Item deleted' });
});

router.post('/:id/order', authenticate, requirePaidPlan, async (req: AuthRequest, res) => {
  const { orderQuantity } = req.body;
  const item = await InventoryItem.findById(req.params.id);
  if (!item) return res.status(404).json({ message: 'Item not found' });

  const order = await Order.create({
    companyId: item.companyId,
    itemId: item._id,
    itemName: item.name,
    sku: item.sku,
    quantityOrdered: Number(orderQuantity),
    orderType: 'MANUAL',
    triggeredBy: `${req.user?.name} (${req.user?.employeeId})`,
    status: 'PENDING',
  });

  res.status(201).json(order);
});

router.patch('/orders/:orderId/complete', authenticate, requirePaidPlan, async (req: AuthRequest, res) => {
  const order = await Order.findById(req.params.orderId);
  if (!order) return res.status(404).json({ message: 'Order not found' });
  if (order.status === 'COMPLETED') return res.status(400).json({ message: 'Order already completed' });

  order.status = 'COMPLETED';
  await order.save();

  const item = await InventoryItem.findById(order.itemId);
  if (item) {
    item.quantity += order.quantityOrdered;
    item.updatedAt = new Date();
    await item.save();

    await StockAudit.create({
      companyId: item.companyId,
      itemName: item.name,
      sku: item.sku,
      action: `PO_RECEIVED (${order.orderType})`,
      delta: order.quantityOrdered,
      newQuantity: item.quantity,
      performedBy: `${req.user?.name} (${req.user?.employeeId})`,
    });
  }

  res.json({ order, item });
});

export default router;
