import { createContext, useCallback, useEffect, useMemo, useState } from "react";
import { business } from "../config/business.js";

const STORAGE_KEY = "craftbloom.cart.v2";

export const CartContext = createContext(null);

const loadCart = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export function CartProvider({ children }) {
  const [items, setItems] = useState(loadCart);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* storage unavailable — cart stays in memory */
    }
  }, [items]);

  const addItem = useCallback((product, quantity = 1) => {
    const stockLimit = Number.isFinite(product.stockQuantity)
      ? Math.min(product.stockQuantity, 99)
      : 99;
    if (stockLimit < 1) return;
    const requestedQuantity = Number.isFinite(quantity)
      ? Math.max(1, Math.floor(quantity))
      : 1;
    const quantityToAdd = Math.min(requestedQuantity, stockLimit);

    setItems((current) => {
      const existing = current.find((item) => item.id === product.id);
      if (existing) {
        return current.map((item) =>
          item.id === product.id
            ? {
                ...item,
                stockQuantity: product.stockQuantity,
                quantity: Math.min(
                  item.quantity + quantityToAdd,
                  stockLimit
                ),
              }
            : item
        );
      }
      return [
        ...current,
        {
          id: product.id,
          slug: product.slug,
          name: product.name,
          price: product.price,
          image: product.image,
          imageAlt: product.imageAlt,
          stockQuantity: product.stockQuantity,
          quantity: quantityToAdd,
        },
      ];
    });
    setIsOpen(true);
  }, []);

  const removeItem = useCallback((id) => {
    setItems((current) => current.filter((item) => item.id !== id));
  }, []);

  const updateQuantity = useCallback((id, quantity) => {
    setItems((current) =>
      current
        .map((item) => {
          if (item.id !== id) return item;
          const stockLimit = Number.isFinite(item.stockQuantity)
            ? Math.min(item.stockQuantity, 99)
            : 99;
          return {
            ...item,
            quantity: Math.min(
              stockLimit,
              Math.max(0, Math.floor(Number(quantity) || 0))
            ),
          };
        })
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);
  const toggleCart = useCallback(() => setIsOpen((open) => !open), []);

  const count = useMemo(
    () => items.reduce((total, item) => total + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  );

  const shipping = useMemo(() => {
    if (items.length === 0) return 0;
    return subtotal >= business.shipping.freeThreshold
      ? 0
      : business.shipping.flatRate;
  }, [items.length, subtotal]);

  const total = subtotal + shipping;

  const value = useMemo(
    () => ({
      items,
      isOpen,
      count,
      subtotal,
      shipping,
      total,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      openCart,
      closeCart,
      toggleCart,
    }),
    [
      items,
      isOpen,
      count,
      subtotal,
      shipping,
      total,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      openCart,
      closeCart,
      toggleCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
