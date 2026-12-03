const mongoose = require("mongoose");

const CafeMenuItemSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 160 },
  price: { type: String, trim: true, maxlength: 40, default: "" },
  halfPrice: { type: String, trim: true, maxlength: 40, default: "" },
  fullPrice: { type: String, trim: true, maxlength: 40, default: "" },
  smallPrice: { type: String, trim: true, maxlength: 40, default: "" },
  largePrice: { type: String, trim: true, maxlength: 40, default: "" },
}, { _id: false });

const CafeMenuCategorySchema = new mongoose.Schema({
  id: { type: String, trim: true, maxlength: 80, required: true },
  title: { type: String, trim: true, maxlength: 80, required: true },
  emoji: { type: String, trim: true, maxlength: 20, default: "" },
  hint: { type: String, trim: true, maxlength: 80, default: "" },
  items: { type: [CafeMenuItemSchema], default: [] },
}, { _id: false });

const CafeMenuSchema = new mongoose.Schema({
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 80 },
  name: { type: String, required: true, trim: true, maxlength: 120 },
  tagline: { type: String, trim: true, maxlength: 160, default: "" },
  categories: { type: [CafeMenuCategorySchema], default: [] },
}, { timestamps: true });

module.exports = mongoose.model("CafeMenu", CafeMenuSchema);
