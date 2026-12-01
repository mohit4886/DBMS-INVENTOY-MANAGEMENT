import express from 'express';
import { authenticate, requireSuperAdmin } from '../middleware/auth';
import Company from '../models/Company';
import User from '../models/User';
import LoginLog from '../models/LoginLog';
import { InventoryItem, Order } from '../models/InventoryItem';

const router = express.Router();

router.get('/overview', authenticate, requireSuperAdmin, async (_req, res) => {
  const [companies, users, logs, inventory, orders] = await Promise.all([
    Company.find().sort({ createdAt: -1 }),
    User.find().select('-password').sort({ createdAt: -1 }),
    LoginLog.find().sort({ loginTime: -1 }).limit(200),
    InventoryItem.find().sort({ updatedAt: -1 }),
    Order.find().sort({ createdAt: -1 }),
  ]);
  res.json({ companies, users, logs, inventory, orders });
});

router.patch('/company/:id/plan', authenticate, requireSuperAdmin, async (req, res) => {
  const company = await Company.findByIdAndUpdate(
    req.params.id,
    { plan: req.body.plan },
    { new: true }
  );
  res.json(company);
});

router.patch('/user/:id/status', authenticate, requireSuperAdmin, async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status },
    { new: true }
  ).select('-password');
  res.json(user);
});

router.put('/inventory/:id', authenticate, requireSuperAdmin, async (req, res) => {
  const item = await InventoryItem.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(item);
});

router.delete('/inventory/:id', authenticate, requireSuperAdmin, async (req, res) => {
  await InventoryItem.findByIdAndDelete(req.params.id);
  res.json({ message: 'Item deleted by Super Admin' });
});

router.delete('/user/:id', authenticate, requireSuperAdmin, async (req, res) => {
  await User.findByIdAndDelete(req.params.id);
  res.json({ message: 'User deleted by Super Admin' });
});

export default router;
