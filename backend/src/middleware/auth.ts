import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import Company from '../models/Company';
import User from '../models/User';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    role: 'SUPER_ADMIN' | 'COMPANY_ADMIN' | 'EMPLOYEE';
    companyId?: string;
    employeeId: string;
    name: string;
  };
}

export const authenticate = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Unauthorized' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret_key') as any;
    const dbUser = await User.findById(decoded.id);
    if (!dbUser) return res.status(401).json({ message: 'User not found' });
    if (dbUser.role !== 'SUPER_ADMIN' && dbUser.status !== 'APPROVED') {
      return res.status(403).json({ message: 'Your account is pending approval by your Company Admin.' });
    }
    req.user = {
      id: String(dbUser._id),
      role: dbUser.role,
      companyId: dbUser.companyId ? String(dbUser.companyId) : undefined,
      employeeId: dbUser.employeeId,
      name: dbUser.name,
    };
    next();
  } catch {
    res.status(401).json({ message: 'Invalid or expired session token' });
  }
};

export const requirePaidPlan = async (req: AuthRequest, res: Response, next: NextFunction) => {
  if (req.user?.role === 'SUPER_ADMIN') return next();

  const company = await Company.findById(req.user?.companyId);
  if (!company || company.plan !== 'PAID') {
    return res.status(403).json({
      message: 'Upgrade to the PAID plan via Razorpay to modify inventory, manage team approvals, and place orders.',
    });
  }
  next();
};

export const requireCompanyAdmin = (req: AuthRequest, res: Response, next: NextFunction) => {
  if (req.user?.role !== 'COMPANY_ADMIN' && req.user?.role !== 'SUPER_ADMIN') {
    return res.status(403).json({ message: 'Company Admin privileges required' });
  }
  next();
};

export const requireSuperAdmin = (req: AuthRequest, res: Response, next: NextFunction) => {
  if (req.user?.role !== 'SUPER_ADMIN') {
    return res.status(403).json({ message: 'Super Admin access required' });
  }
  next();
};
