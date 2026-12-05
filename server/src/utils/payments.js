import crypto from 'node:crypto';
import { env } from '../config/env.js';
import { HttpError } from './http.js';

// MOCK payment provider. Replace the body with Stripe (PaymentIntent) or PayHere.
// Never accept raw card numbers on this server.
export async function chargeCustomer({ amountCents, customerEmail }) {
  if (env.isProd && !env.allowMockPayments) throw new HttpError(503, 'Payments are not configured yet');
  return { id: `mock_${crypto.randomUUID()}`, last4: '4242', status: 'succeeded' };
}
