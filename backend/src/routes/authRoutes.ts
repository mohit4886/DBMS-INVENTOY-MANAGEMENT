import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User';
import Company from '../models/Company';
import LoginLog from '../models/LoginLog';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = express.Router();

router.post('/signup', async (req, res) => {
  try {
    const { name, email, password, employeeId, department, phone, isNewCompany, companyName, companyCode } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: 'Email address is already registered' });

    const hashedPassword = await bcrypt.hash(password, 10);

    let company;
    let role: 'COMPANY_ADMIN' | 'EMPLOYEE' = 'EMPLOYEE';
    let status: 'APPROVED' | 'PENDING' = 'PENDING';

    if (isNewCompany) {
      if (!companyName?.trim()) return res.status(400).json({ message: 'Company name is required' });
      const generatedCode = `COMP-${Math.floor(1000 + Math.random() * 9000)}`;
      company = await Company.create({ name: companyName.trim(), companyCode: generatedCode, plan: 'FREE' });
      role = 'COMPANY_ADMIN';
      status = 'APPROVED';
    } else {
      company = await Company.findOne({ companyCode: companyCode?.trim().toUpperCase() });
      if (!company) return res.status(404).json({ message: 'Invalid Company Invite Code' });
      role = 'EMPLOYEE';
      status = 'PENDING';
    }

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      employeeId,
      department: department || 'Operations',
      phone: phone || '',
      role,
      status,
      companyId: company._id,
    });

    res.status(201).json({
      message: isNewCompany
        ? `Company registered! Your invite code is ${company.companyCode}. You can sign in immediately.`
        : `Registration submitted! Your Company Admin (${company.name}) must approve Employee ID ${employeeId} before you can log in.`,
      companyCode: company.companyCode,
      requiresApproval: !isNewCompany,
      userId: user._id,
    });
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    const ipAddress = req.ip || req.socket.remoteAddress || 'unknown';
    const userAgent = req.headers['user-agent'] || 'unknown';

    if (!user || !(await bcrypt.compare(password, user.password))) {
      await LoginLog.create({
        email,
        employeeId: user?.employeeId || 'UNKNOWN',
        companyId: user?.companyId,
        status: 'FAILED',
        ipAddress,
        userAgent,
      });
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (user.role !== 'SUPER_ADMIN' && user.status !== 'APPROVED') {
      await LoginLog.create({
        userId: user._id,
        email: user.email,
        employeeId: user.employeeId,
        companyId: user.companyId,
        status: 'BLOCKED_PENDING',
        ipAddress,
        userAgent,
      });
      return res.status(403).json({
        message:
          user.status === 'REJECTED'
            ? 'Your access request was declined by your Company Admin.'
            : 'Account awaiting approval from your Company Admin. Please contact your administrator.',
      });
    }

    await LoginLog.create({
      userId: user._id,
      email: user.email,
      employeeId: user.employeeId,
      companyId: user.companyId,
      status: 'SUCCESS',
      ipAddress,
      userAgent,
    });

    const company = user.companyId ? await Company.findById(user.companyId) : null;
    const token = jwt.sign(
      { id: user._id, role: user.role, companyId: user.companyId, employeeId: user.employeeId },
      process.env.JWT_SECRET || 'secret_key',
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        employeeId: user.employeeId,
        department: user.department,
        phone: user.phone,
        darkMode: user.darkMode,
        company,
      },
    });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/profile', authenticate, async (req: AuthRequest, res) => {
  try {
    const { name, department, phone, darkMode, currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user?.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (name) user.name = name;
    if (department !== undefined) user.department = department;
    if (phone !== undefined) user.phone = phone;
    if (typeof darkMode === 'boolean') user.darkMode = darkMode;

    if (newPassword) {
      if (!currentPassword || !(await bcrypt.compare(currentPassword, user.password))) {
        return res.status(400).json({ message: 'Current password is incorrect' });
      }
      user.password = await bcrypt.hash(newPassword, 10);
    }

    await user.save();
    const company = user.companyId ? await Company.findById(user.companyId) : null;

    res.json({
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        employeeId: user.employeeId,
        department: user.department,
        phone: user.phone,
        darkMode: user.darkMode,
        company,
      },
    });
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
});

export default router;
