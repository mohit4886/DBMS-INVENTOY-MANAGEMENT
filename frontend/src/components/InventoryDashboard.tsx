import React, { useEffect, useState } from 'react';
import {
  Package,
  Plus,
  Search,
  Sparkles,
  LogOut,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  ShoppingCart,
  RefreshCw,
  Lock,
  Copy,
  Check,
  Trash2,
  X,
  LayoutDashboard,
  Users,
  Settings,
  UserCircle,
  Moon,
  Sun,
  Download,
  BarChart3,
  History,
  UserCheck,
  UserX,
  KeyRound,
} from 'lucide-react';
import api from '../api';
import { AuroraBackdrop } from './AuroraBackdrop';

declare global {
  interface Window {
    Razorpay: any;
  }
}

type ActiveSection = 'inventory' | 'orders' | 'team' | 'analytics' | 'settings' | 'profile';

export const InventoryDashboard: React.FC<{
  user: any;
  onUserUpdate: (updatedUser: any) => void;
  onLogout: () => void;
  darkMode: boolean;
  onToggleDark: () => void;
}> = ({ user, onUserUpdate, onLogout, darkMode, onToggleDark }) => {
  const [section, setSection] = useState<ActiveSection>('inventory');
  const [items, setItems] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [audits, setAudits] = useState<any[]>([]);
  const [teamMembers, setTeamMembers] = useState<any[]>([]);
  const [companyLogs, setCompanyLogs] = useState<any[]>([]);
  const [plan, setPlan] = useState<'FREE' | 'PAID'>(user.company?.plan || 'FREE');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'LOW' | 'OUT'>('ALL');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'info' | 'error'; text: string } | null>(null);

  const [newItem, setNewItem] = useState({
    name: '',
    sku: '',
    category: 'Electronics',
    unitPrice: 1200,
    quantity: 15,
    lowStockThreshold: user.company?.defaultLowStockThreshold || 5,
    autoOrderQuantity: 50,
    supplierEmail: '',
  });

  const [profileForm, setProfileForm] = useState({
    name: user.name || '',
    department: user.department || '',
    phone: user.phone || '',
    currentPassword: '',
    newPassword: '',
  });

  const [settingsForm, setSettingsForm] = useState({
    name: user.company?.name || '',
    industry: user.company?.industry || 'Logistics & Supply Chain',
    gstOrTaxId: user.company?.gstOrTaxId || '',
    defaultLowStockThreshold: user.company?.defaultLowStockThreshold || 10,
    autoOrderEnabled: user.company?.autoOrderEnabled ?? true,
  });

  const isPaid = plan === 'PAID' || user.role === 'SUPER_ADMIN';
  const isCompanyAdmin = user.role === 'COMPANY_ADMIN' || user.role === 'SUPER_ADMIN';

  const triggerToast = (type: 'success' | 'info' | 'error', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4500);
  };

  const fetchAllData = async () => {
    try {
      const [invRes, teamRes] = await Promise.all([api.get('/inventory'), api.get('/company/team')]);
      setItems(invRes.data.items);
      setOrders(invRes.data.orders);
      setAudits(invRes.data.audits || []);
      setTeamMembers(teamRes.data.members || []);
      setCompanyLogs(teamRes.data.logs || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(user.company?.companyCode || '');
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleUpgradeRazorpay = async () => {
    try {
      const { data: order } = await api.post('/payment/create-order');
      if (!window.Razorpay) {
        triggerToast('error', 'Razorpay SDK blocked by browser/ad-blocker. Disable ad-blockers and retry.');
        return;
      }

      const options = {
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: 'InventoryPro Aurora',
        description: 'Pro Subscription — Full Stock Control, Team Approvals & Auto-Restock',
        order_id: order.id,
        theme: { color: '#7c3aed' },
        handler: async (response: any) => {
          try {
            const verifyRes = await api.post('/payment/verify', response);
            setPlan(verifyRes.data.company.plan);
            const updatedUser = { ...user, company: verifyRes.data.company };
            onUserUpdate(updatedUser);
            setShowUpgradeModal(false);
            triggerToast('success', 'Razorpay payment verified! All Pro features unlocked.');
          } catch (e: any) {
            triggerToast('error', e.response?.data?.message || 'Verification failed');
          }
        },
      };
      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (resp: any) => {
        triggerToast('error', `Payment failed: ${resp.error.description}`);
      });
      rzp.open();
    } catch (err: any) {
      if (err.response?.data?.code === 'RAZORPAY_NOT_CONFIGURED') {
        setShowUpgradeModal(true);
      } else {
        triggerToast('error', err.response?.data?.message || 'Unable to initiate Razorpay order');
      }
    }
  };

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/inventory', newItem);
      setNewItem({
        name: '',
        sku: '',
        category: 'Electronics',
        unitPrice: 1200,
        quantity: 15,
        lowStockThreshold: settingsForm.defaultLowStockThreshold,
        autoOrderQuantity: 50,
        supplierEmail: '',
      });
      setShowAddModal(false);
      triggerToast('success', 'Product added to inventory catalog.');
      fetchAllData();
    } catch (err: any) {
      triggerToast('error', err.response?.data?.message || 'Failed to add product');
    }
  };

  const handleUpdateStock = async (id: string, quantity: number, autoOrderQuantity: number) => {
    try {
      const { data } = await api.put(`/inventory/${id}`, { quantity, autoOrderQuantity });
      if (data.autoOrderTriggered) {
        triggerToast('info', `Stock hit 0! Automated purchase order triggered for ${autoOrderQuantity} units.`);
      }
      fetchAllData();
    } catch (err: any) {
      triggerToast('error', err.response?.data?.message || 'Failed to update stock');
    }
  };

  const handleDeleteItem = async (id: string) => {
    try {
      await api.delete(`/inventory/${id}`);
      triggerToast('info', 'Product deleted from catalog.');
      fetchAllData();
    } catch (err: any) {
      triggerToast('error', err.response?.data?.message || 'Failed to delete product');
    }
  };

  const handleManualOrder = async (item: any) => {
    const qty = prompt(`Order quantity for "${item.name}" (Supplier: ${item.supplierEmail}):`, '25');
    if (!qty || isNaN(Number(qty))) return;
    try {
      await api.post(`/inventory/${item._id}/order`, { orderQuantity: Number(qty) });
      triggerToast('success', `Manual reorder placed for ${qty} units of ${item.name}.`);
      fetchAllData();
    } catch (err: any) {
      triggerToast('error', err.response?.data?.message || 'Failed to place order');
    }
  };

  const handleCompleteOrder = async (orderId: string) => {
    try {
      await api.patch(`/inventory/orders/${orderId}/complete`);
      triggerToast('success', 'Purchase order received & inventory replenished!');
      fetchAllData();
    } catch (err: any) {
      triggerToast('error', err.response?.data?.message || 'Failed to complete order');
    }
  };

  const handleEmployeeStatus = async (memberId: string, status: 'APPROVED' | 'REJECTED') => {
    try {
      await api.patch(`/company/team/${memberId}/status`, { status });
      triggerToast('success', `Employee access ${status.toLowerCase()}.`);
      fetchAllData();
    } catch (err: any) {
      triggerToast('error', err.response?.data?.message || 'Action failed');
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { data } = await api.put('/auth/profile', profileForm);
      onUserUpdate(data.user);
      setProfileForm({ ...profileForm, currentPassword: '', newPassword: '' });
      triggerToast('success', 'Profile & security settings updated.');
    } catch (err: any) {
      triggerToast('error', err.response?.data?.message || 'Failed to update profile');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { data } = await api.put('/company/settings', settingsForm);
      onUserUpdate({ ...user, company: data.company });
      triggerToast('success', 'Workspace settings saved.');
    } catch (err: any) {
      triggerToast('error', err.response?.data?.message || 'Failed to save settings');
    }
  };

  const handleRegenerateCode = async () => {
    if (!window.confirm('Regenerate Company Invite Code? Existing code will stop working for new signups.')) return;
    try {
      const { data } = await api.post('/company/regenerate-code');
      onUserUpdate({ ...user, company: data.company });
      triggerToast('info', `New Company Invite Code: ${data.company.companyCode}`);
    } catch (err: any) {
      triggerToast('error', err.response?.data?.message || 'Failed to regenerate code');
    }
  };

  const exportCsv = () => {
    const headers = ['Name,SKU,Category,Quantity,LowThreshold,AutoOrderQty,Supplier'];
    const rows = items.map(
      (i) => `"${i.name}","${i.sku}","${i.category}",${i.quantity},${i.lowStockThreshold},${i.autoOrderQuantity},"${i.supplierEmail}"`
    );
    const csvContent = headers.concat(rows).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${user.company?.name || 'inventory'}_export.csv`;
    a.click();
  };

  const filteredItems = items.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.sku.toLowerCase().includes(search.toLowerCase()) ||
      (item.category || '').toLowerCase().includes(search.toLowerCase());
    if (!matchesSearch) return false;
    if (statusFilter === 'OUT') return item.quantity === 0;
    if (statusFilter === 'LOW') return item.quantity > 0 && item.quantity <= item.lowStockThreshold;
    return true;
  });

  const totalUnits = items.reduce((acc, i) => acc + i.quantity, 0);
  const totalValuation = items.reduce((acc, i) => acc + i.quantity * (i.unitPrice || 0), 0);
  const lowStockCount = items.filter((i) => i.quantity > 0 && i.quantity <= i.lowStockThreshold).length;
  const outOfStockCount = items.filter((i) => i.quantity === 0).length;
  const pendingApprovalsCount = teamMembers.filter((m) => m.status === 'PENDING').length;

  const navItems: { id: ActiveSection; label: string; icon: any; badge?: number }[] = [
    { id: 'inventory', label: 'Inventory', icon: LayoutDashboard },
    { id: 'orders', label: 'Purchase Orders', icon: ShoppingCart, badge: orders.filter((o) => o.status === 'PENDING').length },
    { id: 'team', label: 'Team & Approvals', icon: Users, badge: pendingApprovalsCount },
    { id: 'analytics', label: 'Analytics & Audit', icon: BarChart3 },
    { id: 'settings', label: 'Workspace Settings', icon: Settings },
    { id: 'profile', label: 'My Profile', icon: UserCircle },
  ];

  const glassCard =
    'bg-white/70 dark:bg-slate-900/60 backdrop-blur-xl border border-purple-200/70 dark:border-purple-500/20 shadow-xl shadow-purple-950/5';

  return (
    <div className="min-h-screen flex relative">
      <AuroraBackdrop />

      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-2xl shadow-2xl border backdrop-blur-xl text-xs sm:text-sm font-semibold ${
            toast.type === 'success'
              ? 'bg-emerald-950/90 text-emerald-100 border-emerald-500/50'
              : toast.type === 'error'
              ? 'bg-rose-950/90 text-rose-100 border-rose-500/50'
              : 'bg-purple-950/90 text-purple-100 border-purple-500/50'
          }`}
        >
          <Sparkles className="w-4 h-4 shrink-0 text-fuchsia-300" />
          <span>{toast.text}</span>
        </div>
      )}

      {/* Left Glassmorphic Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-white/75 dark:bg-[#110a26]/80 backdrop-blur-2xl border-r border-purple-200/70 dark:border-purple-500/20 z-30">
        <div className="h-16 px-5 flex items-center gap-3 border-b border-purple-200/60 dark:border-purple-500/20">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 via-blue-500 to-emerald-400 flex items-center justify-center text-white shadow-md shadow-purple-500/30">
            <Package className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="font-extrabold text-sm truncate">{user.company?.name || 'Workspace'}</div>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span
                className={`px-2 py-0.2 text-[10px] font-bold rounded-full ${
                  isPaid
                    ? 'bg-gradient-to-r from-purple-500/20 to-emerald-500/20 text-purple-700 dark:text-emerald-300 border border-purple-400/30'
                    : 'bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-400/30'
                }`}
              >
                {plan}
              </span>
              <span className="text-[11px] font-mono text-slate-500 dark:text-purple-300/70">{user.company?.companyCode}</span>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setSection(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  active
                    ? 'bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 text-white shadow-md shadow-purple-600/25'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-purple-500/10'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4" />
                  {item.label}
                </span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="px-2 py-0.5 text-[10px] font-extrabold rounded-full bg-emerald-400 text-slate-950">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-purple-200/60 dark:border-purple-500/20 space-y-3">
          {!isPaid && (
            <button
              onClick={handleUpgradeRazorpay}
              className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-fuchsia-600 via-purple-600 to-emerald-500 hover:opacity-95 text-white text-xs font-extrabold shadow-lg shadow-purple-600/30 flex items-center justify-center gap-1.5 transition"
            >
              <Sparkles className="w-3.5 h-3.5" /> Upgrade Pro (₹2,999)
            </button>
          )}
          <div className="flex items-center justify-between">
            <button
              onClick={onToggleDark}
              className="flex items-center gap-2 px-3 py-2 rounded-xl border border-purple-300/40 dark:border-purple-500/30 bg-white/50 dark:bg-slate-900/50 text-xs font-semibold"
            >
              {darkMode ? <Sun className="w-3.5 h-3.5 text-amber-300" /> : <Moon className="w-3.5 h-3.5 text-purple-700" />}
              {darkMode ? 'Light' : 'Dark'}
            </button>
            <button
              onClick={onLogout}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-500 hover:bg-rose-500/10"
            >
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 md:pl-64 flex flex-col min-w-0 relative z-10">
        {/* Top Glass Header */}
        <header className="sticky top-0 z-20 h-16 bg-white/70 dark:bg-[#110a26]/75 backdrop-blur-xl border-b border-purple-200/60 dark:border-purple-500/20 px-4 sm:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="text-base sm:text-lg font-extrabold capitalize bg-gradient-to-r from-purple-700 via-blue-600 to-emerald-600 dark:from-purple-200 dark:via-sky-200 dark:to-emerald-200 bg-clip-text text-transparent">
              {section.replace('-', ' ')}
            </h1>
            <button
              onClick={handleCopyCode}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-400/30 text-xs font-mono text-purple-800 dark:text-purple-200 hover:bg-purple-500/20 transition"
              title="Share this code with employees to join"
            >
              Invite: {user.company?.companyCode}
              {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onToggleDark}
              className="md:hidden p-2 rounded-xl border border-purple-300/40 dark:border-purple-500/30"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              onClick={() => setSection('profile')}
              className="flex items-center gap-2.5 pl-2 pr-3.5 py-1.5 rounded-full bg-white/70 dark:bg-slate-900/70 border border-purple-300/40 dark:border-purple-500/30 hover:border-purple-400 transition"
            >
              <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-purple-600 via-blue-500 to-emerald-400 text-white text-xs font-extrabold flex items-center justify-center">
                {user.name?.charAt(0).toUpperCase()}
              </div>
              <div className="text-left hidden sm:block">
                <div className="text-xs font-bold leading-none">{user.name}</div>
                <div className="text-[10px] font-mono text-purple-700 dark:text-sky-300 mt-0.5">
                  {user.employeeId} • {user.role === 'COMPANY_ADMIN' ? 'Admin' : 'Staff'}
                </div>
              </div>
            </button>
          </div>
        </header>

        {/* Mobile Nav Strip */}
        <div className="md:hidden flex overflow-x-auto gap-1.5 px-4 py-2.5 bg-white/75 dark:bg-slate-900/80 backdrop-blur-md border-b border-purple-200/50 dark:border-purple-500/20">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setSection(item.id)}
              className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold ${
                section === item.id
                  ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white'
                  : 'bg-purple-500/10 text-slate-700 dark:text-slate-300'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <main className="p-4 sm:p-8 max-w-7xl w-full mx-auto space-y-6">
          {/* Free Tier Notice */}
          {!isPaid && (
            <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-600/15 via-blue-600/15 to-emerald-500/15 backdrop-blur-xl border border-purple-400/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <Lock className="w-5 h-5 text-fuchsia-500 shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-bold">Free Plan (Read-Only Inventory Mode)</h3>
                  <p className="text-xs text-slate-600 dark:text-purple-200/80 mt-0.5">
                    Upgrade via Razorpay to unlock stock editing, employee approvals, manual low-stock orders, and 0-stock automated restocking.
                  </p>
                </div>
              </div>
              <button
                onClick={handleUpgradeRazorpay}
                className="shrink-0 px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 via-blue-600 to-emerald-500 text-white text-xs font-bold shadow-md transition"
              >
                Upgrade via Razorpay →
              </button>
            </div>
          )}

          {/* ==================== SECTION 1: INVENTORY ==================== */}
          {section === 'inventory' && (
            <>
              {/* Vibrant Gradient KPI Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-5 rounded-2xl bg-gradient-to-br from-purple-600/90 to-indigo-700/90 text-white shadow-lg shadow-purple-700/20 border border-white/15 backdrop-blur-xl">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-purple-200">Total Stock Units</div>
                  <div className="text-3xl font-extrabold mt-1.5">{totalUnits.toLocaleString()}</div>
                  <div className="text-xs text-purple-200/90 mt-1">Est. Value: ₹{totalValuation.toLocaleString()}</div>
                </div>

                <div className="p-5 rounded-2xl bg-gradient-to-br from-blue-600/90 to-cyan-700/90 text-white shadow-lg shadow-blue-700/20 border border-white/15 backdrop-blur-xl">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-sky-200">Low Stock Alerts</div>
                  <div className="text-3xl font-extrabold mt-1.5">{lowStockCount}</div>
                  <div className="text-xs text-sky-200/90 mt-1">Ready for manual reorder</div>
                </div>

                <div className="p-5 rounded-2xl bg-gradient-to-br from-fuchsia-600/90 to-rose-700/90 text-white shadow-lg shadow-fuchsia-700/20 border border-white/15 backdrop-blur-xl">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-pink-200">Out of Stock (0 Qty)</div>
                  <div className="text-3xl font-extrabold mt-1.5">{outOfStockCount}</div>
                  <div className="text-xs text-pink-200/90 mt-1">Auto-PO fires at 0 units</div>
                </div>

                <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-600/90 to-teal-700/90 text-white shadow-lg shadow-emerald-700/20 border border-white/15 backdrop-blur-xl">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-200">Team Members</div>
                  <div className="text-3xl font-extrabold mt-1.5">{teamMembers.length}</div>
                  <div className="text-xs text-emerald-200/90 mt-1">{pendingApprovalsCount} pending approval</div>
                </div>
              </div>

              {/* Catalog Card */}
              <div className={`${glassCard} rounded-3xl overflow-hidden`}>
                <div className="p-5 border-b border-purple-200/60 dark:border-purple-500/20 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-base font-extrabold">Live Stock Catalog</h2>
                    <p className="text-xs text-slate-600 dark:text-purple-200/70">
                      Adjust stock counts or configure 0-stock automatic order quantities.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <div className="relative">
                      <Search className="w-4 h-4 text-purple-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        placeholder="Search SKU, name, category..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-9 pr-3 py-2 rounded-xl border border-purple-200 dark:border-purple-500/30 bg-white/80 dark:bg-slate-950/60 text-xs focus:outline-none focus:ring-2 focus:ring-purple-500 w-52"
                      />
                    </div>

                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value as any)}
                      className="px-3 py-2 rounded-xl border border-purple-200 dark:border-purple-500/30 bg-white/80 dark:bg-slate-950/60 text-xs"
                    >
                      <option value="ALL">All Statuses</option>
                      <option value="LOW">Low Stock</option>
                      <option value="OUT">Out of Stock</option>
                    </select>

                    <button
                      onClick={exportCsv}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-purple-300/50 dark:border-purple-500/30 hover:bg-purple-500/10 text-xs font-bold"
                    >
                      <Download className="w-3.5 h-3.5 text-emerald-500" /> CSV
                    </button>

                    {isPaid && (
                      <button
                        onClick={() => setShowAddModal(true)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 via-blue-600 to-emerald-500 hover:opacity-95 text-white text-xs font-bold shadow-md shadow-purple-600/25"
                      >
                        <Plus className="w-4 h-4" /> Add Product
                      </button>
                    )}
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-purple-500/10 border-b border-purple-200/60 dark:border-purple-500/20 text-[11px] font-bold uppercase tracking-wider text-purple-900 dark:text-purple-200">
                        <th className="py-3.5 px-5">Product & Category</th>
                        <th className="py-3.5 px-4">Stock Level</th>
                        <th className="py-3.5 px-4">Auto-Order Qty (at 0)</th>
                        <th className="py-3.5 px-4">Status</th>
                        {isPaid && <th className="py-3.5 px-5 text-right">Controls</th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-purple-200/40 dark:divide-purple-500/15 text-sm">
                      {filteredItems.length === 0 ? (
                        <tr>
                          <td colSpan={isPaid ? 5 : 4} className="py-12 text-center text-slate-400 text-xs">
                            No matching products in inventory.
                          </td>
                        </tr>
                      ) : (
                        filteredItems.map((item) => {
                          const isLow = item.quantity > 0 && item.quantity <= item.lowStockThreshold;
                          const isOut = item.quantity === 0;
                          const pct = Math.min(100, Math.round((item.quantity / Math.max(1, item.lowStockThreshold * 3)) * 100));
                          return (
                            <tr key={item._id} className="hover:bg-purple-500/5 transition">
                              <td className="py-3.5 px-5">
                                <div className="font-bold">{item.name}</div>
                                <div className="text-xs text-slate-500 dark:text-purple-300/70 font-mono">
                                  {item.sku} • {item.category} • ₹{item.unitPrice || 0}/unit
                                </div>
                              </td>
                              <td className="py-3.5 px-4">
                                <div className="flex items-center gap-2">
                                  <span className="font-extrabold text-base">{item.quantity}</span>
                                  <span className="text-xs text-slate-400">/ alert ≤{item.lowStockThreshold}</span>
                                </div>
                                <div className="w-28 h-2 bg-slate-200/70 dark:bg-slate-800 rounded-full mt-1.5 overflow-hidden">
                                  <div
                                    className={`h-full rounded-full ${
                                      isOut
                                        ? 'bg-gradient-to-r from-rose-500 to-pink-500'
                                        : isLow
                                        ? 'bg-gradient-to-r from-amber-400 to-orange-500'
                                        : 'bg-gradient-to-r from-blue-500 to-emerald-400'
                                    }`}
                                    style={{ width: `${pct}%` }}
                                  />
                                </div>
                              </td>
                              <td className="py-3.5 px-4">
                                {isPaid ? (
                                  <input
                                    type="number"
                                    defaultValue={item.autoOrderQuantity}
                                    className="w-20 px-2.5 py-1 rounded-lg border border-purple-200 dark:border-purple-500/30 bg-white/80 dark:bg-slate-950/60 text-xs font-bold"
                                    onBlur={(e) => handleUpdateStock(item._id, item.quantity, Number(e.target.value))}
                                  />
                                ) : (
                                  <span className="text-xs font-semibold">{item.autoOrderQuantity} units</span>
                                )}
                              </td>
                              <td className="py-3.5 px-4">
                                {isOut ? (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-500/15 text-rose-600 dark:text-rose-300 border border-rose-400/30">
                                    <XCircle className="w-3.5 h-3.5" /> Out of Stock
                                  </span>
                                ) : isLow ? (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-400/30">
                                    <AlertTriangle className="w-3.5 h-3.5" /> Low Stock
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-400/30">
                                    <CheckCircle2 className="w-3.5 h-3.5" /> Healthy
                                  </span>
                                )}
                              </td>
                              {isPaid && (
                                <td className="py-3.5 px-5 text-right">
                                  <div className="inline-flex items-center gap-1.5">
                                    <button
                                      onClick={() =>
                                        handleUpdateStock(item._id, Math.max(0, item.quantity - 1), item.autoOrderQuantity)
                                      }
                                      className="w-7 h-7 rounded-lg border border-purple-300/50 dark:border-purple-500/30 hover:bg-purple-500/15 font-extrabold text-xs"
                                    >
                                      -1
                                    </button>
                                    <button
                                      onClick={() => handleUpdateStock(item._id, item.quantity + 1, item.autoOrderQuantity)}
                                      className="w-7 h-7 rounded-lg border border-purple-300/50 dark:border-purple-500/30 hover:bg-emerald-500/15 font-extrabold text-xs"
                                    >
                                      +1
                                    </button>
                                    {isLow && (
                                      <button
                                        onClick={() => handleManualOrder(item)}
                                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-bold shadow-sm"
                                      >
                                        <ShoppingCart className="w-3.5 h-3.5" /> Reorder
                                      </button>
                                    )}
                                    <button
                                      onClick={() => handleDeleteItem(item._id)}
                                      className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                </td>
                              )}
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {/* ==================== SECTION 2: PURCHASE ORDERS ==================== */}
          {section === 'orders' && (
            <div className={`${glassCard} rounded-3xl overflow-hidden`}>
              <div className="p-5 border-b border-purple-200/60 dark:border-purple-500/20">
                <h2 className="text-base font-extrabold">Purchase Orders (Automated & Manual)</h2>
                <p className="text-xs text-slate-500 dark:text-purple-200/70">
                  Mark incoming shipments as received to automatically credit inventory stock levels.
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-purple-500/10 border-b border-purple-200/60 dark:border-purple-500/20 text-[11px] font-bold uppercase text-purple-900 dark:text-purple-200">
                      <th className="py-3.5 px-5">Product</th>
                      <th className="py-3.5 px-4">Order Qty</th>
                      <th className="py-3.5 px-4">Trigger</th>
                      <th className="py-3.5 px-4">Initiated By</th>
                      <th className="py-3.5 px-4">Status</th>
                      {isPaid && <th className="py-3.5 px-5 text-right">Action</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-purple-200/40 dark:divide-purple-500/15 text-sm">
                    {orders.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-10 text-center text-xs text-slate-400">
                          No purchase orders generated yet.
                        </td>
                      </tr>
                    ) : (
                      orders.map((ord) => (
                        <tr key={ord._id} className="hover:bg-purple-500/5">
                          <td className="py-3.5 px-5">
                            <div className="font-bold">{ord.itemName}</div>
                            <div className="text-xs text-slate-400 font-mono">{ord.sku}</div>
                          </td>
                          <td className="py-3.5 px-4 font-extrabold text-emerald-600 dark:text-emerald-300">
                            +{ord.quantityOrdered} units
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                                ord.orderType === 'AUTOMATED'
                                  ? 'bg-fuchsia-500/15 text-fuchsia-700 dark:text-fuchsia-300 border border-fuchsia-400/30'
                                  : 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-400/30'
                              }`}
                            >
                              {ord.orderType === 'AUTOMATED' && <RefreshCw className="w-3 h-3" />}
                              {ord.orderType}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-xs text-slate-500 dark:text-purple-200/70">{ord.triggeredBy}</td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                                ord.status === 'COMPLETED'
                                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                  : 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                              }`}
                            >
                              {ord.status}
                            </span>
                          </td>
                          {isPaid && (
                            <td className="py-3.5 px-5 text-right">
                              {ord.status === 'PENDING' && (
                                <button
                                  onClick={() => handleCompleteOrder(ord._id)}
                                  className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-xs font-bold shadow-sm"
                                >
                                  Receive Shipment
                                </button>
                              )}
                            </td>
                          )}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ==================== SECTION 3: TEAM & APPROVALS ==================== */}
          {section === 'team' && (
            <div className="space-y-6">
              <div className={`${glassCard} rounded-3xl overflow-hidden`}>
                <div className="p-5 border-b border-purple-200/60 dark:border-purple-500/20">
                  <h2 className="text-base font-extrabold">Employee Directory & Access Approvals</h2>
                  <p className="text-xs text-slate-500 dark:text-purple-200/70">
                    Employees joining with invite code <code className="font-mono font-bold text-purple-600 dark:text-sky-300">{user.company?.companyCode}</code> require Company Admin approval before signing in.
                  </p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-purple-500/10 border-b border-purple-200/60 dark:border-purple-500/20 text-[11px] font-bold uppercase text-purple-900 dark:text-purple-200">
                        <th className="py-3.5 px-5">Employee</th>
                        <th className="py-3.5 px-4">Employee ID</th>
                        <th className="py-3.5 px-4">Department</th>
                        <th className="py-3.5 px-4">Role</th>
                        <th className="py-3.5 px-4">Approval Status</th>
                        {isCompanyAdmin && <th className="py-3.5 px-5 text-right">Approval Controls</th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-purple-200/40 dark:divide-purple-500/15 text-sm">
                      {teamMembers.map((member) => (
                        <tr key={member._id}>
                          <td className="py-3.5 px-5">
                            <div className="font-bold">{member.name}</div>
                            <div className="text-xs text-slate-400">{member.email}</div>
                          </td>
                          <td className="py-3.5 px-4 font-mono text-xs font-bold">{member.employeeId}</td>
                          <td className="py-3.5 px-4 text-xs text-slate-500 dark:text-purple-200/70">{member.department || 'Operations'}</td>
                          <td className="py-3.5 px-4 text-xs font-bold">{member.role}</td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                                member.status === 'APPROVED'
                                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                  : member.status === 'REJECTED'
                                  ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                                  : 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                              }`}
                            >
                              {member.status}
                            </span>
                          </td>
                          {isCompanyAdmin && (
                            <td className="py-3.5 px-5 text-right">
                              {member.role !== 'COMPANY_ADMIN' && (
                                <div className="inline-flex items-center gap-2">
                                  {member.status !== 'APPROVED' && (
                                    <button
                                      onClick={() => handleEmployeeStatus(member._id, 'APPROVED')}
                                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-xs font-bold"
                                    >
                                      <UserCheck className="w-3.5 h-3.5" /> Approve
                                    </button>
                                  )}
                                  {member.status !== 'REJECTED' && (
                                    <button
                                      onClick={() => handleEmployeeStatus(member._id, 'REJECTED')}
                                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-500/15 text-rose-600 dark:text-rose-300 text-xs font-bold"
                                    >
                                      <UserX className="w-3.5 h-3.5" /> Revoke
                                    </button>
                                  )}
                                </div>
                              )}
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Company Login Logs */}
              <div className={`${glassCard} rounded-3xl overflow-hidden`}>
                <div className="p-5 border-b border-purple-200/60 dark:border-purple-500/20">
                  <h3 className="text-base font-extrabold">Employee Login Activity Logs</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-purple-500/10 border-b border-purple-200/60 dark:border-purple-500/20 text-[11px] font-bold uppercase text-purple-900 dark:text-purple-200">
                        <th className="py-3 px-5">User</th>
                        <th className="py-3 px-4">Employee ID</th>
                        <th className="py-3 px-4">Auth Event</th>
                        <th className="py-3 px-4">IP Address</th>
                        <th className="py-3 px-5">Time</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-purple-200/40 dark:divide-purple-500/15 text-xs">
                      {companyLogs.map((log) => (
                        <tr key={log._id}>
                          <td className="py-3 px-5 font-semibold">{log.email}</td>
                          <td className="py-3 px-4 font-mono">{log.employeeId}</td>
                          <td className="py-3 px-4">
                            <span
                              className={`px-2 py-0.5 rounded-md font-bold ${
                                log.status === 'SUCCESS'
                                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                  : 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                              }`}
                            >
                              {log.status}
                            </span>
                          </td>
                          <td className="py-3 px-4 font-mono text-slate-500">{log.ipAddress}</td>
                          <td className="py-3 px-5 text-slate-500">{new Date(log.loginTime).toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ==================== SECTION 4: ANALYTICS & AUDIT ==================== */}
          {section === 'analytics' && (
            <div className="space-y-6">
              <div className={`${glassCard} p-6 rounded-3xl space-y-4`}>
                <h2 className="text-base font-extrabold">Stock Capacity Visualization</h2>
                <div className="space-y-3">
                  {items.length === 0 ? (
                    <p className="text-xs text-slate-400">Add inventory items to visualize stock capacity.</p>
                  ) : (
                    items.slice(0, 8).map((item) => {
                      const maxRef = Math.max(...items.map((i) => i.quantity), 1);
                      const widthPct = Math.max(4, Math.round((item.quantity / maxRef) * 100));
                      return (
                        <div key={item._id} className="space-y-1">
                          <div className="flex justify-between text-xs font-bold">
                            <span>
                              {item.name} <span className="font-mono text-slate-400">({item.sku})</span>
                            </span>
                            <span className="text-emerald-600 dark:text-emerald-300">{item.quantity} units</span>
                          </div>
                          <div className="w-full h-3 bg-purple-950/10 dark:bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-fuchsia-500 via-blue-500 to-emerald-400 rounded-full transition-all duration-500"
                              style={{ width: `${widthPct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              <div className={`${glassCard} rounded-3xl overflow-hidden`}>
                <div className="p-5 border-b border-purple-200/60 dark:border-purple-500/20 flex items-center gap-2">
                  <History className="w-4 h-4 text-purple-500" />
                  <h3 className="text-base font-extrabold">Real-Time Stock Movement Audit Log</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-purple-500/10 border-b border-purple-200/60 dark:border-purple-500/20 text-[11px] font-bold uppercase text-purple-900 dark:text-purple-200">
                        <th className="py-3 px-5">Action</th>
                        <th className="py-3 px-4">Item / SKU</th>
                        <th className="py-3 px-4">Change</th>
                        <th className="py-3 px-4">Resulting Qty</th>
                        <th className="py-3 px-4">Performed By</th>
                        <th className="py-3 px-5">Time</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-purple-200/40 dark:divide-purple-500/15 text-xs">
                      {audits.map((a) => (
                        <tr key={a._id}>
                          <td className="py-3 px-5 font-bold">{a.action}</td>
                          <td className="py-3 px-4">
                            {a.itemName} ({a.sku})
                          </td>
                          <td
                            className={`py-3 px-4 font-extrabold ${
                              a.delta >= 0 ? 'text-emerald-500' : 'text-rose-500'
                            }`}
                          >
                            {a.delta >= 0 ? `+${a.delta}` : a.delta}
                          </td>
                          <td className="py-3 px-4 font-mono">{a.newQuantity}</td>
                          <td className="py-3 px-4 text-slate-500">{a.performedBy}</td>
                          <td className="py-3 px-5 text-slate-500">{new Date(a.createdAt).toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ==================== SECTION 5: WORKSPACE SETTINGS ==================== */}
          {section === 'settings' && (
            <div className="max-w-2xl">
              <form onSubmit={handleSaveSettings} className={`${glassCard} p-6 rounded-3xl space-y-4`}>
                <div className="flex items-center justify-between border-b border-purple-200/60 dark:border-purple-500/20 pb-3">
                  <div>
                    <h2 className="text-base font-extrabold">Workspace & Automation Settings</h2>
                    <p className="text-xs text-slate-500 dark:text-purple-200/70">
                      Configure company metadata and global auto-order behavior.
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-gradient-to-r from-purple-600 to-emerald-500 text-white text-xs font-extrabold">
                    {plan} PLAN
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold mb-1">Company Name</label>
                    <input
                      disabled={!isCompanyAdmin}
                      value={settingsForm.name}
                      onChange={(e) => setSettingsForm({ ...settingsForm, name: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-purple-200 dark:border-purple-500/30 bg-white/80 dark:bg-slate-950/60 text-sm disabled:opacity-60"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">Industry Sector</label>
                    <input
                      disabled={!isCompanyAdmin}
                      value={settingsForm.industry}
                      onChange={(e) => setSettingsForm({ ...settingsForm, industry: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-purple-200 dark:border-purple-500/30 bg-white/80 dark:bg-slate-950/60 text-sm disabled:opacity-60"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold mb-1">GST / Tax Registration ID</label>
                    <input
                      disabled={!isCompanyAdmin}
                      placeholder="29ABCDE1234F1Z5"
                      value={settingsForm.gstOrTaxId}
                      onChange={(e) => setSettingsForm({ ...settingsForm, gstOrTaxId: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-purple-200 dark:border-purple-500/30 bg-white/80 dark:bg-slate-950/60 text-sm font-mono disabled:opacity-60"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">Default Low-Stock Threshold</label>
                    <input
                      type="number"
                      disabled={!isCompanyAdmin}
                      value={settingsForm.defaultLowStockThreshold}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, defaultLowStockThreshold: Number(e.target.value) })
                      }
                      className="w-full px-3.5 py-2 rounded-xl border border-purple-200 dark:border-purple-500/30 bg-white/80 dark:bg-slate-950/60 text-sm disabled:opacity-60"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between p-3.5 rounded-2xl bg-purple-500/10 border border-purple-400/30">
                  <div>
                    <div className="text-xs font-bold">Zero-Stock Automated Purchase Orders</div>
                    <div className="text-[11px] text-slate-600 dark:text-purple-200/70">
                      Automatically fire a purchase order when any SKU hits 0 units.
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    disabled={!isCompanyAdmin}
                    checked={settingsForm.autoOrderEnabled}
                    onChange={(e) => setSettingsForm({ ...settingsForm, autoOrderEnabled: e.target.checked })}
                    className="w-4 h-4 accent-purple-600"
                  />
                </div>

                {isCompanyAdmin && (
                  <div className="flex items-center justify-between pt-2">
                    <button
                      type="button"
                      onClick={handleRegenerateCode}
                      className="px-3.5 py-2 rounded-xl border border-purple-300/50 dark:border-purple-500/30 text-xs font-bold hover:bg-purple-500/10"
                    >
                      Rotate Invite Code ({user.company?.companyCode})
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl bg-gradient-to-r from-purple-600 via-blue-600 to-emerald-500 text-white text-xs font-bold shadow-md"
                    >
                      Save Settings
                    </button>
                  </div>
                )}
              </form>
            </div>
          )}

          {/* ==================== SECTION 6: USER PROFILE ==================== */}
          {section === 'profile' && (
            <div className="max-w-2xl">
              <form onSubmit={handleSaveProfile} className={`${glassCard} p-6 rounded-3xl space-y-5`}>
                <div className="flex items-center gap-4 pb-4 border-b border-purple-200/60 dark:border-purple-500/20">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-purple-600 via-blue-500 to-emerald-400 text-white text-xl font-extrabold flex items-center justify-center shadow-lg">
                    {user.name?.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h2 className="text-lg font-extrabold">{user.name}</h2>
                    <p className="text-xs text-slate-500 dark:text-purple-200/70 font-mono">
                      {user.email} • ID: {user.employeeId} • {user.role}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold mb-1">Full Name</label>
                    <input
                      value={profileForm.name}
                      onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-purple-200 dark:border-purple-500/30 bg-white/80 dark:bg-slate-950/60 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">Department</label>
                    <input
                      value={profileForm.department}
                      onChange={(e) => setProfileForm({ ...profileForm, department: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-purple-200 dark:border-purple-500/30 bg-white/80 dark:bg-slate-950/60 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1">Phone Number</label>
                  <input
                    placeholder="+91 98765 43210"
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-purple-200 dark:border-purple-500/30 bg-white/80 dark:bg-slate-950/60 text-sm"
                  />
                </div>

                <div className="pt-3 border-t border-purple-200/60 dark:border-purple-500/20 space-y-3">
                  <div className="flex items-center gap-1.5 text-xs font-bold">
                    <KeyRound className="w-3.5 h-3.5 text-purple-500" /> Change Password (Optional)
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="password"
                      placeholder="Current Password"
                      value={profileForm.currentPassword}
                      onChange={(e) => setProfileForm({ ...profileForm, currentPassword: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-purple-200 dark:border-purple-500/30 bg-white/80 dark:bg-slate-950/60 text-sm"
                    />
                    <input
                      type="password"
                      placeholder="New Password"
                      value={profileForm.newPassword}
                      onChange={(e) => setProfileForm({ ...profileForm, newPassword: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-purple-200 dark:border-purple-500/30 bg-white/80 dark:bg-slate-950/60 text-sm"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 via-blue-600 to-emerald-500 text-white text-xs font-bold shadow-md"
                  >
                    Update Profile
                  </button>
                </div>
              </form>
            </div>
          )}
        </main>
      </div>

      {/* Add Item Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white/90 dark:bg-[#140c2e]/95 backdrop-blur-2xl rounded-3xl max-w-md w-full p-6 shadow-2xl border border-purple-400/30">
            <div className="flex items-center justify-between pb-3 border-b border-purple-200/60 dark:border-purple-500/20">
              <h3 className="text-base font-extrabold">Add Inventory SKU</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-purple-400">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddItem} className="space-y-3.5 mt-4">
              <div>
                <label className="block text-xs font-bold mb-1">Product Name</label>
                <input
                  required
                  placeholder="Industrial Barcode Scanner"
                  value={newItem.name}
                  onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-purple-200 dark:border-purple-500/30 bg-white dark:bg-slate-950/70 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">SKU Code</label>
                  <input
                    required
                    placeholder="SCN-902"
                    value={newItem.sku}
                    onChange={(e) => setNewItem({ ...newItem, sku: e.target.value.toUpperCase() })}
                    className="w-full px-3 py-2 rounded-xl border border-purple-200 dark:border-purple-500/30 bg-white dark:bg-slate-950/70 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Category</label>
                  <input
                    required
                    value={newItem.category}
                    onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-purple-200 dark:border-purple-500/30 bg-white dark:bg-slate-950/70 text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Initial Quantity</label>
                  <input
                    type="number"
                    required
                    value={newItem.quantity}
                    onChange={(e) => setNewItem({ ...newItem, quantity: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-purple-200 dark:border-purple-500/30 bg-white dark:bg-slate-950/70 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Unit Price (₹)</label>
                  <input
                    type="number"
                    required
                    value={newItem.unitPrice}
                    onChange={(e) => setNewItem({ ...newItem, unitPrice: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-purple-200 dark:border-purple-500/30 bg-white dark:bg-slate-950/70 text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Low Stock Alert At</label>
                  <input
                    type="number"
                    required
                    value={newItem.lowStockThreshold}
                    onChange={(e) => setNewItem({ ...newItem, lowStockThreshold: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-purple-200 dark:border-purple-500/30 bg-white dark:bg-slate-950/70 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Auto-Order Qty (at 0)</label>
                  <input
                    type="number"
                    required
                    value={newItem.autoOrderQuantity}
                    onChange={(e) => setNewItem({ ...newItem, autoOrderQuantity: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-purple-200 dark:border-purple-500/30 bg-white dark:bg-slate-950/70 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Supplier Email</label>
                <input
                  type="email"
                  required
                  placeholder="orders@supplier.com"
                  value={newItem.supplierEmail}
                  onChange={(e) => setNewItem({ ...newItem, supplierEmail: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-purple-200 dark:border-purple-500/30 bg-white dark:bg-slate-950/70 text-sm"
                />
              </div>
              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl border border-purple-200 dark:border-purple-500/30 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 via-blue-600 to-emerald-500 text-white text-xs font-bold"
                >
                  Create Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Razorpay Key Setup Notice */}
      {showUpgradeModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white/95 dark:bg-[#140c2e]/95 backdrop-blur-2xl rounded-3xl max-w-md w-full p-6 shadow-2xl border border-purple-400/30 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold">Configure Razorpay Test Keys</h3>
              <button onClick={() => setShowUpgradeModal(false)} className="text-slate-400 hover:text-purple-400">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-600 dark:text-purple-200/80 leading-relaxed">
              Add your Razorpay Test Key ID and Secret inside <code className="text-emerald-400">backend/.env</code> and restart your Node server to launch the Razorpay checkout gateway.
            </p>
            <div className="p-3.5 rounded-2xl bg-slate-950 text-emerald-300 font-mono text-xs border border-purple-500/30">
              RAZORPAY_KEY_ID=rzp_test_xxxxxxxx
              <br />
              RAZORPAY_KEY_SECRET=xxxxxxxxxxxx
            </div>
            <div className="flex justify-end">
              <button
                onClick={() => setShowUpgradeModal(false)}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white text-xs font-bold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
