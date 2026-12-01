import React, { useState } from 'react';
import {
  Package,
  Building2,
  UserCheck,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Moon,
  Sun,
  Clock,
  Sparkles,
} from 'lucide-react';
import api from '../api';
import { AuroraBackdrop } from './AuroraBackdrop';

interface AuthProps {
  onLoginSuccess: (userData: any) => void;
  darkMode: boolean;
  onToggleDark: () => void;
}

export const AuthPage: React.FC<AuthProps> = ({ onLoginSuccess, darkMode, onToggleDark }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [isNewCompany, setIsNewCompany] = useState(true);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    employeeId: '',
    department: 'Warehouse & Logistics',
    phone: '',
    companyName: '',
    companyCode: '',
  });
  const [message, setMessage] = useState('');
  const [pendingApprovalNotice, setPendingApprovalNotice] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    setError('');
    setPendingApprovalNotice(false);
    setLoading(true);
    try {
      if (isLogin) {
        const { data } = await api.post('/auth/login', {
          email: form.email,
          password: form.password,
        });
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        onLoginSuccess(data.user);
      } else {
        const { data } = await api.post('/auth/signup', { ...form, isNewCompany });
        setMessage(data.message);
        setPendingApprovalNotice(Boolean(data.requiresApproval));
        setIsLogin(true);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex relative overflow-hidden">
      <AuroraBackdrop />

      {/* Left Brand Showcase */}
      <div className="hidden lg:flex lg:w-1/2 relative z-10 p-12 flex-col justify-between bg-gradient-to-br from-purple-950/90 via-indigo-950/85 to-teal-950/90 backdrop-blur-xl border-r border-white/10 text-white">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-fuchsia-500 via-indigo-500 to-emerald-400 flex items-center justify-center shadow-lg shadow-purple-500/40">
            <Package className="w-6 h-6 text-white" />
          </div>
          <div>
            <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-white via-purple-200 to-emerald-200 bg-clip-text text-transparent">
              InventoryPro
            </span>
            <span className="ml-2 text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-gradient-to-r from-purple-500/30 to-emerald-500/30 text-emerald-200 border border-purple-400/30">
              Aurora OS
            </span>
          </div>
        </div>

        <div className="max-w-md space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-purple-200 text-xs font-semibold backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5 text-emerald-300" /> Next-Gen Multi-Tenant Inventory Engine
          </div>
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight">
            Intelligent stock control bathed in{' '}
            <span className="bg-gradient-to-r from-fuchsia-300 via-sky-300 to-emerald-300 bg-clip-text text-transparent">
              real-time automation.
            </span>
          </h1>
          <p className="text-indigo-100/80 text-sm leading-relaxed">
            Link employees by Company Code and Employee ID, verify team access via Company Admin approvals, and trigger instant zero-stock purchase orders automatically.
          </p>

          <div className="grid grid-cols-3 gap-3 pt-4">
            <div className="p-4 rounded-2xl bg-gradient-to-br from-purple-500/20 to-indigo-500/10 border border-purple-300/20 backdrop-blur-md">
              <div className="text-xl font-extrabold text-fuchsia-300">0-Stock</div>
              <div className="text-[11px] text-indigo-200/80 mt-1">Auto-PO Engine</div>
            </div>
            <div className="p-4 rounded-2xl bg-gradient-to-br from-sky-500/20 to-blue-500/10 border border-sky-300/20 backdrop-blur-md">
              <div className="text-xl font-extrabold text-sky-300">RBAC</div>
              <div className="text-[11px] text-indigo-200/80 mt-1">Staff Approvals</div>
            </div>
            <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-teal-500/10 border border-emerald-300/20 backdrop-blur-md">
              <div className="text-xl font-extrabold text-emerald-300">Audit</div>
              <div className="text-[11px] text-indigo-200/80 mt-1">Login & Stock Logs</div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-indigo-200/70">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>© {new Date().getFullYear()} InventoryPro Enterprise • Razorpay Verified</span>
        </div>
      </div>

      {/* Right Glassmorphic Auth Form */}
      <div className="w-full lg:w-1/2 relative z-10 flex flex-col justify-between p-6 sm:p-12">
        <div className="flex justify-between items-center">
          <div className="lg:hidden flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 via-blue-500 to-emerald-400 flex items-center justify-center">
              <Package className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-extrabold">InventoryPro</span>
          </div>
          <div className="ml-auto">
            <button
              type="button"
              onClick={onToggleDark}
              className="p-2.5 rounded-xl border border-purple-300/40 dark:border-purple-500/30 bg-white/60 dark:bg-slate-900/60 backdrop-blur-md hover:scale-105 transition shadow-sm"
              title="Toggle Theme"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-purple-700" />}
            </button>
          </div>
        </div>

        <div className="w-full max-w-md mx-auto my-auto py-6">
          <div className="p-7 sm:p-8 rounded-3xl bg-white/75 dark:bg-slate-900/65 backdrop-blur-xl border border-purple-200/70 dark:border-purple-500/25 shadow-2xl shadow-purple-950/20 space-y-6">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-purple-700 via-blue-600 to-emerald-600 dark:from-purple-300 dark:via-sky-300 dark:to-emerald-300 bg-clip-text text-transparent">
                {isLogin ? 'Welcome to Aurora OS' : 'Create your workspace'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300/80 mt-1">
                {isLogin
                  ? 'Sign in with your work credentials to monitor stock & orders.'
                  : 'Register a new company or request access with your Company Code.'}
              </p>
            </div>

            {message && (
              <div
                className={`flex items-start gap-2.5 p-3.5 rounded-xl border text-xs leading-relaxed ${
                  pendingApprovalNotice
                    ? 'bg-amber-500/15 border-amber-400/40 text-amber-900 dark:text-amber-200'
                    : 'bg-emerald-500/15 border-emerald-400/40 text-emerald-900 dark:text-emerald-200'
                }`}
              >
                {pendingApprovalNotice ? (
                  <Clock className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                ) : (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                )}
                <span>{message}</span>
              </div>
            )}

            {error && (
              <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-500/15 border border-rose-400/40 text-rose-800 dark:text-rose-200 text-xs leading-relaxed">
                <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {!isLogin && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-purple-200 mb-1">Full Name</label>
                      <input
                        placeholder="Alex Sharma"
                        required
                        className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 dark:border-purple-500/30 bg-white/80 dark:bg-slate-950/60 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-purple-200 mb-1">Employee ID</label>
                      <input
                        placeholder="EMP-104"
                        required
                        className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 dark:border-purple-500/30 bg-white/80 dark:bg-slate-950/60 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-purple-500"
                        onChange={(e) => setForm({ ...form, employeeId: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 p-1 bg-purple-950/10 dark:bg-slate-950/70 rounded-xl border border-purple-300/30 dark:border-purple-500/20">
                    <button
                      type="button"
                      onClick={() => setIsNewCompany(true)}
                      className={`flex items-center justify-center gap-1.5 py-2 text-xs font-bold rounded-lg transition ${
                        isNewCompany
                          ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-md'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <Building2 className="w-3.5 h-3.5" /> Register Company
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsNewCompany(false)}
                      className={`flex items-center justify-center gap-1.5 py-2 text-xs font-bold rounded-lg transition ${
                        !isNewCompany
                          ? 'bg-gradient-to-r from-blue-600 to-emerald-600 text-white shadow-md'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <UserCheck className="w-3.5 h-3.5" /> Join as Employee
                    </button>
                  </div>

                  {isNewCompany ? (
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-purple-200 mb-1">Company Name</label>
                      <input
                        placeholder="Acme Logistics Pvt Ltd"
                        required
                        className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 dark:border-purple-500/30 bg-white/80 dark:bg-slate-950/60 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                        onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                      />
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-purple-200 mb-1">
                          Company Code
                        </label>
                        <input
                          placeholder="COMP-4821"
                          required
                          className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 dark:border-purple-500/30 bg-white/80 dark:bg-slate-950/60 text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-purple-500"
                          onChange={(e) => setForm({ ...form, companyCode: e.target.value.toUpperCase() })}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-purple-200 mb-1">Department</label>
                        <input
                          placeholder="Operations"
                          value={form.department}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 dark:border-purple-500/30 bg-white/80 dark:bg-slate-950/60 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                          onChange={(e) => setForm({ ...form, department: e.target.value })}
                        />
                      </div>
                    </div>
                  )}
                </>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-purple-200 mb-1">Work Email</label>
                <input
                  type="email"
                  placeholder="name@company.com"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 dark:border-purple-500/30 bg-white/80 dark:bg-slate-950/60 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-purple-200 mb-1">Password</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 dark:border-purple-500/30 bg-white/80 dark:bg-slate-950/60 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-purple-600 via-blue-600 to-emerald-500 hover:from-purple-500 hover:via-blue-500 hover:to-emerald-400 text-white font-bold text-sm shadow-lg shadow-purple-600/30 flex items-center justify-center gap-2 transition-all disabled:opacity-60"
              >
                {loading ? 'Authenticating...' : isLogin ? 'Sign In to Workspace' : isNewCompany ? 'Launch Company Workspace' : 'Request Team Access'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="pt-4 border-t border-purple-200/50 dark:border-purple-500/20 text-center">
              <button
                onClick={() => {
                  setIsLogin(!isLogin);
                  setError('');
                  setMessage('');
                  setPendingApprovalNotice(false);
                }}
                className="text-xs sm:text-sm font-semibold text-purple-700 dark:text-sky-300 hover:underline"
              >
                {isLogin ? "Don't have an account? Register company or join team" : 'Already registered? Sign in'}
              </button>
            </div>
          </div>
        </div>

        <div className="text-center text-xs text-slate-500 dark:text-purple-300/60">
          Protected by JWT Security & Real-Time MongoDB Audit Logs
        </div>
      </div>
    </div>
  );
};
