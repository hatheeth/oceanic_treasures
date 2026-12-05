// src/components/products/ProductDetails.jsx
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom"; // CHANGED: useNavigate added
import { useCart } from "../../context/CartContext";

export default function ProductDetails({ product }) {
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false); // CHANGED
  const { addToCart } = useCart();
  const navigate = useNavigate(); // CHANGED

  const soldOut = !product.inStock || product.stock < 1; // CHANGED

  const handleDecrease = () => { if (quantity > 1) setQuantity(quantity - 1); };
  const handleIncrease = () => { if (quantity < product.stock) setQuantity(quantity + 1); };

  // CHANGED: no login check any more (guests can buy), and no alert()
  const handleAddToBag = () => {
    addToCart(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 4000);
  };

  // CHANGED: new. Adds the item, then goes straight to checkout.
  const handleBuyNow = () => {
    addToCart(product, quantity);
    navigate("/checkout");
  };

  return (
    <div className="flex flex-col pt-4">
      <p className="text-[10px] tracking-widest text-gray-400 uppercase mb-2">Sample product · Price & specifications to confirm</p>
      <h1 className="text-4xl lg:text-5xl font-serif text-[#173F40] mb-3">{product.name}</h1>
      <p className="text-2xl text-[#173F40] mb-4">${product.price}</p>

      <div className="flex gap-4 text-xs text-gray-500 mb-8">
        <span>No reviews yet</span>
        <button className="underline hover:text-[#173F40]">Write a review</button>
      </div>

      <p className="text-sm text-gray-600 leading-relaxed mb-8">{product.description}</p>
      <hr className="border-gray-200 mb-6" />

      <div className="mb-6">
        <div className="flex justify-between items-center mb-3">
          <span className="text-xs font-medium text-gray-700">Finish</span>
          <span className="text-xs text-gray-500">{product.finish}</span>
        </div>
        <button className="border border-[#173F40] px-4 py-2 text-sm text-[#173F40] bg-transparent">{product.finish}</button>
      </div>

      <div className="mb-8 text-sm">
        <div className="flex justify-between items-center mb-2">
          <span className="text-xs font-medium text-gray-700">Size</span>
          <span className="text-xs text-gray-500">{product.size}</span>
        </div>
      </div>

      <div className="flex gap-4 mb-4">
        <div className="flex items-center border border-gray-300 px-2 w-24 justify-between">
          <button onClick={handleDecrease} disabled={soldOut || quantity <= 1} className="text-gray-500 hover:text-black disabled:opacity-30">-</button>
          <span className="text-sm">{quantity}</span>
          <button onClick={handleIncrease} disabled={soldOut || quantity >= product.stock} className="text-gray-500 hover:text-black disabled:opacity-30">+</button>
        </div>
        <button
          onClick={handleAddToBag}
          disabled={soldOut}
          className="flex-1 bg-[#173F40] text-white text-sm font-medium py-3 hover:bg-teal-900 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
        >
          {soldOut ? "Sold out" : added ? "Added ✓" : "Add to bag"}
        </button>
      </div>

      {added && (
        <p className="text-xs text-[#173F40] mb-3">
          Added to your bag.{" "}
          <Link to="/cart" className="underline underline-offset-2 hover:text-teal-700">View bag</Link>
        </p>
      )}

      <button
        onClick={handleBuyNow}
        disabled={soldOut}
        className="w-full border border-gray-300 text-[#173F40] text-sm font-medium py-3 hover:border-[#173F40] transition-colors mb-6 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        Buy now
      </button>

      <p className="text-xs text-gray-500 mb-8">Availability and final total confirmed at checkout.</p>
      <hr className="border-gray-200 mb-6" />

      <div className="flex flex-col gap-4">
        <div>
          <h3 className="text-sm font-medium text-[#173F40] mb-2">Delivery & returns</h3>
          <p className="text-xs text-gray-500 leading-relaxed max-w-sm">Shipping calculated at checkout. Review delivery options and the return policy before placing your order.</p>
        </div>
        <div className="flex justify-between items-center mt-2 w-full max-w-md">
          <Link to="/delivery" className="group flex items-center gap-2 text-xs font-medium text-[#173F40] hover:text-teal-700 transition-colors">
            Delivery information
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3 h-3 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"><path strokeLinecap="round" strokeLinejoin="round" d="M4.5 19.5l15-15m0 0H8.25m11.25 0v11.25" /></svg>
          </Link>
          <button className="group flex items-center gap-2 text-xs font-medium text-[#173F40] hover:text-teal-700 transition-colors">
            Care & handling
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3 h-3 group-hover:translate-y-0.5 transition-transform"><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 13.5L12 21m0 0l-7.5-7.5M12 21V3" /></svg>
          </button>
        </div>
      </div>
    </div>
  );
}