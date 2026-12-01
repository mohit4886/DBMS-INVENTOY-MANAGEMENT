import express from 'express';
import { authenticate, requireCompanyAdmin, AuthRequest } from '../middleware/auth';
import Company from '../models/Company';
import User from '../models/User';
import LoginLog from '../models/LoginLog';

const router = express.Router();

router.get('/team', authenticate, async (req: AuthRequest, res) => {
  const members = await User.find({ companyId: req.user?.companyId }).select('-password').sort({ createdAt: -1 });
  const logs = await LoginLog.find({ companyId: req.user?.companyId }).sort({ loginTime: -1 }).limit(50);
  res.json({ members, logs });
});

router.patch('/team/:userId/status', authenticate, requireCompanyAdmin, async (req: AuthRequest, res) => {
  const { status } = req.body;
  if (!['APPROVED', 'REJECTED', 'PENDING'].includes(status)) {
    return res.status(400).json({ message: 'Invalid status' });
  }
  const member = await User.findOneAndUpdate(
    { _id: req.params.userId, companyId: req.user?.companyId },
    { status },
    { new: true }
  ).select('-password');

  if (!member) return res.status(404).json({ message: 'Employee not found in your company' });
  res.json({ message: `Employee ${status.toLowerCase()}`, member });
});

router.put('/settings', authenticate, requireCompanyAdmin, async (req: AuthRequest, res) => {
  const { name, industry, gstOrTaxId, defaultLowStockThreshold, autoOrderEnabled } = req.body;
  const company = await Company.findByIdAndUpdate(
    req.user?.companyId,
    { name, industry, gstOrTaxId, defaultLowStockThreshold, autoOrderEnabled },
    { new: true }
  );
  res.json({ message: 'Workspace settings saved', company });
});

router.post('/regenerate-code', authenticate, requireCompanyAdmin, async (req: AuthRequest, res) => {
  const generatedCode = `COMP-${Math.floor(1000 + Math.random() * 9000)}`;
  const company = await Company.findByIdAndUpdate(
    req.user?.companyId,
    { companyCode: generatedCode },
    { new: true }
  );
  res.json({ message: 'New invite code generated', company });
});

export default router;
