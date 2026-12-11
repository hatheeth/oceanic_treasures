// src/pages/Cart.jsx
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useProducts } from "../context/ProductsContext";
import { useEffect } from "react";

export default function Cart() {
  const { cart, removeFromCart, updateQuantity, cartSubtotal, cartCount, isLoaded } = useCart();
  const { refresh } = useProducts();
  useEffect(() => { refresh(); }, [refresh]);
  if (!isLoaded) return null;

  if (cart.length === 0) {
    return (
      <main className="max-w-7xl mx-auto px-6 py-24 text-center min-h-[60vh]">
        <h1 className="text-4xl font-serif text-[#173F40] mb-4">Your bag is empty</h1>
        <p className="text-gray-500 mb-8">Looks like you haven't added any treasures yet.</p>
        <Link to="/shop" className="bg-[#173F40] text-white px-8 py-3 text-sm font-medium hover:bg-teal-900 transition-colors">
          Continue shopping
        </Link>
      </main>
    );
  }

  return (
    <main className="w-full bg-[#F9F7F2] min-h-screen py-12 px-6 lg:px-12">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-4">
          <div>
            <div className="text-xs text-gray-500 mb-4 flex gap-2">
              <Link to="/" className="hover:text-[#173F40]">Home</Link>
              <span>/</span>
              <span className="text-[#173F40]">Your cart</span>
            </div>
            <h1 className="text-4xl lg:text-5xl font-serif text-[#173F40] mb-2">Your little treasures</h1>
            <p className="text-sm text-gray-500">
              {cartCount} lovely {cartCount === 1 ? "find" : "finds"}, ready for a place in your home.
            </p>
          </div>
          <Link to="/shop" className="group flex items-center gap-2 text-sm text-[#173F40] underline underline-offset-4 hover:text-teal-700">
            Continue shopping
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-3.5 h-3.5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 19.5l15-15m0 0H8.25m11.25 0v11.25" />
            </svg>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 lg:gap-8">

          {/* Left Side: Cart Items */}
          <div className="lg:col-span-2">

            {/* Table Headers */}
            <div className="hidden md:grid grid-cols-12 gap-4 border-b border-gray-300 pb-3 mb-6 text-[10px] tracking-widest text-gray-500 uppercase">
              <div className="col-span-6">Product</div>
              <div className="col-span-4 text-center">Quantity</div>
              <div className="col-span-2 text-right">Total</div>
            </div>

            {/* Items */}
            <div className="flex flex-col">
              {cart.map((item) => (
                <div key={item.id} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center border-b border-gray-200 py-6">

                  <div className="col-span-6 flex gap-4">
                    <div className="relative w-24 h-24 bg-[#F4EFE6] rounded-sm overflow-hidden flex-shrink-0">
                      <img src={item.images[0]} alt={item.name} className="absolute inset-0 w-full h-full object-cover" />
                    </div>
                    <div className="flex flex-col justify-center">
                      <Link to={`/products/${item.slug}/${item.id}`} className="text-lg font-serif text-[#173F40] hover:text-teal-700">
                        {item.name}
                      </Link>
                      <p className="text-xs text-gray-500 mb-1">{item.category} · {item.finish}</p>
                      <p className="text-sm font-medium text-[#173F40] mb-2">${item.price.toFixed(2)} each</p>
                      <button onClick={() => removeFromCart(item.id)} className="text-xs text-gray-500 underline underline-offset-2 hover:text-red-600 w-fit">
                        Remove
                      </button>
                    </div>
                  </div>

                  <div className="col-span-4 flex md:justify-center">
                    <div className="flex items-center border border-gray-300 w-24 justify-between px-2 py-1">
                      <button onClick={() => updateQuantity(item.id, item.quantity - 1)} disabled={item.quantity <= 1} className="text-gray-500 hover:text-black disabled:opacity-30">-</button>
                      <span className="text-sm">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.id, item.quantity + 1)} disabled={item.quantity >= item.stock} className="text-gray-500 hover:text-black disabled:opacity-30">+</button>
                    </div>
                  </div>

                  <div className="col-span-2 text-right text-sm font-medium text-[#173F40]">
                    ${(item.price * item.quantity).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>

            {/* Note */}
            <div className="mt-12">
              <h3 className="text-lg font-serif text-[#173F40] mb-3">A note for your order</h3>
              <textarea placeholder="Anything you'd like us to know? (optional)" className="w-full bg-transparent border border-gray-300 p-4 text-sm text-gray-700 placeholder:text-gray-400 focus:outline-none focus:border-[#173F40] min-h-[120px] rounded-sm" />
            </div>
          </div>

          {/* Right Side: Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-[#E2EBE9] p-8 rounded-sm">
              <h2 className="text-2xl font-serif text-[#173F40] mb-6">Order summary</h2>
              <div className="text-xs text-gray-600 mb-6">{cartCount} {cartCount === 1 ? "Item" : "Items"}</div>

              <div className="flex flex-col gap-3 text-sm text-gray-600 mb-6 border-b border-[#173F40]/10 pb-6">
                <div className="flex justify-between"><span>Subtotal</span><span className="text-[#173F40]">${cartSubtotal.toFixed(2)}</span></div>
                <div className="flex justify-between"><span>Shipping</span><span className="text-[#173F40]">At checkout</span></div>
                <div className="flex justify-between"><span>Taxes</span><span className="text-[#173F40]">At checkout</span></div>
              </div>

              <div className="flex justify-between items-center mb-6">
                <span className="text-lg font-serif text-[#173F40]">Estimated total</span>
                <span className="text-lg font-medium text-[#173F40]">${cartSubtotal.toFixed(2)}</span>
              </div>

              <Link to="/checkout" className="w-full bg-[#173F40] text-white text-sm font-medium py-4 flex justify-center items-center gap-2 hover:bg-teal-900 transition-colors mb-4">
                Continue to checkout
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                </svg>
              </Link>
              <p className="text-[10px] text-center text-gray-500 mb-2">Secure checkout · Encrypted payments</p>
              <p className="text-[10px] text-center text-gray-500">Have a discount code? Add it at checkout.</p>
            </div>

            <div className="mt-12">
              <h3 className="text-lg font-serif text-[#173F40] mb-2">A little care, from our shore to yours.</h3>
              <p className="text-sm text-gray-500 mb-2">Questions about your treasures?</p>
              <div className="flex gap-4 text-xs text-[#173F40]">
                <Link to="/contact" className="flex items-center gap-1 underline underline-offset-4 hover:text-teal-700">Contact us <span aria-hidden="true">↗</span></Link>
                <Link to="/shipping" className="flex items-center gap-1 underline underline-offset-4 hover:text-teal-700">Shipping & returns <span aria-hidden="true">↗</span></Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}