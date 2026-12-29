import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Download,
  FileCode,
  Lock,
  Package,
  Printer,
  RefreshCw,
  Search,
  Truck,
  XCircle
} from 'lucide-react';
import { LogoData, OrderStatus, StampOrder } from '../types';
import { getInkColorOption } from '../data/iconsAndFonts';
import { LogoRenderer } from './LogoRenderer';
import { exportLogoImage, PngResolution } from '../utils/exportLogo';

interface OrderStatusSectionProps {
  recentOrders: StampOrder[];
  initialLookupOrder?: StampOrder | null;
  onOrderSynced: (order: StampOrder) => void;
  onLoadStampToStudio: (logo: LogoData) => void;
}

const STATUS_META: Record<
  OrderStatus,
  { label: string; description: string; toneClass: string; Icon: React.ElementType }
> = {
  pending: {
    label: 'Pending Admin Approval',
    description:
      'Your order has been received by signlogo.in. Original 4K/SVG files unlock automatically once Admin verifies payment.',
    toneClass: 'bg-amber-50 border-amber-200 text-amber-900',
    Icon: Clock
  },
  approved: {
    label: 'Approved by Admin',
    description:
      'Payment & design verified. Flash stamp manufacturing is queued and approved digital files are unlocked below.',
    toneClass: 'bg-emerald-50 border-emerald-200 text-emerald-950',
    Icon: CheckCircle2
  },
  in_production: {
    label: 'Flash Exposure In Production',
    description:
      'Your custom flash stamp impression is being exposed and mounted at signlogo.in.',
    toneClass: 'bg-blue-50 border-blue-200 text-blue-950',
    Icon: Printer
  },
  dispatched: {
    label: 'Dispatched / Completed',
    description:
      'Your stamp order has been dispatched. Keep your Order ID for future reprints.',
    toneClass: 'bg-emerald-50 border-emerald-200 text-emerald-950',
    Icon: Truck
  },
  rejected: {
    label: 'Verification Declined',
    description:
      'This order could not be verified or was cancelled by Admin. Review the admin note or submit a corrected UTR.',
    toneClass: 'bg-red-50 border-red-200 text-red-950',
    Icon: XCircle
  }
};

