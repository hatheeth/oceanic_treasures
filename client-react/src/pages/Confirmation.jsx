// src/pages/Confirmation.jsx
import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "../lib/api";
import CancelOrderButton from "../components/orders/CancelOrderButton"; // CHANGED

// Helper to format ISO date → "25 November 2024"
const formatDate = (iso) => {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

export default function Confirmation() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api(`/orders/${orderId}`)
      .then((data) => setOrder(data))
      .catch(() => setOrder(false))
      .finally(() => setLoading(false));
  }, [orderId]);

  if (loading) return <div className="p-24 text-center text-gray-500">Loading receipt...</div>;
  if (order === false) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-24 text-center min-h-[60vh]">
        <h1 className="text-3xl font-serif text-[#173F40] mb-4">Order not found</h1>
        <p className="text-sm text-gray-500 mb-6">
          We couldn't find that order. You can look it up with your order number and email.
        </p>
       
        <Link to="/orders/lookup" className="text-[#173F40] underline hover:text-teal-700 mr-6">Track an order</Link>
        <Link to="/" className="text-[#173F40] underline hover:text-teal-700">Return to home</Link>
      </div>
    );
  }

  const displayDate = formatDate(order.createdAt);
  const cancelled = order.status === "Cancelled"; 

  return (
    <div className="w-full bg-[#F9F7F2] min-h-screen py-12 px-6 lg:px-12">
      <div className="max-w-7xl mx-auto">

        {/* Breadcrumbs */}
        <div className="text-xs text-gray-500 mb-8 flex gap-2">
          <Link to="/cart" className="hover:text-[#173F40]">Cart</Link>
          <span>/</span>
          <Link to="/checkout" className="hover:text-[#173F40]">Checkout</Link>
          <span>/</span>
          <span className="text-[#173F40]">Confirmation</span>
        </div>

        {/* Hero Message (CHANGED: cancelled version) */}
        <div className="mb-10">
          <p className="text-[10px] tracking-widest text-[#173F40] uppercase mb-2">
            {cancelled ? "Order Cancelled" : "Order Confirmed"} · #{order.id}
          </p>
          <h1 className="text-4xl lg:text-5xl font-serif text-[#173F40] mb-3">
            {cancelled ? "Your order has been cancelled." : "A little coast is coming your way."}
          </h1>
          <p className="text-sm text-gray-600 mb-1">
            {cancelled
              ? "Your treasures are back on the shelf. We hope to see you again soon."
              : `Thank you, ${order.customerName}. We're getting your treasures ready for their new home.`}
          </p>
          {/* CHANGED: no email is sent yet, so this no longer claims one was */}
          {!cancelled && (
            <p className="text-xs text-gray-500">
              Keep your order number. You can{" "}
              <Link to="/orders/lookup" className="underline underline-offset-2 hover:text-[#173F40]">look up this order</Link>{" "}
              any time with it and {order.customerEmail}.
            </p>
          )}
        </div>

        {/* Progress Bar (CHANGED: replaced by a notice when cancelled) */}
        {cancelled ? (
          <div className="bg-[#E2EBE9] p-6 lg:p-8 rounded-sm mb-12">
            <p className="text-sm text-[#173F40]">
              This order was cancelled{order.cancelledAt ? ` on ${formatDate(order.cancelledAt)}` : ""}.
            </p>
          </div>
        ) : (
          <div className="bg-[#E2EBE9] p-6 lg:p-8 rounded-sm mb-12">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="flex flex-col border-t-2 border-[#173F40] pt-4">
                <span className="text-[10px] text-[#173F40] mb-1">01 Confirmed</span>
                <span className="text-xs font-medium text-[#173F40]">{displayDate}</span>
              </div>
              <div className="flex flex-col border-t-2 border-[#173F40]/20 pt-4">
                <span className="text-[10px] text-gray-500 mb-1">02 Preparing</span>
                <span className="text-xs text-gray-500">Packed with a little care</span>
              </div>
              <div className="flex flex-col border-t-2 border-[#173F40]/20 pt-4">
                <span className="text-[10px] text-gray-500 mb-1">03 On its way</span>
                <span className="text-xs text-gray-500">Check back here for updates</span>
              </div>
              <div className="flex flex-col border-t-2 border-[#173F40]/20 pt-4">
                <span className="text-[10px] text-gray-500 mb-1">04 At your door</span>
                <span className="text-xs text-gray-500">{order.estimatedDelivery}</span>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Left Side */}
          <div className="lg:col-span-2 flex flex-col gap-12">
            <div>
              <h2 className="text-2xl font-serif text-[#173F40] mb-1">Your little treasures</h2>
              <p className="text-xs text-gray-500 mb-6">
                {order.items.length} Items · Placed {displayDate}
              </p>
              <div className="flex flex-col border-t border-gray-200">
                {order.items.map((item) => (
                  <div key={item.id} className="flex gap-6 py-6 border-b border-gray-200">
                    <div className="relative w-20 h-20 bg-[#F4EFE6] rounded-sm overflow-hidden flex-shrink-0">
                      <img src={item.image} alt={item.name} className="absolute inset-0 w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 flex flex-col justify-center">
                      <h3 className="text-lg font-serif text-[#173F40]">{item.name}</h3>
                      <p className="text-xs text-gray-500">{item.category} · {item.finish}</p>
                      <p className="text-xs text-gray-500 mt-2">Quantity {item.quantity}</p>
                    </div>
                    <div className="flex items-center">
                      <span className="text-sm text-[#173F40]">${item.price.toFixed(2)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h2 className="text-2xl font-serif text-[#173F40] mb-6">Delivery details</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-xs text-gray-600">
                <div>
                  <h3 className="font-medium text-[#173F40] mb-2">Shipping address</h3>
                  <p>{order.shippingAddress.name}</p>
                  <p>{order.shippingAddress.street}</p>
                  <p>{order.shippingAddress.cityStateZip}</p>
                  <p>{order.shippingAddress.country}</p>
                </div>
                <div>
                  <h3 className="font-medium text-[#173F40] mb-2">Shipping method</h3>
                  <p>{order.shippingMethod}</p>
                  {!cancelled && <p>Estimated {order.estimatedDelivery}</p>}
                </div>
              </div>

              {/* CHANGED: cancel option, only shown while the order is still "Confirmed" */}
              <CancelOrderButton order={order} onCancelled={setOrder} />
              {!order.canCancel && !cancelled && (
                <p className="text-xs text-gray-500 mt-6">
                  Orders can only be cancelled before we start preparing them.{" "}
                  <Link to="/contact" className="underline underline-offset-2 hover:text-[#173F40]">Contact us</Link> if you need a hand.
                </p>
              )}
            </div>

            <div className="flex items-center gap-6 pt-4">
              <Link to="/shop" className="bg-[#173F40] text-white text-sm font-medium px-8 py-3 hover:bg-teal-900 transition-colors">
                Continue shopping &rarr;
              </Link>
            </div>
          </div>

          {/* Right Side */}
          <div className="lg:col-span-1">
            <div className="bg-[#E2EBE9] p-8 rounded-sm">
              <h2 className="text-2xl font-serif text-[#173F40] mb-6">Order summary</h2>
              <div className="flex flex-col gap-3 text-sm text-gray-600 mb-6 border-b border-[#173F40]/10 pb-6">
                <div className="flex justify-between"><span>Subtotal</span><span className="text-[#173F40]">${order.subtotal.toFixed(2)}</span></div>
                <div className="flex justify-between"><span>{order.shippingMethod}</span><span className="text-[#173F40]">${order.shipping.toFixed(2)}</span></div>
                <div className="flex justify-between"><span>Tax</span><span className="text-[#173F40]">${order.tax.toFixed(2)}</span></div>
              </div>
              <div className="flex justify-between items-center mb-4">
                <span className="text-lg font-serif text-[#173F40]">{cancelled ? "Order total" : "Total paid"}</span>
                <span className="text-lg font-medium text-[#173F40]">${order.total.toFixed(2)}</span>
              </div>
              {!cancelled && (
                <p className="text-[10px] text-gray-500 text-right mb-6">
                  USD · Paid with Visa ending in {order.paymentLast4 || "****"}
                </p>
              )}
            </div>

            <div className="mt-10">
              <h3 className="text-lg font-serif text-[#173F40] mb-2">Thoughtfully chosen. Carefully sent.</h3>
              <p className="text-sm text-gray-500 mb-4">Questions about your order? We're here to make things feel easy.</p>
              <Link to="/contact" className="text-xs text-[#173F40] underline underline-offset-4 hover:text-teal-700">
                Contact us ↗
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}