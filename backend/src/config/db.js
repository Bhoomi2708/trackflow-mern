import dns from "node:dns";
import mongoose from "mongoose";

/**
 * Connect to MongoDB using the MONGO_URI environment variable.
 * Falls back to public DNS resolvers if the local router DNS refuses
 * MongoDB Atlas SRV lookups (a common Windows/ISP issue).
 */
export async function connectDatabase(uri = process.env.MONGO_URI) {
  if (!uri) {
    throw new Error(
      "MONGO_URI is not defined. Copy .env.example to .env and add your MongoDB connection string."
    );
  }

  const options = { serverSelectionTimeoutMS: 8000 };

  try {
    return await mongoose.connect(uri, options);
  } catch (error) {
    const isSrvLookupFailure =
      uri.startsWith("mongodb+srv://") &&
      (error.code === "ECONNREFUSED" ||
        error.syscall === "querySrv" ||
        String(error.message).includes("querySrv"));

    if (!isSrvLookupFailure) {
      throw error;
    }

    dns.setServers(["8.8.8.8", "1.1.1.1"]);
    return await mongoose.connect(uri, options);
  }
}
