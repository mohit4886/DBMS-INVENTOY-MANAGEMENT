<<<<<<< HEAD
# DBMS-INVENTOY-MANAGEMENT
=======
# InventoryPro Aurora — Creative Multi-Tenant SaaS

A vibrant, glassmorphic, production-ready B2B Inventory Management SaaS built with **React (TypeScript)**, **Node.js / Express (TypeScript)**, **MongoDB**, **Tailwind CSS**, and **Razorpay**.

## Visual & Functional Highlights
1. **Aurora Glassmorphic Theme (Purple, Indigo, Blue & Emerald Shades + Glittery Ambient Hues)**:
   - Deep cosmic indigo/purple ambient backgrounds with animated floating aurora orbs, subtle starry shimmer particle accents, frosted glass panels (`backdrop-blur-xl`), and vibrant purple-blue-emerald gradients across every page.
2. **All Production Fixes Included**:
   - Fixed the CSV newline escaping (`\n`) in `InventoryDashboard.tsx`.
   - Added automatic `401` token expiration handling in `api.ts` and `try / catch` error boundaries across `SuperAdminPanel.tsx` and `InventoryDashboard.tsx`.
   - Fixed `dotenv` load order and Razorpay's 40-character `receipt` limit.
3. **Complete B2B SaaS Features**:
   - Login & Signup with Company Code + Employee ID, stored with full Login Logs in MongoDB.
   - Company Admin employee approval workflow (`PENDING` -> `APPROVED` / `REJECTED`).
   - Freemium & Razorpay Pro upgrade (`FREE` read-only vs. `PAID` full control, low-stock manual orders, and `0-stock` automated restock orders).
   - Profile management, Workspace settings, Stock Audit logs, CSV export, and Super Admin Root Console.

## Quick Start
1. **Backend**:
   ```bash
   cd backend
   cp .env.example .env
   npm install
   npm run dev
   ```
2. **Frontend**:
   ```bash
   cd frontend
   npm install
   npm start
   ```
![img1](img/img1.png)


![img2](img/img2.png)
>>>>>>> 167c099e (Initial commit)
