// src/pages/account/Orders.jsx
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { api } from "../../lib/api";
import CancelOrderButton from "../../components/orders/CancelOrderButton";

// Helper to format ISO date → "25 November 2024"
const formatDate = (iso) => {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const STATUS_COPY = {
  Confirmed: ["A little care before it leaves.", "We're carefully packing your treasures."],
  Preparing: ["Packed with a little care.", "Your treasures are being wrapped."],
  "On its way": ["On its way to you.", "We'll update this page when it arrives."],
  "At your door": ["A little coast, delivered.", "Delivered safely. We hope they feel right at home."],
  Cancelled: ["This order was cancelled.", "Your items are back on the shelf."],
};

// CHANGED: badge colours follow the order's progress
const STATUS_STYLE = {
  Confirmed: "bg-[#F4EFE6] text-[#9A7B4F]",
  Preparing: "bg-[#F4EFE6] text-[#9A7B4F]",
  "On its way": "bg-[#E2EBE9] text-[#173F40]",
  "At your door": "bg-[#173F40] text-white",
  Cancelled: "bg-gray-100 text-gray-500",
};

// CHANGED: the filters, each defined by which statuses it covers
const FILTERS = [
  { key: "all", label: "All orders", match: () => true },
  { key: "active", label: "In progress", match: (o) => ["Confirmed", "Preparing", "On its way"].includes(o.status) },
  { key: "delivered", label: "Delivered", match: (o) => o.status === "At your door" },
  { key: "cancelled", label: "Cancelled", match: (o) => o.status === "Cancelled" },
];

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all"); // CHANGED

  useEffect(() => {
    api("/orders/mine")
      .then(setOrders)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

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

  // CHANGED: counts per filter, only show chips that have orders, and fall back to "all"
  // if the selected group becomes empty (for example after cancelling the last open order)
  const counts = Object.fromEntries(FILTERS.map((f) => [f.key, orders.filter(f.match).length]));
  const chips = FILTERS.filter((f) => f.key === "all" || counts[f.key] > 0);
  const current = filter === "all" || counts[filter] > 0 ? filter : "all";
  const visible = orders.filter(FILTERS.find((f) => f.key === current).match);

  const chipClass = (active) =>
    `px-5 py-2 rounded-full text-xs font-medium border transition-colors ${
      active
        ? "bg-[#173F40] text-white border-[#173F40]"
        : "bg-white text-[#173F40] border-gray-300 hover:border-[#173F40]"
    }`;

  return (
    <div className="flex flex-col gap-6">
      {/* CHANGED: heading + count, with chips instead of the dropdown */}
      <div>
        <h2 className="text-2xl font-serif text-[#173F40] mb-1">Order history</h2>
        <p className="text-xs text-gray-500 mb-5">
          {visible.length} {visible.length === 1 ? "order" : "orders"}
        </p>
        <div className="flex flex-wrap gap-2">
          {chips.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              aria-pressed={current === f.key}
              className={chipClass(current === f.key)}
            >
              {f.label} · {counts[f.key]}
            </button>
          ))}
        </div>
      </div>

      {visible.map((order) => {
        const displayDate = formatDate(order.createdAt);
        const cancelled = order.status === "Cancelled";
        const [title, subtitle] = STATUS_COPY[order.status] || STATUS_COPY["At your door"];
        const orderLink = `/checkout/confirmation/${order.id}`;

        return (
          <div key={order.id} className="border border-gray-200 rounded-sm bg-white overflow-hidden">
            <div className="bg-[#E2EBE9]/50 px-6 py-3 flex flex-wrap items-center justify-between gap-y-2 text-xs text-[#173F40] border-b border-gray-200">
              <div className="flex flex-wrap items-center gap-x-8 gap-y-1">
                <span className="font-medium">ORDER {order.id}</span>
                <span className="text-gray-500">{displayDate}</span>
                <span className="text-gray-500">{order.items.length} Items</span>
                <span className={`font-medium ${cancelled ? "line-through text-gray-400" : ""}`}>${order.total.toFixed(2)}</span>
              </div>
              <div className="flex items-center gap-4">
                <span className={`px-3 py-1 rounded-sm text-[10px] font-medium ${STATUS_STYLE[order.status] || STATUS_STYLE.Confirmed}`}>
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