import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import User from './models/User';
import authRoutes from './routes/authRoutes';
import companyRoutes from './routes/companyRoutes';
import inventoryRoutes from './routes/inventoryRoutes';
import paymentRoutes from './routes/paymentRoutes';
import adminRoutes from './routes/adminRoutes';

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/company', companyRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/admin', adminRoutes);

const seedSuperAdmin = async () => {
  const adminEmail = process.env.SUPER_ADMIN_EMAIL || 'admin@system.com';
  const exists = await User.findOne({ email: adminEmail });
  if (!exists) {
    const hashedPassword = await bcrypt.hash(process.env.SUPER_ADMIN_PASS || 'Admin@123', 10);
    await User.create({
      name: 'System Owner',
      email: adminEmail,
      password: hashedPassword,
      employeeId: 'SYS-001',
      department: 'Platform Root',
      role: 'SUPER_ADMIN',
      status: 'APPROVED',
      darkMode: true,
    });
    console.log(`Super Admin seeded -> Email: ${adminEmail}`);
  }
};

const PORT = process.env.PORT || 5000;
mongoose
  .connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/inventory_pro_aurora')
  .then(async () => {
    await seedSuperAdmin();
    app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));
  })
  .catch((err) => console.error('MongoDB connection error:', err));
