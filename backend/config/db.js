require("dotenv").config();

const mongoose = require("mongoose");

const DEFAULT_URI = "mongodb://127.0.0.1:27017/xpcode";

async function connectDB() {
  const uri = process.env.MONGODB_URI || DEFAULT_URI;

  mongoose.set("strictQuery", true);

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });

    console.log(
      `[xpcode] MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`,
    );
  } catch (err) {
    console.error("[xpcode] MongoDB connection error:", err.message);
    if (err.message?.includes("auth") || err.codeName === "AtlasError") {
      console.error(
        "[xpcode] Check backend/.env MONGODB_URI username/password. Atlas is rejecting these credentials.",
      );
    }
    throw err;
  }

  mongoose.connection.on("disconnected", () => {
    console.warn("[xpcode] MongoDB disconnected");
  });
}

async function disconnectDB() {
  await mongoose.disconnect();
}

module.exports = { connectDB, disconnectDB };
