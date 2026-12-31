const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const User = require("../models/User");
const requireAdmin = require("../middleware/auth");
const store = require("../config/fallbackStore");

const router = express.Router();

const getSecret = () => process.env.JWT_SECRET && process.env.JWT_SECRET !== "replace_with_a_long_random_secret"
  ? process.env.JWT_SECRET
  : "local-jimnera-secret";

const validateRegistration = ({ name, email, password }) => {
  if (!name || !email || !password) return "Name, email and password are required";
  if (password.length < 6) return "Password must be at least 6 characters";
  return null;
};

router.post("/register", (req, res, next) => process.env.ALLOW_REGISTRATION === "true" ? next() : res.status(403).json({ message: "Registration is closed" }));
router.post("/register", async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    try {
      const error = validateRegistration(req.body);
      if (error) return res.status(400).json({ message: error });

      const { name, email, password } = req.body;
      const normalizedEmail = email.trim().toLowerCase();
      if (store.admins.some((admin) => admin.email === normalizedEmail)) {
        return res.status(409).json({ message: "Email is already registered" });
      }

      const admin = {
        name: name.trim(),
        email: normalizedEmail,
        password: await bcrypt.hash(password, 12),
        createdAt: new Date().toISOString()
      };
      store.admins.push(admin);
      store.persist();
      return res.status(201).json({ name: admin.name, email: admin.email });
    } catch (error) {
      return res.status(400).json({ message: error.message });
    }
  }

  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: "Name, email and password are required" });
    if (password.length < 6) return res.status(400).json({ message: "Password must be at least 6 characters" });
    if (await User.findOne({ email })) return res.status(409).json({ message: "Email is already registered" });

    const user = await User.create({ name, email, password: await bcrypt.hash(password, 12), role: "admin" });
    res.status(201).json({ id: user._id, name: user.name, email: user.email });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.post("/login", async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    try {
      const { email, password } = req.body;
      const normalizedEmail = email?.trim().toLowerCase();
      const admin = store.admins.find((item) => item.email === normalizedEmail);
      if (!admin || !(await bcrypt.compare(password || "", admin.password))) {
        return res.status(401).json({ message: "Invalid email or password" });
      }

      const token = jwt.sign({ id: "local-admin", role: "admin", email: admin.email }, getSecret(), { expiresIn: "12h" });
      return res.json({ token, user: { id: "local-admin", name: admin.name, email: admin.email, role: "admin" } });
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  }

  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = jwt.sign({ id: user._id, role: user.role }, getSecret(), { expiresIn: "12h" });
    res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put("/password", requireAdmin, async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    return res.status(400).json({ message: "Current and new password are required" });
  }
  if (newPassword.length < 6) {
    return res.status(400).json({ message: "New password must be at least 6 characters" });
  }

  try {
    if (mongoose.connection.readyState === 1) {
      const user = await User.findById(req.user.id);
      if (!user) return res.status(404).json({ message: "User not found" });
      if (!(await bcrypt.compare(currentPassword, user.password))) {
        return res.status(401).json({ message: "Current password is incorrect" });
      }
      user.password = await bcrypt.hash(newPassword, 12);
      await user.save();
      return res.json({ message: "Password updated successfully" });
    }

    const admin = store.admins.find((item) => item.email === req.user.email)
      || (store.admins.length === 1 ? store.admins[0] : null)
    if (!admin) return res.status(404).json({ message: "Admin not found" })
    if (!(await bcrypt.compare(currentPassword, admin.password))) {
      return res.status(401).json({ message: "Current password is incorrect" });
    }
    admin.password = await bcrypt.hash(newPassword, 12);
    store.persist();
    return res.json({ message: "Password updated successfully" });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;