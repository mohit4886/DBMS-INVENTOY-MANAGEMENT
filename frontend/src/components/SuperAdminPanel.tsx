import React, { useEffect, useState } from 'react';
import {
  Shield,
  Building2,
  Users,
  Activity,
  Package,
  LogOut,
  Trash2,
  Edit3,
  Moon,
  Sun,
  UserCheck,
  Sparkles,
} from 'lucide-react';
import api from '../api';
import { AuroraBackdrop } from './AuroraBackdrop';

export const SuperAdminPanel: React.FC<{
  onLogout: () => void;
  darkMode: boolean;
  onToggleDark: () => void;
}> = ({ onLogout, darkMode, onToggleDark }) => {
  const [data, setData] = useState<any>({ companies: [], users: [], logs: [], inventory: [], orders: [] });
  const [activeTab, setActiveTab] = useState<'companies' | 'users' | 'logs' | 'inventory'>('companies');
  const [toast, setToast] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const loadData = async () => {
    try {
      const res = await api.get('/admin/overview');
      setData(res.data);
    } catch (err: any) {
      notify(err.response?.data?.message || 'Unable to fetch system overview');
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const toggleCompanyPlan = async (id: string, currentPlan: string) => {
    try {
      const nextPlan = currentPlan === 'FREE' ? 'PAID' : 'FREE';
      await api.patch(`/admin/company/${id}/plan`, { plan: nextPlan });
      notify(`Company switched to ${nextPlan} plan`);
      loadData();
    } catch (err: any) {
      notify(err.response?.data?.message || 'Failed to update plan');
    }
  };

  const approveUserOverride = async (id: string) => {
    try {
      await api.patch(`/admin/user/${id}/status`, { status: 'APPROVED' });
      notify('User approved by Super Admin');
      loadData();
    } catch (err: any) {
      notify(err.response?.data?.message || 'Failed to approve user');
    }
  };

  const updateItemQuantity = async (id: string, currentQty: number) => {
    const val = prompt('Override stock quantity:', String(currentQty));
    if (val === null || isNaN(Number(val))) return;
    try {
      await api.put(`/admin/inventory/${id}`, { quantity: Number(val) });
      notify('Inventory quantity updated');
      loadData();
    } catch (err: any) {
      notify(err.response?.data?.message || 'Failed to update item');
    }
  };

  const deleteInventoryItem = async (id: string) => {
    try {
      await api.delete(`/admin/inventory/${id}`);
      notify('Item deleted');
      loadData();
    } catch (err: any) {
      notify(err.response?.data?.message || 'Failed to delete item');
    }
  };

  const deleteUser = async (id: string) => {
    if (!window.confirm('Permanently delete this user?')) return;
    try {
      await api.delete(`/admin/user/${id}`);
      notify('User deleted');
      loadData();
    } catch (err: any) {
      notify(err.response?.data?.message || 'Failed to delete user');
    }
  };

  const glassCard =
    'bg-white/70 dark:bg-slate-900/60 backdrop-blur-xl border border-purple-200/70 dark:border-purple-500/20 shadow-xl shadow-purple-950/10';

  return (
    <div className="min-h-screen pb-16 relative">
      <AuroraBackdrop />

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-3 rounded-2xl bg-purple-950/90 text-purple-100 border border-purple-400/40 shadow-2xl text-xs font-bold backdrop-blur-xl">
          <Sparkles className="w-4 h-4 text-emerald-300" />
          <span>{toast}</span>
        </div>
      )}

      <nav className="relative z-20 bg-gradient-to-r from-purple-950/90 via-indigo-950/90 to-teal-950/90 backdrop-blur-xl text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-fuchsia-500 via-blue-500 to-emerald-400 flex items-center justify-center shadow-md">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-extrabold text-base tracking-tight">InventoryPro Root Console</span>
              <span className="ml-2.5 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider rounded-full bg-emerald-400/20 text-emerald-200 border border-emerald-400/30">
                Super Admin
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              onClick={onToggleDark}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-rose-500/30 text-white text-xs font-bold transition"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        </div>
      </nav>

      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-gradient-to-br from-purple-600/90 to-indigo-700/90 text-white shadow-lg border border-white/15">
            <div className="text-[11px] font-bold text-purple-200 uppercase">Total Companies</div>
            <div className="text-3xl font-extrabold mt-1">{data.companies.length}</div>
          </div>
          <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-600/90 to-teal-700/90 text-white shadow-lg border border-white/15">
            <div className="text-[11px] font-bold text-emerald-200 uppercase">Paid Subscriptions</div>
            <div className="text-3xl font-extrabold mt-1">
              {data.companies.filter((c: any) => c.plan === 'PAID').length}
            </div>
          </div>
          <div className="p-5 rounded-2xl bg-gradient-to-br from-blue-600/90 to-cyan-700/90 text-white shadow-lg border border-white/15">
            <div className="text-[11px] font-bold text-sky-200 uppercase">Total Users</div>
            <div className="text-3xl font-extrabold mt-1">{data.users.length}</div>
          </div>
          <div className="p-5 rounded-2xl bg-gradient-to-br from-fuchsia-600/90 to-purple-800/90 text-white shadow-lg border border-white/15">
            <div className="text-[11px] font-bold text-pink-200 uppercase">Audit Login Events</div>
            <div className="text-3xl font-extrabold mt-1">{data.logs.length}</div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pb-1">
          {[
            { id: 'companies', label: 'Companies & Subscriptions', icon: Building2 },
            { id: 'users', label: 'Users & Approvals', icon: Users },
            { id: 'logs', label: 'Global Login Logs', icon: Activity },
            { id: 'inventory', label: 'Global Inventory', icon: Package },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-purple-600 via-blue-600 to-emerald-500 text-white shadow-md'
                    : 'bg-white/70 dark:bg-slate-900/60 backdrop-blur-md text-slate-700 dark:text-slate-300 border border-purple-300/40 dark:border-purple-500/20'
                }`}
              >
                <Icon className="w-4 h-4" /> {tab.label}
              </button>
            );
          })}
        </div>

        <div className={`${glassCard} rounded-3xl overflow-hidden`}>
          {activeTab === 'companies' && (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-purple-500/10 border-b border-purple-200/60 dark:border-purple-500/20 text-[11px] font-bold uppercase text-purple-900 dark:text-purple-200">
                  <th className="py-3.5 px-5">Company</th>
                  <th className="py-3.5 px-4">Code</th>
                  <th className="py-3.5 px-4">Plan</th>
                  <th className="py-3.5 px-4">Razorpay Payment ID</th>
                  <th className="py-3.5 px-5 text-right">Override</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-200/40 dark:divide-purple-500/15 text-sm">
                {data.companies.map((c: any) => (
                  <tr key={c._id} className="hover:bg-purple-500/5">
                    <td className="py-3.5 px-5 font-bold">{c.name}</td>
                    <td className="py-3.5 px-4 font-mono text-xs text-purple-600 dark:text-sky-300">{c.companyCode}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          c.plan === 'PAID'
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                        }`}
                      >
                        {c.plan}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-500">{c.razorpayPaymentId || '—'}</td>
                    <td className="py-3.5 px-5 text-right">
                      <button
                        onClick={() => toggleCompanyPlan(c._id, c.plan)}
                        className="px-3 py-1.5 rounded-xl border border-purple-300/50 dark:border-purple-500/30 text-xs font-bold hover:bg-purple-500/15"
                      >
                        Switch to {c.plan === 'FREE' ? 'PAID' : 'FREE'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeTab === 'users' && (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-purple-500/10 border-b border-purple-200/60 dark:border-purple-500/20 text-[11px] font-bold uppercase text-purple-900 dark:text-purple-200">
                  <th className="py-3.5 px-5">User</th>
                  <th className="py-3.5 px-4">Employee ID</th>
                  <th className="py-3.5 px-4">Role</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-5 text-right">Admin Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-200/40 dark:divide-purple-500/15 text-sm">
                {data.users.map((u: any) => (
                  <tr key={u._id} className="hover:bg-purple-500/5">
                    <td className="py-3.5 px-5">
                      <div className="font-bold">{u.name}</div>
                      <div className="text-xs text-slate-400">{u.email}</div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs">{u.employeeId}</td>
                    <td className="py-3.5 px-4 text-xs font-bold">{u.role}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          u.status === 'APPROVED'
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                        }`}
                      >
                        {u.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-right space-x-2">
                      {u.status !== 'APPROVED' && (
                        <button
                          onClick={() => approveUserOverride(u._id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-xs font-bold"
                        >
                          <UserCheck className="w-3.5 h-3.5" /> Force Approve
                        </button>
                      )}
                      {u.role !== 'SUPER_ADMIN' && (
                        <button
                          onClick={() => deleteUser(u._id)}
                          className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeTab === 'logs' && (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-purple-500/10 border-b border-purple-200/60 dark:border-purple-500/20 text-[11px] font-bold uppercase text-purple-900 dark:text-purple-200">
                  <th className="py-3.5 px-5">Email</th>
                  <th className="py-3.5 px-4">Employee ID</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">IP Address</th>
                  <th className="py-3.5 px-5">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-200/40 dark:divide-purple-500/15 text-xs">
                {data.logs.map((log: any) => (
                  <tr key={log._id} className="hover:bg-purple-500/5">
                    <td className="py-3.5 px-5 font-semibold">{log.email}</td>
                    <td className="py-3.5 px-4 font-mono">{log.employeeId}</td>
                    <td className="py-3.5 px-4 font-bold">{log.status}</td>
                    <td className="py-3.5 px-4 font-mono text-slate-500">{log.ipAddress}</td>
                    <td className="py-3.5 px-5 text-slate-500">{new Date(log.loginTime).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeTab === 'inventory' && (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-purple-500/10 border-b border-purple-200/60 dark:border-purple-500/20 text-[11px] font-bold uppercase text-purple-900 dark:text-purple-200">
                  <th className="py-3.5 px-5">Item</th>
                  <th className="py-3.5 px-4">SKU</th>
                  <th className="py-3.5 px-4">Stock Qty</th>
                  <th className="py-3.5 px-5 text-right">Root Controls</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-200/40 dark:divide-purple-500/15 text-sm">
                {data.inventory.map((item: any) => (
                  <tr key={item._id} className="hover:bg-purple-500/5">
                    <td className="py-3.5 px-5 font-bold">{item.name}</td>
                    <td className="py-3.5 px-4 font-mono text-xs">{item.sku}</td>
                    <td className="py-3.5 px-4 font-extrabold">{item.quantity}</td>
                    <td className="py-3.5 px-5 text-right space-x-2">
                      <button
                        onClick={() => updateItemQuantity(item._id, item.quantity)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-purple-300/50 dark:border-purple-500/30 text-xs font-bold"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Edit Qty
                      </button>
                      <button
                        onClick={() => deleteInventoryItem(item._id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-500/15 text-rose-600 dark:text-rose-300 text-xs font-bold"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </div>
  );
};
