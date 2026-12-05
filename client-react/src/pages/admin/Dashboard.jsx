// src/pages/admin/Dashboard.jsx
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { api } from "../../lib/api";

const formatDate = (iso) => {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  });
};

// Group orders by day for the last 7 days
const buildChartData = (orders) => {
  const today = new Date();
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - (6 - i));
    return {
      date: d,
      label: d.toLocaleDateString("en-GB", { day: "numeric", month: "short" }),
      raw: 0,
    };
  });

  orders.forEach((order) => {
    const orderDate = new Date(order.createdAt);
    const match = days.find((d) => d.date.toDateString() === orderDate.toDateString());
    if (match) match.raw += order.subtotal ?? order.total ?? 0; // merchandise revenue, no shipping or tax
  });

  const max = Math.max(...days.map((d) => d.raw), 1);
  return days.map((d) => ({
    day: d.label,
    raw: d.raw,
    value: Math.round((d.raw / max) * 100), // bar height as a percentage of the best day
    active: d.date.toDateString() === today.toDateString(),
  }));
};

// Aggregate bestsellers from order items
const buildBestsellers = (orders) => {
  const map = new Map();
  orders.forEach((order) => {
    order.items.forEach((item) => {
      const existing = map.get(item.id) || { name: item.name, units: 0, revenue: 0 };
      existing.units += item.quantity;
      existing.revenue += item.price * item.quantity;
      map.set(item.id, existing);
    });
  });
  return Array.from(map.values())
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 4);
};

