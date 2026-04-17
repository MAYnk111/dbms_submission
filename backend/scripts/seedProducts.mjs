import dotenv from "dotenv";
import mysql from "mysql2/promise";

dotenv.config();

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

try {
  const [statusColumn] = await pool.query(
    `SHOW COLUMNS FROM products LIKE 'status'`
  );

  if (statusColumn.length === 0) {
    await pool.query(
      "ALTER TABLE products ADD COLUMN status ENUM('draft','published','out_of_stock') DEFAULT 'published' AFTER stock"
    );
  }

  const [sellerRows] = await pool.query("SELECT id FROM users WHERE role = 'seller' ORDER BY id ASC LIMIT 1");
  if (sellerRows.length === 0) {
    console.log("No seller user found. Create a seller account first.");
    process.exit(0);
  }

  const sellerId = sellerRows[0].id;
  const [productRows] = await pool.query("SELECT COUNT(*) AS count FROM products");

  if (Number(productRows[0].count) >= 30) {
    console.log("Products already sufficient");
    process.exit(0);
  }

  const products = [
    ["Gaming Chair Pro", "Ergonomic mesh chair with lumbar support", 12999, 14, "published", "https://images.unsplash.com/photo-1580480055273-228ff5388ef8?w=800&h=800&fit=crop"],
    ["Office Table Prime", "Engineered wood work desk", 8999, 8, "published", "https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=800&h=800&fit=crop"],
    ["Noise Cancelling Headphones", "Over-ear wireless ANC headphones", 5499, 22, "published", "https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=800&h=800&fit=crop"],
    ["Laptop Stand Flex", "Adjustable aluminum laptop riser", 1499, 30, "published", "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&h=800&fit=crop"],
    ["Mechanical Keyboard X", "Hot-swappable 75% RGB keyboard", 3999, 16, "published", "https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?w=800&h=800&fit=crop"],
    ["Gaming Mouse Air", "Ultra-light wireless gaming mouse", 2799, 25, "published", "https://images.unsplash.com/photo-1527814050087-3793815479db?w=800&h=800&fit=crop"],
    ["4K Monitor 27", "27-inch IPS 4K UHD monitor", 22999, 6, "published", "https://images.unsplash.com/photo-1527443195645-1133f7f28990?w=800&h=800&fit=crop"],
    ["Webcam Studio", "1080p auto-focus streaming webcam", 3199, 18, "published", "https://images.unsplash.com/photo-1587825140708-dfaf72ae4b04?w=800&h=800&fit=crop"],
    ["USB-C Hub 8-in-1", "Multiport dock with HDMI and PD", 2499, 27, "published", "https://images.unsplash.com/photo-1625842268584-8f3296236761?w=800&h=800&fit=crop"],
    ["Portable SSD 1TB", "NVMe portable storage drive", 6999, 12, "published", "https://images.unsplash.com/photo-1597852074816-d933c7d2b988?w=800&h=800&fit=crop"],
    ["Smartwatch Pulse", "Fitness and heart-rate tracking watch", 7999, 9, "published", "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&h=800&fit=crop"],
    ["Bluetooth Speaker Mini", "Portable stereo speaker", 2199, 20, "published", "https://images.unsplash.com/photo-1545454675-3531b543be5d?w=800&h=800&fit=crop"],
    ["Action Camera 4K", "Waterproof sports action camera", 11499, 7, "published", "https://images.unsplash.com/photo-1502982720700-bfff97f2ecac?w=800&h=800&fit=crop"],
    ["Wireless Charger Pad", "15W fast wireless charging pad", 1199, 24, "published", "https://images.unsplash.com/photo-1587033411391-5d9e51cce126?w=800&h=800&fit=crop"],
    ["Desk Lamp LED", "Dimmable LED desk lamp", 1799, 13, "published", "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=800&h=800&fit=crop"],
    ["Tablet 11", "11-inch productivity tablet", 27999, 5, "published", "https://images.unsplash.com/photo-1546054454-aa26e2b734c7?w=800&h=800&fit=crop"],
    ["Stylus Pen Pro", "Pressure-sensitive active stylus", 2499, 17, "published", "https://images.unsplash.com/photo-1580910051074-3eb694886505?w=800&h=800&fit=crop"],
    ["Router AX3000", "Dual-band Wi-Fi 6 router", 6499, 10, "published", "https://images.unsplash.com/photo-1593640495253-23196b27a87f?w=800&h=800&fit=crop"],
    ["Gaming Controller", "Wireless controller with haptics", 4599, 14, "published", "https://images.unsplash.com/photo-1580327332925-a10e6cb11baa?w=800&h=800&fit=crop"],
    ["Monitor Arm Dual", "Dual monitor desk mount", 3599, 4, "published", "https://images.unsplash.com/photo-1489515217757-5fd1be406fef?w=800&h=800&fit=crop"],
    ["Microphone USB", "Cardioid USB condenser mic", 5299, 3, "published", "https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=800&h=800&fit=crop"],
    ["Tripod Carbon", "Lightweight camera tripod", 4199, 2, "published", "https://images.unsplash.com/photo-1520681279154-51fdd6e4d2f8?w=800&h=800&fit=crop"],
    ["VR Headset Neo", "Immersive standalone VR headset", 34999, 0, "out_of_stock", "https://images.unsplash.com/photo-1622979135225-d2ba269cf1ac?w=800&h=800&fit=crop"],
    ["Drone Mini", "Foldable camera drone", 25999, 1, "published", "https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=800&h=800&fit=crop"],
    ["Smart Plug", "Wi-Fi enabled smart plug", 999, 40, "published", "https://images.unsplash.com/photo-1558002038-1055907df827?w=800&h=800&fit=crop"],
    ["Air Purifier Home", "HEPA smart air purifier", 8999, 7, "published", "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800&h=800&fit=crop"],
    ["Projector Lite", "Portable 1080p smart projector", 18999, 5, "published", "https://images.unsplash.com/photo-1517336714739-489689fd1ca8?w=800&h=800&fit=crop"],
    ["Keyboard Wrist Rest", "Memory foam ergonomic rest", 799, 28, "published", "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=800&h=800&fit=crop"],
    ["Cable Organizer Kit", "Magnetic desk cable clips", 499, 55, "draft", "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&h=800&fit=crop"],
    ["Standing Desk", "Electric height adjustable desk", 32999, 6, "published", "https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=800&h=800&fit=crop"],
  ];

  const missingCount = 30 - Number(productRows[0].count);
  const rowsToInsert = products.slice(0, Math.max(missingCount, 0));

  for (const [name, description, price, stock, status, image] of rowsToInsert) {
    await pool.query(
      `INSERT INTO products (name, description, price, stock, status, image, seller_id)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [name, description, price, stock, status, image, sellerId]
    );
  }

  console.log(`Seeded ${rowsToInsert.length} sample products`);
} finally {
  await pool.end();
}
