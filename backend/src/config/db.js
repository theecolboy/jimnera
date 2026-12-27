const mongoose = require("mongoose");

const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    console.log("MONGO_URI is not set; using fallback sample products.");
    return false;
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log("MongoDB connected successfully!");
  return true;
};

module.exports = connectDB;
