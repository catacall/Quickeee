export type ProductCategory =
  | "Footwear"
  | "Carry"
  | "Audio & Desk"
  | "Home Rituals";

export interface Product {
  id: string;
  brand: string;
  name: string;
  category: ProductCategory;
  variantLabel: string;
  variants: string[];
  price: number;
  mrp: number;
  discountPercent: number;
  image: string;
  description: string;
}

const makeProduct = (data: Omit<Product, "discountPercent">): Product => ({
  ...data,
  discountPercent: Math.round(((data.mrp - data.price) / data.mrp) * 100),
});

export const CATEGORIES: ProductCategory[] = [
  "Footwear",
  "Carry",
  "Audio & Desk",
  "Home Rituals",
];

export const PRODUCTS: Product[] = [
  // --- Footwear ---
  makeProduct({
    id: "prod-01",
    brand: "SOLA",
    name: "Terra Suede Runner",
    category: "Footwear",
    variantLabel: "Size",
    variants: ["UK 7", "UK 8", "UK 9", "UK 10"],
    price: 3499,
    mrp: 4999,
    image: "https://picsum.photos/seed/terra-runner/800/1000",
    description:
      "Low-profile recycled suede sneaker with a sculpted EVA midsole.",
  }),
  makeProduct({
    id: "prod-02",
    brand: "KORA",
    name: "Cloudfoam Recovery Slide",
    category: "Footwear",
    variantLabel: "Size",
    variants: ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10"],
    price: 899,
    mrp: 1499,
    image: "https://picsum.photos/seed/recovery-slide/800/1000",
    description: "Contoured waterproof slide built for post-run comfort.",
  }),
  makeProduct({
    id: "prod-03",
    brand: "SOLA",
    name: "Canvas High-Top Studio",
    category: "Footwear",
    variantLabel: "Size",
    variants: ["UK 7", "UK 8", "UK 9", "UK 10"],
    price: 2299,
    mrp: 3299,
    image: "https://picsum.photos/seed/canvas-hightop/800/1000",
    description:
      "Heavyweight 14oz organic cotton canvas with vulcanized foxing.",
  }),

  // --- Carry ---
  makeProduct({
    id: "prod-04",
    brand: "MONO",
    name: "Transit 22L Rolltop Pack",
    category: "Carry",
    variantLabel: "Color",
    variants: ["Charcoal", "Burnt Clay", "Olive Drab"],
    price: 2799,
    mrp: 4299,
    image: "https://picsum.photos/seed/rolltop-pack/800/1000",
    description:
      "Weather-resistant Cordura backpack with a padded 16-inch laptop sleeve.",
  }),
  makeProduct({
    id: "prod-05",
    brand: "MONO",
    name: "Ripstop Crossbody Sling",
    category: "Carry",
    variantLabel: "Color",
    variants: ["Matte Black", "Stone", "Rust"],
    price: 1299,
    mrp: 1999,
    image: "https://picsum.photos/seed/crossbody-sling/800/1000",
    description:
      "Everyday 4L sling with magnetic Fidlock buckle and hidden passport pocket.",
  }),
  makeProduct({
    id: "prod-06",
    brand: "TACTILE",
    name: "Minimal Bifold Card Wallet",
    category: "Carry",
    variantLabel: "Color",
    variants: ["Espresso", "Tan", "Obsidian"],
    price: 749,
    mrp: 1199,
    image: "https://picsum.photos/seed/card-wallet/800/1000",
    description:
      "Full-grain vegetable-tanned leather slim wallet holding up to 8 cards.",
  }),
  makeProduct({
    id: "prod-07",
    brand: "MONO",
    name: "Weekender Duffel 40L",
    category: "Carry",
    variantLabel: "Color",
    variants: ["Slate Black", "Sand", "Forest"],
    price: 5299,
    mrp: 7499,
    image: "https://picsum.photos/seed/weekender-duffel/800/1000",
    description:
      "Cabin-sized waxed canvas duffel with trolley sleeve and shoe compartment.",
  }),

  // --- Audio & Desk ---
  makeProduct({
    id: "prod-08",
    brand: "KEYLAB",
    name: "K65 Mechanical Keyboard",
    category: "Audio & Desk",
    variantLabel: "Switch",
    variants: ["Tactile Brown", "Linear Red", "Silent Peach"],
    price: 5999,
    mrp: 8499,
    image: "https://picsum.photos/seed/mech-keyboard/800/1000",
    description:
      "Hot-swappable 65% aluminum board with PBT keycaps and tri-mode wireless.",
  }),
  makeProduct({
    id: "prod-09",
    brand: "FORMA",
    name: "Wool Felt Desk Mat",
    category: "Audio & Desk",
    variantLabel: "Color",
    variants: ["Anthracite", "Heather Grey", "Warm Oatmeal"],
    price: 949,
    mrp: 1599,
    image: "https://picsum.photos/seed/desk-mat/800/1000",
    description:
      "Merino wool blend desk pad (90 × 40 cm) with non-slip cork base.",
  }),
  makeProduct({
    id: "prod-10",
    brand: "SONIC",
    name: "Loop Over-Ear Headphones",
    category: "Audio & Desk",
    variantLabel: "Color",
    variants: ["Matte Black", "Silver Mist", "Terracotta"],
    price: 4499,
    mrp: 6999,
    image: "https://picsum.photos/seed/headphones/800/1000",
    description:
      "Active noise-cancelling headphones with 42-hour battery and USB-C fast charge.",
  }),
  makeProduct({
    id: "prod-11",
    brand: "FORMA",
    name: "Anodized Laptop Stand",
    category: "Audio & Desk",
    variantLabel: "Finish",
    variants: ["Space Grey", "Brushed Silver"],
    price: 1699,
    mrp: 2499,
    image: "https://picsum.photos/seed/laptop-stand/800/1000",
    description:
      "CNC-milled aluminum riser for ergonomic eye-level desk setups.",
  }),

  // --- Home Rituals ---
  makeProduct({
    id: "prod-12",
    brand: "KILN",
    name: "Speckled Ceramic Pour-Over",
    category: "Home Rituals",
    variantLabel: "Color",
    variants: ["Chalk", "Ash", "Ochre"],
    price: 1199,
    mrp: 1699,
    image: "https://picsum.photos/seed/pourover-dripper/800/1000",
    description:
      "Hand-glazed stoneware V60 dripper paired with a 500ml heat-safe carafe.",
  }),
  makeProduct({
    id: "prod-13",
    brand: "KILN",
    name: "Insulated Travel Tumbler",
    category: "Home Rituals",
    variantLabel: "Color",
    variants: ["Matte Black", "Burnt Orange", "Sage"],
    price: 699,
    mrp: 999,
    image: "https://picsum.photos/seed/travel-tumbler/800/1000",
    description:
      "Double-wall vacuum steel mug (350ml) with ceramic interior coating.",
  }),
  makeProduct({
    id: "prod-14",
    brand: "EMBER",
    name: "Cedar & Vetiver Soy Candle",
    category: "Home Rituals",
    variantLabel: "Size",
    variants: ["200g Standard", "400g Large"],
    price: 599,
    mrp: 899,
    image: "https://picsum.photos/seed/soy-candle/800/1000",
    description:
      "Small-batch hand-poured soy wax candle with a 45-hour clean burn.",
  }),
];
