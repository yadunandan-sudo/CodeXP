import dns from "node:dns";

import mongoose from "mongoose";

import { config } from "./env.js";

export const connectDatabase = async () => {
  try {
    if (config.dnsServers.length > 0) {
      dns.setServers(config.dnsServers);
      console.log(`Using DNS servers: ${config.dnsServers.join(", ")}`);
    }

    const connection = await mongoose.connect(config.mongoUri);
    console.log(`MongoDB connected: ${connection.connection.host}`);
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    throw error;
  }
};
