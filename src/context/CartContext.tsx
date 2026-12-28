"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";
import type { ProductImageInfo, ProductVariantInfo } from "@/types";

export type LocalCartItem = {
  variantId: number;
  productId: number;
  productName: string;
  productSlug: string;
  image: ProductImageInfo;
  variant: ProductVariantInfo;
  quantity: number;
};

type CartContextValue = {
  items: LocalCartItem[];
  totalItems: number;
  subtotal: number;
  addItem: (item: Omit<LocalCartItem, "quantity">, quantity?: number) => void;
  updateQuantity: (variantId: number, quantity: number) => void;
  removeItem: (variantId: number) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

const STORAGE_KEY = "stanmore_cart_v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<LocalCartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setItems(parsed);
      }
    } catch {
      // ignore invalid storage
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage quota
    }
  }, [items, hydrated]);

  const addItem = useCallback(
    (newItem: Omit<LocalCartItem, "quantity">, quantity = 1) => {
      setItems((prev) => {
        const existing = prev.find((i) => i.variantId === newItem.variantId);
        if (existing) {
          return prev.map((i) =>
            i.variantId === newItem.variantId
              ? { ...i, quantity: Math.min(i.quantity + quantity, i.variant.stock) }
              : i
          );
        }
        return [...prev, { ...newItem, quantity: Math.min(quantity, newItem.variant.stock) }];
      });
    },
    []
  );

  const updateQuantity = useCallback((variantId: number, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((i) => i.variantId !== variantId));
      return;
    }
    setItems((prev) =>
      prev.map((i) =>
        i.variantId === variantId
          ? { ...i, quantity: Math.min(quantity, i.variant.stock) }
          : i
      )
    );
  }, []);

  const removeItem = useCallback((variantId: number) => {
    setItems((prev) => prev.filter((i) => i.variantId !== variantId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = items.reduce((sum, i) => sum + i.variant.price * i.quantity, 0);

  return (
    <CartContext.Provider
      value={{ items, totalItems, subtotal, addItem, updateQuantity, removeItem, clearCart }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
