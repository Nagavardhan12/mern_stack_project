// routes/tripRoutes.js
const express = require("express");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const router = express.Router();

// Middleware to verify token
const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ error: "No token provided" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id;
    next();
  } catch (err) {
    res.status(401).json({ error: "Invalid token" });
  }
};

// ✅ Save a new trip for the logged-in user
router.post("/", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    user.trips.push(req.body);
    await user.save();
    res.json({ message: "Trip added successfully!" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Get all trips for the logged-in user
router.get("/", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    res.json(user.trips);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Delete a specific trip (optional)
router.delete("/:index", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    user.trips.splice(req.params.index, 1); // remove by index
    await user.save();
    res.json({ message: "Trip deleted successfully!" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
