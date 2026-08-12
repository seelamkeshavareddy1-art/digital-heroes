const express = require("express");
const supabase = require("../config/supabase");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

/*
  GET ALL DRAWS
  GET /api/draws
*/
router.get("/", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("draws")
      .select("*")
      .order("draw_month", { ascending: true });

    if (error) {
      console.error("Get draws error:", error);

      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }

    return res.json({
      success: true,
      message: "Draws fetched successfully",
      draws: data || [],
    });
  } catch (error) {
    console.error("Get draws server error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

/*
  CREATE DRAW
  POST /api/draws/create
*/
router.post("/create", async (req, res) => {
  try {
    const {
      draw_month,
      winning_numbers,
      total_prize_pool,
      draw_status,
      drawn_at,
    } = req.body;

    if (!draw_month || !Array.isArray(winning_numbers)) {
      return res.status(400).json({
        success: false,
        message: "draw_month and winning_numbers are required",
      });
    }

    if (!["pending", "completed"].includes(draw_status || "pending")) {
      return res.status(400).json({
        success: false,
        message: "draw_status must be pending or completed",
      });
    }

    const { data, error } = await supabase
      .from("draws")
      .insert([
        {
          draw_month,
          winning_numbers,
          total_prize_pool: total_prize_pool || 0,
          draw_status: draw_status || "pending",
          drawn_at: drawn_at || null,
        },
      ])
      .select("*")
      .single();

    if (error) {
      console.error("Create draw error:", error);

      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(201).json({
      success: true,
      message: "Draw created successfully",
      draw: data,
    });
  } catch (error) {
    console.error("Create draw server error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

/*
  GET USER ENTRIES
  GET /api/draws/user/entries
*/
router.get("/user/entries", authMiddleware, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("draw_entries")
      .select("*")
      .eq("user_id", req.user.userId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Get user entries error:", error);

      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }

    return res.json({
      success: true,
      message: "User entries fetched successfully",
      entries: data || [],
    });
  } catch (error) {
    console.error("User entries server error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

/*
  ENTER DRAW
  POST /api/draws/:drawId/enter
*/
router.post("/:drawId/enter", authMiddleware, async (req, res) => {
  try {
    const { drawId } = req.params;
    const { selectedNumbers } = req.body;

    if (!Array.isArray(selectedNumbers)) {
      return res.status(400).json({
        success: false,
        message: "selectedNumbers must be an array",
      });
    }

    if (selectedNumbers.length !== 6) {
      return res.status(400).json({
        success: false,
        message: "Please select exactly 6 numbers",
      });
    }

    const numbers = selectedNumbers.map(Number);

    if (numbers.some((number) => !Number.isInteger(number))) {
      return res.status(400).json({
        success: false,
        message: "All selected numbers must be integers",
      });
    }

    const uniqueNumbers = [...new Set(numbers)];

    if (uniqueNumbers.length !== 6) {
      return res.status(400).json({
        success: false,
        message: "Numbers cannot be duplicated",
      });
    }

    if (numbers.some((number) => number < 1 || number > 50)) {
      return res.status(400).json({
        success: false,
        message: "Numbers must be between 1 and 50",
      });
    }

    const { data: draw, error: drawError } = await supabase
      .from("draws")
      .select("*")
      .eq("id", drawId)
      .maybeSingle();

    if (drawError) {
      console.error("Find draw error:", drawError);

      return res.status(500).json({
        success: false,
        message: drawError.message,
      });
    }

    if (!draw) {
      return res.status(404).json({
        success: false,
        message: "Draw not found",
      });
    }

    /*
      Database allows:
      pending
      completed

      pending = entries allowed
      completed = entries closed
    */
    if (draw.draw_status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "This draw is not open for entries",
      });
    }

    const { data: existingEntry, error: existingError } = await supabase
      .from("draw_entries")
      .select("id")
      .eq("draw_id", drawId)
      .eq("user_id", req.user.userId)
      .maybeSingle();

    if (existingError) {
      console.error("Existing entry check error:", existingError);

      return res.status(500).json({
        success: false,
        message: existingError.message,
      });
    }

    if (existingEntry) {
      return res.status(409).json({
        success: false,
        message: "You have already entered this draw",
      });
    }

    const { data: entry, error: entryError } = await supabase
      .from("draw_entries")
      .insert([
        {
          draw_id: drawId,
          user_id: req.user.userId,
          selected_numbers: numbers,
        },
      ])
      .select("*")
      .single();

    if (entryError) {
      console.error("Create entry error:", entryError);

      return res.status(500).json({
        success: false,
        message: entryError.message,
      });
    }

    return res.status(201).json({
      success: true,
      message: "Successfully entered the draw",
      entry,
    });
  } catch (error) {
    console.error("Enter draw server error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

/*
  GET SINGLE DRAW
  GET /api/draws/:id
*/
router.get("/:id", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("draws")
      .select("*")
      .eq("id", req.params.id)
      .maybeSingle();

    if (error) {
      console.error("Get single draw error:", error);

      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }

    if (!data) {
      return res.status(404).json({
        success: false,
        message: "Draw not found",
      });
    }

    return res.json({
      success: true,
      message: "Draw fetched successfully",
      draw: data,
    });
  } catch (error) {
    console.error("Single draw server error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

module.exports = router;