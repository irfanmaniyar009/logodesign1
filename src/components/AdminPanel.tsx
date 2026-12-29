import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Download,
  FileCode,
  KeyRound,
  Lock,
  LogOut,
  Printer,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  Truck,
  Unlock,
  XCircle
} from 'lucide-react';
import { OrderStatus, StampOrder } from '../types';
import { getInkColorOption } from '../data/iconsAndFonts';
import { LogoRenderer } from './LogoRenderer';
import { exportLogoImage } from '../utils/exportLogo';

interface AdminPanelProps {
  adminToken: string | null;
  onSetAdminToken: (token: string | null) => void;
  onOrderUpdated?: (order: StampOrder) => void;
}

interface OrderCounts {
  all: number;
  pending: number;
  approved: number;
  in_production: number;
  dispatched: number;
  rejected: number;
}

const EMPTY_COUNTS: OrderCounts = {
  all: 0,
  pending: 0,
  approved: 0,
  in_production: 0,
  dispatched: 0,
  rejected: 0
};

const STATUS_BADGE: Record<OrderStatus, { label: string; colorClass: string; Icon: React.ElementType }> = {
  pending: { label: 'Pending Approval', colorClass: 'text-amber-800 bg-amber-50 border-amber-200', Icon: Clock },
  approved: { label: 'Approved', colorClass: 'text-emerald-800 bg-emerald-50 border-emerald-200', Icon: CheckCircle2 },
  in_production: { label: 'In Production', colorClass: 'text-blue-800 bg-blue-50 border-blue-200', Icon: Printer },
  dispatched: { label: 'Dispatched', colorClass: 'text-emerald-900 bg-emerald-50 border-emerald-200', Icon: Truck },
  rejected: { label: 'Rejected', colorClass: 'text-red-800 bg-red-50 border-red-200', Icon: XCircle }
};

