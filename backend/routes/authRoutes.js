const express = require("express");
const { registerUser, loginUser, getMe, updateMe } = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/me", protect, getMe);
router.put("/me", protect, upload.single("profilePicture"), updateMe);

module.exports = router;
