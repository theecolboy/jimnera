const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");
const requireAdmin = require("../middleware/auth");
const store = require("../config/fallbackStore");

const router = express.Router();

const isMongoConnected = () => mongoose.connection.readyState === 1;

const defaultProducts = [
  {
    name: "Men's Premium Boxers",
    description: "Soft everyday cotton boxers.",
    category: "Men",
    price: 1200,
    images: ["https://placehold.co/600x600/png?text=Mens+Boxers"],
    sizes: ["S", "M", "L", "XL"],
    colors: ["Black", "Grey"],
    stock: 25,
    featured: true
  },
  {
    name: "Women's Premium Panties",
    description: "Comfortable premium underwear.",
    category: "Women",
    price: 800,
    images: ["https://placehold.co/600x600/png?text=Womens+Panties"],
    sizes: ["S", "M", "L", "XL"],
    colors: ["Pink", "Black"],
    stock: 30,
    featured: true
  }
];

const seedFallback = () => {
  if (store.seeded) return;
  store.products.push(...defaultProducts);
  store.seeded = true;
  store.persist();
};

const newId = (prefix) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

router.get("/", async (req, res) => {
  try {
    if (!isMongoConnected()) {
      seedFallback();
      let products = [...store.products];
      if (req.query.category) products = products.filter((product) => product.category === req.query.category);
      if (req.query.featured === "true") products = products.filter((product) => product.featured === true);
      return res.json(products);
    }

    const query = {};
    if (req.query.category) query.category = req.query.category;
    if (req.query.featured === "true") query.featured = true;
    const products = await Product.find(query).sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/:id", async (req, res) => {
  if (!isMongoConnected()) {
    const product = store.products.find((item) => item._id === req.params.id);
    return product ? res.json(product) : res.status(404).json({ message: "Product not found" });
  }

  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid product ID" });
    }
    const product = await Product.findById(req.params.id);
    return product ? res.json(product) : res.status(404).json({ message: "Product not found" });
  } catch (error) {
    res.status(400).json({ message: "Invalid product ID" });
  }
});

router.post("/", requireAdmin, async (req, res) => {
  if (!isMongoConnected()) {
    const product = {
      _id: newId("local"),
      ...req.body,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    store.products.unshift(product);
    store.persist();
    return res.status(201).json(product);
  }

  try {
    const product = await Product.create(req.body);
    res.status(201).json(product);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.put("/:id", requireAdmin, async (req, res) => {
  if (!isMongoConnected()) {
    const index = store.products.findIndex((item) => item._id === req.params.id);
    if (index === -1) return res.status(404).json({ message: "Product not found" });
    store.products[index] = {
      ...store.products[index],
      ...req.body,
      updatedAt: new Date().toISOString()
    };
    store.persist();
    return res.json(store.products[index]);
  }

  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    return product ? res.json(product) : res.status(404).json({ message: "Product not found" });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.delete("/:id", requireAdmin, async (req, res) => {
  if (!isMongoConnected()) {
    const exists = store.products.some((item) => item._id === req.params.id);
    if (!exists) return res.status(404).json({ message: "Product not found" });
    store.products = store.products.filter((item) => item._id !== req.params.id);
    store.persist();
    return res.json({ message: "Product deleted successfully" });
  }

  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    return product ? res.json({ message: "Product deleted successfully" }) : res.status(404).json({ message: "Product not found" });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;