// src/pages/Checkout.jsx
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";
import CheckoutInput from "../components/checkout/CheckoutInput";
import { useProducts } from "../context/ProductsContext";

export default function Checkout() {
  const { cart, cartSubtotal, cartCount, isLoaded, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const SHIPPING_COST = 6;
  const TAX_RATE = 0.08;

  const { refresh } = useProducts();
  useEffect(() => { refresh(); }, [refresh]);

  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState("");
  const [saveAsDefault, setSaveAsDefault] = useState(true);

  const [formData, setFormData] = useState({
    email: "", firstName: "", lastName: "", street: "", apartment: "", city: "", state: "", zip: "", phone: ""
  });


  useEffect(() => {
    if (user) {
      setFormData({
        email: user.email || "",
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        street: user.address?.street || "",
        apartment: user.address?.apartment || "",
        city: user.address?.city || "",
        state: user.address?.state || "",
        zip: user.address?.zip || "",
        phone: user.phone || "",
      });
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsProcessing(true);

    try {

      if (user && saveAsDefault) {
        try {
          await api("/auth/me", {
            method: "PATCH",
            body: { address: { street: formData.street, apartment: formData.apartment, city: formData.city, state: formData.state, zip: formData.zip, country: "United States" } },
          });
        } catch {

        }
      }

      // 2. Send ONLY id and quantity to the backend (never prices!)
      const payload = {
        cart: cart.map((item) => ({ id: item.id, quantity: item.quantity })),
        customer: {
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          street: formData.street,
          apartment: formData.apartment,
          city: formData.city,
          state: formData.state,
          zip: formData.zip,
          country: "United States",
        },
        shippingMethod: "standard",
      };


      const data = await api("/checkout", { method: "POST", body: payload });


      navigate(`/checkout/confirmation/${data.orderId}`);
      clearCart();
    } catch (err) {
      setError(err.message);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setIsProcessing(false);
    }
  };

  const estimatedTax = Math.round(cartSubtotal * TAX_RATE * 100) / 100;
  const estimatedTotal = cartSubtotal + SHIPPING_COST + estimatedTax;

  if (!isLoaded) return null;
  if (cart.length === 0) return <div className="p-24 text-center">Your bag is empty.</div>;

  return (
    <main className="w-full bg-[#F9F7F2] min-h-screen py-12 px-6 lg:px-12">
      <div className="max-w-7xl mx-auto">
        <div className="mb-10">
          <h1 className="text-4xl lg:text-5xl font-serif text-[#173F40] mb-2">A little closer to home.</h1>
        </div>

        {error && <div className="bg-red-50 text-red-600 p-4 mb-6 rounded-sm">{error}</div>}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          <form onSubmit={handleSubmit} className="lg:col-span-7 flex flex-col gap-10">
            {/* 01. Contact */}
            <div className="flex flex-col gap-4">
              <h2 className="text-sm font-medium text-[#173F40]">01 Contact</h2>
              <CheckoutInput id="email" label="Email address" type="email" value={formData.email} onChange={handleChange} required />
            </div>

            {/* 02. Delivery */}
            <div className="flex flex-col gap-4">
              <h2 className="text-sm font-medium text-[#173F40]">02 Delivery address</h2>
              <div className="grid grid-cols-2 gap-4">
                <CheckoutInput id="firstName" label="First name" value={formData.firstName} onChange={handleChange} required />
                <CheckoutInput id="lastName" label="Last name" value={formData.lastName} onChange={handleChange} required />
              </div>
              <CheckoutInput id="street" label="Street address" value={formData.street} onChange={handleChange} required />
              <CheckoutInput id="apartment" label="Apartment, suite, etc." isOptional value={formData.apartment} onChange={handleChange} />
              <div className="grid grid-cols-3 gap-4">
                <CheckoutInput id="city" label="City" value={formData.city} onChange={handleChange} required />
                <CheckoutInput id="state" label="Province" value={formData.state} onChange={handleChange} required />
                <CheckoutInput id="zip" label="ZIP code" value={formData.zip} onChange={handleChange} required />
              </div>
            </div>


            {user && (
              <label className="flex items-center gap-2 text-xs text-gray-600">
                <input type="checkbox" checked={saveAsDefault} onChange={(e) => setSaveAsDefault(e.target.checked)} className="rounded-sm border-gray-300 text-[#173F40] focus:ring-[#173F40]" />
                Save this address as my default address for next time.
              </label>
            )}

            {/* Submit */}
            <button type="submit" disabled={isProcessing} className={`w-full bg-[#173F40] text-white py-4 ${isProcessing ? "opacity-70" : "hover:bg-teal-900"}`}>
              {isProcessing ? "Processing..." : "Review and place order →"}
            </button>
          </form>


          <aside className="lg:col-span-5 relative">
            <div className="bg-[#E2EBE9] p-8 rounded-sm sticky top-24">
              <h2 className="text-2xl font-serif text-[#173F40] mb-1">Your treasures</h2>
              <p className="text-xs text-gray-600 mb-6">
                {cartCount} {cartCount === 1 ? "item" : "items"} ·{" "}
                <Link to="/cart" className="underline underline-offset-2 hover:text-[#173F40]">Edit cart</Link>
              </p>

              <ul className="flex flex-col gap-4 pb-6 border-b border-[#173F40]/10">
                {cart.map((item) => (
                  <li key={item.id} className="flex gap-4">
                    <div className="relative w-16 h-16 bg-[#F4EFE6] rounded-sm overflow-hidden flex-shrink-0">
                      <img
                        src={item.images?.[0] || item.image}
                        alt={item.name}
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 flex flex-col justify-center">
                      <p className="font-serif text-[#173F40]">{item.name}</p>
                      <p className="text-[11px] text-gray-500">{item.finish} · Qty {item.quantity}</p>
                      <p className="text-sm text-[#173F40] mt-1">${(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="flex flex-col gap-3 text-sm text-gray-600 py-6 border-b border-[#173F40]/10">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="text-[#173F40]">${cartSubtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Shipping · Standard delivery</span>
                  <span className="text-[#173F40]">${SHIPPING_COST.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Taxes (estimated)</span>
                  <span className="text-[#173F40]">${estimatedTax.toFixed(2)}</span>
                </div>
              </div>

              <div className="flex justify-between items-center pt-6">
                <span className="text-lg font-serif text-[#173F40]">Estimated total</span>
                <span className="text-xl font-medium text-[#173F40]">${estimatedTotal.toFixed(2)}</span>
              </div>
              <p className="text-[10px] text-gray-500 mt-4">USD · Final total is confirmed when you place your order.</p>
            </div>

            <div className="mt-12">
              <h3 className="text-lg font-serif text-[#173F40] mb-2">Thoughtfully chosen. Carefully sent.</h3>
              <p className="text-sm text-gray-500 mb-3">
                A small piece of the coast, for your everyday.<br />
                Need a hand with your order? We're here to help.
              </p>
              <div className="flex gap-4 text-xs text-[#173F40]">
                <Link to="/contact" className="underline underline-offset-4 hover:text-teal-700">Contact us <span aria-hidden="true">↗</span></Link>
                <Link to="/shipping" className="underline underline-offset-4 hover:text-teal-700">Shipping & returns <span aria-hidden="true">↗</span></Link>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}