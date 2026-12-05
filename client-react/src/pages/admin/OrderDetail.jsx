// src/pages/account/OrderDetail.jsx
import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "../../lib/api";

const formatDate = (iso) => {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const STATUSES = ["Confirmed", "Preparing", "On its way", "At your door"];

export default function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api(`/orders/${id}`)
      .then(setOrder)
      .catch(() => setError("Order not found"))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="py-12 text-center text-sm text-gray-500">Loading order...</div>;
  if (error) return <div className="py-12 text-center text-sm text-red-600">{error}</div>;

  return (
    <div className="flex flex-col gap-8">

      {/* Back + Header */}
      <div>
        <Link to="/account/orders" className="text-xs text-gray-500 hover:text-[#173F40] mb-4 inline-block">
          ← Back to orders
        </Link>
        <p className="text-[10px] tracking-widest text-[#173F40] uppercase mb-2">
          Order #{order.id}
        </p>
        <h1 className="text-3xl font-serif text-[#173F40] mb-1">
          {order.status}
        </h1>
        <p className="text-sm text-gray-500">
          Placed on {formatDate(order.createdAt)}
        </p>
      </div>

      {/* Status Timeline */}
      <div className="bg-[#E2EBE9] p-6 rounded-sm">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {STATUSES.map((status, i) => {
            const currentIndex = STATUSES.indexOf(order.status);
            const isDone = i <= currentIndex;
            return (
              <div key={status} className={`flex flex-col pt-3 border-t-2 ${isDone ? "border-[#173F40]" : "border-[#173F40]/20"}`}>
                <span className={`text-[10px] mb-1 ${isDone ? "text-[#173F40]" : "text-gray-400"}`}>
                  0{i + 1} {status}
                </span>
                <span className={`text-xs ${isDone ? "text-[#173F40] font-medium" : "text-gray-400"}`}>
                  {isDone ? "Done" : "Pending"}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Items */}
      <div>
        <h2 className="text-xl font-serif text-[#173F40] mb-4">Items ({order.items.length})</h2>
        <div className="bg-white border border-gray-200 rounded-sm">
          {order.items.map((item) => (
            <div key={item.id} className="flex gap-4 p-4 border-b border-gray-100 last:border-0">
              <div className="w-16 h-16 bg-[#F4EFE6] rounded-sm overflow-hidden flex-shrink-0">
                <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-[#173F40]">{item.name}</p>
                <p className="text-[10px] text-gray-500">{item.category} · {item.finish}</p>
                <p className="text-[10px] text-gray-500 mt-1">Qty {item.quantity}</p>
              </div>
              <p className="text-sm text-[#173F40]">${(item.price * item.quantity).toFixed(2)}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Grid: Shipping + Payment Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* Shipping Address */}
        <div className="bg-white border border-gray-200 p-6 rounded-sm">
          <h3 className="text-sm font-medium text-[#173F40] mb-3">Shipping address</h3>
          <p className="text-xs text-gray-600 leading-relaxed">
            {order.shippingAddress.name}<br />
            {order.shippingAddress.street}<br />
            {order.shippingAddress.cityStateZip}<br />
            {order.shippingAddress.country}
          </p>
          <hr className="my-4 border-gray-100" />
          <h3 className="text-sm font-medium text-[#173F40] mb-1">Shipping method</h3>
          <p className="text-xs text-gray-600">{order.shippingMethod}</p>
          <p className="text-xs text-gray-400">Estimated {order.estimatedDelivery}</p>
        </div>

        {/* Payment Summary */}
        <div className="bg-white border border-gray-200 p-6 rounded-sm">
          <h3 className="text-sm font-medium text-[#173F40] mb-4">Payment summary</h3>
          <div className="flex flex-col gap-2 text-xs text-gray-600 mb-4">
            <div className="flex justify-between"><span>Subtotal</span><span>${order.subtotal.toFixed(2)}</span></div>
            <div className="flex justify-between"><span>Shipping</span><span>${order.shipping.toFixed(2)}</span></div>
            <div className="flex justify-between"><span>Tax</span><span>${order.tax.toFixed(2)}</span></div>
          </div>
          <div className="flex justify-between text-sm font-medium text-[#173F40] border-t border-gray-100 pt-3">
            <span>Total</span>
            <span>${order.total.toFixed(2)}</span>
          </div>
          <p className="text-[10px] text-gray-400 mt-3">Paid with Visa ending in {order.paymentLast4 || "****"}</p>
        </div>
      </div>
    </div>
  );
}