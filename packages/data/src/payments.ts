import type { Donation, Money, PaymentGatewayId } from '@ashram/types';

/**
 * Payment gateway contract (Razorpay first, others possible).
 *
 * NOT IMPLEMENTED IN VERSION 1.
 *
 * Planned flow for Razorpay:
 *   1. Browser calls `createOrder` → server function creates a Razorpay order
 *      using the secret key (the secret key NEVER reaches the browser).
 *   2. Browser opens Razorpay Checkout with the returned order id.
 *   3. Razorpay webhook / server function verifies the signature and marks
 *      the donation "paid"; an 80G receipt is generated if requested.
 */
export interface CreateOrderInput {
  amount: Money;
  purposeId?: string;
  donor: Donation['donor'];
  wants80GReceipt: boolean;
}

export interface CreatedOrder {
  donationId: string;
  gateway: PaymentGatewayId;
  gatewayOrderId: string;
  /** Public key id for the checkout widget (safe to expose). */
  publicKey: string;
}

export interface PaymentGateway {
  readonly id: PaymentGatewayId;
  createOrder(input: CreateOrderInput): Promise<CreatedOrder>;
}

/** Placeholder used in prototypes: online payments are switched off. */
export const paymentsDisabled: PaymentGateway = {
  id: 'offline',
  createOrder() {
    return Promise.reject(new Error('Online donations are not enabled in this prototype.'));
  },
};
