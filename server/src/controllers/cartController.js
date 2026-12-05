// backend/controllers/cart.js
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import { HttpError, str } from '../utils/http.js';

// Helper to hydrate items with live product data
async function hydrateCart(cart) {
  if (!cart || cart.items.length === 0) return { items: [], subtotal: 0, count: 0 };

  const productIds = cart.items.map(i => i.productId);
  const products = await Product.find({ id: { $in: productIds } });

  const items = cart.items
    .map((item) => {
      const p = products.find(prod => prod.id === item.productId);
      if (!p) return null; // Product was deleted
      return {
        id: p.id,
        slug: p.slug,
        name: p.name,
        price: p.price,
        category: p.category,
        finish: p.finish,
        images: p.images,
        stock: p.stock,
        quantity: Math.min(item.quantity, p.stock), // Cap to stock
      };
    })
    .filter(Boolean);

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const count = items.reduce((sum, i) => sum + i.quantity, 0);

  return { items, subtotal, count };
}

export async function getCart(req, res) {
  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) cart = await Cart.create({ user: req.user._id, items: [] });
  const hydrated = await hydrateCart(cart);
  res.json(hydrated);
}

export async function addToCart(req, res) {
  const productId = str(req.body?.productId, 40);
  const quantity = Number(req.body?.quantity) || 1;
  if (!productId) throw new HttpError(400, 'Product ID is required');

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) cart = new Cart({ user: req.user._id, items: [] });

  const existing = cart.items.find(i => i.productId === productId);
  if (existing) {
    existing.quantity = Math.min(existing.quantity + quantity, 20);
  } else {
    cart.items.push({ productId, quantity: Math.min(quantity, 20) });
  }

  await cart.save();
  res.json(await hydrateCart(cart));
}

export async function updateCartItem(req, res) {
  const productId = str(req.params.productId, 40);
  const quantity = Number(req.body?.quantity);
  if (!Number.isInteger(quantity) || quantity < 1) throw new HttpError(400, 'Quantity must be a positive integer');

  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) throw new HttpError(404, 'Cart not found');

  const item = cart.items.find(i => i.productId === productId);
  if (!item) throw new HttpError(404, 'Item not in cart');

  item.quantity = quantity;
  await cart.save();
  res.json(await hydrateCart(cart));
}

export async function removeCartItem(req, res) {
  const productId = str(req.params.productId, 40);
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) throw new HttpError(404, 'Cart not found');

  cart.items = cart.items.filter(i => i.productId !== productId);
  await cart.save();
  res.json(await hydrateCart(cart));
}

export async function clearCart(req, res) {
  await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] });
  res.json({ items: [], subtotal: 0, count: 0 });
}