const express = require("express");
const supabase = require("../config/supabase");

const router = express.Router();

// =========================
// GET ALL CHARITIES
// =========================
router.get("/", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("charities")
      .select("id, name, description")
      .order("name", { ascending: true });

    if (error) {
      console.error("Charities error:", error);

      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }

    res.json({
      success: true,
      message: "Charities fetched successfully",
      charities: data,
    });
  } catch (error) {
    console.error("Charities server error:", error);

    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// =========================
// GET SINGLE CHARITY
// =========================
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from("charities")
      .select("id, name, description")
      .eq("id", id)
      .single();

    if (error) {
      return res.status(404).json({
        success: false,
        message: "Charity not found",
      });
    }

    res.json({
      success: true,
      message: "Charity fetched successfully",
      charity: data,
    });
  } catch (error) {
    console.error("Single charity error:", error);

    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

module.exports = router;