const express = require("express");
const { protect } = require("../middleware/auth.middleware");
const { adminOnly } = require("../middleware/admin.middleware");
const { getCafeMenu, updateCafeMenu } = require("../controllers/cafeMenu.controller");

const router = express.Router();

router.get("/:slug", getCafeMenu);
router.put("/:slug", protect, adminOnly, updateCafeMenu);

module.exports = router;
