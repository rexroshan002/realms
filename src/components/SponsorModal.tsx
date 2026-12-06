import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, ExternalLink, Heart, Smartphone, X } from 'lucide-react';
import {
  SPONSOR_UPI_CONFIG,
  buildUpiPaymentUri,
  formatUpiId,
} from '../utils/upiSponsor';

interface SponsorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SponsorModal: React.FC<SponsorModalProps> = ({ isOpen, onClose }) => {
  const [selectedAmount, setSelectedAmount] = useState<number | null>(249);
  const [customAmount, setCustomAmount] = useState('');
  const [handle, setHandle] = useState<string>(SPONSOR_UPI_CONFIG.defaultHandle);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copiedTarget, setCopiedTarget] = useState<'number' | 'vpa' | null>(null);

  const effectiveAmount = useMemo(() => {
    if (customAmount.trim() !== '') {
      const parsed = Number(customAmount);
      return Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed) : null;
    }
    return selectedAmount;
  }, [customAmount, selectedAmount]);

  const upiId = useMemo(() => formatUpiId(handle), [handle]);

  const upiUri = useMemo(
    () =>
      buildUpiPaymentUri({
        handle,
        amountInr: effectiveAmount,
      }),
    [handle, effectiveAmount],
  );

  // Generate real scannable NPCI UPI QR code locally in the browser
  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    QRCode.toDataURL(upiUri, {
      width: 240,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#0b1220',
        light: '#ffffff',
      },
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl('');
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, upiUri]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const handleCopy = async (text: string, target: 'number' | 'vpa') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedTarget(target);
      window.setTimeout(() => {
        setCopiedTarget((curr) => (curr === target ? null : curr));
      }, 2000);
    } catch {
      // Fallback gracefully if clipboard API is restricted
    }
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="sponsor-modal-title"
      data-testid="sponsor-upi-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 bg-[#f8fafc] px-4 py-3.5 sm:px-6 sm:py-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#d45d07]">
              <Heart className="h-3.5 w-3.5 fill-current" />
              <span>Support Independent Open Labs</span>
            </p>
            <h2
              id="sponsor-modal-title"
              className="mt-0.5 font-display text-lg font-extrabold tracking-[-0.02em] text-[#0b1220] sm:mt-1 sm:text-xl"
            >
              Sponsor REALMS via UPI
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sponsor UPI dialog"
            data-testid="close-sponsor-modal"
            className="cf-tap inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:border-slate-300 hover:text-[#0b1220]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
          <p className="text-xs leading-[1.55] text-slate-600 sm:text-sm sm:leading-[1.6]">
            REALMS is completely free and runs 100% locally in your browser with no paywalls or
            ads. Support ongoing physics modules and simulations directly through any Indian UPI
            app (Google Pay, PhonePe, Paytm, BHIM, or CRED).
          </p>

          {/* Direct UPI Number Card */}
          <div className="mt-3.5 rounded-xl border border-slate-200 bg-[#f8fafc] px-3.5 py-3 sm:mt-4 sm:p-4">
            <div className="flex items-center justify-between gap-2.5">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-slate-500 sm:text-xs">UPI Mobile Number</p>
                <p
                  data-testid="sponsor-upi-number"
                  className="mt-0.5 font-mono text-xl font-bold tracking-tight text-[#0b1220] tabular-nums sm:text-2xl"
                >
                  {SPONSOR_UPI_CONFIG.mobileNumber}
                </p>
              </div>
              <button
                type="button"
                data-testid="copy-upi-number-btn"
                onClick={() => handleCopy(SPONSOR_UPI_CONFIG.mobileNumber, 'number')}
                className="cf-btn-secondary cf-tap inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold whitespace-nowrap sm:h-10 sm:px-3.5"
              >
                {copiedTarget === 'number' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-slate-500" />
                    <span>Copy Number</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Amount Presets + Custom INR */}
          <div className="mt-4 sm:mt-5">
            <div className="flex items-center justify-between">
              <label htmlFor="sponsor-custom-amount" className="text-xs font-semibold text-slate-700">
                Choose Support Amount (INR)
              </label>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                {effectiveAmount ? `₹${effectiveAmount}` : 'Open amount'}
              </span>
            </div>

            <div className="mt-2 grid grid-cols-5 gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedAmount(null);
                  setCustomAmount('');
                }}
                className={`cf-tap h-9 rounded-lg border text-xs font-semibold transition-colors sm:h-10 ${
                  effectiveAmount === null
                    ? 'border-[#f38020] bg-orange-50 text-[#0b1220]'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                }`}
              >
                Any
              </button>
              {SPONSOR_UPI_CONFIG.presetAmounts.map((amt) => {
                const active = customAmount === '' && selectedAmount === amt;
                return (
                  <button
                    key={amt}
                    type="button"
                    data-testid={`sponsor-amount-${amt}`}
                    onClick={() => {
                      setSelectedAmount(amt);
                      setCustomAmount('');
                    }}
                    className={`cf-tap h-9 rounded-lg border font-mono text-xs font-semibold tabular-nums transition-colors sm:h-10 ${
                      active
                        ? 'border-[#f38020] bg-orange-50 text-[#0b1220]'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    ₹{amt}
                  </button>
                );
              })}
            </div>

            <div className="mt-2 flex items-center gap-2 sm:mt-2.5">
              <div className="relative flex-1">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-sm text-slate-400">
                  ₹
                </span>
                <input
                  id="sponsor-custom-amount"
                  type="number"
                  min={1}
                  max={100000}
                  inputMode="numeric"
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                  placeholder="Custom INR"
                  className="h-10 w-full rounded-lg border border-slate-300 bg-white pl-7 pr-3 font-mono text-sm text-[#0b1220] placeholder:font-sans placeholder:text-slate-400 focus:border-[#0051c3]"
                />
              </div>

              <select
                aria-label="UPI handle suffix"
                value={handle}
                onChange={(e) => setHandle(e.target.value)}
                className="h-10 rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-700 focus:border-[#0051c3] sm:px-3"
              >
                {SPONSOR_UPI_CONFIG.handleOptions.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Scannable UPI QR Code + App Intent */}
          <div className="mt-4 flex flex-col items-center gap-3.5 rounded-xl border border-slate-200 bg-[#f8fafc] p-4 sm:mt-5 sm:flex-row sm:items-center sm:gap-4 sm:p-5">
            <div className="flex h-36 w-36 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white p-2 shadow-xs sm:h-44 sm:w-44">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt={`UPI QR code to sponsor ${upiId}`}
                  data-testid="sponsor-upi-qr"
                  className="h-full w-full object-contain"
                />
              ) : (
                <span className="text-xs text-slate-400">Generating QR...</span>
              )}
            </div>

            <div className="flex flex-1 flex-col text-center sm:text-left">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Scan or Tap to Pay
              </p>
              <p className="mt-1 font-mono text-sm font-semibold text-[#0b1220] break-all">
                {upiId}
              </p>
              <p className="mt-1.5 text-xs leading-[1.55] text-slate-600">
                Scan this QR code with any UPI app, or pay mobile number{' '}
                <strong className="font-mono text-[#0b1220]">
                  {SPONSOR_UPI_CONFIG.mobileNumber}
                </strong>{' '}
                directly in PhonePe, Google Pay, or Paytm.
              </p>

              <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                <a
                  href={upiUri}
                  data-testid="sponsor-upi-pay-link"
                  className="cf-btn-primary cf-tap inline-flex h-10 items-center gap-1.5 rounded-lg px-4 text-xs font-semibold whitespace-nowrap"
                >
                  <Smartphone className="h-3.5 w-3.5" />
                  <span>Open UPI App</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy(upiId, 'vpa')}
                  className="cf-btn-secondary cf-tap inline-flex h-10 items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold whitespace-nowrap"
                >
                  {copiedTarget === 'vpa' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      <span>Copied UPI ID</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-slate-500" />
                      <span>Copy UPI ID</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
