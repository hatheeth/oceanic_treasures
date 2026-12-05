import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { optionalAuth, requireAuth, requireAdmin } from '../middleware/auth.js';
import * as auth from '../controllers/authController.js';
import * as products from '../controllers/productController.js';
import * as orders from '../controllers/orderController.js';
import { stats } from '../controllers/adminController.js';
import * as cart from "../controllers/cartController.js"

const router = Router();
const limiter = (max, windowMs, extra = {}) =>
  rateLimit({ windowMs, max, standardHeaders: true, legacyHeaders: false, message: { success: false, message: 'Too many requests, try again later' }, ...extra });
const authLimit = limiter(20, 15 * 60 * 1000, { skipSuccessfulRequests: true });
const checkoutLimit = limiter(20, 60 * 60 * 1000);

router.get('/health', (req, res) => res.json({ ok: true }));

// Auth
router.post('/auth/register', authLimit, auth.register);
router.post('/auth/login', authLimit, auth.login);
router.post('/auth/logout', auth.logout);
router.get('/auth/me', optionalAuth, auth.me);
router.patch('/auth/me', requireAuth, auth.updateMe);

// Products
router.get('/products', products.listProducts);
router.get('/products/:id', products.getProduct);
router.post('/products', requireAdmin, products.createProduct);
router.put('/products/:id', requireAdmin, products.updateProduct);
router.delete('/products/:id', requireAdmin, products.deleteProduct);

// Orders (order matters: /mine before /:id)
router.post('/checkout', checkoutLimit, optionalAuth, orders.checkout);
router.get('/orders', requireAdmin, orders.listOrders);
router.get('/orders/mine', requireAuth, orders.myOrders);
router.get('/orders/:id', optionalAuth, orders.getOrder);
router.patch('/orders/:id/status', requireAdmin, orders.updateStatus);

//Cart
router.get('/cart', requireAuth, cart.getCart);
router.post('/cart', requireAuth, cart.addToCart);
router.patch('/cart/:productId', requireAuth, cart.updateCartItem);
router.delete('/cart/:productId', requireAuth, cart.removeCartItem);
router.delete('/cart', requireAuth, cart.clearCart);

// Admin
router.get('/admin/stats', requireAdmin, stats);

export default router;