export const OrderStatusSection: React.FC<OrderStatusSectionProps> = ({
  recentOrders,
  initialLookupOrder,
  onOrderSynced,
  onLoadStampToStudio
}) => {
  const [orderIdInput, setOrderIdInput] = useState(initialLookupOrder?.orderId || '');
  const [phoneInput, setPhoneInput] = useState(initialLookupOrder?.phone || '');
  const [activeOrder, setActiveOrder] = useState<StampOrder | null>(initialLookupOrder || null);
  const [isLoading, setIsLoading] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [selectedQuality, setSelectedQuality] = useState<PngResolution>('4k');
  const [exportNote, setExportNote] = useState<string | null>(null);

  const performLookup = async (idToFind: string, phoneToMatch: string) => {
    const cleanId = idToFind.trim().toUpperCase();
    const cleanPhone = phoneToMatch.trim();

    if (!cleanId || cleanPhone.replace(/\D/g, '').length < 6) {
      setLookupError('Enter your Order ID (e.g. SL-123456) and at least 6 digits of your mobile number.');
      return;
    }

    setIsLoading(true);
    setLookupError(null);
    try {
      const params = new URLSearchParams({ orderId: cleanId, phone: cleanPhone });
      const res = await fetch(`/api/orders/lookup?${params.toString()}`);
      const data = await res.json();
      if (!res.ok || !data.order) {
        setActiveOrder(null);
        setLookupError(data.error || 'No matching order found.');
        return;
      }
      setActiveOrder(data.order as StampOrder);
      onOrderSynced(data.order as StampOrder);
    } catch {
      setLookupError('Unable to reach signlogo.in order verification server.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (initialLookupOrder?.orderId && initialLookupOrder?.phone) {
      setOrderIdInput(initialLookupOrder.orderId);
      setPhoneInput(initialLookupOrder.phone);
      performLookup(initialLookupOrder.orderId, initialLookupOrder.phone);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialLookupOrder?.orderId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performLookup(orderIdInput, phoneInput);
  };

  const canDownloadOriginals =
    Boolean(activeOrder?.filesUnlocked) &&
    activeOrder?.status !== 'pending' &&
    activeOrder?.status !== 'rejected';

  const statusMeta = activeOrder ? STATUS_META[activeOrder.status] : null;
  const ink = activeOrder
    ? getInkColorOption(activeOrder.logo.inkColorId || activeOrder.logo.primaryColor)
    : null;

  const handleExport = async (
    label: string,
    format: 'png' | 'svg',
    opts: { quality?: PngResolution; transparent?: boolean; flashMask?: boolean; proof?: boolean } = {}
  ) => {
    if (!activeOrder) return;
    const ok = await exportLogoImage({
      logo: activeOrder.logo,
      fileName: `${activeOrder.orderId.toLowerCase()}-${label}`,
      format,
      quality: opts.quality || selectedQuality,
      transparent: Boolean(opts.transparent),
      flashMaskMode: Boolean(opts.flashMask),
      watermarkedProof: Boolean(opts.proof),
      sourceElementId: `tracked-order-${activeOrder.orderId}`
    });
    if (ok) {
      setExportNote(`Downloaded ${label}`);
      setTimeout(() => setExportNote(null), 3000);
    }
  };

  return (
    <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="border-b border-zinc-200 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-zinc-500">
            SIGNLOGO.IN · ORDER VERIFICATION &amp; UNLOCK PORTAL
          </p>
          <h1 className="text-3xl font-extrabold text-zinc-950 mt-1">
            Track Order &amp; Download Approved Files
          </h1>
          <p className="text-sm text-zinc-600 mt-1 max-w-2xl">
            Enter your Order ID and mobile number to check live Admin approval, physical flash stamp production, and unlock your clean 2K / 4K / 8K PNG &amp; Vector SVG files.
          </p>
        </div>
      </div>

      {/* Lookup Form */}
      <form
        onSubmit={handleSubmit}
        className="p-5 rounded-xl border border-zinc-200 bg-zinc-50 grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
      >
        <div className="md:col-span-4">
          <label className="block text-xs font-semibold text-zinc-700 mb-1.5">Order ID</label>
          <input
            type="text"
            value={orderIdInput}
            onChange={(e) => setOrderIdInput(e.target.value.toUpperCase())}
            placeholder="e.g. SL-536573"
            className="w-full px-3.5 py-2.5 text-sm font-mono bg-white border border-zinc-300 rounded-lg focus:outline-none focus:border-zinc-950"
          />
        </div>
        <div className="md:col-span-5">
          <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
            Mobile / WhatsApp Number
          </label>
          <input
            type="tel"
            value={phoneInput}
            onChange={(e) => setPhoneInput(e.target.value)}
            placeholder="Enter phone number used during order"
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-zinc-300 rounded-lg focus:outline-none focus:border-zinc-950"
          />
        </div>
        <div className="md:col-span-3">
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-2.5 px-4 rounded-lg bg-zinc-950 hover:bg-zinc-800 disabled:opacity-50 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <Search className="w-4 h-4" />
            <span>{isLoading ? 'Checking...' : 'Check Order Status'}</span>
          </button>
        </div>
      </form>

      {lookupError && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 font-medium">
          {lookupError}
        </div>
      )}

      {/* Recent Orders on this device */}
      {recentOrders.length > 0 && (
        <div className="space-y-2.5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-500">
            Recent Orders Submitted From This Browser
          </h2>
          <div className="flex flex-wrap gap-2">
            {recentOrders.slice(0, 6).map((item) => (
              <button
                key={item.orderId}
                type="button"
                onClick={() => {
                  setOrderIdInput(item.orderId);
                  setPhoneInput(item.phone);
                  performLookup(item.orderId, item.phone);
                }}
                className={`px-3 py-2 rounded-lg border text-xs flex items-center gap-2 transition-colors ${
                  activeOrder?.orderId === item.orderId
                    ? 'border-zinc-950 bg-zinc-950 text-white'
                    : 'border-zinc-200 bg-white hover:border-zinc-400 text-zinc-900'
                }`}
              >
                <span className="font-mono font-bold">{item.orderId}</span>
                <span className="opacity-70">·</span>
                <span className="truncate max-w-[140px]">{item.logo.companyName}</span>
                <span className="opacity-70">·</span>
                <span className="capitalize">{item.status.replace('_', ' ')}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Verified Order Detail Card */}
      {activeOrder && statusMeta && ink ? (
        <div className="rounded-xl border border-zinc-200 bg-white overflow-hidden">
          {/* Status Banner */}
          <div className={`p-5 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${statusMeta.toneClass}`}>
            <div className="flex items-start gap-3">
              <statusMeta.Icon className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono font-extrabold text-sm">{activeOrder.orderId}</span>
                  <span aria-hidden="true">·</span>
                  <h2 className="text-sm font-bold">{statusMeta.label}</h2>
                </div>
                <p className="text-xs mt-1 opacity-90">{statusMeta.description}</p>
                {activeOrder.adminNote && (
                  <p className="text-xs mt-2 font-semibold">
                    Admin Note: {activeOrder.adminNote}
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => performLookup(activeOrder.orderId, activeOrder.phone)}
              disabled={isLoading}
              className="px-3.5 py-2 rounded-lg bg-white/90 hover:bg-white border border-current/20 text-xs font-semibold flex items-center gap-1.5 shrink-0 self-start sm:self-center"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>Refresh Status</span>
            </button>
          </div>

          <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Preview & Load to Studio */}
            <div className="lg:col-span-5 space-y-3">
              <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200">
                <LogoRenderer
                  logo={activeOrder.logo}
                  idOverride={`tracked-order-${activeOrder.orderId}`}
                  respectAspectRatio={true}
                  className="w-full max-h-52 border-none"
                />
              </div>
              <div className="flex items-center justify-between text-xs text-zinc-500 font-mono tabular-nums px-1">
                <span>
                  {activeOrder.logo.widthCm} × {activeOrder.logo.heightCm} cm · {ink.name} Ink
                </span>
                <button
                  type="button"
                  onClick={() => onLoadStampToStudio(activeOrder.logo)}
                  className="font-sans font-semibold text-zinc-900 hover:underline"
                >
                  Open in Studio
                </button>
              </div>
            </div>

            {/* Metadata + Downloads */}
            <div className="lg:col-span-7 space-y-5">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pb-5 border-b border-zinc-200 text-xs">
                <div>
                  <div className="text-zinc-500">Customer</div>
                  <div className="font-semibold text-zinc-950 mt-0.5">{activeOrder.customerName}</div>
                </div>
                <div>
                  <div className="text-zinc-500">Order Type</div>
                  <div className="font-semibold text-zinc-950 mt-0.5">
                    {activeOrder.orderType === 'physical-stamp'
                      ? `Physical Stamp × ${activeOrder.quantity}`
                      : 'Original Digital Pack'}
                  </div>
                </div>
                <div>
                  <div className="text-zinc-500">Amount &amp; Mode</div>
                  <div className="font-mono font-bold text-zinc-950 mt-0.5 tabular-nums">
                    ₹{activeOrder.totalInr} · {activeOrder.paymentMethod === 'upi-prepaid' ? 'UPI' : 'COD'}
                  </div>
                </div>
                {activeOrder.utrNumber && (
                  <div>
                    <div className="text-zinc-500">UPI UTR Ref</div>
                    <div className="font-mono font-semibold text-zinc-950 mt-0.5">{activeOrder.utrNumber}</div>
                  </div>
                )}
                {activeOrder.address && (
                  <div className="col-span-2">
                    <div className="text-zinc-500">Shipping Address</div>
                    <div className="font-medium text-zinc-900 mt-0.5">
                      {activeOrder.address} {activeOrder.pincode ? `— ${activeOrder.pincode}` : ''}
                    </div>
                  </div>
                )}
              </div>

              {/* Files Section */}
              {canDownloadOriginals ? (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-emerald-800">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Original Production Files Unlocked</span>
                    </div>

                    <div className="flex items-center gap-1 bg-zinc-100 p-1 rounded-lg border border-zinc-200">
                      {(['1k', '2k', '4k', '8k'] as PngResolution[]).map((q) => (
                        <button
                          key={q}
                          type="button"
                          onClick={() => setSelectedQuality(q)}
                          className={`px-2 py-0.5 rounded text-[11px] font-bold uppercase ${
                            selectedQuality === q
                              ? 'bg-zinc-950 text-white'
                              : 'text-zinc-600 hover:text-zinc-950'
                          }`}
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleExport(`original-${selectedQuality}`, 'png', { quality: selectedQuality })}
                      className="px-4 py-2.5 rounded-lg bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-semibold flex items-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download {selectedQuality.toUpperCase()} PNG</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleExport('transparent', 'png', { quality: selectedQuality, transparent: true })}
                      className="px-4 py-2.5 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-900 text-xs font-semibold flex items-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Transparent PNG</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleExport('flash-film', 'png', { quality: '4k', flashMask: true })}
                      className="px-4 py-2.5 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-900 text-xs font-semibold flex items-center gap-1.5"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>4K Flash Exposure Film</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleExport('vector', 'svg', { transparent: true })}
                      className="px-4 py-2.5 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-900 text-xs font-semibold flex items-center gap-1.5"
                    >
                      <FileCode className="w-3.5 h-3.5" />
                      <span>Download Vector SVG</span>
                    </button>
                  </div>

                  {exportNote && (
                    <p className="text-xs font-semibold text-emerald-700">{exportNote}</p>
                  )}
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 space-y-3">
                  <div className="flex items-start gap-2.5 text-xs text-zinc-700">
                    <Lock className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" />
                    <span>
                      {activeOrder.paymentMethod === 'cod'
                        ? 'Cash on Delivery orders keep high-res SVG & 4K PNG downloads locked unless explicitly released by Admin. Your physical stamp is tracked here.'
                        : 'Clean 4K PNG & Vector SVG downloads are locked until SignLogo Admin approves your payment. Click Refresh Status after approval.'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleExport('proof', 'png', { quality: '1k', proof: true })}
                    className="px-3.5 py-2 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-100 text-zinc-900 text-xs font-semibold flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Watermarked Proof PNG</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="p-10 rounded-xl border border-zinc-200 bg-zinc-50/60 text-center space-y-2">
          <Package className="w-8 h-8 text-zinc-400 mx-auto" />
          <p className="text-sm font-semibold text-zinc-900">
            Enter your Order ID and mobile number above to check approval status
          </p>
          <p className="text-xs text-zinc-500 max-w-md mx-auto">
            Once the SignLogo Admin approves your UPI payment in the Owner Panel, clean 2K/4K/8K PNG and Vector SVG files unlock automatically here.
          </p>
        </div>
      )}
    </section>
  );
};
