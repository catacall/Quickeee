//Recomputing totals via one pure function guarantees your numbers match across
// /bag, /coupons, /checkout, and /success

export interface Coupon {
  code: string;
  description: string;
  type: "flat" | "percent";
  value: number; // ₹200 for flat, 15 for percent
  maxDiscount?: number; // e.g. 300 for percent coupons
  minOrder: number;
  expiry: string;
}

export interface CartItem {
  productId: string;
  name: string;
  brand: string;
  image: string;
  variant: string;
  mrp: number;
  price: number;
  qty: number;
}

export const FREE_DELIVERY_THRESHOLD = 999;
export const DELIVERY_FEE = 49;
export const COD_LIMIT = 5000;

export function getCouponDiscount(
  subtotal: number,
  coupon?: Coupon | null,
): number {
  if (!coupon || subtotal < coupon.minOrder) return 0;
  if (coupon.type === "flat") return Math.min(coupon.value, subtotal);
  const raw = Math.round((subtotal * coupon.value) / 100);
  return coupon.maxDiscount ? Math.min(raw, coupon.maxDiscount) : raw;
}

export function calculatePricing(items: CartItem[], coupon?: Coupon | null) {
  const totalMrp = items.reduce((sum, i) => sum + i.mrp * i.qty, 0);
  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const productDiscount = totalMrp - subtotal;
  const couponDiscount = getCouponDiscount(subtotal, coupon);
  const afterCoupon = Math.max(0, subtotal - couponDiscount);
  const deliveryFee =
    items.length === 0 || afterCoupon > FREE_DELIVERY_THRESHOLD
      ? 0
      : DELIVERY_FEE;
  const amountPayable = afterCoupon + deliveryFee;
  const amountForFreeDelivery =
    items.length > 0 && afterCoupon <= FREE_DELIVERY_THRESHOLD
      ? FREE_DELIVERY_THRESHOLD + 1 - afterCoupon
      : 0;

  return {
    totalMrp,
    subtotal,
    productDiscount,
    couponDiscount,
    deliveryFee,
    amountPayable,
    amountForFreeDelivery,
    totalSavings: productDiscount + couponDiscount,
    isCodAllowed: amountPayable > 0 && amountPayable < COD_LIMIT,
  };
}
