// src/pages/admin/OrdersList.jsx
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { api } from "../../lib/api";

// Helper to format ISO date → "25 November 2024"
const formatDate = (iso) => {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const STATUSES = ["Confirmed", "Preparing", "On its way", "At your door"];
// CHANGED: the server only allows cancelling until the parcel is on its way
const CANCELLABLE_FROM = ["Confirmed", "Preparing"];
// CHANGED: filter list includes Cancelled
const FILTER_OPTIONS = [...STATUSES, "Cancelled"];

// CHANGED: badge colours in one place
const STATUS_STYLE = {
  Confirmed: "bg-[#F4EFE6] text-[#9A7B4F]",
  Preparing: "bg-[#E2EBE9] text-[#173F40]",
  "On its way": "bg-blue-50 text-blue-700",
  "At your door": "bg-green-50 text-green-700",
  Cancelled: "bg-gray-100 text-gray-500",
};

export default function OrdersList() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const [updatingId, setUpdatingId] = useState(null);

  // Fetch orders on mount
  useEffect(() => {
    api("/orders")
      .then(setOrders)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  // Update status via PATCH
  const handleStatusChange = async (id, newStatus) => {
    // CHANGED: cancelling restocks the items and can't be undone, so ask first
    if (
      newStatus === "Cancelled" &&
      !window.confirm("Cancel this order? The items go back in stock and this can't be undone.")
    ) {
      return;
    }

    setUpdatingId(id);
    try {
      const updated = await api(`/orders/${id}/status`, {
        method: "PATCH",
        body: { status: newStatus },
      });
      // CHANGED: use the full updated order (includes cancelledAt and canCancel)
      setOrders((prev) => prev.map((o) => (o.id === id ? updated : o)));
    } catch (err) {
      alert("Failed to update status: " + err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  // Client-side filtering
  const filteredOrders = orders.filter((order) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      order.id.toLowerCase().includes(q) ||
      order.customerName?.toLowerCase().includes(q) ||
      order.customerEmail?.toLowerCase().includes(q);
    const matchesStatus = statusFilter === "All statuses" || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto py-12 text-center text-sm text-gray-500">
        Loading orders...
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-6xl mx-auto py-12 text-center">
        <p className="text-sm text-red-600">{error}</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto flex flex-col gap-8">

      {/* Header */}
      <div>
        <h1 className="text-3xl font-serif text-[#173F40] mb-1">Orders, on their way.</h1>
        <p className="text-sm text-gray-500">Manage and track the treasures leaving your shore.</p>
      </div>

      {/* Filter Bar */}
      <div className="bg-white border border-gray-200 rounded-sm p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
        <input
          type="text"
          placeholder="Search by order ID or customer"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full md:w-96 border border-gray-300 rounded-sm px-3 py-2 text-sm focus:outline-none focus:border-[#173F40]"
        />
        <div className="flex gap-4 w-full md:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="flex-1 md:flex-none border border-gray-300 rounded-sm px-3 py-2 text-sm bg-white text-gray-600 focus:outline-none"
          >
            <option>All statuses</option>
            {FILTER_OPTIONS.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white border border-gray-200 rounded-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#E2EBE9]/50 text-[10px] text-gray-500 uppercase tracking-widest">
              <tr>
                <th className="px-6 py-3 font-medium">Order</th>
                <th className="px-6 py-3 font-medium">Customer</th>
                <th className="px-6 py-3 font-medium">Date</th>
                <th className="px-6 py-3 font-medium">Total</th>
                <th className="px-6 py-3 font-medium">Status</th>
                <th className="px-6 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-gray-600">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-xs text-gray-400">
                    No orders match your filters.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => {
                  const cancelled = order.status === "Cancelled";
                  // CHANGED: "Cancelled" is only offered while the server would accept it
                  const options = CANCELLABLE_FROM.includes(order.status) ? [...STATUSES, "Cancelled"] : STATUSES;

                  return (
                    <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 font-medium text-[#173F40]">
                        <Link to={`/admin/orders/${order.id}`} className="hover:text-teal-700 underline underline-offset-4">
                          #{order.id}
                        </Link>
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-medium">{order.customerName}</p>
                        <p className="text-[10px] text-gray-400">{order.customerEmail}</p>
                      </td>
                      <td className="px-6 py-4 text-xs">{formatDate(order.createdAt)}</td>
                      <td className={`px-6 py-4 text-xs ${cancelled ? "line-through text-gray-400" : ""}`}>
                        ${order.total.toFixed(2)}
                      </td>
                      <td className="px-6 py-4">
                        {cancelled ? (
                          // CHANGED: cancelled orders are locked, so show a badge instead of a dropdown
                          <span className={`inline-block text-xs px-2 py-1 rounded-sm ${STATUS_STYLE.Cancelled}`}>
                            Cancelled
                          </span>
                        ) : (
                          <select
                            value={order.status}
                            disabled={updatingId === order.id}
                            onChange={(e) => handleStatusChange(order.id, e.target.value)}
                            className={`text-xs px-2 py-1 rounded-sm border-none focus:ring-0 cursor-pointer ${
                              STATUS_STYLE[order.status] || ""
                            } ${updatingId === order.id ? "opacity-50" : ""}`}
                          >
                            {options.map((s) => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                          </select>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link
                          to={`/admin/orders/${order.id}`}
                          className="text-xs text-[#173F40] underline underline-offset-4 hover:text-teal-700"
                        >
                          View ↗
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="p-4 border-t border-gray-100 text-[10px] text-gray-400 flex justify-between">
          <span>Showing {filteredOrders.length} of {orders.length} orders</span>
          <span>All amounts in USD</span>
        </div>
      </div>
    </div>
  );
}