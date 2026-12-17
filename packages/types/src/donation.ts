import type { ISODateTime } from './content';

/**
 * Donation & payment models.
 *
 * NOT IMPLEMENTED IN VERSION 1 – these types only reserve the shape so that
 * Razorpay (or another Indian gateway) and 80G receipts can be added later
 * without restructuring. Real order creation and signature verification must
 * happen server-side (e.g. a Supabase Edge Function), never in the browser.
 */

export type PaymentGatewayId = 'razorpay' | 'offline';

export type PaymentStatus = 'created' | 'pending' | 'paid' | 'failed' | 'refunded';

/** Amounts are stored in the smallest currency unit (paise) to avoid float errors. */
export interface Money {
  amountMinor: number;
  currency: 'INR';
}

export interface DonationPurpose {
  id: string;
  /** Labels to be supplied by the Ashram. */
  label: string;
  active: boolean;
}

export interface Donor {
  fullName: string;
  email?: string;
  phone?: string;
  address?: string;
  /** Required by Indian tax rules for 80G receipts. Store encrypted / restricted. */
  pan?: string;
}

export interface Donation {
  id: string;
  createdAt: ISODateTime;
  donor: Donor;
  purposeId?: string;
  amount: Money;
  gateway: PaymentGatewayId;
  /** Gateway-side identifiers, e.g. Razorpay order_id / payment_id. */
  gatewayOrderId?: string;
  gatewayPaymentId?: string;
  status: PaymentStatus;
  wants80GReceipt: boolean;
  receiptId?: string;
}

/** Tax-exemption receipt under Section 80G of the Income-tax Act. */
export interface Receipt80G {
  id: string;
  donationId: string;
  /** Sequential number per financial year, format to be confirmed by the Ashram's accountant. */
  receiptNumber: string;
  financialYear: string;
  issuedAt: ISODateTime;
  pdfUrl?: string;
}
