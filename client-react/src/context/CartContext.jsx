// src/context/CartContext.jsx
import { createContext, useContext, useEffect, useState } from "react";
import { useProducts } from "./ProductsContext";

const CartContext = createContext(undefined);
const STORAGE_KEY = "oceanic-cart";

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const { products, loading: productsLoading } = useProducts();
  const [cart, setCart] = useState(loadCart);

  // Save on every change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch {
      /* storage full or blocked: the cart just won't persist */
    }
  }, [cart]);

  // Keep items in step with the database: fresh price and stock,
  // and drop pieces that are sold out or no longer exist.
  useEffect(() => {
    if (productsLoading || products.length === 0) return;
    setCart((prev) => {
      const next = prev.flatMap((item) => {
        const fresh = products.find((p) => p.id === item.id);
        if (!fresh || !fresh.inStock) return [];
        return [{
          ...item,
          ...fresh,
          image: fresh.images?.[0] || item.image,
          quantity: Math.min(item.quantity, fresh.stock),
        }];
      });
      return JSON.stringify(next) === JSON.stringify(prev) ? prev : next;
    });
  }, [products, productsLoading]);

  const addToCart = (product, quantity = 1) => {
    if (!product.inStock || product.stock < 1) return;
    setCart((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) {
        const quantityNow = Math.min(existing.quantity + quantity, product.stock);
        return prev.map((i) => (i.id === product.id ? { ...i, ...product, image: product.images?.[0], quantity: quantityNow } : i));
      }
      return [...prev, { ...product, image: product.images?.[0], quantity: Math.min(quantity, product.stock) }];
    });
  };

  const removeFromCart = (productId) => setCart((prev) => prev.filter((i) => i.id !== productId));

  const updateQuantity = (productId, quantity) =>
    setCart((prev) =>
      prev.map((i) =>
        i.id === productId ? { ...i, quantity: Math.max(1, Math.min(quantity, i.stock ?? quantity)) } : i
      )
    );

  const clearCart = () => setCart([]);

  const cartSubtotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <CartContext.Provider
      value={{ cart, addToCart, removeFromCart, updateQuantity, clearCart, cartSubtotal, cartCount, isLoaded: true }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within a CartProvider");
  return context;
}