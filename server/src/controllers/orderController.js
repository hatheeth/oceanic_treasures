import Order, { STATUSES } from '../models/Order.js';
import Product from '../models/Product.js';
import { nextSeq } from '../models/Counter.js';
import { HttpError, str, emailOk } from '../utils/http.js';
import { resolveShipping, estimateDelivery, listShippingMethods, toCents, toDollars, TAX_RATE } from '../utils/pricing.js';
import { chargeCustomer } from '../utils/payments.js';
import { sendOrderConfirmation, sendOrderCancelled } from '../utils/email.js';
import { ORDER_COOKIE, setOrderCookie, verifyToken } from '../utils/tokens.js';

// Atomic stock changes: only succeed while enough stock remains (prevents double-selling)
const reserve = (id, qty) =>
  Product.findOneAndUpdate(
    { id, stock: { $gte: qty } },
    [{ $set: { stock: { $subtract: ['$stock', qty] }, inStock: { $gt: [{ $subtract: ['$stock', qty] }, 0] } } }],
    { new: true }
  );
const release = (id, qty) =>
  Product.updateOne({ id }, [{ $set: { stock: { $add: ['$stock', qty] }, inStock: true } }]);

function readCustomer(c = {}) {
  const name = str(c.name, 120) || `${str(c.firstName, 60)} ${str(c.lastName, 60)}`.trim();
  const email = str(c.email, 254).toLowerCase();
  const street = [str(c.street || c.address, 200), str(c.apartment || c.apt, 60)].filter(Boolean).join(', ');
  const city = str(c.city, 80);
  const state = str(c.state, 80);
  const zip = str(c.zip || c.zipCode || c.postalCode, 20);
  const country = str(c.country, 80);
  if (!name || !street || !city || !zip || !country) throw new HttpError(400, 'Please complete your shipping details');
  if (!emailOk(email)) throw new HttpError(400, 'Please enter a valid email address');
  return { name, email, street, cityStateZip: `${city}, ${[state, zip].filter(Boolean).join(' ')}`, country };
}

export async function checkout(req, res) {
  const { cart, customer, shippingMethod } = req.body || {};
  if (!Array.isArray(cart) || !cart.length || cart.length > 50) throw new HttpError(400, 'Your cart is empty');

  // The client only tells us WHICH items and HOW MANY. Prices always come from the database.
  const qtyById = new Map();
  for (const line of cart) {
    const id = str(line?.id, 40);
    const qty = Number(line?.quantity);
    if (!id || !Number.isInteger(qty) || qty < 1 || qty > 20) throw new HttpError(400, 'Invalid cart item');
    qtyById.set(id, (qtyById.get(id) || 0) + qty);
  }
  const products = await Product.find({ id: { $in: [...qtyById.keys()] } });
  if (products.length !== qtyById.size) throw new HttpError(409, 'One or more items are no longer available');

  const ship = resolveShipping(shippingMethod);
  if (!ship) throw new HttpError(400, 'Unknown shipping method');
  const buyer = readCustomer(customer);

  const reserved = [];
  try {
    for (const p of products) {
      const qty = qtyById.get(p.id);
      if (!(await reserve(p.id, qty))) throw new HttpError(409, `Sorry, "${p.name}" doesn't have enough stock left`);
      reserved.push([p.id, qty]);
    }

    const subtotalC = products.reduce((sum, p) => sum + toCents(p.price) * qtyById.get(p.id), 0);
    const taxC = Math.round(subtotalC * TAX_RATE);
    const totalC = subtotalC + ship.cents + taxC;

    const payment = await chargeCustomer({ amountCents: totalC, customerEmail: buyer.email });
    // NOTE for real payments: if Order.create fails after a successful charge, refund here.

    const order = await Order.create({
      id: `WOT-${1000 + (await nextSeq('order'))}`,
      user: req.user?._id || null,
      customerName: buyer.name,
      customerEmail: buyer.email,
      items: products.map((p) => ({
        id: p.id, name: p.name, category: p.category, finish: p.finish,
        price: p.price, quantity: qtyById.get(p.id), image: p.images[0] || '',
      })),
      subtotal: toDollars(subtotalC),
      shipping: toDollars(ship.cents),
      tax: toDollars(taxC),
      total: toDollars(totalC),
      shippingAddress: { name: buyer.name, street: buyer.street, cityStateZip: buyer.cityStateZip, country: buyer.country },
      shippingMethod: ship.label,
      estimatedDelivery: estimateDelivery(ship),
      paymentLast4: payment.last4,
      paymentId: payment.id,
    });

    setOrderCookie(res, order.id);
    sendOrderConfirmation(order); // not awaited: a slow or failed email never delays or breaks the order
    res.status(201).json({ success: true, orderId: order.id });
  } catch (err) {
    await Promise.all(reserved.map(([id, qty]) => release(id, qty)));
    throw err;
  }
}

