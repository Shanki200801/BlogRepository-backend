// This is a node backend server that does the following things:
// User authentication using JWT (login and registration)
// CRUD operations for blog posts (create, read, update, delete)
// Authenticated users should be able to create, read, update, and delete blog posts
// Unauthenticated users should be able to read blog posts

// Importing modules

require("dotenv").config();
const express = require("express");
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");
const app = express();
const authRoutes = require("./routes/auth");
const protectedRoute = require("./routes/protected");
const unprotectedRoute = require("./routes/unprotected");

// Connecting to MongoDB
const mongoose = require("mongoose");
mongoose
  .connect(process.env.DB_URL)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.log(err));

if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET is required (see .env.example)");
  process.exit(1);
}
app.disable("x-powered-by");
app.use(helmet());
app.use(express.json({ limit: "100kb" }));
app.get("/healthz", (req, res) => res.json({ status: "ok" }));
app.use("/auth", rateLimit({ windowMs: 15 * 60 * 1000, limit: 50, standardHeaders: true, legacyHeaders: false }));
app.use("/auth", authRoutes);
app.use("/protected", protectedRoute);
app.use("/", unprotectedRoute);
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
