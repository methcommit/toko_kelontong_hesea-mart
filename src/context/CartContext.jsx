import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { StorageService } from "../services/storageService";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => StorageService.getCart());

  const refreshCart = useCallback(() => {
    setCart(StorageService.getCart());
  }, []);

  useEffect(() => {
    const onUpdate = () => refreshCart();
    window.addEventListener("hesea-cart-updated", onUpdate);
    window.addEventListener("storage", onUpdate);
    return () => {
      window.removeEventListener("hesea-cart-updated", onUpdate);
      window.removeEventListener("storage", onUpdate);
    };
  }, [refreshCart]);

  const cartCount = cart.reduce(
    (sum, item) => sum + Number(item.qty ?? item.jumlah ?? 1),
    0
  );

  const addToCart = useCallback(async (productId, qty = 1) => {
    const res = await StorageService.addToCart(productId, qty);
    refreshCart();
    return res;
  }, [refreshCart]);

  const updateCartQty = useCallback(async (productId, newQty) => {
    await StorageService.updateCartQty(productId, newQty);
    refreshCart();
  }, [refreshCart]);

  const removeFromCart = useCallback((productId) => {
    StorageService.removeFromCart(productId);
    refreshCart();
  }, [refreshCart]);

  const clearCart = useCallback(() => {
    StorageService.clearCart();
    refreshCart();
  }, [refreshCart]);

  return (
    <CartContext.Provider
      value={{
        cart,
        cartCount,
        refreshCart,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
