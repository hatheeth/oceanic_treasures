import Order, { STATUSES } from '../models/Order.js';
import Product from '../models/Product.js';
import { nextSeq } from '../models/Counter.js';
import { HttpError, str, emailOk } from '../utils/http.js';
import { resolveShipping, estimateDelivery, toCents, toDollars, TAX_RATE } from '../utils/pricing.js';
import { chargeCustomer } from '../utils/payments.js';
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
    res.status(201).json({ success: true, orderId: order.id });
  } catch (err) {
    await Promise.all(reserved.map(([id, qty]) => release(id, qty)));
    throw err;
  }
}

export async function listOrders(req, res) {
  const filter = STATUSES.includes(req.query.status) ? { status: req.query.status } : {};
  res.json(await Order.find(filter).sort({ createdAt: -1 }).limit(500));
}

export async function myOrders(req, res) {
  res.json(await Order.find({ user: req.user._id }).sort({ createdAt: -1 }));
}

export async function getOrder(req, res) {
  const order = await Order.findOne({ id: str(req.params.id, 20) });
  const isAdmin = req.user?.role === 'admin';
  const isOwner = !!req.user && !!order?.user && order.user.equals(req.user._id);
  const justPlaced = verifyToken(req.cookies?.[ORDER_COOKIE])?.oid === order?.id;
  // 404 (not 403) so order numbers can't be probed
  if (!order || !(isAdmin || isOwner || justPlaced)) throw new HttpError(404, 'Order not found');
  res.json(order);
}

export async function updateStatus(req, res) {
  const status = req.body?.status;
  if (!STATUSES.includes(status)) throw new HttpError(400, `Status must be one of: ${STATUSES.join(', ')}`);
  const order = await Order.findOneAndUpdate({ id: req.params.id }, { status }, { new: true });
  if (!order) throw new HttpError(404, 'Order not found');
  res.json(order);
}
