export const SPONSOR_UPI_CONFIG = {
  mobileNumber: '7676644158',
  defaultHandle: 'upi',
  payeeName: 'REALMS Creator',
  currency: 'INR',
  defaultNote: 'Support REALMS Interactive Lab',
  presetAmounts: [99, 249, 499, 999] as readonly number[],
  handleOptions: [
    { id: 'upi', label: '@upi (Universal)' },
    { id: 'ybl', label: '@ybl (PhonePe)' },
    { id: 'okaxis', label: '@okaxis (GPay)' },
    { id: 'paytm', label: '@paytm (Paytm)' },
  ] as readonly { id: string; label: string }[],
} as const;

export interface BuildUpiUriOptions {
  handle?: string;
  amountInr?: number | null;
  note?: string;
  payeeName?: string;
}

export function formatUpiId(handle: string = SPONSOR_UPI_CONFIG.defaultHandle): string {
  const cleanHandle = handle.trim().replace(/^@+/, '').toLowerCase() || SPONSOR_UPI_CONFIG.defaultHandle;
  return `${SPONSOR_UPI_CONFIG.mobileNumber}@${cleanHandle}`;
}

export function sanitizeSponsorAmount(raw: number | null | undefined): number | null {
  if (raw == null || !Number.isFinite(raw) || raw <= 0) return null;
  const clamped = Math.min(100000, Math.max(1, Math.round(raw)));
  return clamped;
}

export function buildUpiPaymentUri(options: BuildUpiUriOptions = {}): string {
  const pa = formatUpiId(options.handle);
  const pn = (options.payeeName || SPONSOR_UPI_CONFIG.payeeName).trim();
  const tn = (options.note || SPONSOR_UPI_CONFIG.defaultNote).trim().slice(0, 60);
  const amount = sanitizeSponsorAmount(options.amountInr);

  const params = new URLSearchParams();
  params.set('pa', pa);
  params.set('pn', pn);
  params.set('cu', SPONSOR_UPI_CONFIG.currency);
  if (amount !== null) {
    params.set('am', String(amount));
  }
  if (tn) {
    params.set('tn', tn);
  }
  return `upi://pay?${params.toString()}`;
}

export function hasSponsorUrlTrigger(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  const val = params.get('sponsor');
  return val === 'upi' || val === '1' || val === 'true';
}
