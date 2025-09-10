// routes/itemRoute.js
const express = require("express");
const router = express.Router();
const Item = require("../models/Item");

// ➕ Add new item
router.post("/", async (req, res) => {
  try {
    const { itemCode, itemName, location, quantity } = req.body;

    // Check if item already exists
    const existingItem = await Item.findOne({ itemCode });
    if (existingItem) {
      return res.status(400).json({ message: "Item with this code already exists" });
    }

    const newItem = new Item({
      itemCode: parseInt(itemCode),
      itemName,
      location,
      quantity: parseInt(quantity),
    });

    await newItem.save();
    res.status(201).json(newItem);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 📦 Get all items
router.get("/", async (req, res) => {
  try {
    const items = await Item.find();
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 🔍 Get single item by itemCode
router.get("/:itemCode", async (req, res) => {
  try {
    const { itemCode } = req.params;
    const item = await Item.findOne({ itemCode: parseInt(itemCode) });

    if (!item) {
      return res.status(404).json({ message: "Item not found" });
    }

    res.json(item);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
