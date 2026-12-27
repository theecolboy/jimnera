const jwt = require("jsonwebtoken");

const requireAdmin = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Admin authorization required" });
  }

  try {
    const secret = process.env.JWT_SECRET && process.env.JWT_SECRET !== "replace_with_a_long_random_secret"
      ? process.env.JWT_SECRET
      : "local-jimnera-secret";
    const decoded = jwt.verify(header.slice(7), secret);
    if (decoded.role !== "admin") {
      return res.status(403).json({ message: "Admin access required" });
    }
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ message: "Invalid or expired token" });
  }
};

module.exports = requireAdmin;
