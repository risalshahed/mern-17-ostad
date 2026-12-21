import { connectDB } from "@/lib/db";
import { success, error } from "@/lib/response";
import Product from "@/models/Product";
import User from "@/models/User";

const img = (name) => `https://picsum.photos/seed/${name}/600/600`;

const products = [
  { name: "Classic Cotton T-Shirt", description: "Soft 100% cotton t-shirt for everyday wear.", price: 450, category: "clothing", image: img("tshirt"), stock: 50 },
  { name: "Slim Fit Denim Jeans", description: "Comfortable stretch denim with a modern slim fit.", price: 1650, category: "clothing", image: img("jeans"), stock: 30 },
  { name: "Wireless Earbuds", description: "Bluetooth 5.3 earbuds with 24-hour battery life.", price: 2200, category: "electronics", image: img("earbuds"), stock: 25 },
  { name: "Smart Watch", description: "Fitness tracking, heart rate and notifications.", price: 3500, category: "electronics", image: img("smartwatch"), stock: 15 },
  { name: "Leather Wallet", description: "Genuine leather bifold wallet with card slots.", price: 850, category: "accessories", image: img("wallet"), stock: 40 },
  { name: "Travel Backpack", description: "Water-resistant 30L backpack with laptop sleeve.", price: 1950, category: "accessories", image: img("backpack"), stock: 20 },
  { name: "Ceramic Coffee Mug", description: "350ml ceramic mug, microwave and dishwasher safe.", price: 300, category: "home", image: img("mug"), stock: 60 },
  { name: "Desk Lamp", description: "LED desk lamp with adjustable brightness.", price: 1200, category: "home", image: img("lamp"), stock: 18 },
];

const demoUsers = [
  { name: "Demo Admin", email: "admin@shop.com", password: "admin123", role: "admin" },
  { name: "Demo Customer", email: "user@shop.com", password: "user123", role: "customer" },
];

export async function GET() {
  if (process.env.NODE_ENV !== "development") {
    return error("Seeding is only allowed in development", 403);
  }

  try {
    await connectDB();

    await Product.deleteMany({});
    // create() runs save hooks, so slugs are generated
    const created = await Product.create(products);

    const users = [];
    for (const u of demoUsers) {
      const exists = await User.findOne({ email: u.email });
      if (!exists) {
        await User.create(u); // password hashed by pre-save hook
        users.push(`${u.email} created`);
      } else {
        users.push(`${u.email} already exists`);
      }
    }

    return success({ products: created.length, users }, 201);
  } catch (err) {
    console.error("Seed failed:", err);
    return error(err.message || "Seed failed", 500);
  }
}
