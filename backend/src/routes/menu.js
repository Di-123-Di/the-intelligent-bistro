const express = require("express");
const router = express.Router();
const { menu, categories } = require("../data/menu");

router.get("/", (req, res) => {
  const { category } = req.query;
  if (category) {
    const filtered = menu.filter(
      (item) => item.category.toLowerCase() === category.toLowerCase()
    );
    return res.json({ items: filtered, total: filtered.length });
  }
  res.json({ items: menu, total: menu.length, categories });
});

router.get("/categories", (req, res) => {
  res.json({ categories });
});

router.get("/:id", (req, res) => {
  const item = menu.find((m) => m.id === req.params.id);
  if (!item) return res.status(404).json({ error: "Item not found" });
  res.json(item);
});

module.exports = router;