export default function Dashboard() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/orders")
      .then(setOrders)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="max-w-6xl mx-auto py-12 text-center text-sm text-gray-500">Loading your store...</div>;
  }

  if (error) {
    return <div className="max-w-6xl mx-auto py-12 text-center text-sm text-red-600">{error}</div>;
  }

  // Compute stats
  const totalRevenue = orders.reduce((sum, o) => sum + (o.subtotal ?? 0), 0);
  const totalOrders = orders.length;
  const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

  const chartData = buildChartData(orders);
  const chartTotal = chartData.reduce((sum, d) => sum + d.raw, 0);
  const bestsellers = buildBestsellers(orders);
  const maxBestsellerRevenue = bestsellers[0]?.revenue || 1;

  const recentOrders = [...orders]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  return (
    <div className="max-w-6xl mx-auto flex flex-col gap-8">

      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-serif text-[#173F40] mb-1">A little perspective on your store.</h1>
          <p className="text-sm text-gray-500">See how your treasures are finding their way into the world.</p>
        </div>
        <button className="border border-gray-300 bg-white px-4 py-2 text-xs text-gray-600 rounded-sm hover:bg-gray-50 flex items-center gap-2">
          Last 7 days
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-3 h-3"><path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" /></svg>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-[#E2EBE9] p-6 rounded-sm">
          <p className="text-xs text-gray-600 mb-2">Total revenue</p>
          <p className="text-2xl font-serif text-[#173F40] mb-3">${totalRevenue.toFixed(2)}</p>
          <p className="text-[10px] text-gray-500 flex items-center gap-1">All time</p>
        </div>
        <div className="bg-white border border-gray-200 p-6 rounded-sm">
          <p className="text-xs text-gray-600 mb-2">Orders</p>
          <p className="text-2xl font-serif text-[#173F40] mb-3">{totalOrders}</p>
          <p className="text-[10px] text-gray-500 flex items-center gap-1">All time</p>
        </div>
        <div className="bg-white border border-gray-200 p-6 rounded-sm">
          <p className="text-xs text-gray-600 mb-2">Average order value</p>
          <p className="text-2xl font-serif text-[#173F40] mb-3">${averageOrderValue.toFixed(2)}</p>
          <p className="text-[10px] text-gray-500 flex items-center gap-1">All time</p>
        </div>
        <div className="bg-white border border-gray-200 p-6 rounded-sm">
          <p className="text-xs text-gray-600 mb-2">Conversion rate</p>
          <p className="text-2xl font-serif text-[#173F40] mb-3">3.2%</p>
          <p className="text-[10px] text-gray-500 flex items-center gap-1">Sample data</p>
        </div>
      </div>

      {/* Chart + Bestsellers */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Chart */}
        <div className="lg:col-span-2 bg-white border border-gray-200 p-6 rounded-sm flex flex-col">
          <div className="flex justify-between items-start mb-8">
            <div>
              <h2 className="text-lg font-serif text-[#173F40]">Revenue over time</h2>
              <p className="text-xs text-gray-500">Last 7 days</p>
            </div>
            <p className="text-xl font-serif text-[#173F40]">${chartTotal.toFixed(2)}</p>
          </div>
          <div className="flex items-start justify-between gap-2 sm:gap-4 mt-4">
            {chartData.map((item) => (
              <div key={item.day} className="group flex flex-col items-center flex-1">
                {/* Fixed-height bar area, so the percentage heights work */}
                <div className="relative h-40 w-full flex items-end justify-center">
                  <span
                    className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-medium text-[#173F40] opacity-0 group-hover:opacity-100 transition-opacity"
                    style={{ bottom: `calc(${Math.max(item.value, 3)}% + 4px)` }}
                  >
                    ${item.raw.toFixed(0)}
                  </span>
                  <div
                    className={`w-full max-w-[40px] rounded-t-sm transition-opacity group-hover:opacity-80 ${item.active ? "bg-[#173F40]" : "bg-[#B0C7C2]"
                      }`}
                    style={{ height: `${Math.max(item.value, 3)}%` }}
                  />
                </div>
                <span className="mt-2 text-[9px] sm:text-[10px] text-gray-400 text-center">{item.day}</span>
              </div>
            ))}
          </div>
          {chartTotal === 0 && (
            <p className="mt-4 text-center text-xs text-gray-400">No sales in the last 7 days yet.</p>
          )}
        </div>

        {/* Bestsellers */}
        <div className="lg:col-span-1 bg-white border border-gray-200 p-6 rounded-sm">
          <h2 className="text-lg font-serif text-[#173F40] mb-1">Little bestsellers</h2>
          <p className="text-xs text-gray-500 mb-6">By revenue · All time</p>
          <div className="flex flex-col gap-5">
            {bestsellers.length === 0 && (
              <p className="text-xs text-gray-400">No sales yet.</p>
            )}
            {bestsellers.map((item, i) => (
              <div key={i}>
                <div className="flex justify-between text-sm text-[#173F40] mb-1">
                  <span>{item.name}</span>
                  <span className="font-medium">${item.revenue.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center text-[10px] text-gray-400 mb-2">
                  <span>{item.units} sold</span>
                </div>
                <div className="w-full bg-gray-100 h-1 rounded-full overflow-hidden">
                  <div className="bg-[#173F40] h-full rounded-full" style={{ width: `${(item.revenue / maxBestsellerRevenue) * 100}%` }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="bg-white border border-gray-200 rounded-sm">
        <div className="flex justify-between items-center p-6 border-b border-gray-100">
          <h2 className="text-lg font-serif text-[#173F40]">Recent orders</h2>
          <Link to="/admin/orders" className="text-xs text-[#173F40] underline underline-offset-4 hover:text-teal-700 flex items-center gap-1">
            View all orders <span aria-hidden="true">↗</span>
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F4EFE6]/50 text-[10px] text-gray-500 uppercase tracking-widest">
              <tr>
                <th className="px-6 py-3 font-medium">Order</th>
                <th className="px-6 py-3 font-medium">Customer</th>
                <th className="px-6 py-3 font-medium">Date</th>
                <th className="px-6 py-3 font-medium">Payment</th>
                <th className="px-6 py-3 font-medium">Fulfillment</th>
                <th className="px-6 py-3 font-medium text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-gray-600">
              {recentOrders.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-xs text-gray-400">
                    No orders yet. They'll appear here as soon as customers check out.
                  </td>
                </tr>
              )}
              {recentOrders.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 font-medium text-[#173F40]">
                    <Link to={`/admin/orders/${order.id}`} className="hover:text-teal-700 underline underline-offset-4">
                      #{order.id}
                    </Link>
                  </td>
                  <td className="px-6 py-4">{order.customerName}</td>
                  <td className="px-6 py-4 text-xs">{formatDate(order.createdAt)}</td>
                  <td className="px-6 py-4 text-xs">Paid</td>
                  <td className="px-6 py-4 text-xs">
                    <span className="px-2 py-1 bg-[#E2EBE9] text-[#173F40] rounded-sm">{order.status}</span>
                  </td>
                  <td className="px-6 py-4 text-right text-[#173F40]">${order.total.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="p-4 border-t border-gray-100 text-[10px] text-gray-400">
          All amounts in USD. Revenue excludes shipping and tax.
        </div>
      </div>
    </div>
  );
}