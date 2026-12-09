import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { env } from '../config/env.js';
import { round2 } from '../utils/http.js';

// PLACEHOLDER: there is no visitor tracking yet, so a real conversion rate can't be calculated.
// Replace with a real number once you add analytics.
const CONVERSION_RATE_PLACEHOLDER = 3.2;

export async function stats(req, res) {
  const tz = env.storeTimezone;
  const keyFmt = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' });
  const labelFmt = new Intl.DateTimeFormat('en-GB', { timeZone: tz, day: 'numeric', month: 'short' });
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(Date.now() - (6 - i) * 86400000);
    return { key: keyFmt.format(d), label: labelFmt.format(d) };
  });

  const [[sales], [inventory], byStatus, daily, best, recentOrders] = await Promise.all([
    Order.aggregate([{ $match: { status: { $ne: 'Cancelled' } } }, { $group: { _id: null, revenue: { $sum: '$total' }, orders: { $sum: 1 } } }]),
    Product.aggregate([
      {
        $group: {
          _id: null,
          products: { $sum: 1 },
          lowStock: { $sum: { $cond: [{ $lt: ['$stock', 10] }, 1, 0] } }, // same "< 10" rule as the admin list
          outOfStock: { $sum: { $cond: [{ $eq: ['$stock', 0] }, 1, 0] } },
        },
      },
    ]),
    Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Order.aggregate([
      { $match: { status: { $ne: 'Cancelled' }, createdAt: { $gte: new Date(Date.now() - 8 * 86400000) } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: tz } }, revenue: { $sum: '$total' } } },
    ]),
    Order.aggregate([
      { $match: { status: { $ne: 'Cancelled' } } },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.id',
          name: { $first: '$items.name' },
          units: { $sum: '$items.quantity' },
          revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
        },
      },
      { $sort: { units: -1 } },
      { $limit: 5 },
    ]),
    Order.find().sort({ createdAt: -1 }).limit(5),
  ]);

  const totalRevenue = round2(sales?.revenue || 0);
  const totalOrders = sales?.orders || 0;
  const byDay = new Map(daily.map((d) => [d._id, d.revenue]));

  res.json({
    totalRevenue,
    totalOrders,
    averageOrderValue: totalOrders ? round2(totalRevenue / totalOrders) : 0,
    conversionRate: CONVERSION_RATE_PLACEHOLDER,
    // Last 7 days. `value` is revenue in dollars; `active` marks today's bar.
    chartData: days.map((d, i) => ({ day: d.label, value: round2(byDay.get(d.key) || 0), active: i === days.length - 1 })),
    bestsellers: best.map((b) => ({ name: b.name, units: b.units, revenue: round2(b.revenue) })),
    recentOrders,
    // Extras
    totalProducts: inventory?.products || 0,
    lowStockCount: inventory?.lowStock || 0,
    outOfStockCount: inventory?.outOfStock || 0,
    ordersByStatus: Object.fromEntries(byStatus.map((s) => [s._id, s.count])),
  });
}
