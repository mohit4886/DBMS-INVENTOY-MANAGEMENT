import express from 'express';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import { authenticate, AuthRequest } from '../middleware/auth';
import Company from '../models/Company';

const router = express.Router();

const getRazorpayInstance = () => {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret || keyId === 'rzp_test_placeholder') {
    throw new Error('RAZORPAY_NOT_CONFIGURED');
  }
  return new Razorpay({ key_id: keyId, key_secret: keySecret });
};

router.post('/create-order', authenticate, async (req: AuthRequest, res) => {
  try {
    const razorpay = getRazorpayInstance();
    const options = {
      amount: 299900, // ₹2,999.00 in paise
      currency: 'INR',
      receipt: `rcpt_${Date.now()}`,
    };
    const order = await razorpay.orders.create(options);
    res.json({ ...order, keyId: process.env.RAZORPAY_KEY_ID });
  } catch (err: any) {
    if (err.message === 'RAZORPAY_NOT_CONFIGURED') {
      return res.status(400).json({
        code: 'RAZORPAY_NOT_CONFIGURED',
        message: 'Razorpay API keys are not configured in backend/.env.',
      });
    }
    res.status(500).json({ message: err.error?.description || err.message });
  }
});

router.post('/verify', authenticate, async (req: AuthRequest, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

  const sign = `${razorpay_order_id}|${razorpay_payment_id}`;
  const expectedSign = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || '')
    .update(sign)
    .digest('hex');

  if (razorpay_signature === expectedSign) {
    const company = await Company.findByIdAndUpdate(
      req.user?.companyId,
      { plan: 'PAID', razorpayOrderId: razorpay_order_id, razorpayPaymentId: razorpay_payment_id },
      { new: true }
    );
    return res.json({ message: 'Subscription activated!', company });
  }

  res.status(400).json({ message: 'Invalid Razorpay signature' });
});

export default router;
