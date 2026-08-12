const express = require("express");
const cors = require("cors");
require("dotenv").config();

console.log("🔥 THIS IS MY INDEX.JS");

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");

const app = express();

// Connect MongoDB
connectDB();

// Middleware
app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);

app.get("/api/auth/test", (req, res) => {
  res.send("Auth Route Working");
});

// Test Route
app.get("/", (req, res) => {
  res.send("🔥 SIDHANT BACKEND TEST 123");
});

// Server
const PORT = process.env.PORT || 1000;

app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
