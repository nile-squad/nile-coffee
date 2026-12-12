/**
 * The menu. Prices live on the server so the browser can't change them. Prices are in UGX.
 * Drinks have sizes and options; bakery items don't.
 */
export const categories = ["Coffee", "Latte", "Matcha", "Tea", "Bakery"] as const;

export const menu = [
  { id: "iced-latte", name: "Iced Latte", emoji: "🧋", category: "Latte", price: 9000, drink: true, description: "Rich espresso with cold milk, served over ice. Smooth, bold and refreshing." },
  { id: "cappuccino", name: "Cappuccino", emoji: "☕", category: "Coffee", price: 8000, drink: true, description: "Espresso topped with steamed milk and a thick layer of foam." },
  { id: "cold-brew", name: "Cold Brew", emoji: "🥤", category: "Coffee", price: 7500, drink: true, description: "Ugandan Arabica steeped cold for 18 hours. Clean and naturally sweet." },
  { id: "caramel-latte", name: "Caramel Latte", emoji: "🍮", category: "Latte", price: 10000, drink: true, description: "Our latte with house caramel and a drizzle on top." },
  { id: "americano", name: "Americano", emoji: "☕", category: "Coffee", price: 6000, drink: true, description: "Two shots of espresso with hot water. Simple and strong." },
  { id: "mocha", name: "Mocha", emoji: "🍫", category: "Coffee", price: 10000, drink: true, description: "Espresso, chocolate and steamed milk with whipped cream." },
  { id: "matcha-latte", name: "Matcha Latte", emoji: "🍵", category: "Matcha", price: 11000, drink: true, description: "Stone-ground matcha whisked with milk. Earthy and creamy." },
  { id: "african-tea", name: "African Tea", emoji: "🫖", category: "Tea", price: 4000, drink: true, description: "Black tea brewed in milk with ginger and spices, the Kampala way." },
  { id: "croissant", name: "Butter Croissant", emoji: "🥐", category: "Bakery", price: 5000, drink: false, description: "Flaky, buttery and baked fresh every morning." },
  { id: "banana-bread", name: "Banana Bread", emoji: "🍌", category: "Bakery", price: 4500, drink: false, description: "Moist banana bread made with Ugandan bananas." },
] as const;

export const sizes = {
  small: { label: "Small", detail: "250 ml", extra: -1000 },
  medium: { label: "Medium", detail: "350 ml", extra: 0 },
  large: { label: "Large", detail: "450 ml", extra: 2000 },
} as const;

export const milks = ["Whole", "Oat", "Almond", "Soy"] as const;
export const sweetness = ["None", "Less", "Regular", "Extra"] as const;

export type MenuItem = (typeof menu)[number];
export type Size = keyof typeof sizes;

export const findMenuItem = (id: string) => menu.find((item) => item.id === id);

/** The price of one item, including the size. Bakery items ignore size. */
export const unitPrice = (item: MenuItem, size: Size) =>
  item.drink ? item.price + sizes[size].extra : item.price;
