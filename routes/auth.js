const express = require("express");
const router = express.Router();
const User = require("../models/User");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const isStr = (v) => typeof v === "string" && v.length > 0;
const bad = (res, msg) => res.status(400).json({ error: msg });

// User registration
router.post("/register", async (req, res) => {
  try {
    const { username, password } = req.body || {};
    if (!isStr(username) || !isStr(password)) return bad(res, "username and password are required strings");
    if (password.length < 8) return bad(res, "password must be at least 8 characters");
    const hashedPassword = await bcrypt.hash(password, 12);
    const user = new User({ username, password: hashedPassword });
    await user.save();
    res.status(201).json({ message: "User registered successfully" });
  } catch (error) {
    if (error && error.code === 11000) return res.status(409).json({ error: "Username already taken" });
    res.status(500).json({ error: "Registration failed" });
  }
});

// User login
router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body || {};
    if (!isStr(username) || !isStr(password)) return bad(res, "username and password are required strings");
    const user = await User.findOne({ username });
    if (!user) {
      return res.status(401).json({ error: "Authentication failed" });
    }
    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      return res.status(401).json({ error: "Authentication failed" });
    }
    const token = jwt.sign(
      { userId: user._id, userName: username },
      process.env.JWT_SECRET,
      { algorithm: "HS256", expiresIn: "1d" }
    );
    res.status(200).json({ token });
  } catch (error) {
    res.status(500).json({ error: "Login failed" });
  }
});

module.exports = router;
