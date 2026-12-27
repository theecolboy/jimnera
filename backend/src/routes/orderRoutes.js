const express = require("express");
const mongoose = require("mongoose");
const Order = require("../models/Order");
const requireAdmin = require("../middleware/auth");
const store = require("../config/fallbackStore");

const router = express.Router();

const isMongoConnected = () => mongoose.connection.readyState === 1;

const newId = (prefix) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

const validateOrder = ({ customerName, phone, address, items }) => {
  if (!customerName || !phone || !address || !Array.isArray(items) || items.length === 0) {
    return "Customer details and at least one item are required";
  }
  return null;
};

router.post("/", async (req, res) => {
  const error = validateOrder(req.body);
  if (error) return res.status(400).json({ message: error });

  if (!isMongoConnected()) {
    try {
      const { customerName, phone, address, items } = req.body;
      const totalAmount = items.reduce((total, item) => total + Number(item.price) * Number(item.quantity || 1), 0);
      const order = {
        _id: newId("sale"),
        customerName,
        phone,
        address,
        items,
        totalAmount,
        status: "Pending",
        paymentStatus: "Unpaid",
        createdAt: new Date().toISOString()
      };
      store.orders.unshift(order);
      store.persist();
      return res.status(201).json(order);
    } catch (error) {
      return res.status(400).json({ message: error.message });
    }
  }

  try {
    const { customerName, phone, address, items } = req.body;
    const totalAmount = items.reduce((total, item) => total + Number(item.price) * Number(item.quantity || 1), 0);
    const order = await Order.create({ customerName, phone, address, items, totalAmount });
    res.status(201).json(order);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.get("/", requireAdmin, async (req, res) => {
  if (!isMongoConnected()) return res.json(store.orders);
  try {
    res.json(await Order.find().populate("items.product").sort({ createdAt: -1 }));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.patch("/:id/status", requireAdmin, async (req, res) => {
  if (!isMongoConnected()) {
    const index = store.orders.findIndex((order) => order._id === req.params.id);
    if (index === -1) return res.status(404).json({ message: "Order not found" });
    store.orders[index] = {
      ...store.orders[index],
      ...req.body,
      updatedAt: new Date().toISOString()
    };
    store.persist();
    return res.json(store.orders[index]);
  }

  try {
    const order = await Order.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    return order ? res.json(order) : res.status(404).json({ message: "Order not found" });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;