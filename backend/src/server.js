const express = require("express");
const cors = require("cors");
require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });

const connectDB = require("./config/db");
const productRoutes = require("./routes/productRoutes");
const orderRoutes = require("./routes/orderRoutes");
const authRoutes = require("./routes/authRoutes");

const app = express()

if (!process.env.JWT_SECRET || process.env.JWT_SECRET === "replace_with_a_long_random_secret") {
  console.warn("WARNING: JWT_SECRET is not set. Using an insecure local secret. Set it before deploying.")
};

const allowedOrigins = (process.env.FRONTEND_URL || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .concat(["http://localhost:5173", "http://127.0.0.1:5173", "https://jimnera.onrender.com"]);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error("Origin not allowed"));
  }
}));
app.use(express.json({ limit: "5mb" }));

app.use("/.well-known", express.static(require("path").join(__dirname, "../../frontend/dist/.well-known")));
const dist = require("path").join(__dirname, "../../frontend/dist");
app.use(express.static(dist));
app.use((req, res, next) => {
  if (req.method === "GET" && !req.path.startsWith("/api")) {
    return res.sendFile(require("path").join(dist, "index.html"));
  }
  next();
});

app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/auth", authRoutes);

app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

app.use((error, req, res, next) => {
  if (error?.message === "Origin not allowed") {
    return res.status(403).json({ message: "Origin not allowed" });
  }
  console.error(error);
  res.status(500).json({ message: "Internal server error" });
});

const startServer = async () => {
  try {
    await connectDB();
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
  }

  const port = process.env.PORT || 5000;
  app.listen(port, () => {
    console.log(`Jimnera server running at http://localhost:${port}`);
  });
};

startServer();
