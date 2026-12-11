// Adjust these to match your real shop policy
export const TAX_RATE = 0.08;
export const SHIPPING_METHODS = {
  standard: { label: 'Standard delivery', cents: 600, minDays: 3, maxDays: 5 },
  express: { label: 'Express delivery', cents: 1400, minDays: 1, maxDays: 2 },
};

export const toCents = (dollars) => Math.round(dollars * 100);
export const toDollars = (cents) => cents / 100;

export function resolveShipping(input) {
  const key = String(input || 'standard').toLowerCase();
  if (SHIPPING_METHODS[key]) return SHIPPING_METHODS[key];
  return Object.values(SHIPPING_METHODS).find((m) => m.label.toLowerCase() === key) || null;
}

export function estimateDelivery(method, from = new Date()) {
  const add = (d) => new Date(from.getTime() + d * 86400000);
  const f = (d, o) => d.toLocaleDateString('en-GB', o);
  return `${f(add(method.minDays), { day: 'numeric', month: 'short' })} - ${f(add(method.maxDays), {
    day: 'numeric', month: 'short', year: 'numeric',
  })}`;
}

// What the checkout page needs: one entry per method, with prices in dollars and a delivery estimate
export function listShippingMethods(from = new Date()) {
  return Object.entries(SHIPPING_METHODS).map(([id, m]) => ({
    id,
    label: m.label,
    price: toDollars(m.cents),
    minDays: m.minDays,
    maxDays: m.maxDays,
    estimate: estimateDelivery(m, from),
  }));
}