export const AdminPanel: React.FC<AdminPanelProps> = ({
  adminToken,
  onSetAdminToken,
  onOrderUpdated
}) => {
  const [authMode, setAuthMode] = useState<'loading' | 'setup-required' | 'login-required' | 'authenticated'>('loading');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [isAuthSubmitting, setIsAuthSubmitting] = useState(false);

  const [orders, setOrders] = useState<StampOrder[]>([]);
  const [counts, setCounts] = useState<OrderCounts>(EMPTY_COUNTS);
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isFetchingOrders, setIsFetchingOrders] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyOrderId, setBusyOrderId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  const checkStatusAndLoad = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/status', {
        headers: adminToken ? { Authorization: `Bearer ${adminToken}` } : {}
      });
      const data = await res.json();

      if (data.authenticated && adminToken) {
        setAuthMode('authenticated');
      } else if (data.mode === 'setup-required') {
        if (adminToken) onSetAdminToken(null);
        setAuthMode('setup-required');
      } else {
        if (adminToken) onSetAdminToken(null);
        setAuthMode('login-required');
      }
    } catch {
      setAuthMode('login-required');
      setAuthError('Unable to reach SignLogo server.');
    }
  }, [adminToken, onSetAdminToken]);

  const fetchOrders = useCallback(async () => {
    if (!adminToken) return;
    setIsFetchingOrders(true);
    setActionError(null);
    try {
      const res = await fetch('/api/admin/orders', {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      if (res.status === 401) {
        onSetAdminToken(null);
        setAuthMode('login-required');
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setActionError(data.error || 'Failed to load orders.');
        return;
      }
      const loaded = Array.isArray(data.orders) ? (data.orders as StampOrder[]) : [];
      setOrders(loaded);
      setCounts(data.counts || EMPTY_COUNTS);
      setNoteDrafts((prev) => {
        const next = { ...prev };
        for (const o of loaded) {
          if (!(o.orderId in next)) {
            next[o.orderId] = o.adminNote || '';
          }
        }
        return next;
      });
    } catch {
      setActionError('Failed to fetch orders from server.');
    } finally {
      setIsFetchingOrders(false);
    }
  }, [adminToken, onSetAdminToken]);

  useEffect(() => {
    checkStatusAndLoad();
  }, [checkStatusAndLoad]);

  useEffect(() => {
    if (authMode === 'authenticated' && adminToken) {
      fetchOrders();
    }
  }, [authMode, adminToken, fetchOrders]);

  const handleSetupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (password.length < 8) {
      setAuthError('Admin password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }

    setIsAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      });
      const data = await res.json();
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Setup failed.');
        return;
      }
      setPassword('');
      setConfirmPassword('');
      onSetAdminToken(data.token);
      setAuthMode('authenticated');
    } catch {
      setAuthError('Network error during admin setup.');
    } finally {
      setIsAuthSubmitting(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!password) {
      setAuthError('Enter your admin password.');
      return;
    }

    setIsAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      });
      const data = await res.json();
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Invalid password.');
        return;
      }
      setPassword('');
      onSetAdminToken(data.token);
      setAuthMode('authenticated');
    } catch {
      setAuthError('Network error during login.');
    } finally {
      setIsAuthSubmitting(false);
    }
  };

  const handleUpdateOrder = async (
    orderId: string,
    patch: { status?: OrderStatus; filesUnlocked?: boolean; adminNote?: string }
  ) => {
    if (!adminToken) return;
    setBusyOrderId(orderId);
    setActionError(null);
    try {
      const res = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify({
          ...patch,
          adminNote: patch.adminNote !== undefined ? patch.adminNote : noteDrafts[orderId]
        })
      });
      if (res.status === 401) {
        onSetAdminToken(null);
        setAuthMode('login-required');
        return;
      }
      const data = await res.json();
      if (!res.ok || !data.order) {
        setActionError(data.error || 'Failed to update order.');
        return;
      }
      const updated = data.order as StampOrder;
      setOrders((prev) => prev.map((o) => (o.orderId === orderId ? updated : o)));
      onOrderUpdated?.(updated);
      fetchOrders();
    } catch {
      setActionError('Network error while updating order.');
    } finally {
      setBusyOrderId(null);
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    if (!adminToken) return;
    setBusyOrderId(orderId);
    setActionError(null);
    try {
      const res = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      if (res.status === 401) {
        onSetAdminToken(null);
        setAuthMode('login-required');
        return;
      }
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setActionError(data.error || 'Failed to delete order.');
        return;
      }
      setConfirmDeleteId(null);
      setOrders((prev) => prev.filter((o) => o.orderId !== orderId));
      fetchOrders();
    } catch {
      setActionError('Network error while deleting order.');
    } finally {
      setBusyOrderId(null);
    }
  };

  const filteredOrders = orders.filter((o) => {
    const matchesStatus = statusFilter === 'all' || o.status === statusFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      o.orderId.toLowerCase().includes(q) ||
      o.customerName.toLowerCase().includes(q) ||
      o.phone.toLowerCase().includes(q) ||
      (o.utrNumber || '').toLowerCase().includes(q) ||
      o.logo.companyName.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  if (authMode === 'loading') {
    return (
      <section className="py-20 px-4 max-w-md mx-auto text-center">
        <p className="text-sm text-zinc-500">Checking SignLogo Admin session...</p>
      </section>
    );
  }

  if (authMode === 'setup-required' || authMode === 'login-required') {
    const isSetup = authMode === 'setup-required';
    return (
      <section className="py-16 px-4 sm:px-6 max-w-md mx-auto">
        <div className="p-6 sm:p-8 rounded-2xl border border-zinc-200 bg-white space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-zinc-950 text-white flex items-center justify-center shrink-0">
              {isSetup ? <KeyRound className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
            </div>
            <div>
              <h1 className="text-lg font-extrabold text-zinc-950">
                {isSetup ? 'Claim SignLogo Admin Access' : 'SignLogo Owner Admin Login'}
              </h1>
              <p className="text-xs text-zinc-500">
                {isSetup
                  ? 'Set your private owner passcode once to manage and approve stamp orders.'
                  : 'Verify your owner passcode to approve orders, verify UTRs, and print flash films.'}
              </p>
            </div>
          </div>

          <form onSubmit={isSetup ? handleSetupSubmit : handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                {isSetup ? 'Create Owner Password (min 8 characters)' : 'Owner Admin Password'}
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                autoComplete={isSetup ? 'new-password' : 'current-password'}
                required
                className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 rounded-lg focus:outline-none focus:border-zinc-950"
              />
            </div>

            {isSetup && (
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  Confirm Owner Password
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••••••"
                  autoComplete="new-password"
                  required
                  className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 rounded-lg focus:outline-none focus:border-zinc-950"
                />
              </div>
            )}

            {authError && (
              <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={isAuthSubmitting}
              className="w-full py-2.5 px-4 rounded-lg bg-zinc-950 hover:bg-zinc-800 disabled:opacity-50 text-white text-sm font-semibold transition-colors"
            >
              {isAuthSubmitting
                ? 'Verifying...'
                : isSetup
                ? 'Save Owner Password & Enter Admin Panel'
                : 'Unlock Admin Console'}
            </button>
          </form>

          <p className="text-[11px] text-zinc-500 leading-relaxed border-t border-zinc-100 pt-4">
            Protected by server-side password hashing and signed session verification. You can also set <span className="font-mono text-zinc-700">ADMIN_PASSWORD</span> in Settings &gt; Secrets to override.
          </p>
        </div>
      </section>
    );
  }

  const verifiedRevenueInr = orders
    .filter((o) => o.status !== 'rejected' && o.status !== 'pending')
    .reduce((sum, o) => sum + (Number(o.totalInr) || 0), 0);

  return (
    <section className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-200 pb-6">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-zinc-500">
            SIGNLOGO.IN · OWNER ORDER APPROVAL CONSOLE
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-950 mt-1">
            Admin Order Approvals &amp; Flash Films
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={fetchOrders}
            disabled={isFetchingOrders}
            className="px-3.5 py-2 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-900 text-xs font-semibold flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isFetchingOrders ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onSetAdminToken(null);
              setAuthMode('login-required');
            }}
            className="px-3.5 py-2 rounded-lg bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-semibold flex items-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Lock / Logout</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="p-4 rounded-xl border border-zinc-200 bg-white">
          <div className="text-xs text-zinc-500 font-medium">Pending Verification</div>
          <div className="text-2xl font-extrabold text-amber-700 font-mono tabular-nums mt-1">
            {counts.pending}
          </div>
        </div>
        <div className="p-4 rounded-xl border border-zinc-200 bg-white">
          <div className="text-xs text-zinc-500 font-medium">Approved Orders</div>
          <div className="text-2xl font-extrabold text-emerald-700 font-mono tabular-nums mt-1">
            {counts.approved}
          </div>
        </div>
        <div className="p-4 rounded-xl border border-zinc-200 bg-white">
          <div className="text-xs text-zinc-500 font-medium">In Production</div>
          <div className="text-2xl font-extrabold text-blue-700 font-mono tabular-nums mt-1">
            {counts.in_production}
          </div>
        </div>
        <div className="p-4 rounded-xl border border-zinc-200 bg-white">
          <div className="text-xs text-zinc-500 font-medium">Dispatched</div>
          <div className="text-2xl font-extrabold text-zinc-950 font-mono tabular-nums mt-1">
            {counts.dispatched}
          </div>
        </div>
        <div className="p-4 rounded-xl border border-zinc-200 bg-white col-span-2 lg:col-span-1">
          <div className="text-xs text-zinc-500 font-medium">Approved Revenue</div>
          <div className="text-2xl font-extrabold text-zinc-950 font-mono tabular-nums mt-1">
            ₹{verifiedRevenueInr}
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-zinc-50 p-3 rounded-xl border border-zinc-200">
        <div className="flex flex-wrap items-center gap-1">
          {(
            [
              { id: 'all', label: `All (${counts.all})` },
              { id: 'pending', label: `Pending (${counts.pending})` },
              { id: 'approved', label: `Approved (${counts.approved})` },
              { id: 'in_production', label: `Production (${counts.in_production})` },
              { id: 'dispatched', label: `Dispatched (${counts.dispatched})` },
              { id: 'rejected', label: `Rejected (${counts.rejected})` }
            ] as { id: OrderStatus | 'all'; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                statusFilter === tab.id
                  ? 'bg-zinc-950 text-white'
                  : 'text-zinc-600 hover:text-zinc-950 hover:bg-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 bg-white border border-zinc-200 rounded-lg px-3 py-1.5 lg:w-72">
          <Search className="w-4 h-4 text-zinc-400 shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Order ID, UTR, phone, name..."
            className="w-full text-xs text-zinc-950 placeholder-zinc-400 focus:outline-none"
          />
        </div>
      </div>

      {actionError && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 font-medium">
          {actionError}
        </div>
      )}

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="p-12 rounded-xl border border-zinc-200 bg-white text-center space-y-1">
          <p className="text-sm font-bold text-zinc-950">No matching orders found</p>
          <p className="text-xs text-zinc-500">
            New customer stamp and file orders submitted on signlogo.in will appear here for verification.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const badge = STATUS_BADGE[order.status];
            const ink = getInkColorOption(order.logo.inkColorId || order.logo.primaryColor);
            const isBusy = busyOrderId === order.orderId;

            return (
              <div
                key={order.orderId}
                className="p-5 rounded-xl border border-zinc-200 bg-white grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"
              >
                {/* Artwork + Spec */}
                <div className="lg:col-span-4 space-y-2.5">
                  <div className="p-3 rounded-lg bg-zinc-50 border border-zinc-200">
                    <LogoRenderer
                      logo={order.logo}
                      idOverride={`admin-order-${order.orderId}`}
                      respectAspectRatio={true}
                      className="w-full max-h-36 border-none"
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-mono text-zinc-600 tabular-nums px-0.5">
                    <span>
                      {order.logo.widthCm} × {order.logo.heightCm} cm · {ink.name} Ink
                    </span>
                    <span className="font-bold text-zinc-950">
                      {order.orderType === 'physical-stamp' ? `Qty ${order.quantity}` : 'Digital Pack'}
                    </span>
                  </div>

                  {/* Direct Machine Files for Owner */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        exportLogoImage({
                          logo: order.logo,
                          fileName: `${order.orderId}-flash-film`,
                          format: 'png',
                          quality: '4k',
                          flashMaskMode: true,
                          sourceElementId: `admin-order-${order.orderId}`
                        })
                      }
                      className="px-2.5 py-1.5 rounded-md border border-zinc-300 bg-zinc-50 hover:bg-zinc-100 text-[11px] font-semibold text-zinc-900 flex items-center gap-1"
                    >
                      <Printer className="w-3 h-3" />
                      <span>4K Flash Film</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        exportLogoImage({
                          logo: order.logo,
                          fileName: `${order.orderId}-vector`,
                          format: 'svg',
                          transparent: true,
                          sourceElementId: `admin-order-${order.orderId}`
                        })
                      }
                      className="px-2.5 py-1.5 rounded-md border border-zinc-300 bg-zinc-50 hover:bg-zinc-100 text-[11px] font-semibold text-zinc-900 flex items-center gap-1"
                    >
                      <FileCode className="w-3 h-3" />
                      <span>Vector SVG</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        exportLogoImage({
                          logo: order.logo,
                          fileName: `${order.orderId}-4k-ink`,
                          format: 'png',
                          quality: '4k',
                          sourceElementId: `admin-order-${order.orderId}`
                        })
                      }
                      className="px-2.5 py-1.5 rounded-md border border-zinc-300 bg-zinc-50 hover:bg-zinc-100 text-[11px] font-semibold text-zinc-900 flex items-center gap-1"
                    >
                      <Download className="w-3 h-3" />
                      <span>4K PNG</span>
                    </button>
                  </div>
                </div>

                {/* Customer, Payment & Controls */}
                <div className="lg:col-span-8 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-zinc-100">
                    <div>
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span className="font-mono font-extrabold text-sm text-zinc-950">
                          {order.orderId}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-bold ${badge.colorClass}`}
                        >
                          <badge.Icon className="w-3 h-3" />
                          <span>{badge.label}</span>
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-zinc-600">
                          {order.filesUnlocked ? (
                            <>
                              <Unlock className="w-3 h-3 text-emerald-700" />
                              <span className="text-emerald-800">Files Unlocked</span>
                            </>
                          ) : (
                            <>
                              <Lock className="w-3 h-3 text-zinc-500" />
                              <span>Files Locked</span>
                            </>
                          )}
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-500 mt-1 font-mono tabular-nums">
                        Placed: {new Date(order.createdAt).toLocaleString()}
                      </p>
                    </div>

                    <div className="text-right">
                      <div className="text-lg font-extrabold font-mono text-zinc-950 tabular-nums">
                        ₹{order.totalInr}
                      </div>
                      <div className="text-[11px] font-semibold text-zinc-600">
                        {order.paymentMethod === 'upi-prepaid' ? 'UPI Prepaid' : 'Cash on Delivery'}
                      </div>
                    </div>
                  </div>

                  {/* Customer Info */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div>
                      <span className="text-zinc-500 block">Customer &amp; Phone</span>
                      <span className="font-bold text-zinc-950">{order.customerName}</span>
                      <span className="block font-mono text-zinc-700">{order.phone}</span>
                    </div>
                    <div>
                      <span className="text-zinc-500 block">Payment / UTR Proof</span>
                      <span className="font-mono font-bold text-zinc-950">
                        {order.utrNumber ? order.utrNumber : 'COD (Verify on call)'}
                      </span>
                    </div>
                    <div>
                      <span className="text-zinc-500 block">Delivery Address</span>
                      <span className="text-zinc-800">
                        {order.address
                          ? `${order.address}${order.pincode ? ` · PIN ${order.pincode}` : ''}`
                          : 'Digital License Only'}
                      </span>
                    </div>
                  </div>

                  {/* Admin Note */}
                  <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center">
                    <input
                      type="text"
                      value={noteDrafts[order.orderId] ?? ''}
                      onChange={(e) =>
                        setNoteDrafts((prev) => ({ ...prev, [order.orderId]: e.target.value }))
                      }
                      placeholder="Optional note for customer (e.g. UTR verified, Dispatched via DTDC #...)"
                      className="flex-1 px-3 py-1.5 text-xs border border-zinc-300 rounded-lg focus:outline-none focus:border-zinc-950"
                    />
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() =>
                        handleUpdateOrder(order.orderId, {
                          adminNote: noteDrafts[order.orderId] ?? ''
                        })
                      }
                      className="px-3 py-1.5 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-50 text-xs font-semibold text-zinc-800 shrink-0"
                    >
                      Save Note
                    </button>
                  </div>

                  {/* Workflow Action Buttons */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          handleUpdateOrder(order.orderId, {
                            status: 'approved',
                            filesUnlocked:
                              order.paymentMethod === 'upi-prepaid' ||
                              order.orderType === 'digital-files'
                                ? true
                                : order.filesUnlocked
                          })
                        }
                        className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white text-xs font-semibold flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>
                          {order.paymentMethod === 'upi-prepaid' || order.orderType === 'digital-files'
                            ? 'Approve & Unlock Files'
                            : 'Approve COD Order'}
                        </span>
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          handleUpdateOrder(order.orderId, { status: 'in_production' })
                        }
                        className="px-3 py-1.5 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-900 text-xs font-semibold"
                      >
                        In Production
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          handleUpdateOrder(order.orderId, { status: 'dispatched' })
                        }
                        className="px-3 py-1.5 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-900 text-xs font-semibold"
                      >
                        Mark Dispatched
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          handleUpdateOrder(order.orderId, {
                            filesUnlocked: !order.filesUnlocked
                          })
                        }
                        className="px-3 py-1.5 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-800 text-xs font-semibold"
                      >
                        {order.filesUnlocked ? 'Lock Files' : 'Force Unlock Files'}
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          handleUpdateOrder(order.orderId, {
                            status: 'rejected',
                            filesUnlocked: false
                          })
                        }
                        className="px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-800 text-xs font-semibold"
                      >
                        Reject
                      </button>
                    </div>

                    {confirmDeleteId === order.orderId ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleDeleteOrder(order.orderId)}
                          className="px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold"
                        >
                          Confirm Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2.5 py-1.5 rounded-lg border border-zinc-300 text-xs text-zinc-600"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(order.orderId)}
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-red-700 hover:bg-red-50 transition-colors"
                        title="Delete order"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
