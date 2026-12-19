import type { Coupon } from "@/lib/pricing";

export interface ExtendedCoupon extends Coupon {
  title: string;
  terms: string[];
  isExpired?: boolean;
}

export const COUPONS: ExtendedCoupon[] = [
  {
    code: "QUICK200",
    title: "Flat ₹200 Off",
    description: "Save ₹200 instantly on orders above ₹999.",
    type: "flat",
    value: 200,
    minOrder: 999,
    expiry: "31 Dec 2026",
    terms: [
      "Applicable on minimum bag subtotal of ₹999.",
      "Valid once per order; cannot be combined with other codes.",
    ],
  },
  {
    code: "SAVE15",
    title: "15% Off up to ₹300",
    description: "Get 15% off your bag subtotal, capped at ₹300.",
    type: "percent",
    value: 15,
    maxDiscount: 300,
    minOrder: 1299,
    expiry: "31 Jan 2027",
    terms: [
      "Maximum discount capped at ₹300 per order.",
      "Calculated on product subtotal before delivery fee.",
    ],
  },
  {
    code: "CARRY350",
    title: "Flat ₹350 Off",
    description: "Extra ₹350 off on mid-sized orders of ₹2,499 or more.",
    type: "flat",
    value: 350,
    minOrder: 2499,
    expiry: "15 Feb 2027",
    terms: [
      "Valid on all categories including Carry and Footwear.",
      "Automatically removed if bag total drops below ₹2,499.",
    ],
  },
  {
    code: "DROP20",
    title: "20% Off up to ₹800",
    description: "Our biggest drop deal — 20% off orders above ₹3,999.",
    type: "percent",
    value: 20,
    maxDiscount: 800,
    minOrder: 3999,
    expiry: "28 Feb 2027",
    terms: [
      "Maximum discount of ₹800 on orders of ₹3,999+.",
      "Not eligible with expired promotional codes.",
    ],
  },
  {
    code: "STUDIO500",
    title: "Flat ₹500 Off",
    description: "Flat ₹500 off desk & travel upgrades above ₹4,999.",
    type: "flat",
    value: 500,
    minOrder: 4999,
    expiry: "31 Mar 2027",
    terms: [
      "Applicable on bag subtotal of ₹4,999 or higher.",
      "Prepaid orders above ₹5,000 do not qualify for COD.",
    ],
  },
  {
    code: "OLD50",
    title: "Flat ₹50 Off (Expired)",
    description:
      "Past season welcome offer — kept to test expired code errors.",
    type: "flat",
    value: 50,
    minOrder: 499,
    expiry: "01 Nov 2026",
    isExpired: true,
    terms: ["This coupon expired on 01 Nov 2026."],
  },
];
