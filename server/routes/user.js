const express = require("express");
const supabase = require("../config/supabase");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/profile", authMiddleware, async (req, res) => {
  try {
    const { data: user, error } = await supabase
      .from("users")
      .select("id, full_name, email, role, created_at")
      .eq("id", req.user.userId)
      .single();

    if (error) {
      console.error("Profile error:", error);

      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.json({
      success: true,
      message: "Profile fetched successfully",
      user: user,
    });
  } catch (error) {
    console.error("Profile server error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

module.exports = router;