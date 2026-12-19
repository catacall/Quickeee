//Persistent Zustand Store with Hydration Guard (src/store/useCartStore.ts)

"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { CartItem } from "@/lib/pricing";

interface OrderRecord {
  orderId: string;
  amountPaid: number;
  paymentMethod: string;
  timestamp: string;
  items: CartItem[];
  estDelivery: string;
}

interface CartState {
  items: CartItem[];
  appliedCouponCode: string | null;
  lastOrder: OrderRecord | null;
  _hasHydrated: boolean;
  setHasHydrated: (state: boolean) => void;
  addItem: (item: Omit<CartItem, "qty">) => void;
  updateQty: (productId: string, variant: string, delta: number) => void;
  changeVariant: (
    productId: string,
    oldVariant: string,
    newVariant: string,
  ) => void;
  removeItem: (productId: string, variant: string) => void;
  applyCoupon: (code: string) => void;
  removeCoupon: () => void;
  setLastOrder: (order: OrderRecord) => void;
  clearBag: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    set => ({
      items: [],
      appliedCouponCode: null,
      lastOrder: null,
      _hasHydrated: false,
      setHasHydrated: state => set({ _hasHydrated: state }),

      addItem: newItem =>
        set(state => {
          const idx = state.items.findIndex(
            i =>
              i.productId === newItem.productId &&
              i.variant === newItem.variant,
          );
          if (idx > -1) {
            const next = [...state.items];
            next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
            return { items: next };
          }
          return { items: [...state.items, { ...newItem, qty: 1 }] };
        }),

      updateQty: (productId, variant, delta) =>
        set(state => ({
          items: state.items
            .map(i =>
              i.productId === productId && i.variant === variant
                ? { ...i, qty: i.qty + delta }
                : i,
            )
            .filter(i => i.qty > 0),
        })),

      changeVariant: (productId, oldVariant, newVariant) =>
        set(state => {
          if (oldVariant === newVariant) return state;
          const moving = state.items.find(
            i => i.productId === productId && i.variant === oldVariant,
          );
          if (!moving) return state;
          const rest = state.items.filter(
            i => !(i.productId === productId && i.variant === oldVariant),
          );
          const existingTarget = rest.find(
            i => i.productId === productId && i.variant === newVariant,
          );
          if (existingTarget) {
            return {
              items: rest.map(i =>
                i.productId === productId && i.variant === newVariant
                  ? { ...i, qty: i.qty + moving.qty }
                  : i,
              ),
            };
          }
          return { items: [...rest, { ...moving, variant: newVariant }] };
        }),

      removeItem: (productId, variant) =>
        set(state => ({
          items: state.items.filter(
            i => !(i.productId === productId && i.variant === variant),
          ),
        })),

      applyCoupon: code =>
        set({ appliedCouponCode: code.trim().toUpperCase() }),
      removeCoupon: () => set({ appliedCouponCode: null }),
      setLastOrder: order => set({ lastOrder: order }),
      clearBag: () => set({ items: [], appliedCouponCode: null }),
    }),
    {
      name: "quickeee-cart-v1",
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => state => {
        state?.setHasHydrated(true);
      },
    },
  ),
);