// Single source of truth for the checkout page: shipping prices, estimates and the tax rate
export function shippingOptions(req, res) {
  res.json({ taxRate: TAX_RATE, methods: listShippingMethods() });
}

export async function listOrders(req, res) {
  const filter = STATUSES.includes(req.query.status) ? { status: req.query.status } : {};
  res.json(await Order.find(filter).sort({ createdAt: -1 }).limit(500));
}

export async function myOrders(req, res) {
  res.json(await Order.find({ user: req.user._id }).sort({ createdAt: -1 }));
}

const ownsOrder = (req, order) => !!req.user && !!order.user && order.user.equals(req.user._id);
const justPlaced = (req, order) => verifyToken(req.cookies?.[ORDER_COOKIE])?.oid === order.id;

// "WOT-1042", "#1042" and "1042" all work
const normalizeOrderId = (input) => {
  const digits = /(\d{3,8})/.exec(str(input, 30))?.[1];
  return digits ? `WOT-${digits}` : '';
};

// What a guest may see after proving the order number + email: no street address, no payment details
function publicOrder(order) {
  const o = order.toJSON();
  return {
    id: o.id, date: o.date, createdAt: o.createdAt, status: o.status, canCancel: o.canCancel,
    items: o.items, subtotal: o.subtotal, shipping: o.shipping, tax: o.tax, total: o.total,
    shippingMethod: o.shippingMethod, estimatedDelivery: o.estimatedDelivery,
    shippingAddress: { cityStateZip: o.shippingAddress?.cityStateZip, country: o.shippingAddress?.country },
  };
}

export async function getOrder(req, res) {
  const order = await Order.findOne({ id: str(req.params.id, 20) });
  const allowed = order && (req.user?.role === 'admin' || ownsOrder(req, order) || justPlaced(req, order));
  // 404 (not 403) so order numbers can't be probed
  if (!allowed) throw new HttpError(404, 'Order not found');
  res.json(order);
}

// Guest lookup: order number + the email used at checkout. Every failure gets the same answer.
export async function lookupOrder(req, res) {
  const order = await Order.findOne({ id: normalizeOrderId(req.body?.orderId) });
  const email = str(req.body?.email, 254).toLowerCase();
  if (!order || !email || order.customerEmail !== email) {
    throw new HttpError(404, "We couldn't find an order matching those details");
  }
  res.json(publicOrder(order));
}

// Flip the status first (atomic, so a double click can't restock twice), then put the stock back
async function cancelAndRestock(orderId, allowedFrom) {
  const order = await Order.findOneAndUpdate(
    { id: orderId, status: { $in: allowedFrom } },
    { status: 'Cancelled', cancelledAt: new Date() },
    { new: true }
  );
  if (!order) return null;
  await Promise.all(order.items.map((i) => release(i.id, i.quantity)));
  sendOrderCancelled(order);
  return order;
}

export async function cancelOrder(req, res) {
  const order = await Order.findOne({ id: normalizeOrderId(req.params.id) });
  const email = str(req.body?.email, 254).toLowerCase();
  const full = order && (req.user?.role === 'admin' || ownsOrder(req, order) || justPlaced(req, order));
  const byEmail = order && !!email && order.customerEmail === email;
  if (!full && !byEmail) throw new HttpError(404, 'Order not found');
  if (order.status === 'Cancelled') throw new HttpError(409, 'This order has already been cancelled');

  const cancelled = await cancelAndRestock(order.id, ['Confirmed']);
  if (!cancelled) {
    throw new HttpError(409, "This order is already being prepared, so it can't be cancelled online. Please contact us.");
  }
  res.json(full ? cancelled : publicOrder(cancelled));
}

export async function updateStatus(req, res) {
  const status = req.body?.status;
  if (!STATUSES.includes(status)) throw new HttpError(400, `Status must be one of: ${STATUSES.join(', ')}`);
  const order = await Order.findOne({ id: req.params.id });
  if (!order) throw new HttpError(404, 'Order not found');
  if (order.status === 'Cancelled') throw new HttpError(409, "Cancelled orders can't be changed");

  if (status === 'Cancelled') {
    // Admin may cancel until the parcel is on its way; the stock goes back on the shelf
    const cancelled = await cancelAndRestock(order.id, ['Confirmed', 'Preparing']);
    if (!cancelled) throw new HttpError(409, "Orders that are on their way can't be cancelled here");
    return res.json(cancelled);
  }
  order.status = status;
  res.json(await order.save());
}