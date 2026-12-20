const mongoose = require("mongoose");

// Connects to MongoDB using the address in the .env file.
async function connectDB(uri) {
  if (!uri) {
    throw new Error("MONGODB_URI is missing. Copy .env.example to .env and set it.");
  }
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 2000 });
  console.log("Connected to MongoDB");
}

module.exports = connectDB;
