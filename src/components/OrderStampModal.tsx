import React, { useEffect, useState } from 'react';
import {
  Clock,
  Copy,
  Check,
  Download,
  FileCode,
  Lock,
  MessageSquare,
  Minus,
  Plus,
  QrCode,
  ShieldCheck,
  Stamp,
  Truck,
  X
} from 'lucide-react';
import { LogoData, StampOrder } from '../types';
import {
  DIGITAL_PACK_PRICE_INR,
  getInkColorOption,
  getStampPriceInr
} from '../data/iconsAndFonts';
import { LogoRenderer } from './LogoRenderer';
import { exportLogoImage } from '../utils/exportLogo';

interface OrderStampModalProps {
  isOpen: boolean;
  onClose: () => void;
  logo: LogoData;
  initialMode?: 'physical-stamp' | 'digital-files';
  onOrderComplete: (order: StampOrder, unlockFiles: boolean) => void;
  onGoToOrderTracker?: (order: StampOrder) => void;
  sourceElementId?: string;
}

interface CheckoutConfig {
  upiId: string;
  businessName: string;
  whatsappNumber: string;
}

export const OrderStampModal: React.FC<OrderStampModalProps> = ({
  isOpen,
  onClose,
  logo,
  initialMode = 'physical-stamp',
  onOrderComplete,
  onGoToOrderTracker,
  sourceElementId
}) => {
  const [orderType, setOrderType] = useState<'physical-stamp' | 'digital-files'>(initialMode);
  const [quantity, setQuantity] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState<'upi-prepaid' | 'cod'>('upi-prepaid');
  const [utrNumber, setUtrNumber] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [pincode, setPincode] = useState('');
  const [submittedOrder, setSubmittedOrder] = useState<StampOrder | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [checkoutConfig, setCheckoutConfig] = useState<CheckoutConfig>({
    upiId: 'signlogo@upi',
    businessName: 'SignLogo (www.signlogo.in)',
    whatsappNumber: ''
  });

  useEffect(() => {
    setOrderType(initialMode);
  }, [initialMode]);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    fetch('/api/config/checkout')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.upiId) {
          setCheckoutConfig(data);
        }
      })
      .catch(() => {
        // fallback defaults already set
      });
    return () => {
      active = false;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const ink = getInkColorOption(logo.inkColorId || logo.primaryColor);
  const unitStampPrice = getStampPriceInr(logo.stampSizeId, logo.widthCm, logo.heightCm);
  const totalInr =
    orderType === 'physical-stamp' ? unitStampPrice * quantity : DIGITAL_PACK_PRICE_INR;
  const effectivePaymentMethod = orderType === 'digital-files' ? 'upi-prepaid' : paymentMethod;

  const handleCopyUpi = async () => {
    try {
      await navigator.clipboard.writeText(checkoutConfig.upiId);
      setCopiedUpi(true);
      setTimeout(() => setCopiedUpi(false), 2000);
    } catch {
      // ignore clipboard error
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!customerName.trim() || phone.replace(/\D/g, '').length < 7) {
      setFormError('Please enter your full name and a valid mobile/WhatsApp number.');
      return;
    }

    if (orderType === 'physical-stamp' && (!address.trim() || pincode.trim().length < 4)) {
      setFormError('Please enter your delivery address and PIN code for shipping.');
      return;
    }

    if (effectivePaymentMethod === 'upi-prepaid' && utrNumber.trim().length < 6) {
      setFormError(
        'Please complete the UPI payment and enter your 12-digit UPI UTR / Transaction Reference ID so Admin can verify & approve.'
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          logo,
          orderType,
          quantity: orderType === 'physical-stamp' ? quantity : 1,
          paymentMethod: effectivePaymentMethod,
          utrNumber: effectivePaymentMethod === 'upi-prepaid' ? utrNumber.trim() : undefined,
          customerName: customerName.trim(),
          phone: phone.trim(),
          address: address.trim(),
          pincode: pincode.trim()
        })
      });

      const data = await res.json();
      if (!res.ok || !data.order) {
        setFormError(data.error || 'Could not submit order. Please review your details.');
        return;
      }

      const savedOrder = data.order as StampOrder;
      // Never auto-unlock files on submit; Admin must approve in the Owner Panel.
      onOrderComplete(savedOrder, Boolean(savedOrder.filesUnlocked));
      setSubmittedOrder(savedOrder);
    } catch {
      setFormError('Unable to reach SignLogo order server. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const buildConfirmationText = (order: StampOrder) => {
    const lines = [
      `SignLogo Order Confirmation (${order.orderId})`,
      `Name: ${order.customerName}`,
      `Phone: ${order.phone}`,
      `Type: ${order.orderType === 'physical-stamp' ? `Physical Stamp (Qty ${order.quantity})` : 'Original 4K + SVG Files'}`,
      `Stamp: ${order.logo.companyName} (${order.logo.widthCm} x ${order.logo.heightCm} cm, ${ink.name} Ink)`,
      `Amount: Rs.${order.totalInr}`,
      order.utrNumber ? `UPI UTR Ref: ${order.utrNumber}` : `Payment: Cash on Delivery`
    ];
    return lines.join('\n');
  };

  const handleCopyConfirmation = async (order: StampOrder) => {
    try {
      await navigator.clipboard.writeText(buildConfirmationText(order));
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2500);
    } catch {
      // ignore
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-zinc-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-2xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between bg-zinc-50 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-zinc-950 text-white flex items-center justify-center">
              <Stamp className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-zinc-950">
                {submittedOrder
                  ? `Order ${submittedOrder.orderId} Submitted · Pending Approval`
                  : 'Order Flash Stamp or Original Files · signlogo.in'}
              </h2>
              <p className="text-xs text-zinc-500 font-mono tabular-nums">
                {logo.widthCm} × {logo.heightCm} cm · {ink.name} Flash Ink · Flat Vector
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setSubmittedOrder(null);
              onClose();
            }}
            className="p-2 rounded-lg text-zinc-400 hover:text-zinc-950 hover:bg-zinc-200/60"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        {submittedOrder ? (
          <div className="p-6 overflow-y-auto space-y-6">
            <div className="p-5 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-3">
              <Clock className="w-6 h-6 text-amber-700 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h3 className="text-base font-bold text-amber-950">
                  Order #{submittedOrder.orderId} Received — Pending Admin Verification
                </h3>
                <p className="text-xs text-amber-900 leading-relaxed">
                  {submittedOrder.paymentMethod === 'upi-prepaid'
                    ? `Thank you, ${submittedOrder.customerName}. Our team at www.signlogo.in is verifying your UPI reference (${submittedOrder.utrNumber}). Once approved in the Admin Panel, your unwatermarked 4K/8K PNG & Vector SVG unlock automatically in Track Order and your stamp enters flash exposure.`
                    : `Thank you, ${submittedOrder.customerName}. Your Cash on Delivery stamp order is awaiting Admin confirmation. Digital 4K/SVG files remain locked for COD orders; track live production & dispatch anytime with your Order ID.`}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center bg-zinc-50 p-4 rounded-xl border border-zinc-200">
              <div className="bg-white p-3 rounded-lg border border-zinc-200">
                <LogoRenderer
                  logo={logo}
                  idOverride={`order-confirm-${submittedOrder.orderId}`}
                  respectAspectRatio={true}
                  className="w-full max-h-36 border-none"
                />
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between py-1 border-b border-zinc-200">
                  <span className="text-zinc-500">Order Reference</span>
                  <span className="font-mono font-bold text-zinc-950">{submittedOrder.orderId}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-zinc-200">
                  <span className="text-zinc-500">Approval Status</span>
                  <span className="font-bold text-amber-700">Pending Admin Approval</span>
                </div>
                <div className="flex justify-between py-1 border-b border-zinc-200">
                  <span className="text-zinc-500">Stamp Size &amp; Ink</span>
                  <span className="font-semibold text-zinc-950 tabular-nums">
                    {logo.widthCm} × {logo.heightCm} cm · {ink.name}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-zinc-200">
                  <span className="text-zinc-500">Total Amount</span>
                  <span className="font-mono font-bold text-zinc-950 tabular-nums">
                    ₹{submittedOrder.totalInr}
                  </span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-zinc-500">Payment Reference</span>
                  <span className="font-mono font-semibold text-zinc-950">
                    {submittedOrder.paymentMethod === 'upi-prepaid'
                      ? `UTR: ${submittedOrder.utrNumber}`
                      : 'Cash on Delivery'}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 space-y-3">
              <div className="flex items-start gap-2.5 text-xs text-zinc-700">
                <Lock className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" />
                <span>
                  Clean original <strong>4K PNG &amp; Vector SVG</strong> stay protected until Admin approves your order. Meanwhile, you can download a watermarked customer proof or send your Order ID to speed up approval.
                </span>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    exportLogoImage({
                      logo,
                      fileName: `${logo.companyName || 'signlogo'}-proof`,
                      format: 'png',
                      quality: '1k',
                      watermarkedProof: true,
                      sourceElementId
                    })
                  }
                  className="px-4 py-2 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-100 text-zinc-900 text-xs font-semibold flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Watermarked Proof</span>
                </button>

                {checkoutConfig.whatsappNumber ? (
                  <a
                    href={`https://wa.me/${checkoutConfig.whatsappNumber}?text=${encodeURIComponent(
                      buildConfirmationText(submittedOrder)
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-100 text-zinc-900 text-xs font-semibold flex items-center gap-1.5"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Confirm via WhatsApp</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleCopyConfirmation(submittedOrder)}
                    className="px-4 py-2 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-100 text-zinc-900 text-xs font-semibold flex items-center gap-1.5"
                  >
                    {copiedSummary ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedSummary ? 'Order Details Copied' : 'Copy Order Slip for WhatsApp'}</span>
                  </button>
                )}
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-zinc-500">
                Save your Order ID <strong className="font-mono text-zinc-900">{submittedOrder.orderId}</strong> to check approval &amp; unlock downloads.
              </p>
              <div className="flex items-center gap-2.5 ml-auto">
                <button
                  type="button"
                  onClick={() => {
                    const orderRef = submittedOrder;
                    setSubmittedOrder(null);
                    onClose();
                    onGoToOrderTracker?.(orderRef);
                  }}
                  className="px-4 py-2.5 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-950 text-xs font-semibold"
                >
                  Track Approval Status
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSubmittedOrder(null);
                    onClose();
                  }}
                  className="px-5 py-2.5 rounded-lg bg-zinc-950 text-white text-xs font-semibold hover:bg-zinc-800"
                >
                  Back to Studio
                </button>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-6">
            {/* Step 1: Choose Purchase Option */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-500 mb-2.5">
                1. Choose What You Want to Order
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setOrderType('physical-stamp')}
                  className={`p-4 rounded-xl border text-left transition-colors flex flex-col justify-between ${
                    orderType === 'physical-stamp'
                      ? 'border-zinc-950 bg-zinc-50 ring-1 ring-zinc-950'
                      : 'border-zinc-200 hover:border-zinc-400'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 font-bold text-sm text-zinc-950">
                      <Stamp className="w-4 h-4" />
                      <span>Order Physical Flash Stamp</span>
                    </div>
                    <span className="text-sm font-extrabold font-mono text-zinc-950 tabular-nums">
                      ₹{unitStampPrice}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-600 mt-1.5 leading-relaxed">
                    Ready-to-use {logo.widthCm} × {logo.heightCm} cm flash stamp in {ink.name} ink shipped from <strong>signlogo.in</strong>. Includes Original 4K PNG &amp; SVG after verification!
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setOrderType('digital-files')}
                  className={`p-4 rounded-xl border text-left transition-colors flex flex-col justify-between ${
                    orderType === 'digital-files'
                      ? 'border-zinc-950 bg-zinc-50 ring-1 ring-zinc-950'
                      : 'border-zinc-200 hover:border-zinc-400'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 font-bold text-sm text-zinc-950">
                      <FileCode className="w-4 h-4" />
                      <span>Original 4K &amp; SVG Files Only</span>
                    </div>
                    <span className="text-sm font-extrabold font-mono text-zinc-950 tabular-nums">
                      ₹{DIGITAL_PACK_PRICE_INR}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-600 mt-1.5 leading-relaxed">
                    Unlock clean watermark-free 2K / 4K / 8K PNG, Flash Machine Film &amp; Vector SVG once payment is verified &amp; approved.
                  </p>
                </button>
              </div>
            </div>

            {/* Summary Strip */}
            <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-28 bg-white rounded-lg border border-zinc-200 p-1">
                  <LogoRenderer
                    logo={logo}
                    idOverride="checkout-mini-preview"
                    respectAspectRatio={true}
                    className="w-full max-h-14 border-none p-0.5"
                  />
                </div>
                <div className="text-xs">
                  <div className="font-bold text-zinc-950">{logo.companyName}</div>
                  <div className="text-zinc-500 font-mono tabular-nums">
                    {logo.widthCm} × {logo.heightCm} cm · {ink.name} Ink
                  </div>
                </div>
              </div>

              {orderType === 'physical-stamp' && (
                <div className="flex items-center gap-3">
                  <span className="text-xs font-semibold text-zinc-600">Qty:</span>
                  <div className="inline-flex items-center border border-zinc-300 rounded-lg bg-white">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="p-1.5 hover:bg-zinc-100 text-zinc-700"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-3 text-xs font-bold font-mono tabular-nums">{quantity}</span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(50, q + 1))}
                      className="p-1.5 hover:bg-zinc-100 text-zinc-700"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Step 2: Customer & Shipping Details */}
            <div className="space-y-3">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                2. Customer &amp; {orderType === 'physical-stamp' ? 'Delivery Details' : 'License Details'}
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Full Name *</label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Rajesh Kumar"
                    required
                    className="w-full px-3 py-2 text-xs border border-zinc-300 rounded-lg focus:outline-none focus:border-zinc-950"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Mobile / WhatsApp Number *</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    required
                    className="w-full px-3 py-2 text-xs border border-zinc-300 rounded-lg focus:outline-none focus:border-zinc-950"
                  />
                </div>
              </div>

              {orderType === 'physical-stamp' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-zinc-700 mb-1">Delivery Address *</label>
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Shop / Office No, Street, City, State"
                      required
                      className="w-full px-3 py-2 text-xs border border-zinc-300 rounded-lg focus:outline-none focus:border-zinc-950"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1">PIN Code *</label>
                    <input
                      type="text"
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value)}
                      placeholder="e.g. 110001"
                      required
                      className="w-full px-3 py-2 text-xs font-mono border border-zinc-300 rounded-lg focus:outline-none focus:border-zinc-950"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Step 3: Payment & Verification Proof */}
            <div className="space-y-3">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                3. Payment &amp; Verification Proof
              </label>

              {orderType === 'physical-stamp' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('upi-prepaid')}
                    className={`p-3 rounded-xl border text-left text-xs transition-colors ${
                      paymentMethod === 'upi-prepaid'
                        ? 'border-zinc-950 bg-zinc-950 text-white'
                        : 'border-zinc-200 text-zinc-800 hover:border-zinc-400'
                    }`}
                  >
                    <div className="font-bold flex items-center justify-between">
                      <span>UPI Prepaid (With UTR Proof)</span>
                      <span className="text-[10px] uppercase">Unlocks 4K + SVG</span>
                    </div>
                    <p className={`text-[11px] mt-0.5 ${paymentMethod === 'upi-prepaid' ? 'text-zinc-300' : 'text-zinc-500'}`}>
                      Pay ₹{totalInr} via UPI and submit UTR ID. Unlocks files upon Admin verification.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cod')}
                    className={`p-3 rounded-xl border text-left text-xs transition-colors ${
                      paymentMethod === 'cod'
                        ? 'border-zinc-950 bg-zinc-950 text-white'
                        : 'border-zinc-200 text-zinc-800 hover:border-zinc-400'
                    }`}
                  >
                    <div className="font-bold flex items-center justify-between">
                      <span>Cash on Delivery (COD)</span>
                      <Truck className="w-3.5 h-3.5" />
                    </div>
                    <p className={`text-[11px] mt-0.5 ${paymentMethod === 'cod' ? 'text-zinc-300' : 'text-zinc-500'}`}>
                      Pay ₹{totalInr} at doorstep after Admin call · Clean SVG/4K stays locked
                    </p>
                  </button>
                </div>
              )}

              {effectivePaymentMethod === 'upi-prepaid' && (
                <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <div className="w-9 h-9 rounded-lg bg-zinc-950 text-white flex items-center justify-center shrink-0">
                        <QrCode className="w-4 h-4" />
                      </div>
                      <div className="text-xs">
                        <div className="font-bold text-zinc-950">
                          Pay ₹{totalInr} to SignLogo UPI ID
                        </div>
                        <div className="text-zinc-600 mt-0.5">
                          UPI ID: <span className="font-mono font-bold text-zinc-950">{checkoutConfig.upiId}</span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleCopyUpi}
                      className="px-3 py-1.5 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-100 text-xs font-semibold text-zinc-800 flex items-center gap-1.5 self-start sm:self-center"
                    >
                      {copiedUpi ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedUpi ? 'Copied' : 'Copy UPI ID'}</span>
                    </button>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-zinc-800 mb-1">
                      UPI Transaction ID / 12-Digit UTR Number *
                    </label>
                    <input
                      type="text"
                      value={utrNumber}
                      onChange={(e) => setUtrNumber(e.target.value)}
                      placeholder="e.g. 432198765432 (Verified by Admin before unlocking 4K & SVG)"
                      required
                      className="w-full px-3 py-2 text-xs font-mono bg-white border border-zinc-300 rounded-lg focus:outline-none focus:border-zinc-950"
                    />
                  </div>
                </div>
              )}
            </div>

            {formError && (
              <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {formError}
              </p>
            )}

            {/* Footer */}
            <div className="pt-4 border-t border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-zinc-600">
                <ShieldCheck className="w-4 h-4 text-zinc-950 shrink-0" />
                <span>Orders verified by www.signlogo.in Admin before dispatch &amp; file release</span>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-3 rounded-lg bg-zinc-950 hover:bg-zinc-800 disabled:opacity-50 text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors tabular-nums"
              >
                <span>
                  {isSubmitting
                    ? 'Submitting Order...'
                    : orderType === 'physical-stamp'
                    ? `Submit Stamp Order · ₹${totalInr}`
                    : `Submit For Approval · ₹${totalInr}`}
                </span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
