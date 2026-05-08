import mongoose from "mongoose";
import logger from "./logger.js";

const connectDB = async () => {
  const uri = process.env.MONGO_URI || "mongodb://localhost:27017/tech_institute";
  await mongoose.connect(uri);
  logger.info("MongoDB connected");
};

export default connectDB;
