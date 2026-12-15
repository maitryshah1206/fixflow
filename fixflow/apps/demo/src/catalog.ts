export const products = [
  {
    id: "studio",
    name: "Studio 01 headphones",
    category: "Audio",
    price: 2499,
    color: "Forest green",
    bg: "#e1ebe2",
    description:
      "Soft over-ear cushions and a folding headband for long playlists and quiet commutes.",
    specs: ["40 mm drivers", "32-hour battery", "USB-C charging"],
  },
  {
    id: "keys",
    name: "Forma keyboard",
    category: "Desk",
    price: 3299,
    color: "Sand & clay",
    bg: "#f3e9dc",
    description:
      "A compact mechanical board with a warm palette and a satisfying, quiet key feel.",
    specs: ["75% layout", "Tactile switches", "Wireless or USB-C"],
  },
  {
    id: "beam",
    name: "Beam desk lamp",
    category: "Desk",
    price: 1899,
    color: "Apricot",
    bg: "#f9e6dc",
    description:
      "A soft pool of light for the reading corner. Tilt the shade to direct the glow.",
    specs: ["Warm LED", "Three brightness levels", "Powder-coated metal"],
  },
  {
    id: "sound",
    name: "Pebble speaker",
    category: "Audio",
    price: 1599,
    color: "Midnight blue",
    bg: "#e1e9f4",
    description:
      "A portable fabric-wrapped speaker with room-filling sound and a carry loop.",
    specs: ["12-hour battery", "Stereo pairing", "Splash resistant"],
  },
  {
    id: "time",
    name: "Pace watch",
    category: "Everyday",
    price: 3899,
    color: "Lavender",
    bg: "#ede8f4",
    description:
      "A lightweight everyday watch with a flexible strap and a clean analog face.",
    specs: ["38 mm case", "Silicone strap", "Quartz movement"],
  },
  {
    id: "book",
    name: "Field notebook",
    category: "Everyday",
    price: 499,
    color: "Moss",
    bg: "#e9ecd9",
    description:
      "A clothbound notebook for sketches, daily lists and ideas worth keeping.",
    specs: ["A5 format", "160 dotted pages", "Elastic closure"],
  },
];
export type Product = (typeof products)[number];
export const scenarios = {
  checkout: [
    "Checkout failure",
    "Place an order to simulate a 503 service error.",
  ],
  cart: [
    "Cart failure",
    "Adding a product simulates a 409 inventory conflict.",
  ],
  coupon: [
    "Coupon failure",
    "Apply FLOW10 to simulate a 422 validation error.",
  ],
  image: ["Image failure", "Open a product to simulate a missing image (404)."],
  none: [
    "No failures",
    "Complete an order with fictional shipping and payment details.",
  ],
};
export type Scenario = keyof typeof scenarios;
export type Bag = Record<string, number>;
export function restoreBag(raw: unknown): Bag {
  const bag: Bag = {};
  if (raw && typeof raw === "object")
    for (const { id } of products) {
      const n = (raw as Bag)[id];
      if (Number.isInteger(n) && n > 0 && n <= 9) bag[id] = n;
    }
  return bag;
}
export function summary(bag: Bag, coupon: boolean, express: boolean) {
  const items = products.filter((p) => bag[p.id] > 0);
  const subtotal = items.reduce((total, p) => total + p.price * bag[p.id], 0);
  const count = items.reduce((total, p) => total + bag[p.id], 0);
  const discount = coupon ? Math.round(subtotal * 0.1) : 0;
  const shipping = express && count ? 149 : 0;
  return {
    items,
    count,
    subtotal,
    discount,
    shipping,
    total: subtotal - discount + shipping,
  };
}
export const money = (amount: number) => "₹" + amount.toLocaleString("en-IN");
