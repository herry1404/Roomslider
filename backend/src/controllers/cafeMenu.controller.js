const mongoose = require("mongoose");
const CafeMenu = require("../models/CafeMenu");

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const getCafeMenu = async (req, res) => {
  try {
    const slug = String(req.params.slug || "").toLowerCase().trim();
    if (!slugPattern.test(slug)) return res.status(400).json({ success: false, message: "Invalid cafe slug." });
    const menu = await CafeMenu.findOne({ slug }).lean();
    if (!menu) return res.status(404).json({ success: false, message: "Custom cafe menu not configured." });
    return res.json({ success: true, menu });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Could not load cafe menu." });
  }
};

const updateCafeMenu = async (req, res) => {
  try {
    const slug = String(req.params.slug || "").toLowerCase().trim();
    if (!slugPattern.test(slug)) return res.status(400).json({ success: false, message: "Invalid cafe slug." });

    const body = req.body || {};
    const name = String(body.name || "").trim().slice(0, 120);
    const tagline = String(body.tagline || "").trim().slice(0, 160);
    if (!name) return res.status(400).json({ success: false, message: "Cafe name is required." });
    if (!Array.isArray(body.categories)) return res.status(400).json({ success: false, message: "Categories are required." });

    const categories = body.categories.slice(0, 100).map((category, categoryIndex) => ({
      id: String(category.id || `category-${categoryIndex + 1}`).trim().slice(0, 80),
      title: String(category.title || "").trim().slice(0, 80),
      emoji: String(category.emoji || "").trim().slice(0, 20),
      hint: String(category.hint || "").trim().slice(0, 80),
      items: Array.isArray(category.items) ? category.items.slice(0, 300).map((item) => ({
        name: String(item.name || "").trim().slice(0, 160),
        price: String(item.price || "").trim().slice(0, 40),
        halfPrice: String(item.halfPrice || "").trim().slice(0, 40),
        fullPrice: String(item.fullPrice || "").trim().slice(0, 40),
        smallPrice: String(item.smallPrice || "").trim().slice(0, 40),
        largePrice: String(item.largePrice || "").trim().slice(0, 40),
      })).filter((item) => item.name) : [],
    })).filter((category) => category.title);

    const menu = await CafeMenu.findOneAndUpdate(
      { slug },
      { $set: { slug, name, tagline, categories } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    ).lean();

    return res.json({ success: true, message: "Cafe menu saved.", menu });
  } catch (error) {
    if (error instanceof mongoose.Error.ValidationError) {
      return res.status(400).json({ success: false, message: "Invalid cafe menu data." });
    }
    return res.status(500).json({ success: false, message: "Could not save cafe menu." });
  }
};

module.exports = { getCafeMenu, updateCafeMenu };
