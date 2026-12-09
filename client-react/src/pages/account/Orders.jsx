// src/pages/account/Orders.jsx
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { api } from "../../lib/api";
import CancelOrderButton from "../../components/orders/CancelOrderButton"; // CHANGED

// Helper to format ISO date → "25 November 2024"
const formatDate = (iso) => {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

// CHANGED: one place for the status messages, now including Cancelled
const STATUS_COPY = {
  Confirmed: ["A little care before it leaves.", "We're carefully packing your treasures."],
  Preparing: ["Packed with a little care.", "Your treasures are being wrapped."],
  "On its way": ["On its way to you.", "We'll update this page when it arrives."],
  "At your door": ["A little coast, delivered.", "Delivered safely. We hope they feel right at home."],
  Cancelled: ["This order was cancelled.", "Your items are back on the shelf."],
};

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/orders/mine")
      .then(setOrders)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  // CHANGED: swap the cancelled order into the list without reloading
  const handleCancelled = (updated) =>
    setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));

  if (loading) {
    return <div className="py-12 text-center text-sm text-gray-500">Loading your orders...</div>;
  }

  if (error) {
    return (
      <div className="py-12 text-center">
        <p className="text-sm text-red-600 mb-4">{error}</p>
        <p className="text-xs text-gray-500">Please make sure you're logged in.</p>
      </div>
    );
  }

  if (!orders.length) {
    return (
      <div className="py-12 text-center">
        <h2 className="text-2xl font-serif text-[#173F40] mb-2">No orders yet</h2>
        <p className="text-sm text-gray-500 mb-6">Your first treasure is waiting.</p>
        <Link to="/shop" className="bg-[#173F40] text-white px-6 py-3 text-sm font-medium inline-block hover:bg-teal-900">
          Start shopping →
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-serif text-[#173F40]">Order history</h2>
        <select className="border border-gray-300 rounded-sm px-4 py-2 text-sm bg-white text-gray-600 focus:outline-none">
          <option>All orders</option>
        </select>
      </div>

      {orders.map((order) => {
        const displayDate = formatDate(order.createdAt);
        const cancelled = order.status === "Cancelled";
        const [title, subtitle] = STATUS_COPY[order.status] || STATUS_COPY["At your door"];
        // CHANGED: this page exists (the old /account/orders/:id route doesn't)
        const orderLink = `/checkout/confirmation/${order.id}`;

        return (
          <div key={order.id} className="border border-gray-200 rounded-sm bg-white overflow-hidden">
            <div className="bg-[#E2EBE9]/50 px-6 py-3 flex items-center justify-between text-xs text-[#173F40] border-b border-gray-200">
              <div className="flex items-center gap-8">
                <span className="font-medium">ORDER {order.id}</span>
                <span className="text-gray-500">{displayDate}</span>
                <span className="text-gray-500">{order.items.length} Items</span>
                <span className={`font-medium ${cancelled ? "line-through text-gray-400" : ""}`}>${order.total.toFixed(2)}</span>
              </div>
              <div className="flex items-center gap-4">
                <span
                  className={`px-3 py-1 rounded-sm text-[10px] font-medium ${
                    cancelled ? "bg-gray-100 text-gray-500" : "bg-[#F4EFE6] text-[#9A7B4F]"
                  }`}
                >
                  {order.status}
                </span>
                <Link to={orderLink} className="flex items-center gap-1 hover:text-teal-700 underline underline-offset-4">
                  View order ↗
                </Link>
              </div>
            </div>

            <div className="p-6 flex flex-col md:flex-row gap-6 items-center">
              <div className={`flex gap-2 ${cancelled ? "opacity-50" : ""}`}>
                {order.items.slice(0, 2).map((item, i) => (
                  <div key={i} className="relative w-16 h-16 bg-[#F4EFE6] rounded-sm overflow-hidden">
                    <img src={item.image} alt={item.name} className="absolute inset-0 w-full h-full object-cover" />
                  </div>
                ))}
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-serif text-[#173F40]">{title}</h3>
                <p className="text-xs text-gray-500 mt-1">{subtitle}</p>

                {/* CHANGED: only shown while the order is still "Confirmed" */}
                <CancelOrderButton order={order} onCancelled={handleCancelled} />
              </div>
            </div>

            <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between bg-gray-50/50">
              <span className="text-xs text-gray-500">
                {cancelled ? "Cancelled" : `Estimated delivery · ${order.estimatedDelivery}`}
              </span>
              <Link
                to={orderLink}
                className="bg-[#173F40] text-white text-xs font-medium px-6 py-2 hover:bg-teal-900 transition-colors"
              >
                {cancelled ? "View order →" : "Track order →"}
              </Link>
            </div>
          </div>
        );
      })}
    </div>
  );
}