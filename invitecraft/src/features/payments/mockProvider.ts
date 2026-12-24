import {
  PaymentUnavailableError, type OrderRequest, type PaymentOrder, type PaymentProvider, type PaymentStatus,
  type PaymentVerification, type WebhookEvent,
} from './types';

/**
 * DEVELOPMENT MOCK. It moves no money and never reports a successful payment:
 * orders stay "created" and are never verified. Use it to build checkout screens.
 */
export class MockPaymentProvider implements PaymentProvider {
  readonly name = 'mock';
  readonly isLive = false;
  private orders = new Map<string, PaymentOrder>();

  async createOrder(request: OrderRequest): Promise<PaymentOrder> {
    const order: PaymentOrder = {
      orderId: `mock_${request.planId}_${this.orders.size + 1}`,
      sessionToken: 'mock-session-not-a-real-token',
      amount: 0,
      currency: 'INR',
      status: 'created',
    };
    this.orders.set(order.orderId, order);
    return order;
  }

  async getPaymentStatus(orderId: string): Promise<PaymentStatus> {
    const order = this.orders.get(orderId);
    if (!order) throw new PaymentUnavailableError('Unknown mock order.');
    return order.status;
  }

  async verifyPayment(orderId: string): Promise<PaymentVerification> {
    return { orderId, status: await this.getPaymentStatus(orderId), verified: false };
  }

  async processWebhook(_event: WebhookEvent): Promise<PaymentVerification> {
    throw new PaymentUnavailableError('Webhooks must be handled by the backend.');
  }
}
