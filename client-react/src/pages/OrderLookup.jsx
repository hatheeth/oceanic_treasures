// src/pages/OrderLookup.jsx
import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import CancelOrderButton from "../components/orders/CancelOrderButton";

export default function OrderLookup() {
  const [orderId, setOrderId] = useState("");
  const [email, setEmail] = useState("");
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setOrder(null);
    setLoading(true);
    try {
      setOrder(await api("/orders/lookup", { method: "POST", body: { orderId, email } }));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full border border-gray-300 rounded-sm px-3 py-3 text-sm bg-white focus:outline-none focus:border-[#173F40]";

  return (
    <main className="w-full bg-[#F9F7F2] min-h-screen py-12 px-6 lg:px-12">
      <div className="max-w-2xl mx-auto">
        <p className="text-xs text-gray-500 mb-6">
          <Link to="/" className="hover:text-[#173F40]">Home</Link> / Track an order
        </p>
        <h1 className="text-4xl font-serif text-[#173F40] mb-2">Where's my order?</h1>
        <p className="text-sm text-gray-500 mb-8">
          Enter your order number and the email you used at checkout.
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 mb-8">
          <div>
            <label htmlFor="orderId" className="block text-xs font-medium text-gray-700 mb-1.5">Order number</label>
            <input id="orderId" value={orderId} onChange={(e) => setOrderId(e.target.value)} placeholder="e.g. WOT-1043" required className={inputClass} />
          </div>
          <div>
            <label htmlFor="email" className="block text-xs font-medium text-gray-700 mb-1.5">Email address</label>
            <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className={inputClass} />
          </div>
          <button type="submit" disabled={loading} className="bg-[#173F40] text-white text-sm font-medium py-3 hover:bg-teal-900 disabled:opacity-60">
            {loading ? "Looking…" : "Find my order"}
          </button>
        </form>

        {error && <div className="bg-red-50 text-red-600 text-sm p-4 rounded-sm border border-red-200">{error}</div>}

        {order && (
          <section className="bg-white border border-gray-200 rounded-sm p-6">
            <div className="flex flex-wrap justify-between items-start gap-3 mb-6">
              <div>
                <h2 className="text-2xl font-serif text-[#173F40]">Order {order.id}</h2>
                <p className="text-xs text-gray-500">Placed {order.date}</p>
              </div>
              <span className="px-3 py-1 text-xs bg-[#E2EBE9] text-[#173F40] rounded-sm">{order.status}</span>
            </div>

            <ul className="flex flex-col gap-4 pb-6 border-b border-gray-100">
              {order.items.map((item) => (
                <li key={item.id} className="flex gap-4">
                  <div className="w-14 h-14 bg-[#F4EFE6] rounded-sm overflow-hidden flex-shrink-0">
                    {item.image && <img src={item.image} alt={item.name} className="w-full h-full object-cover" />}
                  </div>
                  <div className="flex-1">
                    <p className="font-serif text-[#173F40]">{item.name}</p>
                    <p className="text-[11px] text-gray-500">{item.finish} · Qty {item.quantity}</p>
                  </div>
                  <p className="text-sm text-[#173F40]">${(item.price * item.quantity).toFixed(2)}</p>
                </li>
              ))}
            </ul>

            <div className="flex flex-col gap-2 text-sm text-gray-600 py-6 border-b border-gray-100">
              <div className="flex justify-between"><span>Subtotal</span><span>${order.subtotal.toFixed(2)}</span></div>
              <div className="flex justify-between"><span>Shipping</span><span>${order.shipping.toFixed(2)}</span></div>
              <div className="flex justify-between"><span>Taxes</span><span>${order.tax.toFixed(2)}</span></div>
              <div className="flex justify-between font-medium text-[#173F40] pt-2"><span>Total</span><span>${order.total.toFixed(2)}</span></div>
            </div>

            {order.status !== "Cancelled" && (
              <p className="text-xs text-gray-500 pt-4">
                {order.shippingMethod} · Estimated delivery {order.estimatedDelivery} · To {order.shippingAddress.cityStateZip}
              </p>
            )}

            {order.status === "Cancelled" && (
              <p className="text-sm text-gray-600 pt-4">This order was cancelled. We hope to see you again soon.</p>
            )}

            <CancelOrderButton order={order} email={email} onCancelled={setOrder} />

            {!order.canCancel && order.status !== "Cancelled" && (
              <p className="text-xs text-gray-500 mt-6">
                Orders can only be cancelled before we start preparing them.{" "}
                <Link to="/contact" className="underline underline-offset-2 hover:text-[#173F40]">Contact us</Link> if you need a hand.
              </p>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
