/* Contracts for a future payment backend. No secret ever belongs in this app. */

export interface OrderRequest {
  planId: string;
  /** Set for a single-template purchase. */
  templateId?: string;
}

export type PaymentStatus = 'created' | 'pending' | 'paid' | 'failed' | 'expired';

export interface PaymentOrder {
  orderId: string;
  /** Short-lived token for the checkout widget, issued by the backend. */
  sessionToken: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
}

export interface PaymentVerification {
  orderId: string;
  status: PaymentStatus;
  /** True only when the backend itself confirmed the payment. */
  verified: boolean;
}

export interface WebhookEvent {
  rawBody: string;
  headers: Record<string, string>;
}

export interface PaymentProvider {
  readonly name: string;
  /** False until a secure backend exists. The UI must not offer checkout then. */
  readonly isLive: boolean;
  createOrder(request: OrderRequest): Promise<PaymentOrder>;
  verifyPayment(orderId: string): Promise<PaymentVerification>;
  getPaymentStatus(orderId: string): Promise<PaymentStatus>;
  /** Backend only: a browser cannot receive or authenticate webhooks. */
  processWebhook(event: WebhookEvent): Promise<PaymentVerification>;
}

export class PaymentUnavailableError extends Error {
  constructor(message = 'Payments are not available yet.') {
    super(message);
    this.name = 'PaymentUnavailableError';
  }
}
