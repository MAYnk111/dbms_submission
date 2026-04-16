export interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
  image: string;
  category: string;
  rating: number;
  stock: number;
  status: "draft" | "published" | "out_of_stock";
}

export const PRODUCTS: Product[] = [
  {
    id: "1",
    name: "Quantum Pro Headphones",
    price: 349,
    description: "Immersive spatial audio with adaptive noise cancellation. Crafted with premium materials for all-day comfort.",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&h=600&fit=crop",
    category: "Audio",
    rating: 4.8,
    stock: 24,
    status: "published",
  },
  {
    id: "2",
    name: "NeonWave Keyboard",
    price: 199,
    description: "Mechanical gaming keyboard with per-key RGB and hot-swappable switches. Built for speed.",
    image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&h=600&fit=crop",
    category: "Peripherals",
    rating: 4.6,
    stock: 42,
    status: "published",
  },
  {
    id: "3",
    name: "Prism Ultra Monitor",
    price: 899,
    description: "4K OLED display with 240Hz refresh rate and 0.1ms response time. Colors that pop.",
    image: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=600&h=600&fit=crop",
    category: "Displays",
    rating: 4.9,
    stock: 8,
    status: "published",
  },
  {
    id: "4",
    name: "Nebula Smart Watch",
    price: 449,
    description: "Advanced health tracking with holographic display. Titanium body, sapphire crystal.",
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&h=600&fit=crop",
    category: "Wearables",
    rating: 4.7,
    stock: 15,
    status: "published",
  },
  {
    id: "5",
    name: "Flux Wireless Charger",
    price: 79,
    description: "15W fast charging with ambient LED ring. Charges through cases up to 6mm thick.",
    image: "https://images.unsplash.com/photo-1608042314453-ae338d80c427?w=600&h=600&fit=crop",
    category: "Accessories",
    rating: 4.4,
    stock: 67,
    status: "published",
  },
  {
    id: "6",
    name: "Stealth Gaming Mouse",
    price: 129,
    description: "26K DPI optical sensor with zero-lag wireless. Weighs just 58g for lightning-fast flicks.",
    image: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=600&h=600&fit=crop",
    category: "Peripherals",
    rating: 4.5,
    stock: 38,
    status: "published",
  },
  {
    id: "7",
    name: "Echo Studio Speaker",
    price: 249,
    description: "360° immersive sound with room-sensing technology. Deep bass meets crystal clarity.",
    image: "https://images.unsplash.com/photo-1545454675-3531b543be5d?w=600&h=600&fit=crop",
    category: "Audio",
    rating: 4.3,
    stock: 0,
    status: "out_of_stock",
  },
  {
    id: "8",
    name: "Phantom VR Headset",
    price: 599,
    description: "Next-gen mixed reality with 8K resolution per eye. Step into another dimension.",
    image: "https://images.unsplash.com/photo-1622979135225-d2ba269cf1ac?w=600&h=600&fit=crop",
    category: "VR/AR",
    rating: 4.6,
    stock: 5,
    status: "draft",
  },
];

export const CATEGORIES = ["All", "Audio", "Peripherals", "Displays", "Wearables", "Accessories", "VR/AR"];
