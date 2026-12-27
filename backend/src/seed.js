const mongoose = require("mongoose");
require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const Product = require("./models/Product");

const products = [
  {
    name: "Men's Premium Boxers",
    description: "Soft, breathable everyday cotton boxers with a comfortable fit.",
    category: "Men",
    price: 1200,
    images: ["https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=85"],
    sizes: ["S", "M", "L", "XL"],
    colors: ["Black", "Grey"],
    stock: 25,
    featured: true
  },
  {
    name: "Women's Premium Panties",
    description: "Smooth, comfortable premium underwear made for all-day wear.",
    category: "Women",
    price: 800,
    images: ["https://images.unsplash.com/photo-1582418702059-97ebafb35d09?auto=format&fit=crop&w=900&q=85"],
    sizes: ["S", "M", "L", "XL"],
    colors: ["Pink", "White"],
    stock: 30,
    featured: true
  },
  {
    name: "Classic Cotton T-Shirt",
    description: "A sturdy everyday tee in soft, breathable cotton.",
    category: "Men",
    price: 900,
    images: ["https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=85"],
    sizes: ["S", "M", "L", "XL"],
    colors: ["White", "Black"],
    stock: 40,
    featured: false
  },
  {
    name: "Everyday Leggings",
    description: "Flexible, comfortable leggings for work and relax.",
    category: "Women",
    price: 1400,
    images: ["https://images.unsplash.com/photo-1591688478320-c73005e0366f?auto=format&fit=crop&w=900&q=85"],
    sizes: ["S", "M", "L"],
    colors: ["Black", "Navy"],
    stock: 18,
    featured: true
  }
];

const seed = async () => {
  if (!process.env.MONGO_URI) {
    console.error("MONGO_URI is not set. Add your MongoDB Atlas connection string to backend/.env first.");
    process.exit(1);
  }

  try {
    await mongoose.connect(process.env.MONGO_URI);
    const count = await Product.countDocuments();
    if (count > 0) {
      console.log(`Database already has ${count} products. Nothing to seed.`);
    } else {
      await Product.insertMany(products);
      console.log(`Seeded ${products.length} products.`);
    }
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("Seed failed:", error.message);
    process.exit(1);
  }
};

seed();